(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const { catalog, names, bottles } = FarmCatalog;
  const { checkBasket, search, compareStrengths } = FarmCheck;
  const icon = (key,size=20) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${glyphs[key]}</svg>`;
  document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));
  const picture = id => `<img src="assets/${id}.svg" alt="">`;
  const source = p => `<a class="link" href="${p.sourceUrl}" target="_blank" rel="noopener noreferrer">Manba ${icon('ArrowUpRight',16)}</a>`;
  const number = n => String(n).replace('.',',');
  const selected = new Set();
  const pair = {previous:'', next:''};
  let current, form = 'Barchasi', toastTimer, installEvent;
  let revealOnHome = false;
  const dialog = $('modal');
  let scanTask;
  const cancelScan = () => {
    scanTask?.abort();
    scanTask = null;
  };
  function close() {
    cancelScan();
    dialog.close();
    $('dialog-content').replaceChildren();
  }
  function open(title, body) {
    cancelScan();
    $('dialog-content').innerHTML = `<h2 id="modal-title">${title}</h2>${body}`;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector('.close').focus({preventScroll:true});
  }
  dialog.addEventListener('cancel', e => {e.preventDefault();close();});
  dialog.addEventListener('click', e => {if (e.target===dialog) close();});
  function toast(message) {
    clearTimeout(toastTimer);
    $('notice').textContent = message;
    $('notice').classList.add('show');
    toastTimer = setTimeout(()=>$('notice').classList.remove('show'),2400);
  }
  function pageName() {
    return ['#compare','#catalog'].includes(location.hash) ? location.hash.slice(1) : 'home';
  }
  function route() {
    if (dialog.open) close();
    current = pageName();
    document.title = 'FarmOgoh · '+({home:'Dorilarim',catalog:'Dori bazasi',compare:'Flakonlar'})[current];
    document.querySelectorAll('nav a').forEach(a=>{
      if (a.hash==='#'+current) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    $('hero').hidden = $('selection').hidden = current!=='home';
    $('workspace').hidden = current==='compare';
    $('workspace').classList.toggle('library',current==='catalog');
    $('compare').hidden = current!=='compare';
    $('library-note').hidden = current!=='catalog';
    $('chooser-title').textContent = current==='catalog'?'Dori bazasi':'Dori tanlang';
    resetSearch();
    renderSelection();
    renderComparison();
    window.scrollTo(0,0);
    if (current==='home' && revealOnHome) revealSelection();
    revealOnHome = false;
  }
  function navigate(hash) {
    if (location.hash===hash) route();
    else location.hash = hash;
  }
  window.addEventListener('hashchange',route);
  window.addEventListener('pageshow',()=>{ if (pageName()!==current) route(); });

  const forms = ['Barchasi',...new Set(Object.values(catalog).map(p=>p.form))];
  $('forms').innerHTML = forms.map(f=>`<button data-form="${f}">${f}</button>`).join('');
  function matches() {
    return search(catalog,names,$('search').value,form);
  }
  function renderProducts() {
    const focusId = document.activeElement.dataset.toggle;
    $('erase').hidden = !$('search').value;
    for (const b of $('forms').children) b.setAttribute('aria-pressed',b.dataset.form===form);
    const library = current==='catalog';
    const found = matches();
    $('products').innerHTML = found.map(p=>{
      const chosen = selected.has(p.id);
      const detail = library ? Object.keys(p.ingredients).map(k=>names[k]).join(', ') : p.pack;
      return `<article class="product ${chosen && !library ? 'chosen':''}">
        <button class="product-info" data-info="${p.id}">${picture(p.id)}
          <span><strong>${p.name}</strong><small>${detail}</small></span>
          ${library ? icon('ChevronRight',16):''}</button>
        ${library ? '' : `<button class="add" data-toggle="${p.id}" aria-label="${p.name} ${chosen?'olib tashlash':'qo‘shish'}" aria-pressed="${chosen}">${icon(chosen?'Check':'Plus')}</button>`}
      </article>`;
    }).join('') || `<div class="not-found">${icon('PackageSearch',32)}<strong>Bu tanlovda dori topilmadi</strong>
      <p>Demo bazasida 9 ta namuna bor. Noma’lum qadoq tekshirilmaydi.</p>
      <button class="link" data-reset>Barchasini ko‘rish</button></div>`;
    if (focusId) $('products').querySelector('[data-toggle="'+focusId+'"]')?.focus({preventScroll:true});
  }
  function resetSearch() {
    $('search').value='';
    form='Barchasi';
    renderProducts();
  }
  $('search').oninput = renderProducts;
  $('erase').onclick = () => { $('search').value=''; renderProducts(); $('search').focus(); };
  $('find').onsubmit = e => {
    e.preventDefault();
    const list=matches();
    if (list.length===1) info(list[0].id);
    else if(list.length) toast('Ro‘yxatdan aniq qadoqni tanlang.');
  };
  function info(id) {
    const p=catalog[id], on=selected.has(id);
    open(p.name, `<div class="detail-art">${picture(id)}</div>
      <p>${p.form} · ${p.pack} · ${p.manufacturer} · ${p.code}</p>
      <h3>1 ${p.unit} tarkibi</h3>
      ${Object.entries(p.ingredients).map(([k,mg])=>`<div class="keyval">${names[k]} <b>${number(mg)} mg</b></div>`).join('')}
      ${p.note?`<p>${p.note}</p>`:''}
      <p class="muted">Bu qadoq namunasi. Miqdorlar qabul qilish bo‘yicha tavsiya emas.</p>
      <div class="row">${source(p)}<button class="primary" data-toggle="${id}">${icon(on?'Minus':'Plus',17)}${on?'Olib tashlash':'Ro‘yxatga qo‘shish'}</button></div>`);
  }
  function renderSelection() {
    const ids = [...selected];
    const empty = !ids.length;
    $('count').textContent=ids.length;
    $('clear').hidden=empty;
    $('try').hidden=!empty || current!=='home';
    $('selection').classList.toggle('has-items',!empty);
    $('selected').innerHTML=ids.map(id=>`<div class="item">
      <button data-info="${id}">${picture(id)}${catalog[id].name}</button>
      <button class="round" data-remove="${id}" aria-label="${catalog[id].name} olib tashlash">${icon('X',17)}</button></div>`).join('');
    const {matches:common}=checkBasket(ids.map(productId=>({productId,personId:1,quantity:1})),catalog);
    const result=$('result');
    if(empty) {
      result.innerHTML=`<div class="empty"><div class="empty-icon">${icon('Pill',29)}<b>+</b></div><strong>Hali dori tanlanmadi</strong><p>Qadoqni skanerlang yoki ro‘yxatdan <b>+</b> tugmasi bilan dori qo‘shing.</p></div>`;
    } else if(ids.length===1) {
      result.innerHTML='<div class="message">Taqqoslash uchun shu kishiga tegishli yana bir dori tanlang.</div>';
    } else if (!common.length) {
      result.innerHTML='<div class="message"><strong>Takroriy modda topilmadi</strong><p>Bu dorilarni birga qabul qilish xavfsizligini tasdiqlamaydi.</p></div>';
    } else {
      result.innerHTML=`<div class="message alert"><h3>${icon('TriangleAlert',19)}${common.length===1?'Takroriy modda aniqlandi':'Takroriy moddalar aniqlandi'}</h3>
        ${common.map(m=>`<div class="match"><strong>${names[m.ingredientId]}</strong>
          ${m.productIds.map(id=>`<button data-info="${id}">${catalog[id].name}<b>${number(catalog[id].ingredients[m.ingredientId])} mg / ${catalog[id].unit}</b></button>`).join('')}</div>`).join('')}
        <p>Bu doza oshganini anglatmaydi. Qabul rejasini farmatsevt yoki shifokor bilan aniqlashtiring.</p></div>`;
    }
  }
  function revealSelection() {
    // Uzun natijada ogohlantirish sarlavhasi va birinchi moslik ko‘rinsin.
    const available=window.innerHeight-90;
    const result=$('result');
    const target=selected.size>3 || $('selection').offsetHeight>available ? result : $('selection');
    target.scrollIntoView({block:target.offsetHeight>available?'start':'nearest'});
  }
  function updateSelection(reveal) {
    if(current==='catalog' && reveal) {
      revealOnHome=true;
      return navigate('#home');
    }
    renderSelection();
    renderProducts();
    if (reveal) revealSelection();
  }
  function toggle(id) {
    const adding=!selected.has(id);
    if (adding) selected.add(id);
    else selected.delete(id);
    if(dialog.open) close();
    if(adding && $('search').value) resetSearch();
    updateSelection(adding);
  }
  $('clear').onclick=()=>{selected.clear();updateSelection(false);};
  $('try').onclick=()=>{
    selected.add('tera');selected.add('sitra');
    resetSearch();
    updateSelection(true);
  };

  function renderComparison() {
    for(const side of Object.keys(pair)) {
      const id=pair[side], b=bottles[id];
      const tag=side==='previous'?'Avvalgi':'Yangi';
      $(side).innerHTML=`<label for="${side}-id">${tag} flakon</label>
        <select id="${side}-id"><option value="">Noma’lum</option>
        ${Object.entries(bottles).map(([key,item])=>`<option value="${key}">${item.name}</option>`).join('')}</select>
        <div class="bottle-content">${b?`<div class="vial ${id}"></div>
        <strong>${b.mg} mg / ${b.ml} ml</strong>${source(b)}`:`${icon('PackageSearch',43)}<small>Yorliqni tanlang</small>`}</div>
        <button class="secondary" data-scan="${side}" aria-label="${tag} flakonni skanerlash">${icon('Camera',18)}Skanerlash</button>`;
      const select=$(side+'-id');
      select.value=id;
      select.onchange=()=>{
        pair[side]=select.value;
        renderComparison();
        $(side+'-id').focus({preventScroll:true});
      };
    }
    const ratio=compareStrengths(bottles[pair.previous],bottles[pair.next]);
    const diff=$('diff');
    diff.className='message'+(ratio!==null && ratio!==1?' alert':'');
    if (ratio===null) {
      diff.textContent='Solishtirish uchun ikkala flakonni ham aniqlang.';
      return;
    }
    const detail=ratio===1?'ikkala flakonda teng':ratio>1?`yangi flakonda ${number(ratio)} baravar ko‘p`:`yangi flakonda ${number((1-ratio)*100)}% kam`;
    diff.innerHTML=`<b>${ratio===1?'=':number(ratio)+'×'}</b><strong>Bir xil hajmda ibuprofen miqdori ${detail}.</strong>`;
  }
  $('compare-demo').onclick=()=>{pair.previous='ibufen';pair.next='forte';renderComparison();};
  $('swap').onclick=()=>{[pair.next,pair.previous]=[pair.previous,pair.next];renderComparison();};
  let scanTarget = 'home';
  function pickManually() {
    close();
    if (scanTarget==='home') $('search').focus();
    else $(scanTarget+'-id').focus();
  }
  const manual = '<button class="link manual" data-manual>Qo‘lda tanlash</button>';
  function scan(side) {
    scanTarget=side;
    if(location.protocol==='file:') {
      open('Qadoqni skanerlash','<p>Skaner uchun saytni HTTPS yoki mahalliy server orqali oching. Fayl nusxasida dorini qo‘lda tanlashingiz mumkin.</p>'+manual);
      return;
    }
    open('Qadoqni skanerlash',`<p>${side==='home'?'Bitta qadoqning nomi va miqdorini':'Ibufen yoki Ibufen Forte nomini va mg/5 ml yozuvini'} yaqindan suratga oling. Yozuv gorizontal va aniq ko‘rinsin.</p>
      <div id="preview"><img src="assets/scan.svg" alt=""></div>
      <p id="progress" role="status">Rasm qurilmangizda o‘qiladi. Shaxsiy ma’lumotlarni kadrga kiritmang.</p>
      <div id="scan-actions">
        <input id="camera" type="file" accept="image/*" capture="environment" hidden>
        <input id="gallery" type="file" accept="image/*" hidden>
        <button class="primary wide" id="take">${icon('Camera')}Kamerani ochish</button>
        <button class="secondary wide" id="upload">${icon('Image')}Rasm tanlash</button>
      </div>${manual}`);
    const task=scanTask=new AbortController();
    const {signal}=task;
    const status=$('progress'), actions=$('scan-actions'), preview=$('preview');
    const fail=message=>{
      if (signal.aborted) return;
      status.textContent=message;
      actions.innerHTML='<button class="secondary wide" data-retry>Qayta urinish</button>';
    };
    async function read(frame) {
      if(signal.aborted) return;
      preview.replaceChildren(frame);
      dialog.scrollTop=0;
      status.textContent='Matnni o‘qish vositasi yuklanmoqda…';
      actions.replaceChildren();
      try {
        const text=await FarmScanner.recognize(frame,signal,(n,retrying)=>{
          status.textContent=(retrying?'Matn qayta o‘qilmoqda':'Qadoq o‘qilmoqda')+' · '+n+'%';
        });
        if(signal.aborted) return;
        const item=FarmLabels.candidate(text,FarmCatalog);
        const readout=FarmLabels.readout(text);
        if(!item || (side!=='home' && item.kind!=='bottle')) {
          if (!FarmLabels.hasWord(text)) {
            status.textContent='Nomni aniq o‘qib bo‘lmadi. Yozuv yonboshlagan bo‘lsa, rasmni buring. Aks holda nomini yaqindan qayta suratga oling.';
          } else if (side!=='home') {
            status.textContent='Bu bo‘lim faqat Ibufen va Ibufen Forte uchun. Nom va mg/5 ml yozuvi birga ko‘rinishi kerak.';
          } else {
            status.textContent='Demo katalogidagi 9 ta dori va 2 ta flakon orasidan aniq moslik topilmadi. Qadoq tekshirilmadi.';
          }
          actions.innerHTML=`<div class="turns" role="group" aria-label="Rasmni burib qayta o‘qish">
            <button data-turn="left">${icon('RotateCcw',16)}Chapga 90°</button>
            <button data-turn="right">${icon('RotateCcw',16)}O‘ngga 90°</button>
          </div><button class="secondary wide" data-retry>Boshqa rasm tanlash</button>`;
          for (const b of actions.querySelectorAll('[data-turn]')) {
            b.onclick=()=>read(FarmScanner.rotate(frame,b.dataset.turn==='right'));
          }
        } else {
          const bottle=item.kind==='bottle';
          const p=(bottle?bottles:catalog)[item.id];
          const details=bottle?`${p.mg} mg / ${p.ml} ml · Ibuprofen`:`${p.pack} · ${p.manufacturer}`;
          status.textContent='Taxminiy moslik. Nomi, shakli va miqdorini qadoq bilan solishtirib tasdiqlang.';
          const buttons=bottle && side==='home'
            ? '<button data-side="previous" class="primary wide">Avvalgi flakon sifatida tanlash</button><button data-side="next" class="secondary wide">Yangi flakon sifatida tanlash</button>'
            : `<button class="primary wide" data-side="${side}">${bottle?'Flakonni tasdiqlash':selected.has(item.id)?'Ro‘yxatda bor · ko‘rish':'Tasdiqlash va qo‘shish'}</button>`;
          actions.innerHTML=`<div class="suggestion"><strong>${p.name}</strong><small>${details}</small></div>${buttons}<button class="link manual" data-retry>Qayta skanerlash</button>`;
          actions.querySelectorAll('[data-side]').forEach(button=>button.onclick=()=>{
            close();
            if(bottle) {
              pair[button.dataset.side]=item.id;
              navigate('#compare');
            } else {
              selected.add(item.id);
              resetSearch();
              updateSelection(true);
            }
          });
        }
        if(readout) {
          const info=document.createElement('details');
          info.innerHTML='<summary>O‘qilgan matn</summary><div class="read-text"></div>';
          info.querySelector('.read-text').textContent=readout;
          actions.append(info);
        }
      } catch {fail('Rasmni o‘qib bo‘lmadi. Skaner fayllarini yuklash uchun internetni tekshiring yoki qo‘lda tanlang.');}
    }
    for(const id of ['camera','gallery']) {
      const input=$(id);
      input.onchange=async()=>{
        const file=input.files[0];
        if(!file) return;
        if(file.size>20*1024*1024 || !/^image\/(jpeg|png|webp|heic|heif|avif|bmp)$/i.test(file.type))
          return fail('20 MB gacha bo‘lgan JPG, PNG yoki WebP rasm tanlang.');
        actions.replaceChildren();
        status.textContent='Rasm tayyorlanmoqda…';
        try { await read(await FarmScanner.scale(file)); }
        catch { fail('Rasm ochilmadi. JPG yoki PNG faylini sinab ko‘ring.'); }
      };
    }
    $('upload').onclick=()=>$('gallery').click();
    $('take').onclick=async()=>{
      if (('capture' in $('camera') && navigator.maxTouchPoints) || !navigator.mediaDevices?.getUserMedia) {
        $('camera').click();
        return;
      }
      const take=$('take');
      take.disabled=true;
      status.textContent='Kameraga ruxsat kutilmoqda…';
      let stream;
      const stop=()=>stream?.getTracks().forEach(t=>t.stop());
      try {
        stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1600}},audio:false});
        if(signal.aborted || !take.isConnected) return stop();
        signal.addEventListener('abort',stop,{once:true});
        const video=document.createElement('video');
        video.muted=video.playsInline=true;
        video.srcObject=stream;
        preview.replaceChildren(video);
        await video.play();
        if(signal.aborted || !take.isConnected) return stop();
        status.textContent='Qadoqdagi nom va miqdor aniq ko‘rinsin.';
        actions.innerHTML='<button class="primary wide" id="snap">Suratga olish</button>';
        $('snap').onclick=()=>{
          const frame=document.createElement('canvas');
          frame.width=video.videoWidth;
          frame.height=video.videoHeight;
          frame.getContext('2d').drawImage(video,0,0);
          stop();
          read(frame);
        };
      } catch {
        stop();
        if (!signal.aborted && take.isConnected) {
          status.textContent='Kamera ochilmadi. Rasm tanlang yoki ma’lumotni qo‘lda kiriting.';
          take.disabled=false;
        }
      }
    };
  }
  document.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button) return;
    const data=button.dataset;
    if ('close' in data) close();
    else if (data.form) { form=data.form;renderProducts(); }
    else if (data.info) info(data.info);
    else if (data.toggle || data.remove) toggle(data.toggle || data.remove);
    else if (data.scan) scan(data.scan);
    else if ('reset' in data) resetSearch();
    else if ('manual' in data) pickManually();
    else if ('retry' in data) scan(scanTarget);
  });
  window.addEventListener('pagehide',()=>{if(dialog.open) close();});
  $('guide').onclick=()=>open('FarmOgoh haqida',`
    <p>Bu o‘quv demosi. 9 ta dori va 2 ta flakon namunasi mavjud. Klinik qaror uchun mo‘ljallanmagan.</p>
    <h3>Dorilarim</h3><p>Bir kishi uchun har bir dorini bir marta tanlang. Tarkibni ko‘rish uchun nomini bosing. Ikki xil mahsulotdagi bir xil faol modda ajratiladi. Bir doridan nechta quti olingani hisoblanmaydi.</p>
    <h3>Skaner</h3><p>Qadoqdagi matnni qurilmangizda o‘qiydi va katalogdan taxminiy moslikni taklif qiladi. Xato qilishi mumkin. Mos kelmasa tasdiqlamang.</p>
    <h3>Flakonlar</h3><p>Ikki yorliqdagi ibuprofen miqdori teng hajmda solishtiriladi. Noma’lum flakon bo‘lsa, hisoblanmaydi.</p>
    <p>Ilova rasm va tanlovlaringizni serverga jo‘natmaydi. Sahifani yangilasangiz ro‘yxat tozalanadi. Manbalarni ochish uchun internet kerak.</p>
    <button class="primary wide" data-close>Tushunarli</button>`);
  window.addEventListener('beforeinstallprompt', e=>{e.preventDefault(); installEvent=e;});
  window.addEventListener('appinstalled',()=>{installEvent=null;toast('FarmOgoh o‘rnatildi');});
  $('install').onclick=async()=>{
    if(installEvent) {
      const prompt=installEvent;
      installEvent=null;
      await prompt.prompt();
      return;
    }
    const offline = navigator.serviceWorker?.controller;
    open('Ilovani o‘rnatish', `
      <p>Android’da Chrome menyusidan «Ilovani o‘rnatish» yoki «Bosh ekranga qo‘shish» bandini tanlang.</p>
      <p>iPhone’da Safari orqali «Ulashish» → «Bosh ekranga qo‘shish» ni tanlang va veb-ilova sifatida oching.</p>
      <p>${offline?'Oflayn nusxa tayyor. Tashqi manbalar uchun internet kerak.':'Oflayn nusxa uchun HTTPS manzilida saytni internet bilan ochib, fayllar yuklanishini kuting.'}</p>
      <button class="primary wide" data-close>Tushunarli</button>`);
  };
  route();
  if ('serviceWorker' in navigator && window.isSecureContext && location.protocol!=='file:') {
    navigator.serviceWorker.register('./sw.js').catch(()=>toast('Oflayn nusxani tayyorlab bo‘lmadi.'));
  }
})();
