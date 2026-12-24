// Lente do Liquid Glass: um mapa de deslocamento que curva o fundo só junto à borda.
const BEZEL = 20;
const STRENGTH = 30;
const NS = "http://www.w3.org/2000/svg";

/** Vermelho e verde guardam o desvio horizontal e vertical de cada pixel. */
function displacementMap(width, height, radius) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  const image = context.createImageData(width, height);
  const { data } = image;
  const halfW = width / 2;
  const halfH = height / 2;
  const bezel = Math.min(BEZEL, halfW, halfH);

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const px = x + 0.5 - halfW;
      const py = y + 0.5 - halfH;
      const qx = Math.abs(px) - (halfW - radius);
      const qy = Math.abs(py) - (halfH - radius);
      let nx = 0;
      let ny = 0;
      let inside;
      if (qx > 0 && qy > 0) {
        const corner = Math.hypot(qx, qy);
        inside = radius - corner;
        nx = (qx / corner) * Math.sign(px);
        ny = (qy / corner) * Math.sign(py);
      } else if (qx > qy) {
        inside = radius - qx;
        nx = Math.sign(px);
      } else {
        inside = radius - qy;
        ny = Math.sign(py);
      }
      // Perfil circular do vidro: quase plano no centro, muito inclinado na borda.
      const t = Math.min(1, Math.max(0, 1 - inside / bezel));
      const bend = 1 - Math.sqrt(1 - t * t);
      const i = (y * width + x) * 4;
      data[i] = 128 - nx * bend * 127;
      data[i + 1] = 128 - ny * bend * 127;
      data[i + 2] = 128;
      data[i + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

const node = (name, attributes) => {
  const element = document.createElementNS(NS, name);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  return element;
};

let counter = 0;

/** Liga a lente ao elemento e a refaz quando ele muda de tamanho. Devolve a limpeza. */
export function attachLens(element) {
  const id = `liquid-lens-${(counter += 1)}`;
  const svg = node("svg", { width: 0, height: 0, "aria-hidden": "true", style: "position:absolute" });
  document.body.append(svg);

  const draw = () => {
    const width = Math.round(element.offsetWidth);
    const height = Math.round(element.offsetHeight);
    if (!width || !height) return;
    const radius = Math.min(parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0, width / 2, height / 2);
    const box = { x: 0, y: 0, width, height };
    const filter = node("filter", { id, filterUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB", ...box });
    filter.append(
      node("feImage", { href: displacementMap(width, height, radius), result: "map", preserveAspectRatio: "none", ...box }),
      node("feDisplacementMap", { in: "SourceGraphic", in2: "map", scale: STRENGTH * 2, xChannelSelector: "R", yChannelSelector: "G" }),
    );
    svg.replaceChildren(filter);
    element.style.setProperty("--lens-filter", `url(#${id})`);
  };

  const observer = new ResizeObserver(draw);
  observer.observe(element);
  return () => {
    observer.disconnect();
    svg.remove();
    element.style.removeProperty("--lens-filter");
  };
}