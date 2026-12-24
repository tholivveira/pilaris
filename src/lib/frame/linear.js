// Álgebra para matrizes simétricas guardadas por linhas, com perfil (skyline).
export const zeros = (n) => Array.from({ length: n }, () => new Float64Array(n));

/** Fatoração de Cholesky; devolve null quando a matriz é singular (estrutura hipostática). */
export function factor(matrix) {
  const n = matrix.length;
  const L = [];
  const first = new Int32Array(n);

  for (let i = 0; i < n; i += 1) {
    const source = matrix[i];
    const row = Float64Array.from(source);
    let start = 0;
    while (start < i && source[start] === 0) start += 1;
    first[i] = start;

    for (let j = start; j <= i; j += 1) {
      let sum = source[j];
      const other = j === i ? row : L[j];
      for (let k = Math.max(start, first[j]); k < j; k += 1) sum -= row[k] * other[k];
      if (j < i) row[j] = sum / other[j];
      else {
        if (!(sum > 1e-10 * Math.abs(source[i]))) return null;
        row[i] = Math.sqrt(sum);
      }
    }
    L.push(row);
  }
  return { L, first };
}

export function solve({ L, first }, rhs) {
  const n = L.length;
  const x = Float64Array.from(rhs);
  for (let i = 0; i < n; i += 1) {
    const row = L[i];
    let sum = x[i];
    for (let k = first[i]; k < i; k += 1) sum -= row[k] * x[k];
    x[i] = sum / row[i];
  }
  for (let i = n - 1; i >= 0; i -= 1) {
    const row = L[i];
    x[i] /= row[i];
    for (let k = first[i]; k < i; k += 1) x[k] -= row[k] * x[i];
  }
  return x;
}

/** Produto matriz-vetor que percorre só os termos não nulos. */
export function sparse(matrix) {
  const rows = matrix.map((row) => {
    const index = [];
    row.forEach((value, j) => value !== 0 && index.push(j));
    return { index, value: index.map((j) => row[j]) };
  });
  return (x) => {
    const out = new Float64Array(rows.length);
    rows.forEach(({ index, value }, i) => {
      let sum = 0;
      for (let k = 0; k < index.length; k += 1) sum += value[k] * x[index[k]];
      out[i] = sum;
    });
    return out;
  };
}