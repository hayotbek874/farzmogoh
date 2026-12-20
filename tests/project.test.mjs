import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { Script } from 'node:vm';
import data from '../src/catalog.js';

const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');

test('Barcha mahalliy havolalar va mahsulot rasmlari mavjud', () => {
  const paths = [
    ...Array.from(read('kassa.html').matchAll(/(?:href|src)="([^"]+)"/g), m => m[1]),
    ...Array.from(read('README.md').matchAll(/\]\(([^)]+)\)/g), m => m[1]),
    ...Object.keys(data.catalog).map(id => 'assets/' + id + '.svg'),
    'assets/Manrope.ttf'
  ];
  // Windows tizimida ham nomlarning katta-kichik harflarini tekshiramiz.
  for (const path of paths) {
    if (path.startsWith('https://')) continue;
    const file = new URL(path, root);
    assert.ok(readdirSync(new URL('.', file)).includes(path.split('/').at(-1)), path);
  }
});

test('Brauzer skriptlari tartibi, katalog va sahifadagi belgilar', () => {
  const html = read('kassa.html');
  const tags = html.matchAll(/<script src="([^"]+)" defer>/g);
  const files = Array.from(tags, m => m[1]);
  const app = files.pop();
  assert.equal(app, 'src/app.js');
  new Script(read(app));
  const libraries = files.map(read).join('\n');
  const { FarmCatalog, FarmCheck, glyphs } = new Script(
    libraries + '\n;({ FarmCatalog, FarmCheck, glyphs })'
  ).runInNewContext();
  assert.deepEqual(Object.keys(FarmCatalog.catalog), Object.keys(data.catalog));
  assert.equal(typeof FarmCheck.checkBasket, 'function');
  for (const [, name] of html.matchAll(/data-icon="(\w+)"/g)) {
    assert.ok(glyphs[name], name);
  }
});
