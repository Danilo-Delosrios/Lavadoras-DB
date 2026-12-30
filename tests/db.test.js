import 'fake-indexeddb/auto';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirDB, cerrarDB, guardar, obtener, listar, iniciarAlquiler } from '../src/datos/db.js';

let n = 0;
const limpia = async () => { cerrarDB(); const nombre = `prueba-${++n}`; await abrirDB(nombre); return nombre; };
const datos = (lavadoraId = 'lav-1') => ({ clienteId: 'c1', lavadoraId, inicio: 1000 });

test('la primera apertura crea 4 lavadoras y la configuración, sin duplicar', async () => {
  const nombre = await limpia();
  cerrarDB(); await abrirDB(nombre);
  assert.deepEqual((await listar('lavadoras')).map((l) => l.numero), [1, 2, 3, 4]);
  const c = await obtener('config', 'config');
  assert.equal(c.valorHora, 4000);
  assert.equal(c.horarioSemana.hasta, '15:00');
});

test('lo guardado persiste al reabrir', async () => {
  const nombre = await limpia();
  const { id } = await guardar('clientes', { nombre: 'Ana', direccion: 'Calle 1', celular: '300' });
  cerrarDB(); await abrirDB(nombre);
  assert.equal((await obtener('clientes', id)).nombre, 'Ana');
});

test('rechaza una lavadora ocupada', async () => {
  await limpia();
  await iniciarAlquiler(datos());
  await assert.rejects(iniciarAlquiler(datos()), /ocupada/);
  assert.equal((await listar('alquileres')).length, 1);
});

test('dos toques seguidos en Iniciar crean un solo alquiler', async () => {
  await limpia();
  const r = await Promise.allSettled([iniciarAlquiler(datos()), iniciarAlquiler(datos())]);
  assert.deepEqual(r.map((x) => x.status).sort(), ['fulfilled', 'rejected']);
  assert.equal((await listar('alquileres')).length, 1);
});

test('después de cobrar, la lavadora queda libre', async () => {
  await limpia();
  const a = await iniciarAlquiler(datos());
  await guardar('alquileres', { ...a, fin: 2000, cobradoEn: 2000 });
  await iniciarAlquiler(datos());
  assert.equal((await listar('alquileres')).length, 2);
});

test('rechaza una lavadora que no existe', async () => {
  await limpia();
  await assert.rejects(iniciarAlquiler(datos('lav-9')), /no está disponible/);
});
