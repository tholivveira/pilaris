// Explicações que acompanham cada ferramenta do Laboratório.
const guide = (idea, steps, mistakes) => ({ idea, steps, mistakes });

export const LAB_GUIDES = {
  "/laboratorio/viga": guide(
    "A viga biapoiada é isostática: as reações saem só das equações de equilíbrio. O momento é máximo onde o cortante muda de sinal.",
    ["Some as cargas verticais.", "Tome momentos em um apoio para achar a reação do outro.", "Trace o cortante e localize onde ele passa por zero.", "Calcule o momento nesse ponto e compare a flecha com o limite."],
    ["Esquecer o peso próprio da viga.", "Usar o vão livre no lugar do vão entre eixos dos apoios.", "Misturar kN/m com kN."],
  ),
  "/laboratorio/balanco": guide(
    "No balanço, todo o esforço chega ao engaste. A tração fica na face superior, então a armadura principal também.",
    ["Some a carga para obter a reação.", "Multiplique cada carga pela distância ao engaste.", "Verifique a flecha na ponta livre."],
    ["Posicionar a armadura na face de baixo.", "Desconsiderar a rotação do apoio, que aumenta a flecha real.", "Esquecer cargas na ponta, como parapeito e floreira."],
  ),
  "/laboratorio/secao": guide(
    "A inércia cresce com o cubo da altura. Por isso uma viga em pé é muito mais rígida que a mesma peça deitada.",
    ["Escolha a forma e as medidas externas.", "Use a área para esforço normal.", "Use W para tensão de flexão e I para flecha.", "Use o raio de giração para esbeltez."],
    ["Trocar b por h.", "Usar o momento de inércia do eixo errado.", "Misturar cm⁴ com m⁴."],
  ),
  "/laboratorio/pilar": guide(
    "Na compressão centrada, concreto e aço dividem a carga. Na prática sempre há excentricidade, e o cálculo final precisa incluí-la.",
    ["Majore a carga por 1,4.", "Calcule a parcela resistida pelo concreto.", "Leve o restante ao aço e compare com os limites mínimo e máximo."],
    ["Tomar compressão centrada como dimensionamento final.", "Ignorar a esbeltez.", "Usar dimensão menor que 19 cm sem o coeficiente adicional."],
  ),
  "/laboratorio/flexao": guide(
    "O concreto comprimido e o aço tracionado formam um binário. Quanto maior a altura útil, menor a área de aço.",
    ["Majore o momento.", "Encontre a linha neutra x.", "Verifique x/d ≤ 0,45.", "Calcule As, compare com o mínimo e escolha as barras."],
    ["Usar h no lugar de d.", "Aceitar x/d alto e perder ductilidade.", "Escolher barras que não cabem na largura."],
  ),
  "/laboratorio/sapata": guide(
    "A sapata espalha a carga do pilar até o solo suportar. Balanços iguais deixam as armaduras parecidas nas duas direções.",
    ["Estime a área com 10% para o peso próprio.", "Defina A e B com balanços iguais.", "Adote a altura para sapata rígida.", "Confira a tensão com o peso real."],
    ["Usar carga de cálculo com tensão admissível.", "Adotar tensão do solo sem sondagem.", "Desprezar momentos na base do pilar."],
  ),
  "/laboratorio/arrimo": guide(
    "O solo empurra e o peso segura. A terra sobre a base ajuda na estabilidade, por isso alargar o lado do aterro costuma resolver.",
    ["Calcule o empuxo e seu braço.", "Some os pesos e momentos estabilizantes.", "Verifique tombamento, deslizamento e tensão na base."],
    ["Esquecer a drenagem.", "Contar com empuxo passivo de solo que pode ser escavado.", "Não verificar a ruptura global do talude."],
  ),
  "/laboratorio/traco": guide(
    "O traço indica proporções. O consumo por metro cúbico aparece quando se soma o volume real ocupado por cada material.",
    ["Informe o traço em massa.", "Defina a relação a/c pela durabilidade e resistência.", "Multiplique o consumo pelo volume e acrescente perdas."],
    ["Adicionar água para melhorar o lançamento.", "Não descontar a umidade da areia.", "Confundir traço em massa com traço em volume."],
  ),
  "/laboratorio/tubulacao": guide(
    "A perda de carga cresce quase com o quadrado da vazão e cai muito com o diâmetro. Um diâmetro comercial acima costuma resolver falta de pressão.",
    ["Defina a vazão de projeto.", "Use o diâmetro interno real.", "Some ao comprimento o equivalente das conexões.", "Desconte a perda da pressão disponível."],
    ["Usar o diâmetro nominal.", "Esquecer registros e curvas.", "Aceitar velocidades altas, que causam ruído e golpe de aríete."],
  ),
  "/laboratorio/conversor": guide(
    "Boa parte dos erros de cálculo é de unidade. Converta todos os dados para um único sistema antes de começar.",
    ["Escolha a grandeza.", "Defina origem e destino.", "Confira a ordem de grandeza do resultado."],
    ["Tratar kgf como kg.", "Converter cm² como se fosse cm.", "Arredondar no meio da conta."],
  ),
  "/laboratorio/formulario": guide(
    "Uma fórmula só vale dentro de suas hipóteses. Confira vínculo, tipo de carga e unidades antes de aplicar.",
    ["Busque pelo tema ou símbolo.", "Identifique as hipóteses.", "Confira as unidades e aplique."],
    ["Usar fórmula de viga biapoiada em viga contínua.", "Aplicar coeficiente de segurança duas vezes."],
  ),
  "/laboratorio/elementos": guide(
    "Compare o caminho da carga em cada elemento: laje leva à viga, viga leva ao pilar, pilar leva à fundação e a fundação ao solo.",
    ["Escolha o elemento e ajuste as medidas.", "Ative cargas e reações.", "Use Em corte para relacionar a armadura com a região tracionada."],
    ["Ler a armadura ilustrativa como projeto.", "Comparar elementos com cargas de unidades diferentes."],
  ),
  "/laboratorio/simulacao": guide(
    "A deformada mostra onde há tração. Observe como o momento e o cortante mudam quando a carga se move.",
    ["Escolha o carregamento.", "Mova a carga e acompanhe os diagramas.", "Anote a posição que gera o maior esforço."],
    ["Achar que o ponto de maior momento é sempre o meio do vão.", "Confundir escala ampliada com deslocamento real."],
  ),
  "/laboratorio/portico": guide(
    "Em um pórtico, viga e pilar trabalham juntos: a ligação rígida passa parte do momento da viga para o pilar. Mudar a rigidez de uma barra redistribui os esforços em todas.",
    ["Desenhe os pilares e depois as vigas.", "Confira os apoios e aplique as cargas.", "Veja em Tensões onde há tração.", "Compare o momento com o corte da seção.", "Mude uma seção e observe a redistribuição."],
    ["Ler a deformada ampliada como deslocamento real.", "Achar que concreto comprimido dentro do limite dispensa armadura.", "Esquecer que apoio móvel não segura força horizontal."],
  ),
  "/laboratorio/orcamento": guide(
    "Orçar é medir e multiplicar: cada peça vira volume de concreto, peso de aço e área de fôrma, e cada quantidade recebe um preço unitário.",
    ["Confira a estrutura no editor.", "Atualize os preços da sua região.", "Ajuste a perda e a taxa de aço.", "Veja qual material pesa mais no total.", "Mude uma seção no editor e compare o custo."],
    ["Esquecer a perda de material.", "Tomar custo de material como custo da obra.", "Usar taxa de aço genérica no orçamento executivo."],
  ),
  "/laboratorio/dinamica": guide(
    "Uma carga que varia no tempo pode causar mais esforço que a mesma carga parada. Tudo depende da relação entre o ritmo da carga e a frequência natural da estrutura.",
    ["Escolha a carga e observe a frequência natural.", "Compare o uso parado com o uso máximo.", "Aproxime a frequência da máquina da natural e veja a ressonância.", "Aumente o amortecimento e compare.", "Aplique a carga limite."],
    ["Dimensionar equipamento vibratório só pelo peso.", "Supor que mais massa sempre ajuda.", "Tomar o sismo sintético como espectro de norma."],
  ),
  "/laboratorio/editor": guide(
    "Uma malha regular distribui melhor as cargas. A área de influência de cada pilar vai até metade do vão vizinho.",
    ["Defina os eixos.", "Confira os vãos.", "Compare a carga entre pilares internos, de borda e de canto."],
    ["Deixar vãos muito diferentes lado a lado.", "Esquecer paredes, escadas e reservatório."],
  ),
};