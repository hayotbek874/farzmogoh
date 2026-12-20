// Demonstratsiya katalogi. F01–F09 ichki namuna kodlari, GTIN emas.
// Miqdorlar bitta ko‘rsatilgan birlik uchun milligrammda. Qadoqdagi jami hisoblanmaydi.
const FarmCatalog = (() => {
  const names = { paracetamol:'Paratsetamol', phenylephrine:'Fenilefrin', pheniramine:'Feniramin',
    aspirin:'Asetilsalitsil kislotasi', caffeine:'Kofein', ibuprofen:'Ibuprofen',
    loratadine:'Loratadin', ascorbic:'Askorbin kislotasi' };
  // Kirillcha so‘rovlar uchun faol moddalarning muqobil nomlari.
  const ingredientAliases = {
    paracetamol: 'парацетамол',
    phenylephrine: 'фенилэфрин',
    pheniramine: 'фенирамин',
    aspirin: 'аспирин ацетилсалициловая кислота',
    caffeine: 'кофеин',
    ibuprofen: 'ибупрофен',
    loratadine: 'лоратадин',
    ascorbic: 'аскорбиновая кислота витамин с vitamin c'
  };
  const products = [
    {
      "id": "tera",
      "code": "F01",
      "name": "Teraflyu Extra",
      "form": "Kukun",
      "unit": "paketcha",
      "pack": "Limon · 10 paketcha",
      "manufacturer": "Delfarm",
      "ingredients": {
        "paracetamol": 650,
        "phenylephrine": 10,
        "pheniramine": 20
      },
      "aliases": "терафлю экстра theraflu teraflu teraflu extra teraflyu ekstra",
      "sourceUrl": "https://liki.uz/shop/teraflyu-ekstra-limon-pri-grippe-i-prostude-poroshok-d-vnut-prim-10-sashe-p32908"
    },
    {
      "id": "sitra",
      "code": "F02",
      "name": "Sitramon P",
      "form": "Tabletka",
      "unit": "tabletka",
      "pack": "10 tabletka",
      "manufacturer": "Tatximfarmpreparat",
      "note": "Yo‘riqnomaga ko‘ra, 27,5 mg kofein 30 mg kofein monogidratiga teng.",
      "ingredients": {
        "aspirin": 240,
        "paracetamol": 180,
        "caffeine": 27.5
      },
      "aliases": "цитрамон п citramon tsitramon",
      "sourceUrl": "https://liki.uz/uz/shop/sitramon-p-citramon-p-tatximfarmpreparat-tabletkalari-10-1-blister-p36022"
    },
    {
      "id": "ibu",
      "code": "F03",
      "name": "Ibuprofen",
      "form": "Tabletka",
      "unit": "tabletka",
      "pack": "200 mg · 50 tabletka",
      "manufacturer": "Biosintez",
      "ingredients": {
        "ibuprofen": 200
      },
      "sourceUrl": "https://liki.uz/uz/shop/ibuprofen-tabletkalari-200-mg-50-5-blister-h-10-tabletka-p52894"
    },
    {
      "id": "para",
      "code": "F04",
      "name": "Paratsetamol-UBF",
      "form": "Tabletka",
      "unit": "tabletka",
      "pack": "500 mg · 10 tabletka",
      "manufacturer": "Uralbiofarm",
      "ingredients": {
        "paracetamol": 500
      },
      "aliases": "парацетамол убф",
      "sourceUrl": "https://liki.uz/uz/shop/paratsetamol-ubf-paratsetamol-tabletkalari-500-mg-10-blister-p29224"
    },
    {
      "id": "nuro",
      "code": "F05",
      "name": "Nurofen Express",
      "form": "Kapsula",
      "unit": "kapsula",
      "pack": "200 mg · 8 kapsula",
      "manufacturer": "Patheon Softgels",
      "ingredients": {
        "ibuprofen": 200
      },
      "aliases": "нурофен экспресс nurofen ekspress",
      "sourceUrl": "https://liki.uz/uz/shop/nurofen-express-kapsulalari-200-mg-8-2-blister-h-4-kapsula-p28300"
    },
    {
      "id": "ferv",
      "code": "F06",
      "name": "Ferveks",
      "form": "Kukun",
      "unit": "paketcha",
      "pack": "Limon · 8 paketcha",
      "manufacturer": "UPSA",
      "ingredients": {
        "paracetamol": 500,
        "ascorbic": 200,
        "pheniramine": 25
      },
      "aliases": "фервекс fervex 4,95 g",
      "sourceUrl": "https://liki.uz/shop/ferveks-so-vkusom-limona-poroshok-d-vnut-prim-po-4-95-g-8-sashe-p34189"
    },
    {
      "id": "ibuk",
      "code": "F07",
      "name": "Ibuklin",
      "form": "Tabletka",
      "unit": "tabletka",
      "pack": "20 tabletka",
      "manufacturer": "Dr. Reddy’s",
      "ingredients": {
        "ibuprofen": 400,
        "paracetamol": 325
      },
      "aliases": "ибуклин",
      "sourceUrl": "https://liki.uz/shop/ibuklin-tabletki-20-2-blistera-h-10-tabletok-p22444"
    },
    {
      "id": "klar",
      "code": "F08",
      "name": "Klaridol",
      "form": "Sirop",
      "unit": "ml",
      "pack": "1 mg/ml · 100 ml",
      "manufacturer": "Shreya Life Sciences",
      "ingredients": {
        "loratadine": 1
      },
      "aliases": "кларидол claridol",
      "sourceUrl": "https://liki.uz/uz/shop/klaridol-siropi-1-mg-ml-100-ml-flakon-p23827"
    },
    {
      "id": "lora",
      "code": "F09",
      "name": "Loratadin",
      "form": "Tabletka",
      "unit": "tabletka",
      "pack": "10 mg · 10 tabletka",
      "manufacturer": "Merrymed Farm",
      "ingredients": {
        "loratadine": 10
      },
      "sourceUrl": "https://liki.uz/uz/shop/loratadin-tab-10mg-10-p321973"
    }
  ];
  // Qiyoslash uchun alohida yorliqlar. mg va ml bir xil yorliqdan olinadi.
  const bottles = {
    ibufen: {
      name: 'Ibufen', ingredient: 'ibuprofen', form: 'oral-suspension', mg: 100, ml: 5,
      sourceUrl: 'https://polpharma.uz/drugs/%D0%B8%D0%B1%D1%83%D1%84%D0%B5%D0%BD-2/?lang=uz'
    },
    forte: {
      name: 'Ibufen Forte', ingredient: 'ibuprofen', form: 'oral-suspension', mg: 200, ml: 5,
      sourceUrl: 'https://polpharma.uz/drugs/%D0%B8%D0%B1%D1%83%D1%84%D0%B5%D0%BD-%D1%84%D0%BE%D1%80%D1%82%D0%B5/?lang=uz'
    }
  };
  const catalog = Object.fromEntries(products.map(p => {
    const terms = Object.keys(p.ingredients).map(key => ingredientAliases[key]);
    return [p.id, { ...p, aliases: [p.aliases, ...terms].filter(Boolean).join(' ') }];
  }));
  return { names, bottles, catalog };
})();
if (typeof module !== 'undefined') module.exports = FarmCatalog;
