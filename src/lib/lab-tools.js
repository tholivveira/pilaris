import { fmt } from "@/lib/calculos";
import { solveBending, solveFooting, solveMix, solvePipe, solveWall } from "@/lib/calculos-projeto";

const item = (label, value, digits, unit) => ({ label, value: fmt(value, digits), unit });
const field = (key, label, unit, initial, hint) => ({ key, label, unit, initial, hint });

/** Ferramentas descritas por dados: campos, cálculo e hipóteses. */
export const LAB_FORMS = {
  flexao: {
    title: "Armadura de flexão",
    description: "Área de aço para viga retangular com armadura simples, pelas hipóteses da NBR 6118.",
    fields: [
      field("Mk", "Momento Mk", "kN·m", "100", "Valor característico"),
      field("b", "Base b", "cm", "20"),
      field("h", "Altura h", "cm", "50"),
      field("dl", "Distância d'", "cm", "4", "Da face ao centro das barras"),
      field("fck", "fck", "MPa", "30", "De 20 a 50 MPa"),
      field("fyk", "fyk", "MPa", "500"),
    ],
    solve(values) {
      const r = solveBending(values);
      if (!r) return null;
      if (r.failed) return { items: [item("Momento de cálculo", r.Md, 1, "kN·m")], checks: [{ ok: false, text: "A seção não resiste ao momento com armadura simples. Aumente a altura." }] };
      return {
        items: [
          item("Momento de cálculo", r.Md, 1, "kN·m"),
          item("Altura útil d", r.d, 1, "cm"),
          item("Linha neutra x", r.x, 2, "cm"),
          item("Relação x/d", r.ratio, 3),
          item("As calculado", r.steel, 2, "cm²"),
          item("As mínimo", r.minimum, 2, "cm²"),
        ],
        checks: [
          { ok: r.ratio <= 0.45, text: r.ratio <= 0.45 ? "x/d dentro do limite de 0,45: ruptura com aviso." : "x/d acima de 0,45: aumente a altura ou use armadura dupla." },
          { ok: true, text: `Adotar As ≥ ${fmt(r.adopted, 2)} cm². Opções: ${r.bars.join(" · ")}.` },
        ],
      };
    },
    hypotheses: "Concreto até C50, diagrama retangular de tensões, γf = 1,4, γc = 1,4 e γs = 1,15. Não verifica cortante, espaçamento entre barras nem flecha.",
  },
  sapata: {
    title: "Sapata isolada",
    description: "Pré-dimensionamento de sapata rígida com carga centrada e balanços iguais.",
    fields: [
      field("Nk", "Carga Nk", "kN", "600", "Valor característico"),
      field("adm", "Tensão admissível", "kPa", "250", "Definida por investigação do solo"),
      field("ap", "Pilar, lado maior", "cm", "40"),
      field("bp", "Pilar, lado menor", "cm", "20"),
    ],
    solve(values) {
      const r = solveFooting(values);
      return r && {
        items: [
          item("Área necessária", r.area, 2, "m²"),
          item("Lado A", r.A, 2, "m"),
          item("Lado B", r.B, 2, "m"),
          item("Altura mínima", r.h, 2, "m"),
          item("Tensão no solo", r.stress, 1, "kPa"),
          item("Volume", r.volume, 2, "m³"),
        ],
        checks: [
          { ok: r.stress <= values.adm, text: `Tensão atuante corresponde a ${fmt((r.stress / values.adm) * 100, 0)}% da admissível, com o peso da sapata.` },
          { ok: Math.min(r.A, r.B) >= 0.6, text: "A NBR 6122 pede dimensão mínima de 60 cm em planta." },
        ],
      };
    },
    hypotheses: "Carga centrada e acréscimo inicial de 10% para o peso próprio. Altura pela condição de rigidez h ≥ (A − ap)/3. Armadura, recalque e investigação do solo exigem projeto específico.",
  },
  arrimo: {
    title: "Muro de arrimo",
    description: "Estabilidade externa de muro em L ou T invertido, por metro de extensão.",
    fields: [
      field("H", "Altura total", "m", "3"),
      field("B", "Largura da base", "m", "2,8"),
      field("toe", "Ponta da base", "m", "0,5", "Trecho à frente do muro"),
      field("t", "Espessura do muro", "cm", "25"),
      field("hb", "Espessura da base", "cm", "30"),
      field("q", "Sobrecarga", "kN/m²", "5"),
      field("gamma", "Peso do solo γ", "kN/m³", "18"),
      field("phi", "Ângulo de atrito φ", "°", "30"),
      field("adm", "Tensão admissível", "kPa", "200"),
    ],
    solve(values) {
      const r = solveWall(values);
      return r && {
        items: [
          item("Coeficiente Ka", r.Ka, 3),
          item("Empuxo total", r.thrust, 1, "kN/m"),
          item("Peso estabilizante", r.W, 1, "kN/m"),
          item("FS tombamento", r.overturning, 2),
          item("FS deslizamento", r.sliding, 2),
          item("Tensão máxima", r.stress, 1, "kPa"),
        ],
        checks: [
          { ok: r.overturning >= 2, text: "Tombamento: referência mínima de 2,0." },
          { ok: r.sliding >= 1.5, text: "Deslizamento: referência mínima de 1,5." },
          { ok: r.stress <= values.adm, text: "Tensão máxima na base comparada com a admissível." },
          { ok: r.centered, text: "Resultante dentro do terço central: base toda comprimida." },
        ],
      };
    },
    hypotheses: "Empuxo ativo de Rankine, terrapleno horizontal, solo sem coesão e sem nível d'água. Atrito na base igual a 2/3 de φ; empuxo passivo desprezado. Sem drenagem o empuxo pode mais que dobrar.",
  },
  traco: {
    title: "Traço de concreto",
    description: "Converte um traço em massa no consumo de materiais para o volume da concretagem.",
    fields: [
      field("sand", "Areia", "kg/kg", "2", "Por kg de cimento"),
      field("gravel", "Brita", "kg/kg", "3", "Por kg de cimento"),
      field("wc", "Relação a/c", "", "0,5"),
      field("volume", "Volume", "m³", "1"),
      field("loss", "Perdas", "%", "5"),
    ],
    solve(values) {
      const r = solveMix(values);
      return r && {
        items: [
          item("Consumo de cimento", r.perCubic, 0, "kg/m³"),
          item("Cimento", r.cement, 0, "kg"),
          item("Sacos de 50 kg", r.bags, 0),
          item("Areia seca", r.sand, 0, "kg"),
          item("Brita", r.gravel, 0, "kg"),
          item("Água", r.water, 0, "L"),
        ],
        checks: [
          { ok: values.wc <= 0.65, text: "A NBR 6118 limita a/c a 0,65, 0,60, 0,55 e 0,45 para as classes de agressividade I a IV no concreto armado." },
          { ok: r.perCubic >= 260, text: "Consumo mínimo de referência: 260 kg/m³ na classe de agressividade I." },
        ],
      };
    },
    hypotheses: "Massas específicas: cimento 3,10, areia 2,63 e brita 2,70 kg/dm³, com 2% de ar. Desconte a umidade da areia da água de amassamento. A resistência depende de ensaio, não apenas do traço.",
  },
  tubulacao: {
    title: "Perda de carga",
    description: "Escoamento de água em tubo cheio sob pressão, pela fórmula de Hazen-Williams.",
    fields: [
      field("Q", "Vazão", "L/s", "2"),
      field("D", "Diâmetro interno", "mm", "50"),
      field("L", "Comprimento", "m", "40", "Some os comprimentos equivalentes"),
      field("C", "Coeficiente C", "", "140", "PVC 140 a 150; aço usado perto de 100"),
    ],
    solve(values) {
      const r = solvePipe(values);
      return r && {
        items: [
          item("Velocidade", r.velocity, 2, "m/s"),
          item("Perda unitária", r.unit * 1000, 1, "m/km"),
          item("Perda total", r.loss, 2, "m"),
          item("Pressão perdida", r.loss * 9.81, 1, "kPa"),
        ],
        checks: [{ ok: r.velocity <= 3, text: "Em instalações prediais de água, a velocidade usual não passa de 3 m/s." }],
      };
    },
    hypotheses: "Água em temperatura ambiente e regime permanente. Hazen-Williams é usual para diâmetros a partir de 50 mm; abaixo disso prefira a fórmula universal.",
  },
};