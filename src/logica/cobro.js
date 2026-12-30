const HORA = 3600000;

export function calcularCobro(ms, { valorHora, minimoHoras }) {
  const horas = Math.max(ms / HORA, minimoHoras);
  return Math.round((horas * valorHora) / 100) * 100;
}
