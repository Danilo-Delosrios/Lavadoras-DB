const dos = (n) => String(n).padStart(2, '0');

export function reloj(ms) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 3600)}:${dos(Math.floor(s / 60) % 60)}:${dos(s % 60)}`;
}

export const nombreDe = (lavadora) => lavadora?.nombre || `Lavadora ${lavadora?.numero ?? ''}`.trim();
