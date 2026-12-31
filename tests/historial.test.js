import 'fake-indexeddb/auto';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirDB, listar, iniciarAlquiler, cobrar, cancelarAlquiler, eliminarAlquiler } from '../src/datos/db.js';
import { nivel, celdas, resumenMes } from '../src/logica/estadisticas.js';

const t = (dia, h = 10) => new Date(2027, 0, dia, h).getTime();
const cobro = (dia, valor, formaPago = 'efectivo') => ({ cobradoEn: t(dia), valor, formaPago });

test('color según la cantidad de alquileres', () => {
  assert.deepEqual([0, 1, 2, 3, 5, 6, 20].map(nivel), [0, 1, 1, 2, 2, 3, 3]);
});

test('el mes empieza en lunes: enero de 2027 comienza un viernes', () => {
  const c = celdas('2027-01');
  assert.deepEqual(c.slice(0, 5), [null, null, null, null, '2027-01-01']);
  assert.equal(c.filter(Boolean).length, 31);
});

test('resumen del mes: totales, mejor día y días de la semana', () => {
  const r = resumenMes([cobro(4, 8000), cobro(4, 9000, 'transferencia'), cobro(5, 12000),
    { cobradoEn: null }, { cobradoEn: new Date(2027, 1, 1).getTime(), valor: 8000 }], '2027-01');
  assert.deepEqual([r.total, r.cantidad, r.efectivo, r.transferencia], [29000, 3, 20000, 9000]);
  assert.deepEqual(r.mejor, { fecha: '2027-01-04', total: 17000 });
  assert.deepEqual(r.semana, [2, 1, 0, 0, 0, 0, 0]);
});

test('cancelar libera la lavadora y no borra lo ya cobrado', async () => {
  await abrirDB('historial');
  const datos = { clienteId: 'c1', lavadoraId: 'lav-1', inicio: 0 };
  const a = await iniciarAlquiler(datos);
  await cancelarAlquiler(a.id);
  const b = await iniciarAlquiler(datos);
  await cobrar(b.id, 'efectivo', 9000000);
  await assert.rejects(cancelarAlquiler(b.id), /cobrado/);
  assert.equal((await listar('alquileres')).length, 1);
  await eliminarAlquiler(b.id);
  assert.equal((await listar('alquileres')).length, 0);
});
