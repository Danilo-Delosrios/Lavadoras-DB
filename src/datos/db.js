const CONFIG = {
  id: 'config', valorHora: 4000, minimoHoras: 2, cortesiaMin: 5,
  horarioSemana: { desde: '07:00', hasta: '15:00' },
  horarioFinde: { desde: '07:00', hasta: '12:30' },
};
const TABLAS = { clientes: 'id', lavadoras: 'id', alquileres: 'id', oraciones: 'fecha', config: 'id' };

let db = null;

export function abrirDB(nombre = 'lavadoras-db') {
  return new Promise((ok, error) => {
    const r = indexedDB.open(nombre, 1);
    r.onupgradeneeded = () => {
      for (const [tabla, keyPath] of Object.entries(TABLAS)) r.result.createObjectStore(tabla, { keyPath });
      const t = r.transaction;
      t.objectStore('config').add(CONFIG);
      for (let numero = 1; numero <= 4; numero++) {
        t.objectStore('lavadoras').add({ id: `lav-${numero}`, numero, marca: '', kilos: null, activa: true });
      }
    };
    r.onsuccess = () => { db = r.result; ok(db); };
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
        t.objectStore('alquileres').add(nuevo);
      };
    };
    t.oncomplete = () => (motivo ? error(motivo) : ok(nuevo));
    t.onabort = () => error(t.error);
  });
}
