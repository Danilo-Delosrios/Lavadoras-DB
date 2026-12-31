import { diaDe, resumenDia } from './resumen.js';

export const nivel = (n) => (n === 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : 3);

// Fechas del mes en una cuadrícula que empieza en lunes (null = casilla vacía)
export function celdas(mes) {
  const [anio, m] = mes.split('-').map(Number);
  const vacias = (new Date(anio, m - 1, 1).getDay() + 6) % 7;
  const dias = new Date(anio, m, 0).getDate();
  return [...Array(vacias).fill(null), ...Array.from({ length: dias }, (_, i) => `${mes}-${String(i + 1).padStart(2, '0')}`)];
}

export function resumenMes(alquileres, mes) {
  const resumen = { total: 0, cantidad: 0, efectivo: 0, transferencia: 0, mejor: null, semana: Array(7).fill(0), porDia: {} };
  for (const fecha of celdas(mes).filter(Boolean)) {
    const r = resumenDia(alquileres, fecha);
    const n = r.servicios.length;
    if (!n) continue;
    resumen.porDia[fecha] = n;
    resumen.total += r.total;
    resumen.cantidad += n;
    resumen.efectivo += r.efectivo;
    resumen.transferencia += r.transferencia;
    resumen.semana[(new Date(`${fecha}T12:00`).getDay() + 6) % 7] += n;
    if (!resumen.mejor || r.total > resumen.mejor.total) resumen.mejor = { fecha, total: r.total };
  }
  return resumen;
}

export const mesDe = (ms) => diaDe(ms).slice(0, 7);
