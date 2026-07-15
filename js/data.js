/* ==========================================================================
   Floral Atelier — демо-данные каталога
   Структура полей рассчитана на масштабирование до 5000+ SKU:
   на MVP генерируется представительный демо-набор той же формы,
   что и будущая боевая база (категория/сорт/цвет/сезон/аромат и т.д.)
   ========================================================================== */

const CATEGORIES = ["розы","тюльпаны","пионы","лилии","орхидеи","хризантемы","сухоцветы","зелень"];

const VARIETIES = {
  "розы": ["Ред Наоми","Фридом","Эксплорер","Аваланч","Пинк Флойд","Малибу","Кения Голд","Блэк Баккара"],
  "тюльпаны": ["Стронг Голд","Айс Крим","Кенди Принс","Бэллона","Ронда","Кюрли Сью"],
  "пионы": ["Сара Бернар","Корал Чарм","Дюшес де Немур","Ред Чарм","Боул оф Бьюти"],
  "лилии": ["Азиатик Микс","Ориентал Стар","Тайгер Лили","Кассабланка"],
  "орхидеи": ["Фаленопсис Классик","Ванда Блю","Цимбидиум","Дендробиум"],
  "хризантемы": ["Сантини","Дисбад","Ромашковидная","Помпон"],
  "сухоцветы": ["Лунария","Лаванда сухая","Ковыль","Гипсофила сухая","Пампасная трава"],
  "зелень": ["Эвкалипт","Рускус","Папоротник","Питтоспорум","Гипсофила свежая"]
};

const COLOR_PALETTE = [
  {name:"красный", hex:"#B23A48"},
  {name:"бордовый", hex:"#6E2B3A"},
  {name:"розовый", hex:"#E3A0AE"},
  {name:"пудровый", hex:"#EBC7C9"},
  {name:"белый", hex:"#F5F1E8"},
  {name:"кремовый", hex:"#EAD9B6"},
  {name:"жёлтый", hex:"#E8C34A"},
  {name:"оранжевый", hex:"#E08A3C"},
  {name:"фуксия", hex:"#C9457B"},
  {name:"лавандовый", hex:"#B9A6D9"},
  {name:"сиреневый", hex:"#9C7FBE"},
  {name:"голубой", hex:"#8FB6C9"},
  {name:"зелёный", hex:"#6E8C63"},
  {name:"золото", hex:"#C9A66B"}
];

const SEASONS = ["круглый год","весна","лето","осень","зима"];
const AROMAS = ["без аромата","лёгкий","насыщенный"];
const SIZES = ["мини","стандарт","крупный"];
const OCCASIONS = ["день рождения","свидание","8 марта","день матери","свадьба","годовщина","рождение ребёнка","извинение","благодарность","корпоративный подарок","новый год"];
const SUPPLIERS = ["Эквадор","Кения","Голландия","Колумбия","Краснодар"];

function seededRandom(seed){
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return function(){ s = (s*16807) % 2147483647; return (s-1)/2147483646; };
}
const rnd = seededRandom(20260715);
function pick(arr){ return arr[Math.floor(rnd()*arr.length)]; }
function pickN(arr,n){ const c=[...arr]; const out=[]; for(let i=0;i<n && c.length;i++){ out.push(c.splice(Math.floor(rnd()*c.length),1)[0]); } return out; }

const CATALOG = (function generateCatalog(){
  const items = [];
  let id = 1;
  CATEGORIES.forEach(cat=>{
    VARIETIES[cat].forEach(variety=>{
      const colorsForVariety = pickN(COLOR_PALETTE, cat==="зелень" ? 1 : (2+Math.floor(rnd()*3)));
      colorsForVariety.forEach(color=>{
        const basePrice = cat==="розы" ? 180 : cat==="пионы" ? 340 : cat==="орхидеи" ? 420 :
          cat==="лилии" ? 260 : cat==="тюльпаны" ? 140 : cat==="хризантемы" ? 160 :
          cat==="сухоцветы" ? 120 : 90;
        const price = Math.round((basePrice + rnd()*80 - 20)/10)*10;
        const stock = Math.floor(rnd()*140);
        items.push({
          id: id++,
          name: `${variety}`,
          category: cat,
          color: color.name,
          colorHex: color.hex,
          price,
          stock,
          available: stock > 0,
          season: pick(SEASONS),
          aroma: pick(AROMAS),
          durability: 5 + Math.floor(rnd()*10),
          size: pick(SIZES),
          supplier: pick(SUPPLIERS),
          occasions: pickN(OCCASIONS, 2+Math.floor(rnd()*3)),
          compatibleWith: pickN(CATEGORIES.filter(c=>c!==cat), 2),
          replacement: null
        });
      });
    });
  });
  // проставим замены после генерации, чтобы ссылаться на реальные id той же категории/похожего цвета
  items.forEach(it=>{
    const alt = items.find(o=>o.id!==it.id && o.category===it.category && o.color===it.color);
    it.replacement = alt ? alt.id : null;
  });
  return items;
})();

/* ---------------- Готовые букеты (кураторские подборки) ---------------- */
const READY_BOUQUETS = [
  {
    id:"rb1", name:"Утро в Провансе", tags:["пастель","розы","эвкалипт"],
    desc:"Кремовые розы, пудровые пионы и веточки эвкалипта — мягкий французский стиль.",
    composition:[{category:"розы",color:"кремовый",count:7},{category:"пионы",color:"пудровый",count:3},{category:"зелень",color:"зелёный",count:4}],
    wrap:"#EFE6D8", price:8900
  },
  {
    id:"rb2", name:"Алое пламя", tags:["страсть","розы","бордо"],
    desc:"Классический букет из бордовых и красных роз для яркого признания.",
    composition:[{category:"розы",color:"бордовый",count:9},{category:"розы",color:"красный",count:6},{category:"зелень",color:"зелёный",count:3}],
    wrap:"#6E2B3A", price:10900
  },
  {
    id:"rb3", name:"Жёлтое настроение", tags:["тюльпаны","весна","радость"],
    desc:"Солнечные тюльпаны — универсальный подарок к весенним праздникам.",
    composition:[{category:"тюльпаны",color:"жёлтый",count:15},{category:"зелень",color:"зелёный",count:3}],
    wrap:"#F5F1E8", price:6400
  },
  {
    id:"rb4", name:"Дикое поле", tags:["сухоцветы","эко","бохо"],
    desc:"Ковыль, лунария и сухая лаванда — долговечная композиция в стиле бохо.",
    composition:[{category:"сухоцветы",color:"лавандовый",count:5},{category:"сухоцветы",color:"кремовый",count:5},{category:"зелень",color:"зелёный",count:2}],
    wrap:"#EAD9B6", price:7200
  },
  {
    id:"rb5", name:"Белая симфония", tags:["свадьба","лилии","белый"],
    desc:"Лилии и белые розы для торжественных и свадебных поводов.",
    composition:[{category:"лилии",color:"белый",count:5},{category:"розы",color:"белый",count:9},{category:"зелень",color:"зелёный",count:4}],
    wrap:"#F5F1E8", price:12400
  },
  {
    id:"rb6", name:"Королевский пион", tags:["пионы","премиум","розовый"],
    desc:"Пышный букет из крупных розовых пионов — премиальный подарок.",
    composition:[{category:"пионы",color:"розовый",count:11},{category:"зелень",color:"зелёный",count:3}],
    wrap:"#E3A0AE", price:14200
  },
  {
    id:"rb7", name:"Восточная орхидея", tags:["орхидеи","стиль","фиолетовый"],
    desc:"Сиреневые орхидеи в лаконичной сборке — для тех, кто ценит необычное.",
    composition:[{category:"орхидеи",color:"сиреневый",count:4},{category:"зелень",color:"зелёный",count:2}],
    wrap:"#9C7FBE", price:9800
  },
  {
    id:"rb8", name:"Новогодний уют", tags:["новый год","эвкалипт","золото"],
    desc:"Еловая зелень, золотые акценты и хризантемы для новогоднего настроения.",
    composition:[{category:"хризантемы",color:"кремовый",count:6},{category:"зелень",color:"зелёный",count:5},{category:"сухоцветы",color:"золото",count:3}],
    wrap:"#6E2B3A", price:9200
  },
  {
    id:"rb9", name:"Мамина нежность", tags:["день матери","хризантемы","тепло"],
    desc:"Тёплые хризантемы и альстромерии — благодарность в каждом лепестке.",
    composition:[{category:"хризантемы",color:"оранжевый",count:7},{category:"тюльпаны",color:"кремовый",count:5},{category:"зелень",color:"зелёный",count:3}],
    wrap:"#EAD9B6", price:7600
  }
];

/* ---------------- Праздничные подборки ---------------- */
const HOLIDAYS = [
  {slug:"8-marta", name:"8 Марта", banner:"Нежность, которая пахнет весной",
    text:"Тюльпаны, мимоза и пастельные упаковки — символ первого весеннего праздника.",
    palette:["#E3A0AE","#EAD9B6","#F5F1E8","#C9A66B"], bg:"var(--surface-rose)",
    bouquets:["rb3","rb1"]},
  {slug:"den-rozhdeniya", name:"День рождения", banner:"Яркий повод для ярких красок",
    text:"Сочные акценты, открытка с пожеланием и воздушные шары по желанию.",
    palette:["#E8C34A","#C9457B","#E08A3C","#B23A48"], bg:"var(--surface-soft)",
    bouquets:["rb9","rb2"]},
  {slug:"svadba", name:"Свадьба", banner:"Белые и пудровые composition для главного дня",
    text:"Лилии, розы и премиальная лента — для церемонии, стола и букета невесты.",
    palette:["#F5F1E8","#EBC7C9","#EAD9B6"], bg:"var(--surface-rose)",
    bouquets:["rb5","rb6"]},
  {slug:"godovshchina", name:"Годовщина", banner:"Красные розы и коробки-сердца",
    text:"Классика жанра для тех, кто отмечает важные даты вместе.",
    palette:["#B23A48","#6E2B3A","#C9A66B"], bg:"var(--surface-soft)",
    bouquets:["rb2","rb6"]},
  {slug:"novyj-god", name:"Новый год", banner:"Еловая зелень и золотой декор",
    text:"Праздничные композиции с ягодами, шишками и глиттером на упаковке.",
    palette:["#6E2B3A","#6E8C63","#C9A66B"], bg:"var(--surface-sage)",
    bouquets:["rb8","rb4"]},
  {slug:"den-materi", name:"День матери", banner:"Тёплые оттенки благодарности",
    text:"Хризантемы и альстромерии — простой способ сказать «спасибо».",
    palette:["#E08A3C","#EAD9B6","#E8C34A"], bg:"var(--surface-soft)",
    bouquets:["rb9","rb3"]},
  {slug:"korporativ", name:"Корпоративные события", banner:"Брендированные ленты и открытки",
    text:"Регулярные поздравления партнёров и сотрудников — с закреплённым менеджером.",
    palette:["#33473A","#C9A66B","#F5F1E8"], bg:"var(--surface-rose)",
    bouquets:["rb1","rb7"]}
];

/* ---------------- Знаки зодиака ---------------- */
const ZODIAC = [
  {sign:"Овен", range:[[3,21],[4,19]], trait:"яркий, смелый", palette:["#B23A48","#E08A3C"], flowers:["герберы","тюльпаны"], bouquets:["rb2","rb3"]},
  {sign:"Телец", range:[[4,20],[5,20]], trait:"гармоничный, чувственный", palette:["#EBC7C9","#EAD9B6"], flowers:["розы","пионы"], bouquets:["rb6","rb1"]},
  {sign:"Близнецы", range:[[5,21],[6,20]], trait:"лёгкий, любознательный", palette:["#E8C34A","#B9A6D9"], flowers:["ирисы","альстромерии"], bouquets:["rb3","rb9"]},
  {sign:"Рак", range:[[6,21],[7,22]], trait:"нежный, заботливый", palette:["#F5F1E8","#8FB6C9"], flowers:["лилии","эустомы"], bouquets:["rb5","rb1"]},
  {sign:"Лев", range:[[7,23],[8,22]], trait:"заметный, роскошный", palette:["#C9A66B","#6E2B3A"], flowers:["розы","орхидеи"], bouquets:["rb6","rb7"]},
  {sign:"Дева", range:[[8,23],[9,22]], trait:"аккуратный, натуральный", palette:["#F5F1E8","#6E8C63"], flowers:["ромашки","эустомы"], bouquets:["rb4","rb1"]},
  {sign:"Весы", range:[[9,23],[10,22]], trait:"эстетичный, утончённый", palette:["#E3A0AE","#9C7FBE"], flowers:["пионы","гортензии"], bouquets:["rb6","rb1"]},
  {sign:"Скорпион", range:[[10,23],[11,21]], trait:"глубокий, загадочный", palette:["#6E2B3A","#9C7FBE"], flowers:["каллы","анемоны"], bouquets:["rb2","rb7"]},
  {sign:"Стрелец", range:[[11,22],[12,21]], trait:"свободный, энергичный", palette:["#C9457B","#E08A3C"], flowers:["герберы","экзотика"], bouquets:["rb3","rb7"]},
  {sign:"Козерог", range:[[12,22],[1,19]], trait:"сдержанный, классический", palette:["#F5F1E8","#33473A"], flowers:["розы","амариллисы"], bouquets:["rb5","rb2"]},
  {sign:"Водолей", range:[[1,20],[2,18]], trait:"необычный, творческий", palette:["#8FB6C9","#9C7FBE"], flowers:["ирисы","сухоцветы"], bouquets:["rb4","rb7"]},
  {sign:"Рыбы", range:[[2,19],[3,20]], trait:"мечтательный, романтичный", palette:["#8FB6C9","#9C7FBE"], flowers:["ранункулюсы","гортензии"], bouquets:["rb1","rb5"]}
];

function getZodiacSign(month, day){
  return ZODIAC.find(z=>{
    const [[m1,d1],[m2,d2]] = z.range;
    if(m1 < m2){
      return (month===m1 && day>=d1) || (month===m2 && day<=d2);
    } else {
      // wraps around new year (Козерог)
      return (month===m1 && day>=d1) || (month===m2 && day<=d2);
    }
  });
}

const PACKAGING_OPTIONS = [
  {id:"kraft", name:"Крафт", price:300},
  {id:"film", name:"Матовая плёнка", price:350},
  {id:"paper", name:"Дизайнерская бумага", price:450},
  {id:"box", name:"Коробка", price:900},
  {id:"basket", name:"Корзина", price:1400},
  {id:"hatbox", name:"Шляпная коробка", price:1200},
  {id:"mesh", name:"Сетка", price:380},
  {id:"eco", name:"Эко-упаковка", price:250}
];
const RIBBON_OPTIONS = [
  {id:"none", name:"Без ленты", price:0},
  {id:"satin", name:"Атласная лента", price:150},
  {id:"raffia", name:"Рафия", price:120},
  {id:"velvet", name:"Бархатная лента", price:280}
];
const ADDON_OPTIONS = [
  {id:"card", name:"Открытка с текстом", price:0, icon:"gift"},
  {id:"vase", name:"Ваза", price:1200, icon:"gift"},
  {id:"candy", name:"Конфеты", price:800, icon:"gift"},
  {id:"toy", name:"Мягкая игрушка", price:1500, icon:"gift"},
  {id:"candle", name:"Свеча", price:600, icon:"gift"},
  {id:"balloons", name:"Воздушные шары", price:900, icon:"gift"},
  {id:"cert", name:"Подарочный сертификат", price:2000, icon:"gift"}
];
