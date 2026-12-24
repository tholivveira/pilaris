// Resposta no tempo pelo método de Newmark (aceleração média), com amortecimento de Rayleigh.
import { factor, solve, sparse } from "./linear.js";
import { SAFETY, fiberStress, utilization } from "./materials.js";
import {
  addGeometricStiffness,
  buildMesh,
  displacementAt,
  elementDisplacements,
  staticLoad,
  stiffness,
} from "./mesh.js";
import { buildExcitation } from "./excitation.js";

const DIV = 4;
const G = 9.81;
const MAX_STEPS = 2400;
const MAX_FRAMES = 900;

function lumpedMass(mesh, withNodeLoads) {
  const M = new Float64Array(mesh.size);
  if (withNodeLoads) {
    // Força para baixo em um nó representa peso apoiado, que também tem inércia.
    mesh.nodes.forEach(({ fy, dofs }) => {
      if (fy > 0) dofs.slice(0, 2).forEach((dof) => dof >= 0 && (M[dof] += fy / G));
    });
  }
  mesh.elements.forEach((element) => {
    const mass = (element.load * element.L) / G;
    element.dofs.forEach((dof, k) => {
      if (dof >= 0) M[dof] += k % 3 === 2 ? (mass * element.L ** 2) / 78 : mass / 2;
    });
  });
  return M;
}

/** Frequências circulares dos primeiros modos, por iteração inversa com deflação. */
function naturalFrequencies(system, M, count) {
  const modes = [];
  const omegas = [];
  const dot = (a, b) => a.reduce((sum, value, i) => sum + value * M[i] * b[i], 0);

  for (let mode = 0; mode < Math.min(count, M.length); mode += 1) {
    let x = Float64Array.from(M, (_, i) => Math.sin((i + 1) * (mode + 1.37)) + 0.3);
    let lambda = 0;
    for (let k = 0; k < 120; k += 1) {
      modes.forEach((phi) => {
        const share = dot(phi, x);
        x = x.map((value, i) => value - share * phi[i]);
      });
      const norm = Math.sqrt(dot(x, x));
      x = x.map((value) => value / norm);
      const y = solve(system, x.map((value, i) => value * M[i]));
      const next = 1 / dot(x, y);
      x = y;
      if (Math.abs(next - lambda) < 1e-9 * next) {
        lambda = next;
        break;
      }
      lambda = next;
    }
    const norm = Math.sqrt(dot(x, x));
    modes.push(x.map((value) => value / norm));
    omegas.push(Math.sqrt(lambda));
  }
  return omegas;
}

/** Normal e momentos nas pontas do elemento; `fef` entra só na parcela estática. */
function sectionForces({ B, fef }, d, withLoad) {
  const row = (k) => B[k].reduce((sum, value, i) => sum + value * d[i], withLoad ? fef[k] : 0);
  return [
    [-row(0), -row(2)],
    [row(3), row(5)],
  ];
}

export function simulateDynamics(model, params) {
  const { realistic } = params;
  const mesh = buildMesh(model, DIV, realistic);
  const K = stiffness(mesh);
  let system = factor(K);
  if (!system) return { ok: false, reason: "Estrutura instável: revise os apoios no editor." };

  if (realistic) {
    const first = solve(system, staticLoad(mesh));
    const axial = mesh.elements.map((element) => {
      const [[start], [end]] = sectionForces(element, elementDisplacements(element, first), true);
      return (start + end) / 2;
    });
    addGeometricStiffness(K, mesh, axial);
    system = factor(K);
    if (!system) return { ok: false, reason: "A estrutura flamba só com as cargas permanentes. Reforce os pilares no editor." };
  }

  const M = lumpedMass(mesh, realistic);
  if (M.some((value) => value === 0)) {
    return { ok: false, reason: "Barras sem peso não vibram. Ative o peso próprio no editor ou aplique carga distribuída em todas." };
  }

  const omegas = naturalFrequencies(system, M, 3);
  const w1 = omegas[0];
  const w2 = omegas[1] ?? w1 * 3;
  const period = (2 * Math.PI) / w1;
  const excitation = buildExcitation(model, mesh, M, params, period);
  if (excitation.reason) return { ok: false, reason: excitation.reason, frequencies: omegas.map((w) => w / (2 * Math.PI)) };

  const { duration, force, monitor } = excitation;
  const dt = Math.max(Math.min(period / 20, excitation.maxStep ?? Infinity), duration / MAX_STEPS);
  const steps = Math.ceil(duration / dt);
  const stride = Math.ceil(steps / MAX_FRAMES);
  const xi = params.damping / 100;
  const alpha = (2 * xi * w1 * w2) / (w1 + w2);
  const beta = (2 * xi) / (w1 + w2);
  const a0 = 4 / dt ** 2;
  const a1 = 2 / dt;
  const a2 = 4 / dt;

  const n = mesh.size;
  const effective = factor(
    K.map((row, i) => {
      const out = row.map((value) => value * (1 + a1 * beta));
      out[i] += (a0 + a1 * alpha) * M[i];
      return out;
    }),
  );
  const multiplyK = sparse(K);
  const base = solve(system, staticLoad(mesh));
  const staticForces = mesh.elements.map((element) =>
    sectionForces(element, elementDisplacements(element, base), true),
  );

  let u = new Float64Array(n);
  let v = new Float64Array(n);
  let a = new Float64Array(n);
  const frames = [Float32Array.from(base)];
  const history = [{ t: 0, d: 0, util: 0 }];
  let capacity = Infinity;
  let maxUtil = 0;
  let critical = null;
  let dynamicPeak = 0;
  let quasiPeak = 0;
  let pendingUtil = 0;

  for (let step = 0; step <= steps; step += 1) {
    if (step > 0) {
      const F = force(step * dt);
      const damping = multiplyK(u.map((value, i) => a1 * value + v[i]));
      const rhs = F.map(
        (value, i) =>
          value + M[i] * (a0 * u[i] + a2 * v[i] + a[i]) + alpha * M[i] * (a1 * u[i] + v[i]) + beta * damping[i],
      );
      const next = solve(effective, rhs);
      const acceleration = next.map((value, i) => a0 * (value - u[i]) - a2 * v[i] - a[i]);
      v = v.map((value, i) => value + (dt / 2) * (a[i] + acceleration[i]));
      a = acceleration;
      u = next;
      dynamicPeak = Math.max(dynamicPeak, Math.abs(u[monitor.dof]));
      if (step % 4 === 0) quasiPeak = Math.max(quasiPeak, Math.abs(solve(system, F)[monitor.dof]));
    }

    let stepUtil = 0;
    mesh.elements.forEach((element, e) => {
      const { props } = element;
      const dynamic = sectionForces(element, elementDisplacements(element, u), false);
      dynamic.forEach(([N, moment], side) => {
        const [N0, M0] = staticForces[e][side];
        const total = utilization(props, fiberStress(props, N0 + N, M0 + moment));
        stepUtil = Math.max(stepUtil, total);
        if (total > maxUtil) {
          maxUtil = total;
          critical = { member: element.member, t: step * dt };
        }
        // Multiplicador da carga dinâmica que esgota a resistência nesta fibra.
        const fixed = fiberStress(props, N0, M0);
        const moving = fiberStress(props, N, moment);
        const allowed = props.limit / SAFETY;
        ["top", "bottom"].forEach((fiber) => {
          if (moving[fiber] < -1e-9) capacity = Math.min(capacity, (allowed + fixed[fiber]) / -moving[fiber]);
          if (!props.crack && moving[fiber] > 1e-9) capacity = Math.min(capacity, (allowed - fixed[fiber]) / moving[fiber]);
        });
      });
    });

    if (step === 0) history[0].util = stepUtil;
    else {
      pendingUtil = Math.max(pendingUtil, stepUtil);
      if (step % stride === 0) {
        frames.push(Float32Array.from(u, (value, i) => value + base[i]));
        history.push({ t: step * dt, d: u[monitor.dof] * 1000, util: pendingUtil });
        pendingUtil = 0;
      }
    }
  }

  return {
    ok: true,
    mesh,
    frames,
    history,
    duration: history.at(-1).t,
    frequencies: omegas.map((w) => w / (2 * Math.PI)),
    period,
    monitor,
    amplification: quasiPeak > 1e-12 ? dynamicPeak / quasiPeak : null,
    peakMm: dynamicPeak * 1000,
    maxUtil,
    staticUtil: history[0].util,
    critical,
    capacity: Number.isFinite(capacity) ? Math.max(0, capacity) : null,
    maxDisp: Math.max(...frames.map((frame) => mesh.nodes.reduce((best, { dofs }) => {
      const dx = dofs[0] < 0 ? 0 : frame[dofs[0]];
      const dy = dofs[1] < 0 ? 0 : frame[dofs[1]];
      return Math.max(best, Math.hypot(dx, dy));
    }, 0))),
    loadAt: excitation.markers,
  };
}

/** Amostras por barra no instante escolhido, no mesmo formato da análise estática. */
export function frameSamples(sim, k) {
  const frame = sim.frames[k];
  const members = new Map();
  sim.mesh.elements.forEach((element) => {
    const d = elementDisplacements(element, frame);
    const [start, end] = sectionForces(element, d, true);
    const origin = sim.mesh.nodes[element.i];
    const samples = members.get(element.member) ?? [];
    [0, 0.5, 1].forEach((t) => {
      if (t === 0 && samples.length) return;
      const x = t * element.L;
      const N = start[0] + (end[0] - start[0]) * t;
      const moment = start[1] + (end[1] - start[1]) * t - (element.py * x * (element.L - x)) / 2;
      const stress = fiberStress(element.props, N, moment);
      samples.push({
        pos: element.start + x,
        x: origin.x + element.c * x,
        y: origin.y + element.s * x,
        ...displacementAt(element, d, x),
        N,
        M: moment,
        ...stress,
        util: utilization(element.props, stress),
      });
    });
    members.set(element.member, samples);
  });
  return [...members].map(([id, samples]) => ({ id, samples }));
}