import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import data from '../src/catalog.js';
import labels from '../src/labels.js';
import { files } from '../scripts/site.mjs';

const identify = text => labels.candidate(text,data);
const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('OCR ko‘rinishida vertikal harflar birlashadi, raqam va birliklar o‘zgarmaydi',()=>{
  const spaced='L\r\nO\n\nP\nE\nR\nA\nM\nI\nD\n\n2 mg';
  assert.equal(labels.readout(spaced),'LOPERAMID 2 mg');
  assert.equal(labels.readout('  Л О П Е Р А М И Д \n  №10  '),'ЛОПЕРАМИД №10');
  assert.equal(labels.readout('Ibufen\nForte\n200 mg / 5 ml'),'Ibufen Forte 200 mg / 5 ml');
  assert.equal(labels.readout('1\n0\n0\nmg'),'1 0 0 mg');
  assert.equal(labels.readout('\n \t\r\n'),'');
  assert.equal(identify(spaced),null);
  assert.equal(identify('Loperamid'),null);
  assert.equal(identify('ЛОПЕРАМИД'),null);
});

test('Ekran uchun yig‘ilgan nom taxminiy dori sifatida tanlanmaydi',()=>{
  const raw='I\nb\nu\nf\ne\nn\n100 mg/5 ml';
  assert.equal(labels.readout(raw),'Ibufen 100 mg/5 ml');
  assert.equal(identify(raw),null);
});

test('Qisqa va aralash belgilar aniq o‘qilgan nom emas',()=>{
  for (const text of ['*\n\\\nA\nя\nXYZ\nbc\n...', 'L\nO\nP\nE\nR\nA\nM\nI\nD','200 mg/5 ml','']) {
    assert.equal(labels.hasWord(text),false);
    assert.equal(identify(text),null);
  }
  for (const text of ['LOPERAMID','Лоперамид',...Object.values(data.catalog).map(p=>p.name)]) {
    assert.equal(labels.hasWord(text),true,text);
  }
});

test('Skaner noaniq matnni bir marta qayta o‘qiydi va zaif taxminni qabul qilmaydi',async()=>{
  const document={baseURI:'https://example.org/',createElement:()=>({}),head:{append:s=>s.onload()}};
  const modes=[];
  let attempts,stops=0;
  const worker={
    setParameters:params=>modes.push(params.tessedit_pageseg_mode),
    recognize:()=>({data:attempts.shift()}),
    terminate:()=>{stops++;}
  };
  const window={Tesseract:{createWorker:async()=>worker}};
  const scanner=new Script(read('src/scanner.js')+'\n;FarmScanner')
    .runInNewContext({document,window,URL,setTimeout,clearTimeout,FarmLabels:labels});
  const scan=(...input)=>{
    attempts=input;
    return scanner.recognize({},new AbortController().signal,()=>{});
  };
  const poor={text:'* X я',confidence:10}, good={text:'Fervex',confidence:92};
  assert.equal(await scan(good),'Fervex');
  assert.equal(await scan(poor,good),'Fervex');
  assert.equal(await scan(poor,{...good,confidence:15}),poor.text);
  assert.deepEqual(modes,['11','11','6','11','6']);
  assert.equal(stops,3);
});

test('Lotin va kirill yozuvi, katalogdagi 9 ta namuna',()=>{
  const samples = {
    tera:'Theraflu Extra 650 mg', sitra:'Цитрамон П', ibu:'Ибупрофен Биосинтез 200 мг',
    para:'Paratsetamol-UBF 500 mg', nuro:'Nurofen Express 200 mg', ferv:'Фервекс',
    ibuk:'Ibuklin ibuprofen 400 mg', klar:'Klaridol Loratadin 1 mg/ml',
    lora:'Loratadin 10 mg Merrymed Farm'
  };
  assert.deepEqual(Object.keys(samples).sort(),Object.keys(data.catalog).sort());
  for (const [id,sample] of Object.entries(samples))
    assert.deepEqual(identify(sample),{kind:'product',id},sample);
});

test('Flakonni taklif qilish uchun nom ham, to‘liq konsentratsiya ham mos bo‘lishi kerak',()=>{
  for (const sample of ['Ибуфен 100 мг / 5 мл','Ibufen\n100mg/5ml'])
    assert.deepEqual(identify(sample),{kind:'bottle',id:'ibufen'});
  for (const sample of ['ИБУФЕН ФОРТЕ 200 мг/5 мл','Ibufen Forte 200 mg / 5 ml'])
    assert.deepEqual(identify(sample),{kind:'bottle',id:'forte'});
  for(const sample of ['Ibufen 200 mg/5 ml','Ibufen Forte 100 mg/5 ml','Ibufen 100 mg',
      '200 mg/5 ml','Ibufen Forte','Ibufen Forte 200 mg/5 ml 100 mg/5 ml',
      'Ибуфен 100 мл/5 мг','Ibufen Forte 200mg/50ml','Ibufen 100 mg/5 ml Fervex'])
    assert.equal(identify(sample),null,sample);
});

test('O‘qilmagan, noaniq va mos kelmaydigan yozuvlar avtomatik tanlanmaydi',()=>{
  for(const sample of ['','F01','500 mg','Ibuprofen 200 mg','Лоратадин 10 мг',
    'Nurofen Express 400mg','Nurofen','ibuklin junior','Fervex Kids',
    'Fervex 1000 mg','Teraflu Extra 900 mg','Nurofen Express 200 mcg',
    'Fervex Theraflu Extra','Klaridol 10 mg/ml','Nurofen Express 0,2 mg'])
    assert.equal(identify(sample),null,sample);
});

test('Katalog qadoqlari va to‘liq yozilgan tarkiblar taniladi',()=>{
  for (const p of Object.values(data.catalog)) {
    const label = [p.name,p.manufacturer,p.pack].join(' ');
    assert.deepEqual(identify(label),{kind:'product',id:p.id},label);
  }
  for(const [text,id] of [
    ['Ibuklin 400 mg / 325 mg','ibuk'], ['Фервекс 4,95 г','ferv'],
    ['Nurofen Express 200 mg. 8 kapsula','nuro'], ['Кларидол сироп 1 мг/мл 100 мл','klar']
  ]) assert.deepEqual(identify(text),{kind:'product',id},text);
  assert.deepEqual(identify('Ибуфен суспензия 100 мг/5 мл.'),{kind:'bottle',id:'ibufen'});
});

test('Chala birlik, noto‘g‘ri nisbat yoki yetishmagan miqdorda moslik berilmaydi',()=>{
  for(const text of [
    'Ibufen 100 mg/5 mlxyz', 'Ibufen Forte 200 mg/5 ml/2 ml', 'Ibufen 1 100 mg/5 ml',
    'Нурофен Экспресс 200 мг / 5', 'Nurofen Express 200 mg/5g', 'Nurofen Express 200 mgXYZ',
    'Nurofen Express 0,4 g', 'Nurofen Express 200 ug', 'Парацетамол-УБФ 0,2 г',
    'Nurofen Express 400', 'Klaridol 1 mg/ml 200 ml', 'Klaridol', 'Paratsetamol-UBF',
    'Theraflu Extra 0,5 g', 'Fervex 200 mg/5'
  ]) assert.equal(identify(text),null,text);
});

test('Boshqa shakl, variant va mos kelmagan faol moddalar rad etiladi',()=>{
  for(const text of [
    'Nurofen Express Forte 200 mg', 'Fervex Junior', 'Teraflu Extra kids',
    'Кларидол таблетки 1 мг/мл','Ibuprofen Biosintez 200 mg sirop',
    'Nurofen Express 200 mg + Paratsetamol','Ибуфен 100 мг/5 мл парацетамол',
    'Ibufen 100 mg/5 ml kapsula', 'Paratsetamol UBF 500 mg sirop'
  ]) assert.equal(identify(text),null,text);
});

test('Yorliqdagi qadoq soni, hajm va faol moddalar katalogga zid bo‘lmasligi kerak',()=>{
  for(const text of ['Nurofen Express 200 mg 24 kapsula', 'Нурофен Экспресс 200 мг №24',
    'Ibuprofen Biosintez 200 mg 30 tabletka', 'Nurofen Express 200 mg 5 ml',
    'Klaridol 1mg/ml 20таблеток', 'Nurofen Express 200 mg aspirin', 'Ibufen 100mg/5ml kofein'])
    assert.equal(identify(text),null,text);
  for(const [text,id] of [['Нурофен Экспресс №8 200 мг','nuro'],['Цитрамон П 10 таблеток кофеин','sitra'],
    ['Ibuklin 20 tabletka Ibuprofen Paracetamol','ibuk'],['Ferveks 8 paketcha Vitamin C','ferv']])
    assert.deepEqual(identify(text),{kind:'product',id},text);
});

test('O‘rnatish fayllari, skriptlar va bosh sahifa havolalari',()=>{
  const html=read('index.html');
  const manifest=JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.start_url,'./');
  assert.equal(manifest.scope,'./');
  assert.equal(manifest.display,'standalone');
  for(const {src,sizes} of manifest.icons) {
    const bytes=readFileSync(new URL('../'+src,import.meta.url));
    assert.equal(sizes,bytes.readUInt32BE(16)+'x'+bytes.readUInt32BE(20));
  }
  const ids=Array.from(html.matchAll(/\bid="([^"]+)"/g),m=>m[1]);
  assert.equal(ids.length,new Set(ids).size);
  for(const [,path] of html.matchAll(/(?:href|src)="([^"#]+)"/g)) assert.ok(files.includes(path),path);
  const js=Array.from(html.matchAll(/<script defer src="([^"]+)"/g),m=>m[1]);
  assert.equal(js.pop(),'src/mobile.js');
  new Script(read('src/mobile.js'));
  const globals=new Script(js.map(read).join('\n')+'\n;({glyphs,FarmScanner,FarmLabels})')
    .runInNewContext({URL,document:{baseURI:'https://example.org/FarmOgoh/'}});
  assert.equal(typeof globals.FarmScanner.recognize,'function');
  assert.equal(typeof globals.FarmLabels.candidate,'function');
  for (const [,name] of html.matchAll(/data-icon="(\w+)"/g)) assert.ok(globals.glyphs[name],name);
});

test('PWA keshi faqat tegishli sayt fayllarini oladi va boshqa loyihalarga tegmaydi',async()=>{
  const scope='https://example.org/FarmOgoh/';
  const handlers={};
  let installed,deleted;
  const caches={
    open:async()=>({addAll:reqs=>{installed=reqs.map(r=>r.url);}}),
    keys:async()=>['farmogoh:'+scope+':old','farmogoh:https://example.org/other/:old','another-app'],
    delete:key=>{deleted=key;}
  };
  const self={registration:{scope},clients:{claim:()=>{}},addEventListener:(name,fn)=>handlers[name]=fn};
  new Script(read('sw.js')).runInNewContext({self,caches,URL,Request});
  let job;
  handlers.install({waitUntil:promise=>job=promise});
  await job;
  const expected=files.filter(f=>!f.endsWith('.txt') && f!=='sw.js').map(f=>scope+f);
  assert.deepEqual([...installed].sort(),expected.sort());
  handlers.activate({waitUntil:promise=>job=promise});
  await job;
  assert.equal(deleted,'farmogoh:'+scope+':old');
  for(const url of ['https://example.org/other/index.html','https://other.example/','https://example.org/FarmOgoh/private']){
    handlers.fetch({request:new Request(url),respondWith:()=>assert.fail(url)});
  }
});
