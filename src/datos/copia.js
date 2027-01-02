import { listar, reemplazarTodo, claveDe, NOMBRES } from './db.js';

export async function exportar() {
  const datos = {};
  for (const tabla of NOMBRES) datos[tabla] = await listar(tabla);
  return JSON.stringify({ app: 'lavadoras-db', version: 1, datos });
}

export function leerCopia(json) {
  const fallo = new Error('El archivo no es una copia válida');
  let copia;
  try { copia = JSON.parse(json); } catch { throw fallo; }
  if (copia?.datos) copia.datos.calles ??= []; // copias anteriores a las calles
  const valida = copia?.app === 'lavadoras-db' && copia.version === 1
    && NOMBRES.every((t) => Array.isArray(copia.datos?.[t]) && copia.datos[t].every((r) => r?.[claveDe(t)]))
    && Number.isFinite(copia.datos.config.find((c) => c.id === 'config')?.valorHora);
  if (!valida) throw fallo;
  return copia.datos;
}

export async function importar(json) {
  await reemplazarTodo(leerCopia(json));
}
