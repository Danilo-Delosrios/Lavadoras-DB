const HORA = 3600000;

export function calcularCobro(ms, { valorHora, minimoHoras }) {
  const horas = Math.max(ms / HORA, minimoHoras);
  return Math.round((horas * valorHora) / 100) * 100;
}

// El valor exacto primero; luego el tiempo redondeado a media hora y a hora completa
export function opcionesRedondeo(ms, config) {
  const media = HORA / 2;
  const tiempos = [ms, Math.floor(ms / media) * media, Math.ceil(ms / media) * media, Math.ceil(ms / HORA) * HORA];
  const opciones = tiempos.map((t) => ({ ms: t, valor: calcularCobro(t, config) }));
  return opciones.filter((o, i) => opciones.findIndex((x) => x.valor === o.valor) === i);
}
