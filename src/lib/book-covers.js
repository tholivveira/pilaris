// Acabamentos de capa, usados na estante (CSS 3D) e no livro interativo.
const COVERS = {
  noir: { from: "#1d1d21", to: "#050506", ink: "#ffffff" },
  graphite: { from: "#3a3a42", to: "#151517", ink: "#ffffff" },
  steel: { from: "#6d6d75", to: "#2b2b30", ink: "#ffffff" },
  paper: { from: "#fbfaf7", to: "#e4e1da", ink: "#15151a" },
  sand: { from: "#ece6d9", to: "#cec4b0", ink: "#1b1b1e" },
};

export const coverOf = (style) => COVERS[style] ?? COVERS.noir;