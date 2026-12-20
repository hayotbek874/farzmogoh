import { test } from 'node:test';
import assert from 'node:assert/strict';
import engine from '../src/check.js';
import data from '../src/catalog.js';

// F01–F09 uchun kutilgan takrorlar katalogdan mustaqil yozilgan.
const shared = {
  paracetamol: ['tera', 'sitra', 'para', 'ferv', 'ibuk'],
  pheniramine: ['tera', 'ferv'],
  ibuprofen: ['ibu', 'nuro', 'ibuk'],
  loratadine: ['klar', 'lora']
};
const ids = Object.keys(data.catalog);
const item = (productId, personId = 1, quantity = 1) => ({ productId, personId, quantity });
const check = (...rows) => engine.checkBasket(rows, data.catalog);

test('Savatdagi 117 holat va to‘rtta umumiy faol modda', () => {
  let pairs = 0;
  let repeated = 0;
  for (const [i, a] of ids.entries()) {
    assert.deepEqual(check(item(a, 1, 2)), { matches: [], unknownIds: [] });
    for (const b of ids.slice(i + 1)) {
      const pair = [item(a), item(b)];
      const expected = Object.keys(shared)
        .filter(key => shared[key].includes(a) && shared[key].includes(b))
        .sort();
      const one = check(...pair);
      const two = check(item(a), item(b, 2));
      const unknown = check(...pair, item('unknown'));
      assert.deepEqual(one.matches.map(m => m.ingredientId).sort(), expected, a + ' / ' + b);
      assert.deepEqual(one.unknownIds, []);
      assert.deepEqual(two, { matches: [], unknownIds: [] });
      assert.deepEqual(unknown, { matches: one.matches, unknownIds: ['unknown'] });
      pairs++;
      if (expected.length) repeated++;
    }
  }
  assert.equal(pairs, 36);
  assert.equal(repeated, 14);
  assert.equal(ids.length + 3 * pairs, 117);
});

test('Har ikki kishi uchun barcha 512 × 512 xil savat', () => {
  assert.equal(ids.length, 9, 'Bu sinov F01–F09 namunalari uchun tuzilgan');
  // Har bir bit bitta mahsulotni bildiradi. Kutilgan guruhlarni mustaqil jadvaldan olamiz.
  const variants = Array.from({length: 2 ** ids.length}, (_, mask) => {
    const chosen = ids.filter((_, i) => mask & (1 << i));
    const groups = [];
    for (const [key, products] of Object.entries(shared)) {
      const common = products.filter(id => chosen.includes(id));
      if (common.length > 1) groups.push([key, common.sort().join(',')]);
    }
    return {chosen, groups};
  });
  const forPerson = person => variants.map(({chosen,groups}) => ({
    rows: chosen.map(id => item(id, person)),
    expected: groups.map(([key, products]) => [person, key, products].join('/'))
  }));
  const second = forPerson(2);
  for (const a of forPerson(1)) {
    for (const b of second) {
      const {matches,unknownIds} = check(...a.rows, ...b.rows);
      const actual = matches.map(m => [m.personId, m.ingredientId, m.productIds.sort().join(',')].join('/'));
      assert.equal(unknownIds.length, 0);
      assert.equal(actual.sort().join('|'), [...a.expected, ...b.expected].sort().join('|'));
    }
  }
});
