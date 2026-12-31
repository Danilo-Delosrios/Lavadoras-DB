import 'fake-indexeddb/auto';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirDB, cerrarDB, guardar, listar } from '../src/datos/db.js';
import { exportar, importar } from '../src/datos/copia.js';
import { resumenDia, diaDe } from '../src/logica/resumen.js';

const t = (d, h, m = 0) => new Date(2027, 0, d, h, m).getTime();
let n = 0;
const limpia = async () => { cerrarDB(); await abrirDB(`dia-${++n}`); };

test('el día se toma de la fecha de cobro, no del inicio', () => {
  const lista = [
    { inicio: t(12, 22), cobradoEn: t(13, 0, 10), valor: 9300, formaPago: 'efectivo' },
    { inicio: t(13, 9), cobradoEn: t(13, 12), valor: 8000, formaPago: 'transferencia' },
    { inicio: t(13, 10), cobradoEn: null, valor: null },
  ];
  const r = resumenDia(lista, '2027-01-13');
  assert.deepEqual([r.total, r.efectivo, r.transferencia, r.servicios.length], [17300, 9300, 8000, 2]);
  assert.equal(resumenDia(lista, '2027-01-12').total, 0);
  assert.equal(diaDe(t(13, 23, 59)), '2027-01-13');
});

test('exportar e importar conserva todo', async () => {
  await limpia();
  await guardar('clientes', { id: 'c1', nombre: 'Ana' });
  await guardar('oraciones', { fecha: '2027-01-13', texto: 'Gracias' });
  const copia = await exportar();
  await limpia();
  await importar(copia);
  assert.equal((await listar('clientes'))[0].nombre, 'Ana');
  assert.equal((await listar('oraciones'))[0].texto, 'Gracias');
  assert.equal((await listar('lavadoras')).length, 4);
});

test('una copia dañada no cambia nada', async () => {
  await limpia();
  await guardar('clientes', { id: 'c1', nombre: 'Ana' });
  const buena = JSON.parse(await exportar());
  const sinId = structuredClone(buena);
  sinId.datos.clientes = [{ nombre: 'sin id' }];
  const sinTabla = structuredClone(buena);
  delete sinTabla.datos.alquileres;
  for (const mala of ['{', '{}', 'null', JSON.stringify(sinId), JSON.stringify(sinTabla)]) {
    await assert.rejects(importar(mala), /copia/);
  }
  assert.equal((await listar('clientes'))[0].nombre, 'Ana');
});
