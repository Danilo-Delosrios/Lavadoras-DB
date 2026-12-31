import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buscarClientes } from '../src/logica/clientes.js';

const lista = [{ nombre: 'María Gómez', celular: '300 111 2222' }, { nombre: 'Andrés Peña', celular: '3015550000' }];

test('busca por nombre sin tildes y por celular con o sin espacios', () => {
  assert.equal(buscarClientes(lista, 'maria gomez')[0].nombre, 'María Gómez');
  assert.equal(buscarClientes(lista, 'PENA')[0].nombre, 'Andrés Peña');
  assert.equal(buscarClientes(lista, '3001112222')[0].nombre, 'María Gómez');
  assert.equal(buscarClientes(lista, '').length, 2);
  assert.equal(buscarClientes(lista, 'zzz').length, 0);
});
