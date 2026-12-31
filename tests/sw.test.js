import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

test('todos los archivos de la app quedan guardados para usar sin internet', () => {
  const sw = readFileSync('sw.js', 'utf8');
  const lista = [...sw.matchAll(/'\.\/([^']+)'/g)].map((m) => m[1]);
  const reales = ['src', 'assets'].flatMap((d) => readdirSync(d, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile()).map((f) => `${f.parentPath}/${f.name}`));
  for (const f of [...reales, 'index.html', 'styles.css', 'manifest.webmanifest']) assert.ok(lista.includes(f), f);
  for (const f of lista) assert.ok(existsSync(f), f);
});
