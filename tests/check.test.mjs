import { test } from 'node:test';
import assert from 'node:assert/strict';
import engine from '../src/check.js';
import data from '../src/catalog.js';
const {checkBasket, setItem, search, addItem, productCode, mergeRows} = engine;
const {catalog, names} = data;
const row = (productId,personId=1,quantity=1)=>({productId,personId,quantity});
const check=(...items)=>checkBasket(items,catalog);
const first=row('tera'), second=row('sitra');
const match={ingredientId:'paracetamol',personId:1,productIds:['tera','sitra']};
test('Demo qutilarida umumiy modda va birlikdagi miqdorlar',()=>{
  assert.deepEqual(check(first,second),{matches:[match],unknownIds:[]});
  assert.equal(catalog.tera.ingredients.paracetamol,650);
  assert.equal(catalog.sitra.ingredients.paracetamol,180);
});
test('Ajratish, qayta birlashtirish va o‘chirish',()=>{
  const a=[first,second];
  const b=setItem(a,second,{personId:2});
  assert.deepEqual(check(...b).matches,[]);
  assert.deepEqual(check(...setItem(b,b[1],{personId:1})).matches,[match]);
  assert.deepEqual(check(...setItem(a,second,{quantity:0})).matches,[]);
  assert.equal(a[1].personId,1);
});
test('Bir xil mahsulot miqdori takroriy modda hisoblanmaydi',()=>{
  assert.deepEqual(check(first,row('tera',1,3)).matches,[]);
  assert.deepEqual(setItem([first],first,{quantity:2}),[row('tera',1,2)]);
  assert.deepEqual(setItem([first,row('tera',2,2)],first,{personId:2}),[row('tera',2,3)]);
});
test('2-kishining qutisini qayta qo‘shganda aynan uning miqdori oshadi',()=>{
  const initial=[first,row('sitra',2)];
  const updated=addItem(initial,'sitra',2);
  assert.deepEqual(updated,[first,row('sitra',2,2)]);
  assert.deepEqual(check(...updated).matches,[]);
  assert.equal(initial[1].quantity,1);
  assert.deepEqual(check(...addItem(updated,'sitra')).matches,[match]);
});
test('Ikki noma’lum qadoq alohida qoladi, bir xil ma’lum qutilar birlashadi',()=>{
  const unknown=row('unknown');
  const items=mergeRows([unknown,first,unknown,first,second]);
  assert.deepEqual(items,[unknown,row('tera',1,2),unknown,second]);
  assert.deepEqual(check(...items),{matches:[match],unknownIds:['unknown']});
});
test('Tarkib qisman noma’lum bo‘lsa, tasdiqlangan moslik saqlanadi',()=>{
  const partial={...catalog.sitra,ingredients:{paracetamol:180,aspirin:null}};
  const result=checkBasket([first,second],{...catalog,sitra:partial});
  assert.deepEqual(result,{matches:[match],unknownIds:['sitra']});
});
test('F00 va F01–F09 aniq kod sifatida taniladi, qisman kodlar tanlanmaydi',()=>{
  assert.equal(productCode(catalog,'  f00  '),'unknown');
  for(const product of Object.values(catalog)){
    assert.equal(productCode(catalog,product.code.toLowerCase()),product.id);
  }
  for(const query of ['F0','F000','00','F99','F01a','']) assert.equal(productCode(catalog,query),undefined);
});
test('Har bir odam uchun alohida guruh, moddaga bittadan signal',()=>{
  const {matches}=check(first,second,row('para'),row('nuro',2),row('ibu',2));
  assert.deepEqual(matches,[{...match,productIds:['tera','sitra','para']},
    {personId:2,ingredientId:'ibuprofen',productIds:['nuro','ibu']}]);
});
test('Bir juftlikda ikki umumiy modda',()=>{
  assert.deepEqual(check(first,row('ferv')).matches.map(m=>m.ingredientId).sort(),['paracetamol','pheniramine']);
});
test('Noma’lum quti aniq natijani yashirmaydi',()=>{
  assert.deepEqual(check(first,second,row('missing')),{matches:[match],unknownIds:['missing']});
  assert.deepEqual(checkBasket([row('bad')],{bad:{ingredients:{}}}).unknownIds,['bad']);
});
test('Bo‘sh savat, o‘zaro takrorsiz dorilar va miqdori nol quti',()=>{
  for(const items of [[],[first,row('ibu')],[first,row('sitra',1,0)]]){
    assert.deepEqual(check(...items),{matches:[],unknownIds:[]});
  }
});
test('Qidiruv lotin, kirill, namuna kodi va faol modda bilan ishlaydi',()=>{
  const find = text=>search(catalog,names,text,'Barchasi').map(p=>p.id);
  assert.deepEqual(find('  Терафлю '),['tera']);
  assert.deepEqual(find('F01'),['tera']);
  assert.equal(find('Paratsetamol').length,5);
  assert.deepEqual(find('Парацетамол'),find('Paratsetamol'));
  assert.deepEqual(find('Ибупрофен'),find('ibuprofen'));
  assert.deepEqual(find('Лоратадин'),find('loratadin'));
  assert.deepEqual(find('Кофеин'),find('kofein'));
  assert.deepEqual(find('Nurofen   Express'),['nuro']);
  assert.deepEqual(find('F01 Teraflyu'),['tera']);
  assert.deepEqual(find('200 mg ibuprofen'),['ibu','nuro']);
  assert.deepEqual(find('F01 F02'),[]);
  assert.deepEqual(search(catalog,names,'ibuprofen','Kapsula').map(p=>p.id),['nuro']);
  assert.deepEqual(find('123unknown'),[]);
});
test('Qidiruvda nomlar orasidagi chiziqcha probel bilan bir xil, kodlar aniq qoladi',()=>{
  const find = text=>search(catalog,names,text,'Barchasi').map(p=>p.id);
  for (const query of ['Парацетамол-УБФ','Paratsetamol‑UBF','Paratsetamol UBF'])
    assert.deepEqual(find(query),['para'],query);
  assert.deepEqual(find('Sitramon-P'),['sitra']);
  assert.deepEqual(find('F-01'),[]);
  assert.deepEqual(find('200   mg / 5 ml'),[]);
});
test('Qidiruv qadoq hajmini mg bilan yoki 50 ni 500 bilan aralashtirmaydi',()=>{
  const find = text=>search(catalog,names,text,'Barchasi').map(p=>p.id);
  for(const query of ['100 mg','50 mg','20 mg','100 mg/ml','5 ml','200 ml']) {
    assert.deepEqual(find(query),[],query);
  }
  assert.deepEqual(find('100 ml'),['klar']);
  assert.deepEqual(find('1 мг / мл'),['klar']);
  assert.deepEqual(find('10mg'),['lora']);
  assert.deepEqual(find('500 мг'),['para']);
  assert.deepEqual(find('50 tabletka'),['ibu']);
  assert.deepEqual(find('ИБУПРОФЕН 200мг'),['ibu','nuro']);
  assert.deepEqual(find('4.95 g'),['ferv']);
});
test('Barcha qadoqlarda manba, yagona kod, faol moddalar va birliklar bor',()=>{
  const keys=new Set();
  for(const [id,p] of Object.entries(catalog)){
    assert.equal(p.id,id);
    assert.match(p.sourceUrl,/^https:\/\/liki\.uz\//);
    assert.ok(!keys.has(p.code));keys.add(p.code);
    assert.ok(p.unit && p.manufacturer && p.form && p.pack);
    for(const [k,value] of Object.entries(p.ingredients)) assert.ok(names[k] && value>0);
  }
  assert.equal(keys.size,9);
  assert.equal(catalog.sitra.ingredients.caffeine,27.5);
});
const {ibufen,forte}=data.bottles;
const {compareStrengths}=engine;
test('Flakonlardagi yorliq va yo‘riqnoma mos mahsulotga tegishli',()=>{
  assert.deepEqual([ibufen.mg,ibufen.ml,forte.mg,forte.ml],[100,5,200,5]);
  for (const p of [ibufen,forte]) {
    assert.equal(names[p.ingredient],'Ibuprofen');
    assert.equal(p.form,'oral-suspension');
    assert.equal(new URL(p.sourceUrl).hostname,'polpharma.uz');
  }
  assert.notEqual(ibufen.sourceUrl,forte.sourceUrl);
});
test('Ikki flakon va noma’lum tanlovning barcha 9 juftligi',()=>{
  const choices=[ibufen,forte,undefined];
  const matrix=choices.map(a=>choices.map(b=>compareStrengths(a,b)));
  assert.deepEqual(matrix,[[1,2,null],[0.5,1,null],[null,null,null]]);
});
test('Yorliqdagi millilitrlar farq qilsa, teng hajmga keltiriladi',()=>{
  assert.equal(compareStrengths(ibufen,{...ibufen,mg:20,ml:1}),1);
  assert.equal(compareStrengths({...ibufen,mg:20,ml:1},forte),2);
});
test('Boshqa modda, shakl yoki noto‘g‘ri qiymatni taqqoslab bo‘lmaydi',()=>{
  for (const patch of [{mg:0},{ml:0},{mg:-10},{ml:NaN},{mg:Infinity},{ml:'5'},
    {ingredient:'other'},{ingredient:''},{form:'tablet'},{form:undefined}]) {
    const invalid={...ibufen,...patch};
    assert.equal(compareStrengths(ibufen,invalid),null);
    assert.equal(compareStrengths(invalid,forte),null);
  }
});
