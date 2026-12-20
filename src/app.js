(() => {
  'use strict';
  const {catalog,names,bottles}=FarmCatalog;
  const {checkBasket,mergeRows,setItem,addItem,productCode,search,compareStrengths}=FarmCheck;
  const $ = id => document.getElementById(id);
  const icon = (name, size=19) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${glyphs[name]}</svg>`;
  document.querySelectorAll('[data-icon]').forEach(n=>n.outerHTML=icon(n.dataset.icon));
  const image = p => {
    const src = p.imageUrl ?? `assets/${p.id}.svg`;
    return `<img alt="" src="${src}" draggable="false">`;
  };
  const filterNames = ['Barchasi','Tabletka','Kukun','Kapsula','Sirop'];
  $('filters').innerHTML=filterNames.map(f=>`<button data-form="${f}">${f}</button>`).join('');
  const example = () => ['tera','sitra'].map(productId=>({productId,personId:1,quantity:1}));
  let basket = example();
  let form='Barchasi';
  let confirmed=false;
  let toastTimer;
  function toast(message) {
    $('toast').textContent=message;
    $('toast').classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),1800);
  }
  function card(p) {
    const count=basket.reduce((n,row)=>n+(row.productId===p.id ? row.quantity : 0),0);
    return `<article class="card ${count ? 'selected':''}">
      <button class="card-info" data-info="${p.id}" aria-label="${p.name} tarkibi${count ? `, savatda ${count} ta` : ''}">
        <span class="art">${image(p)}</span>
        <span class="card-caption"><strong>${p.name}</strong><span>${p.pack}</span></span>
        ${count ? `<span class="tick">${icon('Check',13)}</span>` : ''}
      </button>
      <button class="plus" data-add="${p.id}" aria-label="${p.name} qo‘shish" title="Savatga qo‘shish">${icon('Plus',20)}</button>
    </article>`;
  }
  function dbRow(p) {
    const list=Object.keys(p.ingredients).map(id=>names[id]).join(', ');
    return `<button class="dbrow" data-info="${p.id}">${image(p)}
      <span><strong>${p.name}</strong><small>${p.pack}</small></span><span class="comp">${list}</span>
      <span class="code">${p.code}</span>${icon('ChevronRight')}</button>`;
  }
  function filtered(){
    return search(catalog,names,$('search').value,form);
  }
  function renderProducts(){
    const products=filtered();
    const query=$('search').value.trim();
    const inDatabase=!$('database').hidden;
    const hasOtherForm=!products.length && form!=='Barchasi' && search(catalog,names,query,'Barchasi').length>0;
    const isUnknownCode=productCode(catalog,query)==='unknown';
    const focusId=document.activeElement.dataset.add;
    $('key').hidden=!!query;
    $('reset-query').hidden=!$('search').value;
    for(const button of $('filters').children) button.setAttribute('aria-pressed',button.dataset.form===form);
    const dest=inDatabase ? $('database') : $('catalog');
    dest.innerHTML=products.length ? products.map(inDatabase ? dbRow : card).join('') :
      `<div class="empty">${icon('PackageSearch',34)}<h3>${isUnknownCode?'F00 · Noma’lum qadoq':'Mahsulot topilmadi'}</h3>
      <p>${isUnknownCode?'Bu namunaning tarkibi tekshirilmaydi.':hasOtherForm?'Boshqa dori shaklida mos mahsulot bor.':'Nom yoki kodni tekshiring.'}</p>
      <button class="btn" data-action="${hasOtherForm?'all-forms':'reset-search'}">${hasOtherForm?'Barcha shakllardan qidirish':'Barcha dorilar'}</button>
      ${!inDatabase && query && !hasOtherForm ?
        '<button class="link" data-action="unknown">Noma’lum qadoq sifatida qo‘shish</button>':''}</div>`;
    if(focusId) dest.querySelector(`[data-add="${focusId}"]`)?.focus({preventScroll:true});
  }
  const referenceMl=5;
  const perLabel = bottle => bottle.mg / bottle.ml * referenceMl;
  const largest = Math.max(...Object.values(bottles).map(perLabel));
  const format = value => String(value).replace('.',',');
  function renderBottle(id){
    const key=$(id).value;
    const bottle=bottles[key];
    const label=$(id+'-label');
    label.dataset.product=key;
    if(!bottle){
      label.innerHTML=`<div class="missing-label">${icon('PackageSearch',32)}<strong>Ma’lumot yo‘q</strong><span>Qadoqdagi nom va miqdorni aniqlang.</span></div>`;
      return;
    }
    const mg=perLabel(bottle);
    label.innerHTML=`<div class="vial" aria-hidden="true"><div class="cap"></div>
        <div class="glass"><div class="wrap"><b></b><span>${bottle.mg} mg/${bottle.ml} ml</span></div></div>
      </div>
      <div class="measure">
        <div>${referenceMl} ml tarkibida</div>
        <strong>${format(mg)} <small>mg</small></strong>
        <div class="amount-track" aria-hidden="true"><div style="width:${100*mg/largest}%"></div></div>
        <a href="${bottle.sourceUrl}" aria-label="${bottle.name} yo‘riqnomasi" target="_blank" rel="noopener noreferrer" title="Polpharma · Internet kerak">Yo‘riqnoma ${icon('ArrowUpRight',15)}</a>
      </div>`;
  }
  function compareBottles(){
    renderBottle('previous');
    renderBottle('next');
    const ratio=compareStrengths(bottles[$('previous').value],bottles[$('next').value]);
    const result=$('comparison-result');
    const changed=ratio!==null && ratio!==1;
    result.classList.toggle('different',changed);
    let sign,title,detail;
    if(ratio===null){
      sign='?';
      title='Solishtirish uchun ma’lumot yetarli emas';
      detail='Har ikkala flakonning yorlig‘ini aniqlashtiring.';
    } else if(ratio===1){
      sign='=';
      title='Ibuprofen miqdori teng';
      detail='Faqat bir xil hajmdagi ibuprofen miqdori solishtirildi.';
    } else {
      sign=format(ratio)+'×';
      title=ratio>1 ? `Teng hajmda ${format(ratio)} baravar ko‘p ibuprofen` :
        `Teng hajmda ${format((1-ratio)*100)}% kam ibuprofen`;
      detail='Yangi flakonda konsentratsiya o‘zgargan. Dorini berishdan oldin qabul rejasini aniqlashtiring.';
    }
    result.innerHTML=`<strong aria-hidden="true">${sign}</strong><div><h2>${title}</h2><p>${detail}</p></div>`;
  }
  for(const id of ['previous','next']){
    const select=$(id);
    for(const [key,b] of Object.entries(bottles)){
      select.add(new Option(b.name,key));
    }
    select.add(new Option('Noma’lum',''));
    select.onchange=compareBottles;
  }
  function resetBottles(){
    $('previous').value='ibufen';
    $('next').value='forte';
    compareBottles();
  }
  $('swap').onclick=()=>{
    const prev=$('previous'), next=$('next');
    [prev.value,next.value]=[next.value,prev.value];
    compareBottles();
  };
  function showView(active){
    $('toast').classList.remove('visible');
    const comparing=active==='compare';
    const db=active==='base';
    $('main').hidden=comparing;
    $('comparison').hidden=!comparing;
    $('jump').hidden=active!=='register';
    for(const id of ['register','base','compare']) $(id).setAttribute('aria-pressed',id===active);
    $('demo-label').textContent=comparing?'Namunani tiklash':'Namuna savat';
    document.title='FarmOgoh · '+(comparing?'Flakonlarni solishtirish':db?'Dori bazasi':'Dorixona kassasi');
    if(!comparing){
      $('main').classList.toggle('db',db);
      $('page-title').textContent=db?'Dori bazasi':'Dori vositalari';
      $('catalog').hidden=db;
      $('database').hidden=!db;
      $('basket').hidden=db;
      $('views').hidden=db;
      resetSearch();
    }
    window.scrollTo(0,0);
  }
  function resetSearch(keepQuery=false){
    form='Barchasi';
    if(!keepQuery) $('search').value='';
    renderProducts();
  }
  const personOptions = selected => [1,2].map(n=>
    `<option value="${n}" ${selected===n?'selected':''}>${n}-kishi</option>`).join('');
  function item(row,i) {
    const p=catalog[row.productId], title=p?.name ?? 'Noma’lum qadoq';
    return `<div class="item" data-item="${i}">
      <div class="mini">${p ? image(p) : icon('PackageSearch',27)}</div>
      <div class="row-name">
        ${p?`<button class="item-link" data-info="${p.id}" data-recipient="${row.personId}">${title}</button>`:`<strong>${title}</strong>`}
        <label class="person">${icon('UserRound',14)}<span>${row.personId}-kishi</span>${icon('ChevronDown',13)}
          <select data-person="${i}" aria-label="${title} kim uchun">${personOptions(row.personId)}</select>
        </label>
      </div>
      <div class="stepper">
        <button data-action="minus" aria-label="${title} kamaytirish" ${row.quantity===1?'disabled':''}>${icon('Minus',15)}</button>
        <b>${row.quantity}</b>
        <button data-action="plus" aria-label="${title} ko‘paytirish">${icon('Plus',15)}</button>
      </div>
      <button class="remove" data-action="remove" aria-label="${title} olib tashlash">${icon('X',18)}</button>
    </div>`;
  }
  function matchBlock(match,people){
    const name=names[match.ingredientId];
    const groupLabel=people>1?`<small>${match.personId}-kishi</small>`:'';
    return `<div class="match"><div class="substance">${name}${groupLabel}</div>
      ${match.productIds.map(id=>{
        const p=catalog[id];
        return `<button class="amount" data-info="${id}" data-recipient="${match.personId}"><span>${p.name}</span><b>${format(p.ingredients[match.ingredientId])} mg / ${p.unit}</b></button>`;
      }).join('')}</div>`;
  }
  function warning(matches,people){
    const simple=basket.length===2;
    const tera=matches.find(m=>m.productIds.includes('tera') && m.ingredientId==='paracetamol');
    const selected=tera ?? matches[0];
    const title=matches.length===1?'Takroriy modda aniqlandi':'Takroriy moddalar aniqlandi';
    const detail=matches.map(m=>matchBlock(m,people)).join('');
    const question=simple?'Ikkala dori bir kishi uchunmi?':'Dorilar to‘g‘ri taqsimlanganmi?';
    const review=confirmed?`<div class="review">
      <h3>Qabul rejasini aniqlashtiring</h3>
      <p>${tera ?
        'Teraflyu Extra yo‘riqnomasida uni tarkibida paratsetamol bor boshqa dorilar bilan bir vaqtda qabul qilmaslik ko‘rsatilgan.' :
        'Farmatsevt mijoz bilan dorilarni qachon va qanday qabul qilishini muhokama qilishi kerak.'}</p>
      <div class="actions"><button class="btn" data-action="back">Ortga</button>
      <button class="btn primary" data-info="${tera?'tera':selected.productIds[0]}" data-recipient="${selected.personId}">Tarkib va yo‘riqnoma ${icon('ArrowRight',16)}</button></div></div>`:
      `<div class="review"><h3>${question}</h3><div class="actions">
        <button class="btn primary" data-action="confirm">${icon(simple?'UserRound':'Check',17)}${simple?'Ha, bir kishi':'Ha, to‘g‘ri'}</button>
        <button class="btn" data-action="split">${icon('UsersRound',18)}${simple?'Yo‘q, ajratish':'Taqsimlash'}</button>
      </div></div>`;
    return `<section class="alert"><h3>${icon('TriangleAlert',20)}${title}</h3>${detail}</section>${review}`;
  }
  function renderBasket(){
    const focused=document.activeElement;
    const current=focused.closest('[data-item]');
    $('items').innerHTML=basket.map(item).join('');
    if(current){
      const productId=current.querySelector('[data-info]')?.dataset.info;
      // Birlashtirishdan keyin qator eski indeksda qolmasligi mumkin.
      const moved=productId && focused.matches('[data-person]') ?
        basket.findIndex(row=>row.productId===productId && row.personId===Number(focused.value)) : -1;
      const i=moved>=0 ? moved : Math.min(Number(current.dataset.item),basket.length-1);
      const row=$('items').children[i];
      const target=focused.dataset.action ? `[data-action="${focused.dataset.action}"]:enabled` : '[data-person]';
      (row?.querySelector(target) ?? row?.querySelector('[data-person]') ?? $('search')).focus({preventScroll:true});
    }
    renderResult();
  }
  function renderResult(){
    const count=basket.reduce((sum,r)=>sum+r.quantity,0);
    $('counter').textContent=count;
    $('clear').disabled=!count;
    const {matches,unknownIds}=checkBasket(basket,catalog);
    const people=new Set(basket.map(r=>r.personId)).size;
    $('jump-state').textContent=unknownIds.length ? (matches.length?'Takror · To‘liq emas':'To‘liq emas') :
      matches.length?'Takror aniqlandi':`${count} ta`;
    $('jump').classList.toggle('warning',!!(unknownIds.length||matches.length));
    let output='';
    if(unknownIds.length) output+=`<div class="incomplete">${icon('CircleAlert')}<div><strong>Tekshiruv to‘liq emas</strong><p>Noma’lum qadoq tarkibi tekshirilmadi.</p></div></div>`;
    if(matches.length) output+=warning(matches,people);
    else if(!count) output=`<div class="empty">${icon('ShoppingBasket',34)}<h3>Savat bo‘sh</h3><p>Dori yonidagi + tugmasini bosing.</p>
      <button class="btn" data-action="example">${icon('RotateCcw',16)}Namuna savat</button></div>`;
    else if(!unknownIds.length && (basket.length>1 || count>1)){
      output+=`<div class="neutral">${icon('CircleCheck',22)}<div>
        <h3>Tekshirilgan dorilarda takror topilmadi</h3>
        <p>${people>1?'Dorilar ikki kishiga ajratildi. Har bir guruh alohida tekshirildi.':basket.length===1?'Bitta mahsulot miqdori oshirildi.':'Dorilarning o‘zaro ta’siri tekshirilmaydi.'}</p>
        ${people>1?`<button class="link" data-action="combine">${icon('Undo2',16)}Bir kishiga birlashtirish</button>`:''}
        </div></div>`;
    } else if(!unknownIds.length) output=`<div class="single">${icon('Info')}Taqqoslash uchun yana bir dori qo‘shing.</div>`;
    $('result').innerHTML=output;
  }
  function refresh({openRegister=false,clearQuery=false}={}){
    confirmed=false;
    if(openRegister) showView('register');
    else if(clearQuery) resetSearch();
    else renderProducts();
    renderBasket();
  }
  function add(id,personId=1){
    basket=addItem(basket,id,personId);
    refresh({openRegister:!$('database').hidden,clearQuery:!!$('search').value});
    toast((catalog[id]?.name ?? 'Noma’lum qadoq')+' savatga qo‘shildi');
  }
  function restore(){
    basket=example();
    refresh({openRegister:true});
    toast('Namuna savat yuklandi');
  }
  const dialog=$('dialog');
  function modal(html){
    $('details').innerHTML=html;
    dialog.showModal();
    dialog.scrollTop=0;
  }
  function showInfo(p,personId=1){
    const ingredients=Object.entries(p.ingredients).map(([key,mg])=>
      `<div class="ingredient"><span>${names[key]}</span><b>${format(mg)} mg</b></div>`).join('');
    modal(`<div class="feature">${image(p)}</div>
      <h2 id="dialog-title">${p.name}</h2><p>${p.pack} · ${p.manufacturer}</p>
      <div class="info-list"><h3>1 ${p.unit} tarkibidagi faol moddalar</h3>${ingredients}</div>
      ${p.note ? `<p class="smaller">${p.note}</p>` : ''}
      <p class="smaller">Katalogdagi namuna · ${p.code}. Qadoq rasmi shartli. Miqdorlar qo‘llash bo‘yicha tavsiya emas.</p>
      <div class="actions"><a href="${p.sourceUrl}" target="_blank" rel="noopener noreferrer" class="btn" title="Liki.uz · Internet kerak">Manba ${icon('ArrowUpRight',17)}</a>
      <button class="btn primary" data-action="insert" data-code="${p.id}" data-recipient="${personId}">${icon('Plus',17)}${personId}-kishiga</button></div>`);
  }
  function groupDialog(){
    modal(`<h2 id="dialog-title">Dorilarni taqsimlash</h2>
      <p>Har bir qadoq kim uchun olinganini belgilang.</p>
      <form id="group-form">${basket.map((r,i)=>`<label class="group-row"><span>${catalog[r.productId]?.name ?? 'Noma’lum qadoq'} × ${r.quantity}</span>
          <select name="person${i}">${personOptions(r.personId)}</select></label>`).join('')}
        <button class="btn primary wide">Taqsimotni saqlash</button></form>`);
    $('group-form').onsubmit=e=>{
      e.preventDefault();
      const formData=new FormData(e.currentTarget);
      const next=basket.map((row,i)=>({...row,personId:Number(formData.get('person'+i))}));
      basket=mergeRows(next);
      dialog.close();
      refresh();
    };
  }
  $('help').onclick=()=>modal(!$('comparison').hidden ? `<h2 id="dialog-title">Flakonlarni solishtirish</h2>
    <p>Mijoz avval ishlatgan flakon va berilayotgan yangi flakonni tanlang. Mahsulot aniq bo‘lmasa, «Noma’lum»ni tanlang.</p>
    <p>Natija yangi flakondagi ibuprofen miqdori avvalgisiga nisbatan qanday o‘zgarganini ko‘rsatadi. Masalan, 200 mg ÷ 100 mg = 2. Ikkala yorliqda ham hajm 5 ml.</p>
    <p class="smaller">Faqat ikki namuna bor. Flakonlar shartli chizilgan. «Yo‘riqnoma» Polpharma saytini ochadi va internet talab qiladi.</p>
    <button class="btn primary wide" data-action="close">Tushunarli</button>` : `<h2 id="dialog-title">FarmOgoh qanday ishlaydi?</h2>
    <p>Bu dorixona kassasining mahalliy namoyish nusxasi. Savat ma’lumotlari saqlanmaydi.</p>
    <ol><li>Mahsulot kartasini bosib tarkibni ko‘ring. <b>+</b> orqali savatga qo‘shing.</li>
    <li>Faol modda takrorlansa, dorilar kim uchunligini aniqlashtiring. Bitta doridan ikki quti olish alohida takror hisoblanmaydi.</li>
    <li>Katalogdan yangi dori 1-kishiga qo‘shiladi. Savatdagi <b>1-kishi</b> yoki <b>2-kishi</b> menyusidan oluvchini almashtiring.</li>
    <li>Kassada <b>F01</b> kabi aniq kod va Enter mahsulotni savatga qo‘shadi. <b>F00</b> noma’lum qadoqni bildiradi. Nom bo‘yicha yagona natija topilsa, Enter uning tarkibini ochadi.</li></ol>
    <p class="smaller">FarmOgoh doza, allergiya va dorilar o‘zaro ta’sirini baholamaydi. Qadoq rasmlari shartli. Faqat manba havolasi uchun internet kerak.</p>
    <button class="btn primary wide" data-action="close">Tushunarli</button>`);
  $('codes').onclick=()=>modal(`<h2 id="dialog-title">Namuna kodlari</h2>
    <p>Kodlar faqat ushbu demo uchun. Mahsulotni savatga qo‘shish uchun qatorni tanlang.</p>
    ${Object.values(catalog).map(p=>`<button class="code-row" data-action="insert" data-code="${p.id}"><span class="code">${p.code}</span>${p.name}${icon('Plus',17)}</button>`).join('')}
    <button class="code-row" data-action="insert" data-code="unknown"><span class="code">F00</span>Noma’lum qadoq${icon('Plus',17)}</button>`);
  $('clear').onclick=()=>{basket=[];refresh();};
  $('demo').onclick=()=> $('comparison').hidden ? restore() : resetBottles();
  for(const tab of document.querySelectorAll('nav button')) tab.onclick=()=>showView(tab.id);
  $('jump').onclick=()=>{
    $('toast').classList.remove('visible');
    const target=$('basket').offsetHeight>window.innerHeight-32 ? $('result') : $('basket');
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start'});
  };
  // Uzun savatning sarlavhasi ko‘rinsa ham, ogohlantirish pastda qolishi mumkin.
  const observer=new IntersectionObserver(([entry])=>{
    $('jump').classList.toggle('hide',entry.isIntersecting);
  },{rootMargin:'0px 0px -76px 0px'});
  observer.observe($('result'));
  for(const mode of ['list','grid']) $(mode).onclick=()=>{
    const compact=mode==='list';
    $('grid').setAttribute('aria-pressed',!compact);
    $('list').setAttribute('aria-pressed',compact);
    $('catalog').classList.toggle('compact',compact);
  };
  $('search').oninput=()=>{
    if(productCode(catalog,$('search').value)) form='Barchasi';
    renderProducts();
  };
  $('reset-query').onclick=()=>{ $('search').value='';renderProducts();$('search').focus(); };
  $('find').onsubmit=e=>{
    e.preventDefault();
    if(!$('search').value.trim()) return;
    const code=productCode(catalog,$('search').value);
    const results=filtered();
    if($('database').hidden && (code==='unknown' || results.some(p=>p.id===code))) return add(code);
    if(results.length===1) return showInfo(results[0]);
    toast(results.length?'Ro‘yxatdan aniq qadoqni tanlang':'Mos qadoq topilmadi');
  };
  document.addEventListener('keydown',e=>{
    if(dialog.open || !$('comparison').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if(e.key==='/' && e.target!==$('search')){
      e.preventDefault();
      $('search').focus();
      $('search').select();
    }
    if(e.key==='Escape' && e.target===$('search')) $('reset-query').click();
  });
  $('items').addEventListener('change',e=>{
    if(!e.target.matches('[data-person]')) return;
    basket=setItem(basket,basket[Number(e.target.dataset.person)],{personId:Number(e.target.value)});
    refresh();
  });
  dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close()});
  document.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if (!button) return;
    const {info,add:productId,form:category,action,code,recipient}=button.dataset;
    const personId=Number(recipient ?? 1);
    if(info) return showInfo(catalog[info],personId);
    if(productId) return add(productId);
    if(category) {form=category;return renderProducts();}
    switch(action){
      case 'close': dialog.close(); break;
      case 'insert': dialog.close(); add(code,personId); break;
      case 'example': restore();break;
      case 'unknown': add('unknown');break;
      case 'all-forms':
      case 'reset-search':
        resetSearch(action==='all-forms');
        $('search').focus();
        break;
      case 'plus':
      case 'minus':
      case 'remove': {
        const entry=basket[Number(button.closest('.item').dataset.item)];
        const qty=action==='remove'?0:entry.quantity+(action==='plus'?1:-1);
        basket=setItem(basket,entry,{quantity:qty});
        refresh();
        break;
      }
      case 'confirm':
      case 'back':
        confirmed=action==='confirm';
        renderResult();
        $('result').querySelector(confirmed?'[data-action="back"]':'[data-action="confirm"]').focus({preventScroll:true});
        break;
      case 'split':
        if(basket.length>2) return groupDialog();
        basket=setItem(basket,basket[1],{personId:basket[0].personId===1?2:1});
        refresh();
        break;
      case 'combine':
        basket=mergeRows(basket.map(row=>({...row,personId:1})));
        refresh();
        break;
    }
  });
  refresh();
  resetBottles();
  if(document.body.dataset.start==='compare') showView('compare');
})();
