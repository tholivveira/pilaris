import { useRouterState } from "@tanstack/react-router";
import {
  Activity,
  ArrowLeftRight,
  Box,
  Building2,
  Calculator,
  CalendarDays,
  Compass,
  Droplets,
  FileCheck2,
  FlaskConical,
  GraduationCap,
  Grid3x3,
  Home,
  Layers,
  Library,
  MessageCircle,
  Mountain,
  MoveRight,
  NotebookPen,
  Package,
  PenTool,
  Route,
  Ruler,
  Sigma,
  Square,
  UserRound,
  LayoutGrid,
  Waves,
} from "lucide-react";

export const LAB_GROUPS = [
  {
    title: "Modelos e simulação",
    tools: [
      { to: "/laboratorio/elementos", label: "Elementos 3D", hint: "Sete elementos em escala real, do pilar ao arrimo", icon: Box },
      { to: "/laboratorio/simulacao", label: "Simulações de carregamento", hint: "Deformada, momento e cortante ao vivo", icon: Activity },
      { to: "/laboratorio/portico", label: "Editor de estruturas", hint: "Desenhe vigas e pilares com tensões ao vivo", icon: PenTool },
      { to: "/laboratorio/dinamica", label: "Cargas dinâmicas", hint: "Impacto, vento, sismo e carga limite", icon: Waves },
      { to: "/laboratorio/orcamento", label: "Orçamento de materiais", hint: "Custo das vigas e pilares que você desenhou", icon: Calculator },
      { to: "/laboratorio/editor", label: "Planta de pilares", hint: "Planta por eixos, carga por pilar", icon: LayoutGrid },
    ],
  },
  {
    title: "Calculadoras",
    tools: [
      { to: "/laboratorio/viga", label: "Viga biapoiada", hint: "Reações, cortante, momento e flecha", icon: Ruler },
      { to: "/laboratorio/balanco", label: "Viga em balanço", hint: "Momento no engaste e flecha na ponta", icon: MoveRight },
      { to: "/laboratorio/secao", label: "Seção transversal", hint: "Área, inércia, módulo e raio de giração", icon: Square },
      { to: "/laboratorio/pilar", label: "Pilar de concreto", hint: "Armadura sob compressão centrada", icon: Building2 },
      { to: "/laboratorio/flexao", label: "Armadura de flexão", hint: "Área de aço e opções de barras em vigas", icon: Grid3x3 },
    ],
  },
  {
    title: "Solos, materiais e hidráulica",
    tools: [
      { to: "/laboratorio/sapata", label: "Sapata isolada", hint: "Dimensões em planta, altura e tensão no solo", icon: Layers },
      { to: "/laboratorio/arrimo", label: "Muro de arrimo", hint: "Empuxo, tombamento e deslizamento", icon: Mountain },
      { to: "/laboratorio/traco", label: "Traço de concreto", hint: "Consumo de cimento, agregados e água", icon: Package },
      { to: "/laboratorio/tubulacao", label: "Perda de carga", hint: "Velocidade e perda em tubos sob pressão", icon: Droplets },
    ],
  },
  {
    title: "Consulta rápida",
    tools: [
      { to: "/laboratorio/conversor", label: "Conversor de unidades", hint: "Força, tensão, momento, carga e mais", icon: ArrowLeftRight },
      { to: "/laboratorio/formulario", label: "Formulário", hint: "Fórmulas de vigas, tensões e NBR", icon: Sigma },
    ],
  },
];

export const LAB_TOOLS = LAB_GROUPS.flatMap((group) => group.tools);

export const MODULES = [
  { to: "/", label: "Início", icon: Home, tab: true },
  {
    to: "/cursos",
    label: "Cursos",
    icon: GraduationCap,
    tab: true,
    children: [
      { to: "/cursos", label: "Trilhas", icon: Route },
      { to: "/cursos/simulados", label: "Simulados", icon: FileCheck2 },
    ],
  },
  { to: "/laboratorio", label: "Laboratório", icon: FlaskConical, tab: true, children: LAB_TOOLS },
  { to: "/biblioteca", label: "Biblioteca", icon: Library, tab: true },
  { to: "/cronograma", label: "Cronograma", icon: CalendarDays },
  { to: "/anotacoes", label: "Anotações", icon: NotebookPen },
  { to: "/tutor", label: "Tutor IA", icon: MessageCircle },
  {
    to: "/carreira",
    label: "Carreira",
    icon: Compass,
    children: [
      { to: "/carreira", label: "Áreas de atuação" },
      { to: "/carreira/comparar", label: "Painel comparativo" },
      { to: "/carreira/guia", label: "Estágio, CREA e ART" },
    ],
  },
  { to: "/perfil", label: "Perfil", icon: UserRound, tab: true },
];

export const TAB_MODULES = MODULES.filter((item) => item.tab);

export function useActivePath() {
  return useRouterState({ select: (state) => state.location.pathname });
}

/** Mantém o módulo ativo também nas telas internas (ex.: /biblioteca/:id). */
export function isNavActive(pathname, to) {
  return pathname === to || (to !== "/" && pathname.startsWith(`${to}/`));
}

/** Entre os subitens, vale o endereço mais específico. */
export function activeChildPath(children, pathname) {
  return children
    .map((child) => child.to)
    .filter((to) => isNavActive(pathname, to))
    .sort((a, b) => b.length - a.length)[0];
}