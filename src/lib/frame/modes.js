// Modos de visualização e como lê-los.
export const VIEW_MODES = [
  { id: "tensoes", label: "Tensões", hint: "Cada barra é pintada fibra a fibra. Laranja está tracionado; branco (preto no tema claro) está comprimido; vermelho passou da resistência." },
  { id: "deformada", label: "Deformada", hint: "A linha tracejada é a posição original. O deslocamento está ampliado para ficar visível." },
  { id: "M", label: "Momento", hint: "O diagrama aparece do lado tracionado da barra, em kN·m. É desse lado que a armadura principal trabalha." },
  { id: "V", label: "Cortante", hint: "Em kN. O momento é máximo onde o cortante passa por zero." },
  { id: "N", label: "Normal", hint: "Em kN. Valores negativos são compressão, típica dos pilares; positivos são tração." },
];