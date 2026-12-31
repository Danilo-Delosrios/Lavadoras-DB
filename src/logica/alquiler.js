const enPausa = (a) => a.pausas.some((p) => p.hasta === null);

export function tiempoCobrable(alquiler, ahora, { cortesiaMin }) {
  const fin = alquiler.fin ?? ahora;
  const pausado = alquiler.pausas.reduce((s, p) => s + ((p.hasta ?? fin) - p.desde), 0);
  return Math.max(0, fin - alquiler.inicio - pausado - cortesiaMin * 60000);
}

export function pausar(a, ahora) {
  if (enPausa(a)) return a;
  return { ...a, pausas: [...a.pausas, { desde: ahora, hasta: null }] };
}

export function reanudar(a, ahora) {
  return { ...a, pausas: a.pausas.map((p) => (p.hasta === null ? { ...p, hasta: ahora } : p)) };
}

export function reiniciar(a, ahora) {
  if (!enPausa(a)) return a;
  return { ...a, inicio: ahora, pausas: [{ desde: ahora, hasta: null }] };
}

export function estadoLavadora(lavadora, alquileres, ahora, config) {
  const a = alquileres.find((x) => x.lavadoraId === lavadora.id && !x.cobradoEn);
  if (!a) return { estado: 'libre', progreso: 0, ms: 0, alquiler: null };
  const ms = tiempoCobrable(a, ahora, config);
  const progreso = Math.min(100, Math.round((ms / (config.minimoHoras * 3600000)) * 100));
  return { estado: a.fin ? 'por cobrar' : enPausa(a) ? 'pausa' : 'en uso', progreso, ms, alquiler: a };
}
