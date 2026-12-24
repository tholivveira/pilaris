// Sinais aleatórios reproduzíveis, montados pela soma de ondas com o espectro desejado.
const TAU = 2 * Math.PI;

function generator(seed) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/** Soma de ondas entre f0 e f1 (Hz) com densidade `spectrum(f)`; variância igual a 1. */
function synthesize(spectrum, f0, f1, count, seed) {
  const random = generator(seed);
  const ratio = (f1 / f0) ** (1 / count);
  const waves = Array.from({ length: count }, (_, k) => {
    const low = f0 * ratio ** k;
    const f = low * ratio ** random();
    return { w: TAU * f, a: Math.sqrt(2 * spectrum(f) * low * (ratio - 1)), phase: TAU * random() };
  });
  const sigma = Math.sqrt(waves.reduce((sum, { a }) => sum + (a * a) / 2, 0));
  return (t) => waves.reduce((sum, { w, a, phase }) => sum + a * Math.sin(w * t + phase), 0) / sigma;
}

/** Ajusta o sinal para que o maior valor absoluto no intervalo seja 1. */
function normalize(signal, duration) {
  let peak = 0;
  for (let t = 0; t <= duration; t += 0.01) peak = Math.max(peak, Math.abs(signal(t)));
  return (t) => signal(t) / peak;
}

/** Rajada: espectro de Davenport; a pressão cresce com o quadrado da velocidade. */
export function gustSignal(turbulence, duration) {
  const davenport = (f) => {
    const x = (1200 * f) / 30;
    return (x * x) / (f * (1 + x * x) ** (4 / 3));
  };
  const wind = synthesize(davenport, 0.05, 8, 45, 4211);
  return normalize((t) => Math.min(1, t / 1.5) * Math.max(0, 1 + turbulence * wind(t)) ** 2, duration);
}

/** Sismo: espectro de Kanai-Tajimi, em que o solo filtra o tremor em torno da sua própria frequência. */
export function quakeSignal(soil, duration, seed) {
  const spectrum = (f) => {
    const r2 = (f / soil) ** 2;
    const damping = 4 * 0.6 ** 2 * r2;
    return ((1 + damping) / ((1 - r2) ** 2 + damping)) * (f ** 4 / (f ** 4 + 0.3 ** 4));
  };
  const shake = synthesize(spectrum, 0.2, 20, 60, seed);
  const envelope = (t) => (t < 2 ? (t / 2) ** 2 : t < 7 ? 1 : Math.exp(-0.5 * (t - 7)));
  return normalize((t) => envelope(t) * shake(t), duration);
}