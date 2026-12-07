// Planta estrutural: eixos, pilares, áreas de influência e cargas.
export function buildPlan({ nx, lx, ny, ly, q, col }) {
  if (!(nx >= 1) || !(ny >= 1) || !(lx > 0) || !(ly > 0) || !(q >= 0) || !(col > 0)) return null;

  const nodes = [];
  for (let j = 0; j <= ny; j += 1) {
    for (let i = 0; i <= nx; i += 1) {
      const edgeX = i === 0 || i === nx;
      const edgeY = j === 0 || j === ny;
      const tributary = (edgeX ? lx / 2 : lx) * (edgeY ? ly / 2 : ly);
      nodes.push({
        id: `${i}-${j}`,
        i,
        j,
        x: i * lx,
        y: j * ly,
        kind: edgeX && edgeY ? "canto" : edgeX || edgeY ? "borda" : "interno",
        tributary,
        load: q * tributary,
      });
    }
  }

  const area = nx * lx * ny * ly;
  const beamX = q * (ly / 2);
  const beamY = q * (lx / 2);
  const maxLoad = Math.max(...nodes.map((node) => node.load));
  const side = col / 100;

  return {
    nodes,
    area,
    total: q * area,
    maxLoad,
    stress: side > 0 ? maxLoad / (side * side * 1000) : 0,
    beamX: { load: beamX, moment: (beamX * lx * lx) / 8, span: lx },
    beamY: { load: beamY, moment: (beamY * ly * ly) / 8, span: ly },
  };
}

export const KIND_LABEL = { interno: "Interno", borda: "De borda", canto: "De canto" };