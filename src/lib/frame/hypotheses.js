// Hipóteses de cálculo, repetidas na tela e nos documentos exportados.
export const STATIC_HYPOTHESES =
  "Pórtico plano, material elástico linear, seção constante, ligações rígidas e pequenas deformações. Cargas majoradas por 1,4 na verificação. No concreto só a compressão é comparada com a resistência; a tração exige armadura, que não é dimensionada aqui. A flambagem usa comprimento igual ao da barra. Cortante, fissuração, fluência e efeitos de segunda ordem não são verificados. O memorial em PDF compara a flecha elástica com o vão dividido por 250.";

const DYNAMIC_BASE =
  "Resposta elástica no tempo (método de Newmark), com a massa concentrada nos nós. Vento e sismo são sinais sintéticos com espectros de Davenport e Kanai-Tajimi, não registros reais nem espectros de norma. Cargas majoradas por 1,4. No concreto só a compressão é verificada. Cortante, fadiga e plastificação ficam de fora. Ruptura aqui significa o primeiro ponto que atinge a resistência.";
const REALISTIC =
  "Rigidez do concreto fissurado: 0,4 EI nas vigas e 0,8 EI nos pilares. O efeito P-Delta usa a compressão das cargas permanentes, e as forças para baixo nos nós contam como massa.";
const SIMPLE = "Concreto sem fissuração, sem P-Delta e sem massa nas forças dos nós.";

export const dynamicHypotheses = (realistic) => `${DYNAMIC_BASE} ${realistic ? REALISTIC : SIMPLE}`;

export const STUDY_NOTE = "Documento de estudo: os valores não substituem o projeto assinado por engenheiro responsável.";