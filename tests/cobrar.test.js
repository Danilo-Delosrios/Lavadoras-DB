import 'fake-indexeddb/auto';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirDB, cerrarDB, guardar, obtener, iniciarAlquiler, modificarAlquiler, detener, cobrar, editarAlquiler } from '../src/datos/db.js';
import { pausar } from '../src/logica/alquiler.js';
import { opcionesRedondeo } from '../src/logica/cobro.js';

const min = (n) => n * 60000;
let n = 0;
const crear = async () => {
  cerrarDB(); await abrirDB(`cobro-${++n}`);
  return iniciarAlquiler({ clienteId: 'c1', lavadoraId: 'lav-1', inicio: 0 });
};

test('al detener, el valor no sube mientras van por la lavadora', async () => {
  const { id } = await crear();
  await detener(id, min(145));
  const a = await cobrar(id, 'efectivo', min(200));
  assert.equal(a.fin, min(145));
  assert.equal(a.valor, 9300);
  assert.equal(a.cobradoEn, min(200));
});

test('cobrar dos veces guarda una sola vez', async () => {
  const { id } = await crear();
  await Promise.all([cobrar(id, 'efectivo', min(145)), cobrar(id, 'transferencia', min(300))]);
  const a = await obtener('alquileres', id);
  assert.equal(a.formaPago, 'efectivo');
  assert.equal(a.cobradoEn, min(145));
});

test('cobrar en pausa cierra la pausa', async () => {
  const { id } = await crear();
  await modificarAlquiler(id, (a) => pausar(a, min(145)));
  const a = await cobrar(id, 'efectivo', min(500));
  assert.equal(a.valor, 9300);
  assert.equal(a.pausas[0].hasta, min(500));
});

test('fin anterior al inicio se rechaza y no cambia nada', async () => {
  const { id } = await crear();
  await assert.rejects(editarAlquiler(id, { clienteId: 'c1', inicio: min(10), fin: min(5) }), /fin/);
  assert.equal((await obtener('alquileres', id)).inicio, 0);
});

test('editar un alquiler cobrado recalcula el valor y no cambia el día del cobro', async () => {
  const { id } = await crear();
  await cobrar(id, 'efectivo', min(145));
  const a = await editarAlquiler(id, { clienteId: 'c2', inicio: 0, fin: min(155) });
  assert.equal(a.valor, 10000);
  assert.equal(a.clienteId, 'c2');
  assert.equal(a.cobradoEn, min(145));
});

test('corregir un cobro viejo usa el precio de ese día', async () => {
  const { id } = await crear();
  await cobrar(id, 'efectivo', min(145));
  await guardar('config', { ...(await obtener('config', 'config')), valorHora: 5000 });
  const a = await editarAlquiler(id, { clienteId: 'c1', inicio: 0, fin: min(155) });
  assert.equal(a.valor, 10000);
});

test('se puede cobrar un valor redondeado y corregir solo el cliente lo conserva', async () => {
  const { id } = await crear();
  const a = await cobrar(id, 'efectivo', min(145), 8000);
  assert.equal(a.valor, 8000);
  assert.equal((await editarAlquiler(id, { clienteId: 'c2', inicio: 0, fin: min(145) })).valor, 8000);
  assert.equal((await editarAlquiler(id, { clienteId: 'c2', inicio: 0, fin: min(155) })).valor, 10000);
  assert.equal((await editarAlquiler(id, { clienteId: 'c2', inicio: 0, fin: min(155), valor: 9000 })).valor, 9000);
});

test('las opciones de redondeo respetan el mínimo', () => {
  const config = { valorHora: 4000, minimoHoras: 2 };
  assert.deepEqual(opcionesRedondeo(min(140), config).map((o) => o.valor), [9300, 8000, 10000, 12000]);
  assert.deepEqual(opcionesRedondeo(min(60), config).map((o) => o.valor), [8000]);
});
