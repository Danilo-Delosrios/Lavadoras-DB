import { calcularCobro } from '../logica/cobro.js';
import { tiempoCobrable, reanudar } from '../logica/alquiler.js';

const CONFIG = {
  id: 'config', valorHora: 4000, minimoHoras: 2, cortesiaMin: 5,
  horarioSemana: { desde: '07:00', hasta: '15:00' },
  horarioFinde: { desde: '07:00', hasta: '12:30' },
};
const TABLAS = { clientes: 'id', lavadoras: 'id', alquileres: 'id', oraciones: 'fecha', config: 'id', calles: 'id' };

let db = null;

export function abrirDB(nombre = 'lavadoras-db') {
  return new Promise((ok, error) => {
    const r = indexedDB.open(nombre, 2);
    r.onupgradeneeded = (ev) => {
      for (const [tabla, keyPath] of Object.entries(TABLAS)) if (!r.result.objectStoreNames.contains(tabla)) r.result.createObjectStore(tabla, { keyPath });
      if (ev.oldVersion) return;
      const t = r.transaction;
      t.objectStore('config').add(CONFIG);
      for (let numero = 1; numero <= 4; numero++) {
        t.objectStore('lavadoras').add({ id: `lav-${numero}`, numero, marca: '', kilos: null, activa: true });
      }
    };
    r.onsuccess = () => { db = r.result; db.onversionchange = () => db.close(); ok(db); };
    r.onerror = () => error(r.error);
  });
}

export function cerrarDB() {
  db?.close();
  db = null;
}

const pedir = (r) => new Promise((ok, error) => {
  r.onsuccess = () => ok(r.result);
  r.onerror = () => error(r.error);
});

// Resuelve solo cuando la transacción quedó escrita
const terminar = (t) => new Promise((ok, error) => {
  t.oncomplete = () => ok();
  t.onabort = () => error(t.error);
});

export async function guardar(tabla, obj) {
  const registro = TABLAS[tabla] === 'id' && !obj.id ? { ...obj, id: crypto.randomUUID() } : obj;
  const t = db.transaction(tabla, 'readwrite');
  t.objectStore(tabla).put(registro);
  await terminar(t);
  return registro;
}

export const obtener = (tabla, id) => pedir(db.transaction(tabla).objectStore(tabla).get(id));
export const listar = (tabla) => pedir(db.transaction(tabla).objectStore(tabla).getAll());

// La revisión y la escritura van en la misma transacción para no duplicar alquileres
export function iniciarAlquiler({ clienteId, lavadoraId, inicio }) {
  return new Promise((ok, error) => {
    const nuevo = {
      id: crypto.randomUUID(), clienteId, lavadoraId, inicio,
      fin: null, pausas: [], valor: null, formaPago: null, cobradoEn: null,
    };
    let motivo = null;
    const t = db.transaction(['alquileres', 'lavadoras'], 'readwrite');
    t.objectStore('lavadoras').get(lavadoraId).onsuccess = (e) => {
      if (!e.target.result?.activa) {
        motivo = new Error('La lavadora no está disponible');
        return;
      }
      t.objectStore('alquileres').getAll().onsuccess = (ev) => {
        if (ev.target.result.some((a) => a.lavadoraId === lavadoraId && !a.cobradoEn)) {
          motivo = new Error('La lavadora está ocupada');
          return;
        }
        if (ev.target.result.some((a) => a.clienteId === clienteId && !a.cobradoEn)) {
          motivo = new Error('Ese cliente ya tiene una lavadora');
          return;
        }
        t.objectStore('alquileres').add(nuevo);
      };
    };
    t.oncomplete = () => (motivo ? error(motivo) : ok(nuevo));
    t.onabort = () => error(t.error);
  });
}

// Lee y escribe el alquiler en una sola transacción
export function modificarAlquiler(id, cambiar) {
  return new Promise((ok, error) => {
    let resultado = null;
    let motivo = null;
    const t = db.transaction(['alquileres', 'config'], 'readwrite');
    t.objectStore('config').get('config').onsuccess = (c) => {
      t.objectStore('alquileres').get(id).onsuccess = (e) => {
        try {
          if (!e.target.result) throw new Error('El alquiler no existe');
          resultado = cambiar(e.target.result, c.target.result);
          t.objectStore('alquileres').put(resultado);
        } catch (fallo) {
          motivo = fallo;
          t.abort();
        }
      };
    };
    t.oncomplete = () => ok(resultado);
    t.onabort = () => error(motivo ?? t.error);
  });
}

export const detener = (id, ahora) =>
  modificarAlquiler(id, (a) => (a.cobradoEn || a.fin ? a : { ...a, fin: ahora }));

export const cobrar = (id, formaPago, ahora, valor) => modificarAlquiler(id, (a, config) => {
  if (a.cobradoEn) return a;
  const cerrado = { ...reanudar(a, a.fin ?? ahora), fin: a.fin ?? ahora };
  const { valorHora, minimoHoras, cortesiaMin } = config;
  return { ...cerrado, tarifa: { valorHora, minimoHoras, cortesiaMin }, formaPago, cobradoEn: ahora, valor: valor ?? calcularCobro(tiempoCobrable(cerrado, ahora, config), config) };
});

export const editarAlquiler = (id, { clienteId, inicio, fin, valor }) => modificarAlquiler(id, (a, config) => {
  if (fin !== null && fin <= inicio) throw new Error('La hora de fin debe ser posterior a la de inicio');
  if (a.cobradoEn && fin === null) throw new Error('Un alquiler cobrado necesita hora de fin');
  const tope = fin ?? Infinity;
  // Las pausas que quedan fuera del nuevo horario se recortan
  const pausas = a.pausas
    .map((p) => ({ desde: Math.max(p.desde, inicio), hasta: p.hasta === null ? (fin ?? null) : Math.min(p.hasta, tope) }))
    .filter((p) => p.hasta === null ? p.desde < tope : p.hasta > p.desde);
  const editado = { ...a, clienteId, inicio, fin, pausas };
  const tarifa = a.tarifa ?? config;
  // si las horas no cambian, se respeta lo que se cobró (pudo ser redondeado)
  if (a.cobradoEn && (inicio !== a.inicio || fin !== a.fin)) editado.valor = calcularCobro(tiempoCobrable(editado, fin, tarifa), tarifa);
  if (a.cobradoEn && valor !== undefined) editado.valor = valor;
  return editado;
});

export const NOMBRES = Object.keys(TABLAS);

// Borra y escribe todo en una sola transacción: o entra la copia completa o no cambia nada
export function reemplazarTodo(datos) {
  return new Promise((ok, error) => {
    const t = db.transaction(NOMBRES, 'readwrite');
    t.oncomplete = () => ok();
    t.onabort = () => error(t.error);
    try {
      for (const tabla of NOMBRES) {
        const almacen = t.objectStore(tabla);
        almacen.clear();
        for (const registro of datos[tabla]) almacen.put(registro);
      }
    } catch (fallo) {
      t.abort();
      error(fallo);
    }
  });
}

export const claveDe = (tabla) => TABLAS[tabla];

// sinCobrar: la revisión va en la misma transacción para no borrar un cobro por error
function borrar(id, sinCobrar) {
  return new Promise((ok, error) => {
    let motivo = null;
    const t = db.transaction('alquileres', 'readwrite');
    const almacen = t.objectStore('alquileres');
    almacen.get(id).onsuccess = (e) => {
      if (sinCobrar && e.target.result?.cobradoEn) motivo = new Error('Ese alquiler ya fue cobrado');
      else almacen.delete(id);
    };
    t.oncomplete = () => (motivo ? error(motivo) : ok());
    t.onabort = () => error(t.error);
  });
}
export const cancelarAlquiler = (id) => borrar(id, true);
export const eliminarAlquiler = (id) => borrar(id, false);
