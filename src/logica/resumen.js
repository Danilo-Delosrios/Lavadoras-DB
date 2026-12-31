export function diaDe(ms) {
  const d = new Date(ms);
  const dos = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}

export function resumenDia(alquileres, fecha) {
  const servicios = alquileres.filter((a) => a.cobradoEn && diaDe(a.cobradoEn) === fecha)
    .sort((a, b) => a.cobradoEn - b.cobradoEn);
  const sumar = (lista) => lista.reduce((s, a) => s + a.valor, 0);
  const de = (forma) => sumar(servicios.filter((a) => a.formaPago === forma));
  return { total: sumar(servicios), efectivo: de('efectivo'), transferencia: de('transferencia'), servicios };
}
