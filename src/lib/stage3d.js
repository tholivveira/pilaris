import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const FOV = 32;
const HALF_TAN = Math.tan((FOV * Math.PI) / 360);
const FULL_TURN = Math.PI * 2;
const AXES = ["x", "y", "z"];

export function disposeModel(root) {
  root.traverse((node) => {
    node.geometry?.dispose();
    [node.material].flat().forEach((material) => {
      material?.map?.dispose();
      material?.dispose();
    });
    if (node.isInstancedMesh) node.dispose();
  });
}

/**
 * Palco 3D compartilhado: luz de estúdio, sombra, rotação livre com inércia,
 * zoom suave na direção do cursor e deslocamento da vista.
 * `wheel`: true = sempre; "focus" = só depois de clicar no modelo, para não prender a rolagem da página.
 * Retorna null quando o aparelho não oferece WebGL.
 */
export function createStage(host, options) {
  const { dark, yaw, pitch, motion = "spin", grid: withGrid = false, wheel = "focus", touchAction = "pan-y", label } = options;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearAlpha(0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;

  const canvas = renderer.domElement;
  Object.assign(canvas.style, { width: "100%", height: "100%", display: "block", cursor: "grab", touchAction });
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", label);
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 200);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = dark ? 0.6 : 0.75;
  room.dispose();
  pmrem.dispose();

  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 5;
  key.shadow.normalBias = 0.02;
  const rim = new THREE.DirectionalLight(0xffffff, 2.2);
  scene.add(key, key.target, rim);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShadowMaterial({ opacity: dark ? 0.55 : 0.2 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  let grid = null;
  if (withGrid) {
    grid = new THREE.GridHelper(1, 24, dark ? 0x5a5a60 : 0xa8a8ae, dark ? 0x2c2c31 : 0xd2d2d7);
    grid.material.transparent = true;
    scene.add(grid);
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state = {
    yaw,
    pitch,
    spinYaw: 0,
    spinPitch: 0,
    lastMove: 0,
    zoom: 1,
    zoomNow: 1,
    radius: 1,
    radiusNow: null,
    fit: 1,
    distance: 1,
    goal: null,
    touched: false,
    sway: 1,
    time: 0,
  };
  const bounds = new THREE.Vector3(1, 1, 1);
  const target = new THREE.Vector3();
  const targetNow = new THREE.Vector3();
  const right = new THREE.Vector3();
  const up = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const euler = new THREE.Euler(0, 0, 0, "YXZ");
  const pointers = new Map();
  let pinch = null;
  let onFrame = null;

  const resize = () => {
    const width = host.clientWidth || 1;
    const height = host.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  resize();

  const clampTarget = () => AXES.forEach((axis) => (target[axis] = clamp(target[axis], -bounds[axis], bounds[axis])));
  const readAxes = () => {
    right.set(1, 0, 0).applyQuaternion(camera.quaternion);
    up.set(0, 1, 0).applyQuaternion(camera.quaternion);
  };
  const unitsPerPixel = (distance) => (2 * distance * HALF_TAN) / (canvas.clientHeight || 1);

  /** Zoom multiplicativo; com um ponto da tela, aproxima na direção dele. */
  const zoomAt = (factor, clientX, clientY) => {
    const before = state.zoom;
    state.zoom = clamp(before * factor, 0.12, 2.4);
    state.touched = true;
    const ratio = state.zoom / before;
    if (ratio > 1) {
      if (state.zoom >= 1) target.set(0, 0, 0);
      else target.multiplyScalar(1 / ratio);
    } else if (clientX !== undefined) {
      const box = canvas.getBoundingClientRect();
      const amount = unitsPerPixel(state.fit * before) * (1 - ratio);
      readAxes();
      target.addScaledVector(right, (clientX - box.left - box.width / 2) * amount);
      target.addScaledVector(up, -(clientY - box.top - box.height / 2) * amount);
      clampTarget();
    }
  };

  const pan = (dx, dy) => {
    const unit = unitsPerPixel(state.distance);
    state.touched = true;
    readAxes();
    target.addScaledVector(right, -dx * unit).addScaledVector(up, dy * unit);
    clampTarget();
  };

  const turn = (dx, dy) => {
    state.goal = null;
    state.touched = true;
    // De cabeça para baixo, inverte o giro para o modelo continuar seguindo o dedo.
    state.yaw += Math.cos(state.pitch) < 0 ? -dx : dx;
    state.pitch += dy;
  };

  const readPinch = () => {
    const [a, b] = [...pointers.values()];
    return { distance: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  };

  const onDown = (event) => {
    pointers.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
      pan: event.button === 2 || event.button === 1 || event.shiftKey,
    });
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = "grabbing";
    state.spinYaw = state.spinPitch = 0;
    pinch = pointers.size === 2 ? readPinch() : null;
  };
  const onMove = (event) => {
    const last = pointers.get(event.pointerId);
    if (!last) return;
    const dx = event.clientX - last.x;
    const dy = event.clientY - last.y;
    pointers.set(event.pointerId, { ...last, x: event.clientX, y: event.clientY });

    if (pointers.size === 2 && pinch) {
      const next = readPinch();
      if (next.distance > 0 && pinch.distance > 0) zoomAt(pinch.distance / next.distance, next.x, next.y);
      pan(next.x - pinch.x, next.y - pinch.y);
      pinch = next;
      return;
    }
    if (last.pan) {
      pan(dx, dy);
      return;
    }
    // Perto do modelo o giro fica mais fino, para inspecionar detalhes.
    const speed = 0.008 * clamp(state.zoomNow, 0.35, 1);
    turn(dx * speed, dy * speed);
    const elapsed = Math.max((event.timeStamp - state.lastMove) / 1000, 0.008);
    state.spinYaw = clamp((dx * speed) / elapsed, -5, 5);
    state.spinPitch = clamp((dy * speed) / elapsed, -5, 5);
    state.lastMove = event.timeStamp;
  };
  const onUp = (event) => {
    pointers.delete(event.pointerId);
    pinch = null;
    if (reduced || event.timeStamp - state.lastMove > 60) state.spinYaw = state.spinPitch = 0;
    if (!pointers.size) canvas.style.cursor = "grab";
  };
  const onWheel = (event) => {
    // ctrlKey também identifica o gesto de pinça no trackpad.
    if (wheel === "focus" && !event.ctrlKey && document.activeElement !== canvas) return;
    event.preventDefault();
    const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1);
    const amount = event.ctrlKey ? clamp(pixels, -30, 30) * 0.01 : clamp(pixels, -160, 160) * 0.0014;
    zoomAt(Math.exp(amount), event.clientX, event.clientY);
  };
  const onKey = (event) => {
    const step = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] }[event.key];
    const factor = { "+": 0.8, "=": 0.8, "-": 1.25 }[event.key];
    if (event.ctrlKey || event.metaKey || (!step && !factor)) return;
    event.preventDefault();
    if (step) turn(...step);
    else zoomAt(factor);
  };
  const onMenu = (event) => event.preventDefault();

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("keydown", onKey);
  canvas.addEventListener("contextmenu", onMenu);
  canvas.addEventListener("wheel", onWheel, { passive: false });

  /** Distância mínima para a câmera não atravessar o modelo na direção atual. */
  const surfaceDistance = () => {
    let exit = Infinity;
    AXES.forEach((axis) => {
      const d = direction[axis];
      if (Math.abs(d) > 1e-4) exit = Math.min(exit, (Math.sign(d) * bounds[axis] - targetNow[axis]) / d);
    });
    return Math.max(exit, 0) + state.radiusNow * 0.1;
  };

  let frame = 0;
  let previous = 0;
  const render = (now) => {
    frame = requestAnimationFrame(render);
    const dt = previous ? Math.min((now - previous) / 1000, 0.05) : 0.016;
    previous = now;
    const ease = 1 - Math.exp(-dt * 7);

    if (state.goal) {
      const dYaw = state.goal.yaw - state.yaw;
      const dPitch = state.goal.pitch - state.pitch;
      state.yaw += dYaw * ease;
      state.pitch += dPitch * ease;
      if (Math.abs(dYaw) + Math.abs(dPitch) < 0.002) state.goal = null;
    } else if (!pointers.size) {
      turnFree(dt);
    }
    if (!reduced && !pointers.size) state.time += dt;
    state.sway += ((state.touched ? 0 : 1) - state.sway) * ease;
    const sway = motion === "sway" ? Math.sin(state.time * 0.7) * 0.12 * state.sway : 0;

    state.zoomNow += (state.zoom - state.zoomNow) * ease;
    state.radiusNow = state.radiusNow === null ? state.radius : state.radiusNow + (state.radius - state.radiusNow) * ease;
    targetNow.lerp(target, pointers.size ? 1 - Math.exp(-dt * 22) : ease);

    state.fit = (state.radiusNow / Math.sin((FOV * Math.PI) / 360) / Math.min(1, camera.aspect)) * 1.08;
    camera.quaternion.setFromEuler(euler.set(-state.pitch, -(state.yaw + sway), 0));
    direction.set(0, 0, 1).applyQuaternion(camera.quaternion);
    state.distance = Math.max(state.fit * state.zoomNow, surfaceDistance());
    camera.position.copy(targetNow).addScaledVector(direction, state.distance);
    camera.near = state.radiusNow * 0.02;
    camera.far = state.distance + state.radiusNow * 24;
    camera.updateProjectionMatrix();

    // Vista por baixo: a malha do piso quase some para não cobrir o modelo.
    if (grid) grid.material.opacity = camera.position.y > floor.position.y ? 0.7 : 0.15;

    onFrame?.(dt);
    renderer.render(scene, camera);
  };

  function turnFree(dt) {
    state.yaw += (Math.cos(state.pitch) < 0 ? -1 : 1) * state.spinYaw * dt;
    state.pitch += state.spinPitch * dt;
    const decay = Math.exp(-dt * 4.5);
    state.spinYaw *= decay;
    state.spinPitch *= decay;
    if (motion === "spin" && !reduced && !state.touched) state.yaw += dt * 0.18;
  }

  // Só desenha enquanto o palco está visível na tela.
  const visibility = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    previous = 0;
    if (entry.isIntersecting) frame = requestAnimationFrame(render);
  });
  visibility.observe(host);

  return {
    scene,
    reduced,
    maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
    setOnFrame(callback) {
      onFrame = callback;
    },
    /** Raio de enquadramento e meias-dimensões do modelo. */
    frame(radius, half) {
      state.radius = radius;
      bounds.set(half.x, half.y, half.z);
      clampTarget();
    },
    setFloor(y, radius) {
      floor.position.y = y;
      floor.scale.setScalar(radius * 8);
      if (grid) {
        grid.position.y = y - radius * 0.002;
        grid.scale.setScalar(radius * 6);
      }
      key.position.set(radius * 1.6, radius * 3.2, radius * 2.4);
      rim.position.set(-radius * 3, radius * 1.4, -radius * 2.4);
      const box = key.shadow.camera;
      box.left = box.bottom = -radius * 1.7;
      box.right = box.top = radius * 1.7;
      box.near = radius * 0.1;
      box.far = radius * 9;
      box.updateProjectionMatrix();
    },
    zoomBy(factor) {
      zoomAt(factor);
    },
    /** Anima até uma vista. `still` mantém o modelo parado depois de chegar. */
    view(nextYaw, nextPitch, still = false) {
      // Gira pelo caminho mais curto, sem desfazer voltas completas.
      const near = (current, next) => next + Math.round((current - next) / FULL_TURN) * FULL_TURN;
      state.goal = { yaw: near(state.yaw, nextYaw), pitch: near(state.pitch, nextPitch) };
      state.spinYaw = state.spinPitch = 0;
      state.zoom = 1;
      state.touched = still;
      target.set(0, 0, 0);
    },
    dispose() {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      resizeObserver.disconnect();
      floor.geometry.dispose();
      floor.material.dispose();
      grid?.geometry.dispose();
      grid?.material.dispose();
      environment.dispose();
      canvas.remove();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}