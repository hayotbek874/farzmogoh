// Yozuvdan faqat katalogdagi ehtimoliy qadoqni topamiz.
// OCR matnidagi sonlar hisobga uzatilmaydi.
const FarmLabels = (() => {
  const brands = {
    tera: / (?:teraflyu|teraflu|theraflu|терафлю) (?:extra|ekstra|экстра) /,
    sitra: / (?:sitramon|citramon|tsitramon|цитрамон) [pрп] /,
    ibu: / (?:ibuprofen|ибупрофен) /,
    para: / (?:paratsetamol|paracetamol|парацетамол) (?:ubf|убф) /,
    nuro: / (?:nurofen|нурофен) (?:express|ekspress|экспресс) /,
    ferv: / (?:ferveks|fervex|фервекс) /,
    ibuk: / (?:ibuklin|ибуклин) /,
    klar: / (?:klaridol|claridol|кларидол) /,
    lora: / (?:loratadin|loratadine|лоратадин) /
  };
  const ingredients = {
    ibuprofen: brands.ibu, loratadine: brands.lora,
    paracetamol: / (?:paratsetamol|paracetamol|парацетамол) /,
    aspirin: / (?:aspirin|аспирин|asetilsalitsil kislotasi|ацетилсалициловая кислота) /,
    caffeine: / (?:kofein|caffeine|кофеин) /,
    phenylephrine: / (?:fenilefrin|phenylephrine|фенилэфрин) /,
    pheniramine: / (?:feniramin|pheniramine|фенирамин) /,
    ascorbic: / (?:askorbin kislotasi|ascorbic acid|аскорбиновая кислота|витамин с|vitamin c) /
  };
  const forms = {
    Tabletka: / (?:tablet(?:ka|kalar|s)?|таблет(?:ка|ки|ок)) /,
    Kapsula: / (?:kapsula(?:lar)?|capsules?|капсул(?:а|ы)?) /,
    Kukun: / (?:kukun|powder|порошок|paketcha|sachets?|пакетик(?:а|ов)?|саше) /,
    Sirop: / (?:sirop|syrup|сироп) /,
    'oral-suspension': / (?:suspenziya|suspension|суспензия) /
  };
  const wrongForm = (text, expected) => {
    const words=text.replace(/(\d)(?=\p{L})/gu,'$1 ');
    return Object.entries(forms).some(([form,pattern])=>form!==expected && pattern.test(words));
  };
  const normalize = text => ' ' + text.normalize('NFKC').toLowerCase()
    .replace(/мг/g,'mg').replace(/мл/g,'ml')
    .replace(/(\d),(\d)/g,'$1.$2').replace(/\.(?!\d)/g,' ')
    .replace(/[^\p{L}\d./]+/gu,' ').replace(/(\d) +(mg|ml)/g,'$1$2')
    .replace(/ *\/ */g,'/').trim() + ' ';

  // Miqdorning faqat boshini tanib qolmaymiz: "200 mg/5" va "200 mg" farqli.
  // Ikki faol modda "400 mg / 325 mg" shaklida ham yozilishi mumkin.
  function readStrengths(s) {
    if (/ \d+ +\d+(?:\.\d+)?mg/.test(s) || /\d *(?:mcg|мкг|[uμ]g)(?!\p{L})/u.test(s)) return null;
    const values = [];
    for (const token of s.split(' ')) {
      if (!/\dmg/.test(token)) continue;
      if (/^\d+(?:\.\d+)?mg(?:\/(?:\d+(?:\.\d+)?)?ml)?$/.test(token)) values.push(token);
      else if (/^\d+(?:\.\d+)?mg(?:\/\d+(?:\.\d+)?mg)+$/.test(token)) values.push(...token.split('/'));
      else return null;
    }
    return values;
  }

  // Faqat qadoqda aniq ko‘rsatilgan hajm va dona sonini solishtiramiz.
  function wrongPack(s,pack,form) {
    const volume = pack.match(/ (\d+ml) /)?.[1];
    if (s.split(' ').some(v => /^\d+(?:\.\d+)?ml$/.test(v) && v!==volume)) return true;
    const count = pack.match(/ (\d+) (?:tabletka|kapsula|paketcha) /)?.[1];
    if (!count) return false;
    for (const [,n] of s.matchAll(/ no *(\d+)(?= )/g)) if (n!==count) return true;
    for (const [,n,word] of s.matchAll(/ (\d+) *(\p{L}+)(?= )/gu)) {
      if (n!==count && forms[form]?.test(' '+word+' ')) return true;
    }
    return false;
  }

  function candidate(text, data) {
    const s = normalize(text);
    const strengths = readStrengths(s);
    if (!strengths) return null;
    const grams = s.match(/\d+(?:\.\d+)? *(?:g|г)(?!\p{L})/gu) || [];
    const active = Object.keys(ingredients).filter(key=>ingredients[key].test(s));
    const seen = Object.keys(brands).filter(id => brands[id].test(s));
    const named = seen.filter(id => !['ibu','lora'].includes(id));
    if (/ (?:ibufen|ибуфен) /.test(s)) {
      if (named.length || grams.length) return null;
      const id = / (?:forte|форте) /.test(s) ? 'forte' : 'ibufen';
      const b = data.bottles[id];
      if (!b || active.some(key=>key!==b.ingredient) || wrongForm(s,b.form) || !strengths.length ||
          strengths.some(v => v !== b.mg+'mg/'+b.ml+'ml')) return null;
      return {kind:'bottle', id};
    }
    // Ibuprofen va loratadin boshqa qadoqda faol modda sifatida ham uchraydi.
    const ids = named.length ? named : seen;
    if (ids.length !== 1) return null;
    const id = ids[0], p = data.catalog[id];
    if (!p || wrongForm(s,p.form) || active.some(key=>!p.ingredients[key])) return null;
    if (/ (?:kids|bolalar|детский|детей|junior|юниор|forte|форте) /.test(s)) return null;
    // Ferveks namunasida paketcha massasi ham yozilgan.
    if (grams.some(v => id!=='ferv' || !/^4\.95 *[gг]$/.test(v))) return null;
    const pack = normalize(p.pack);
    const declaredValues = readStrengths(pack);
    if (!declaredValues || wrongPack(s,pack,p.form)) return null;
    const [declared] = declaredValues;
    if (declared && (!strengths.length || strengths.some(v => v !== declared))) return null;
    if (!declared && strengths.length) {
      const allowed = Object.values(p.ingredients).map(mg=>mg+'mg');
      if (id==='sitra') allowed.push('30mg');
      if (strengths.some(v=>!allowed.includes(v))) return null;
    }
    if (['ibu','lora'].includes(id)) {
      const maker = id === 'ibu' ? / (?:biosintez|биосинтез) / : / (?:merrymed|мерримед) /;
      if (!maker.test(s)) return null;
    }
    return {kind:'product',id};
  }
  // OCR ayrim harflarni alohida satrga chiqaradi. Bu ko‘rinish faqat ekran uchun:
  // sonlarni birlashtirmaymiz, moslikni esa o‘zgartirilmagan matndan qidiramiz.
  function readout(text) {
    return text.replace(/[\s\u200b]+/gu,' ').trim()
      .replace(/(^| )(\p{L}(?: \p{L}){2,})(?= |$)/gu,
        (_,space,letters)=>space+letters.replaceAll(' ',''));
  }
  // Barcha namuna nomlarida kamida beshta ketma-ket harf bor.
  // Faqat asl matnga qaraymiz: yig‘ilgan harflar tanilgan nom hisoblanmaydi.
  const hasWord = text => /[a-z]{5}|[а-яё]{5}/iu.test(text);
  return {candidate,readout,hasWord};
})();
if (typeof module !== 'undefined') module.exports = FarmLabels;
