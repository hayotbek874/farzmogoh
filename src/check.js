const FarmCheck = (() => {
  const positive = n => Number.isFinite(n) && n > 0;
  const validCount = n => Number.isSafeInteger(n) && n > 0;
  // Guruh va faol modda bo‘yicha alohida mahsulotlar sonini solishtiramiz.
  function checkBasket(rows, catalog) {
    const people = new Map();
    const unknown = new Set();
    for (const {productId,personId,quantity} of rows) {
      if (!validCount(quantity)) continue;
      const entries = Object.entries(catalog[productId]?.ingredients ?? {});
      if (!entries.length) {
        unknown.add(productId);
        continue;
      }
      if (!people.has(personId)) people.set(personId, new Map());
      const groups = people.get(personId);
      for (const [key, mg] of entries) {
        if (!positive(mg)) {
          unknown.add(productId);
          continue;
        }
        if (!groups.has(key)) groups.set(key,new Set());
        groups.get(key).add(productId);
      }
    }
    const matches = [];
    for (const [personId,groups] of people) {
      for (const [ingredientId,ids] of groups) {
        if (ids.size>1) matches.push({personId,ingredientId,productIds:[...ids]});
      }
    }
    return { matches, unknownIds: [...unknown] };
  }

  // Ikki noma’lum qadoq bir xil mahsulot ekanini bilmaymiz.
  function mergeRows(rows) {
    const result = [];
    for (const row of rows) {
      if (!validCount(row.quantity)) continue;
      const prev = row.productId !== 'unknown' &&
        result.find(x => x.personId === row.personId && x.productId === row.productId);
      if (prev) prev.quantity += row.quantity;
      else result.push({...row});
    }
    return result;
  }

  function setItem(rows, item, patch) {
    return mergeRows(rows.map(row => row === item ? {...row, ...patch} : row));
  }

  function addItem(rows, productId, personId = 1) {
    return mergeRows([...rows, { productId, personId, quantity: 1 }]);
  }

  function productCode(catalog, query) {
    const code = query.trim().toUpperCase();
    if (code === 'F00') return 'unknown';
    return Object.values(catalog).find(product => product.code === code)?.id;
  }

  // Miqdor va birlik bitta so‘z sifatida tekshiriladi. Masalan, 100 ml ≠ 100 mg.
  function searchWords(text) {
    return text.toLowerCase()
      .replace(/(\p{L})[-‐‑–—](?=\p{L})/gu,'$1 ')
      .replace(/мг/g,'mg').replace(/мл/g,'ml')
      .replace(/(\d),(?=\d)/g,'$1.')
      .replace(/\s+/g,' ').replace(/ ?\/ ?/g,'/')
      .replace(/(\d)\s*(mg|ml|g|г)(?!\p{L})/gu, (_, digit, unit) => digit + (unit==='г' ? 'g' : unit))
      .trim().split(/\s+/);
  }

  function search(catalog, names, query, form) {
    const words = searchWords(query);
    return Object.values(catalog).filter(p => {
      if (form !== 'Barchasi' && p.form !== form) return false;
      const keys = Object.keys(p.ingredients);
      const terms = [p.code,p.name,p.aliases,p.manufacturer,p.pack,p.form,...keys,...keys.map(k=>names[k])];
      const tokens = searchWords(terms.join(' '));
      return words.every(word => {
        if (!/^\d/.test(word)) return tokens.some(token => token.includes(word));
        if (tokens.includes(word)) return true;
        // Birliksiz son ham qadoqdagi to‘liq songa mos kelishi kerak.
        return tokens.some(token => token.match(/^\d+(?:\.\d+)?/)?.[0] === word);
      });
    });
  }
  // Nisbat yangi flakondagi mg/ml ning avvalgisiga nisbati.
  // Bu hisobga bemor yoki qabul qilingan miqdor kirmaydi.
  function compareStrengths(previous, next) {
    const valid = p => p?.ingredient && p.form && positive(p.mg) && positive(p.ml);
    if (!valid(previous) || !valid(next) || next.ingredient !== previous.ingredient ||
        next.form !== previous.form) return null;
    const ratio = (next.mg / next.ml) / (previous.mg / previous.ml);
    return positive(ratio) ? ratio : null;
  }
  return {checkBasket, mergeRows, setItem, addItem, productCode, search, compareStrengths};
})();
if (typeof module !== 'undefined') module.exports = FarmCheck;
