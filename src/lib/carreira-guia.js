// Guia profissional: legislação federal e resolução do Confea vigentes na consulta de dezembro de 2026.
export const ROADMAP = [
  { title: "1º e 2º anos", text: "Consolide cálculo, física e desenho. Participe de monitoria, equipe de competição ou iniciação científica." },
  { title: "3º ano", text: "Avance em estruturas, solos e hidráulica. Aprenda CAD, planilhas e uma ferramenta BIM. Procure o primeiro estágio." },
  { title: "4º ano", text: "Compare áreas na prática: tente ao menos um estágio em obra e outro em projeto. Comece um portfólio com memoriais e modelos." },
  { title: "5º ano", text: "Escolha o tema do TCC pela área desejada, reúna documentos do CREA e retome contatos de estágio." },
  { title: "Primeiros 3 anos de formado", text: "Busque mentoria e variedade de problemas. Registre toda atividade técnica com ART: ela forma seu acervo." },
  { title: "Depois disso", text: "Escolha entre especialização, mestrado, gestão ou empresa própria com base no que já praticou." },
];

export const GUIDE_SECTIONS = [
  {
    id: "estagio",
    title: "Estágio",
    intro: "O estágio é ato educativo supervisionado, regido pela Lei 11.788/2008, e não cria vínculo de emprego quando cumpre seus requisitos.",
    items: [
      "Jornada de até 6 horas por dia e 30 por semana para o ensino superior.",
      "Duração máxima de 2 anos na mesma empresa, exceto para pessoa com deficiência.",
      "Termo de compromisso entre estudante, empresa e instituição de ensino.",
      "Seguro contra acidentes pessoais e supervisor com formação ou experiência na área.",
      "Bolsa e auxílio-transporte obrigatórios no estágio não obrigatório.",
      "Recesso de 30 dias a cada ano, remunerado quando há bolsa.",
    ],
    source: { label: "Lei 11.788/2008", href: "https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2008/lei/l11788.htm" },
  },
  {
    id: "crea",
    title: "Registro no CREA",
    intro: "O diploma dá o título; o registro no Conselho Regional autoriza o exercício da profissão, conforme a Lei 5.194/1966.",
    items: [
      "Faça o pedido no CREA do estado onde você mora ou vai atuar.",
      "Tenha em mãos diploma ou certificado de conclusão, histórico escolar e documentos pessoais.",
      "Confira a lista de documentos e taxas no site do seu CREA, pois há variações entre estados.",
      "Para atuar em outro estado, solicite o visto no CREA local.",
      "Suas atribuições dependem da formação registrada. Consulte-as antes de aceitar um serviço.",
    ],
    source: { label: "Lei 5.194/1966", href: "https://www.planalto.gov.br/ccivil_03/leis/l5194.htm" },
  },
  {
    id: "art",
    title: "ART",
    intro: "A Anotação de Responsabilidade Técnica identifica o responsável por obra ou serviço. Ela vale para contrato escrito ou verbal.",
    items: [
      "ART de obra ou serviço: para cada contrato específico.",
      "ART múltipla: para serviços de rotina realizados no mês.",
      "ART de cargo ou função: para o vínculo técnico com uma empresa. Ela não substitui a ART da obra.",
      "Mantenha uma via no local da obra ou serviço.",
      "Dê baixa quando a atividade terminar. As ARTs formam o acervo técnico.",
    ],
    source: { label: "Resolução Confea 1.137/2023", href: "https://normativos.confea.org.br/Ementas/Visualizar?id=76099" },
  },
  {
    id: "piso",
    title: "Piso salarial",
    intro: "A Lei 4.950-A/1966 fixa o piso do engenheiro contratado pela CLT. Em 2022 o STF manteve o piso, mas congelou a base no salário mínimo daquele ano.",
    items: [
      "Jornada de 6 horas diárias: R$ 7.272.",
      "Jornada de 8 horas diárias: R$ 10.302.",
      "O piso não se aplica automaticamente a servidores públicos estatutários.",
      "Acordos coletivos podem definir valores maiores. Consulte o sindicato da sua região.",
    ],
    source: { label: "Lei 4.950-A/1966", href: "https://www.planalto.gov.br/ccivil_03/leis/l4950a.htm" },
  },
];