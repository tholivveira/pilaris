// As fontes padrão do PDF só têm caracteres latinos: símbolos técnicos viram texto equivalente.
const SYMBOLS = {
  α: "alfa", β: "beta", γ: "gama", δ: "delta", ε: "epsilon", η: "eta", θ: "teta", λ: "lambda", μ: "µ", ν: "nu",
  π: "pi", ρ: "rho", σ: "sigma", τ: "tau", φ: "phi", ϕ: "phi", ψ: "psi", ω: "omega", Δ: "Delta", Σ: "Soma", Φ: "Phi",
  Ω: "Omega", "≤": "<=", "≥": ">=", "≠": "!=", "≈": "~", "≅": "~", "−": "-", "√": "raiz de ", "∞": "infinito",
  "→": "->", "⇒": "=>", "∑": "Soma", "∫": "integral de ", "′": "'", "″": '"', "⁴": "^4", "⁵": "^5", "⁶": "^6", "⁻": "^-",
};

export const pdfText = (value) =>
  [...String(value ?? "").normalize("NFC")]
    .map((char) => SYMBOLS[char] ?? (/[\n\u0020-\u007e\u00a0-\u00ff–—‘’“”•…€™]/.test(char) ? char : char.normalize("NFKD")))
    .join("")
    .replace(/[^\n\u0020-\u007e\u00a0-\u00ff–—‘’“”•…€™]/g, "");