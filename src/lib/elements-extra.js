import { fmt } from "@/lib/calculos";
import { solveWall } from "@/lib/calculos-projeto";

const or = (value, fallback) => (Number.isFinite(value) && value > 0 ? value : fallback);
const item = (label, value, digits, unit) => ({ label, value: fmt(value, digits), unit });
const field = (key, label, unit, initial) => ({ key, label, unit, initial });

/** Elementos compostos: campos, dimensões do modelo e leitura dos resultados. */
export const EXTRA_ELEMENTS = {
  sapata: {
    label: "Sapata",
    fields: [field("A", "Lado A", "m", "1,8"), field("B", "Lado B", "m", "1,6"), field("h", "Altura", "cm", "50"), field("side", "Pilar", "cm", "30")],
    load: { key: "Nk", label: "Carga N", unit: "kN", initial: "600", hint: "Carga centrada do pilar" },
    size(f) {
      const A = or(f.A, 1.8);
      const B = or(f.B, 1.6);
      const h = or(f.h / 100, 0.5);
      return { x: A, y: h + 0.9, z: B, h, side: Math.min(or(f.side / 100, 0.3), A, B) };
    },
    read(s, N) {
      const volume = s.x * s.z * s.h;
      const stress = (N + volume * 25) / (s.x * s.z);
      const needed = (Math.max(s.x, s.z) - s.side) / 3;
      return {
        items: [item("Área da base", s.x * s.z, 2, "m²"), item("Tensão no solo", stress, 1, "kPa"), item("Volume", volume, 2, "m³"), item("Altura p/ rígida", needed * 100, 0, "cm")],
        loadText: `N = ${fmt(N, 1)} kN`,
        reactionText: `σ = ${fmt(stress, 0)} kPa`,
      };
    },
    note: "Pressão uniforme com carga centrada, incluindo o peso da sapata. É considerada rígida quando h ≥ (A − ap)/3.",
  },
  portico: {
    label: "Pórtico",
    fields: [field("L", "Vão entre eixos", "m", "5"), field("H", "Altura ao eixo", "m", "3"), field("b", "Largura b", "cm", "20"), field("h", "Altura h", "cm", "40")],
    load: { key: "q", label: "Carga q", unit: "kN/m", initial: "20", hint: "Distribuída na viga" },
    size(f) {
      const span = or(f.L, 5);
      const h = Math.min(or(f.h / 100, 0.4), span / 2);
      const height = Math.max(or(f.H, 3), h);
      return { x: span + h, y: height + h / 2, z: or(f.b / 100, 0.2), h, span, height };
    },
    read(s, q) {
      const corner = (q * s.span ** 2) / (4 * ((2 * s.height) / s.span + 3));
      const reaction = (q * s.span) / 2;
      return {
        items: [
          item("Reação vertical", reaction, 1, "kN"),
          item("Empuxo na base", corner / s.height, 1, "kN"),
          item("Momento no nó", corner, 1, "kN·m"),
          item("Momento no vão", (q * s.span ** 2) / 8 - corner, 1, "kN·m"),
        ],
        loadText: `q = ${fmt(q, 1)} kN/m`,
        reactionText: `R = ${fmt(reaction, 1)} kN`,
      };
    },
    note: "Pórtico com bases articuladas e a mesma inércia em viga e pilares. Compare: o nó rígido reduz o momento no vão em relação à viga biapoiada.",
  },
  escada: {
    label: "Escada",
    fields: [field("n", "Degraus", "un", "9"), field("s", "Piso", "cm", "28"), field("e", "Espelho", "cm", "17,5"), field("w", "Largura", "m", "1,2"), field("h", "Laje", "cm", "12")],
    load: { key: "q", label: "Sobrecarga q", unit: "kN/m²", initial: "3", hint: "Carga por m² em planta" },
    size(f) {
      const count = Math.min(24, Math.max(2, Math.round(or(f.n, 9))));
      const step = or(f.s / 100, 0.28);
      const rise = or(f.e / 100, 0.175);
      const thick = or(f.h / 100, 0.12);
      const drop = (thick * Math.hypot(step, rise)) / step;
      return { x: count * step, y: count * rise + drop, z: or(f.w, 1.2), count, step, rise, drop };
    },
    read(s, q) {
      const own = 25 * (s.drop + s.rise / 2);
      const total = own + q;
      const reaction = (total * s.x) / 2;
      return {
        items: [
          item("Fórmula 2e + p", (2 * s.rise + s.step) * 100, 1, "cm"),
          item("Inclinação", (Math.atan(s.rise / s.step) * 180) / Math.PI, 1, "°"),
          item("Desnível", s.count * s.rise, 2, "m"),
          item("Peso próprio", own, 2, "kN/m²"),
          item("Momento máx.", (total * s.x ** 2) / 8, 1, "kN·m/m"),
        ],
        loadText: `q = ${fmt(q, 1)} kN/m²`,
        reactionText: `R = ${fmt(reaction, 1)} kN/m`,
      };
    },
    note: "Lance biapoiado calculado pela projeção horizontal, sem revestimento. Para conforto, a NBR 9050 indica 2e + p entre 63 e 65 cm.",
  },
  arrimo: {
    label: "Arrimo",
    fields: [field("H", "Altura total", "m", "3"), field("B", "Base", "m", "2,8"), field("toe", "Ponta", "m", "0,5"), field("t", "Muro", "cm", "25"), field("hb", "Laje da base", "cm", "30")],
    load: { key: "q", label: "Sobrecarga q", unit: "kN/m²", initial: "5", hint: "Sobre o terrapleno" },
    size(f) {
      const H = or(f.H, 3);
      const B = or(f.B, 2.8);
      const stem = Math.min(or(f.t / 100, 0.25), B / 2);
      return { x: B, y: H, z: 2.4, stem, slab: Math.min(or(f.hb / 100, 0.3), H / 2), toe: Math.min(Math.max(f.toe || 0, 0), B - stem) };
    },
    read(s, q) {
      const r = solveWall({ H: s.y, B: s.x, toe: s.toe, t: s.stem * 100, hb: s.slab * 100, q, gamma: 18, phi: 30 });
      return {
        items: [item("Empuxo ativo", r.thrust, 1, "kN/m"), item("FS tombamento", r.overturning, 2), item("FS deslizamento", r.sliding, 2), item("Tensão máxima", r.stress, 0, "kPa")],
        loadText: `E = ${fmt(r.thrust, 1)} kN/m`,
        reactionText: `σ máx = ${fmt(r.stress, 0)} kPa`,
      };
    },
    note: "Solo com γ = 18 kN/m³ e φ = 30°, sem água. Referências mínimas: tombamento 2,0 e deslizamento 1,5. Para outros solos use a ferramenta Muro de arrimo.",
  },
};