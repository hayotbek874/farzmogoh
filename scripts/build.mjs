import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { files } from './site.mjs';
import { Buffer } from 'node:buffer';
import data from '../src/catalog.js';

const root = new URL('../', import.meta.url);
const read = name => readFileSync(new URL(name, root), 'utf8').replaceAll('\r\n', '\n');
const embed = (name, mime) => {
  const bytes = readFileSync(new URL('assets/' + name, root));
  return `data:${mime};base64,${bytes.toString('base64')}`;
};

// Faqat HTML ichiga joylanadigan nusxalar uchun rasmlarni katalogga biriktiramiz.
const pictures = Object.keys(data.catalog).map(id => {
  const uri = embed(id + '.svg', 'image/svg+xml');
  return `FarmCatalog.catalog[${JSON.stringify(id)}].imageUrl = ${JSON.stringify(uri)};`;
});
const scripts = [];
let html = read('kassa.html')
  .replace('href="index.html" aria-label="FarmOgoh bosh sahifasi" title="Dorilarimga qaytish"', 'href="#" aria-label="FarmOgoh"')
  .replaceAll('assets/mark.svg', embed('mark.svg', 'image/svg+xml'))
  .replace(/<link rel="stylesheet" href="(src\/[^"]+\.css)">/g, (_, file) => {
    const css = read(file).replaceAll('../assets/Manrope.ttf', embed('Manrope.ttf', 'font/ttf'));
    return `<style>\n${css}\n</style>`;
  })
  .replace(/<script src="(src\/[^"]+\.js)" defer><\/script>/g, (_, file) => {
    const code = read(file);
    if (/<\/script/i.test(code)) throw new Error('Skriptni HTML ichiga joylab bo‘lmadi: ' + file);
    scripts.push(`<script>\n${code}\n</script>`);
    if (file === 'src/catalog.js') scripts.push(`<script>\n${pictures.join('\n')}\n</script>`);
    return '';
  });

const licenses = ['Lucide', 'Manrope'].map(name => {
  const text = read('assets/' + name + '-LICENSE.txt');
  if (/<\/script/i.test(text)) throw new Error('Litsenziya matnini tekshiring');
  return `<script type="text/plain" id="license-${name}">\n${text}\n</script>`;
});
html = html.replace('</body>', () => [...licenses, ...scripts, '</body>'].join('\n'));
if (!html.includes('<body>') || !html.includes('<style>') || !html.includes('FarmCatalog.catalog[') ||
    /(?:src|href)="(?:src|assets)\/|url\(["']?\.\.\/assets\//.test(html)) {
  throw new Error('Mustaqil HTML ichidagi resurslarni tekshiring');
}

mkdirSync(new URL('dist/', root), { recursive: true });
for (const path of files) {
  const output=new URL('dist/site/'+path,root);
  mkdirSync(new URL('.',output),{recursive:true});
  copyFileSync(new URL(path,root),output);
}
console.log('dist/site/ · '+files.length+' ta sayt fayli');
for (const [file, content] of [
  ['index.html', html],
  ['FarmOgoh-Checkpoint.html', html.replace('<body>', '<body data-start="compare">')]
]) {
  writeFileSync(new URL('dist/' + file, root), content);
  console.log(`dist/${file} · ${Buffer.byteLength(content)} bayt`);
}
