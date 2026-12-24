// Cálculos de projeto do Laboratório: flexão, fundação, contenção, dosagem e tubulação.
const positive = (...values) => values.every((value) => value > 0);
const roundUp = (value, step) => Math.ceil(value / step - 1e-9) * step;

const MIN_RATE = [[30, 0.15], [35, 0.164], [40, 0.179], [45, 0.194], [50, 0.208]];
const BARS = [10, 12.5, 16, 20, 25];

/** b, h, dl em cm; fck, fyk em MPa; Mk em kN·m. Áreas de aço em cm². */
export function solveBending({ Mk, b, h, dl, fck, fyk }) {
  if (!positive(Mk, b, h, dl, fck, fyk) || dl >= h || fck < 20 || fck > 50) return null;
  const d = h - dl;
  const Md = 1.4 * Mk;
  const fcd = fck / 14;
  const fyd = fyk / 11.5;
  const root = 1 - (Md * 100) / (0.425 * b * d * d * fcd);
  if (root < 0) return { failed: true, Md };

  const x = 1.25 * d * (1 - Math.sqrt(root));
  const steel = (Md * 100) / (fyd * (d - 0.4 * x));
  const minimum = (MIN_RATE.find(([limit]) => fck <= limit)[1] / 100) * b * h;
  const adopted = Math.max(steel, minimum);
  const bars = BARS.map((phi) => [phi, Math.max(2, Math.ceil(adopted / ((Math.PI * (phi / 10) ** 2) / 4)))])
    .filter(([, count]) => count <= 8)
    .slice(0, 3)
    .map(([phi, count]) => `${count} φ ${String(phi).replace(".", ",")}`);
  return { Md, d, x, ratio: x / d, steel, minimum, adopted, bars };
}

/** Sapata com balanços iguais nas duas direções. */
export function solveFooting({ Nk, adm, ap, bp }) {
  if (!positive(Nk, adm, ap, bp)) return null;
  const long = Math.max(ap, bp) / 100;
  const short = Math.min(ap, bp) / 100;
  const area = (1.1 * Nk) / adm;
  const half = (long - short) / 2;
  const exact = half + Math.sqrt(half * half + area);
  const A = Math.max(0.6, roundUp(exact, 0.05));
  const B = Math.max(0.6, roundUp(area / exact, 0.05));
  const h = Math.max(0.3, roundUp(Math.max(A - long, B - short) / 3, 0.05));
  const volume = A * B * h;
  return { area, A, B, h, volume, stress: (Nk + volume * 25) / (A * B) };
}

/** Muro por metro: H, B, toe em m; t, hb em cm. */
export function solveWall({ H, B, toe, t, hb, q, gamma, phi }) {
  const stem = t / 100;
  const slab = hb / 100;
  const heel = B - toe - stem;
  if (!positive(H, B, stem, slab, gamma, phi) || toe < 0 || q < 0 || heel < 0 || slab >= H || phi >= 50) return null;

  const angle = (phi * Math.PI) / 180;
  const Ka = Math.tan(Math.PI / 4 - angle / 2) ** 2;
  const earth = (Ka * gamma * H * H) / 2;
  const surcharge = Ka * q * H;
  const thrust = earth + surcharge;
  const Mo = (earth * H) / 3 + (surcharge * H) / 2;

  const loads = [
    [stem * (H - slab) * 25, toe + stem / 2],
    [B * slab * 25, B / 2],
    [heel * (H - slab) * gamma, B - heel / 2],
  ];
  const W = loads.reduce((total, [weight]) => total + weight, 0);
  const Mr = loads.reduce((total, [weight, arm]) => total + weight * arm, 0);
  const position = (Mr - Mo) / W;
  const e = Math.abs(B / 2 - position);
  const centered = e <= B / 6;
  const stress = centered ? (W / B) * (1 + (6 * e) / B) : (2 * W) / (3 * (B / 2 - e));

  return {
    Ka,
    thrust,
    W,
    overturning: Mr / Mo,
    sliding: (W * Math.tan((2 * angle) / 3)) / thrust,
    centered,
    stress: position > 0 && position < B ? stress : Infinity,
  };
}

export function solveMix({ sand, gravel, wc, volume, loss }) {
  if (!positive(sand, gravel, wc, volume) || loss < 0) return null;
  const perCubic = 980 / (1 / 3.1 + sand / 2.63 + gravel / 2.7 + wc);
  const cement = perCubic * volume * (1 + loss / 100);
  return { perCubic, cement, bags: Math.ceil(cement / 50), sand: cement * sand, gravel: cement * gravel, water: cement * wc };
}

/** Hazen-Williams: Q em L/s, D em mm, L em m. Perda unitária em m/m. */
export function solvePipe({ Q, D, L, C }) {
  if (!positive(Q, D, L, C)) return null;
  const flow = Q / 1000;
  const diameter = D / 1000;
  const unit = (10.643 * flow ** 1.85) / (C ** 1.85 * diameter ** 4.87);
  return { velocity: flow / ((Math.PI * diameter ** 2) / 4), unit, loss: unit * L };
}