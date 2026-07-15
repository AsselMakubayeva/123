/* ==========================================================================
   Floral Atelier — procedural botanical SVG icons
   Каждый цветок отрисовывается векторно на основе категории и цвета,
   что заменяет фотобанк и одновременно даёт «прозрачный фон».
   ========================================================================== */

const STEM_GREEN = "#5C7A5A";
const LEAF_GREEN = "#6E8C63";

function petalPath(cx, cy, r, rot){
  return `<path transform="rotate(${rot} ${cx} ${cy})" d="M${cx} ${cy} C ${cx-r*0.55} ${cy-r*0.15}, ${cx-r*0.45} ${cy-r*1.05}, ${cx} ${cy-r*1.25} C ${cx+r*0.45} ${cy-r*1.05}, ${cx+r*0.55} ${cy-r*0.15}, ${cx} ${cy} Z"/>`;
}

function bloomRose(color){
  let inner = "";
  for(let i=0;i<6;i++) inner += `<path d="M50 50 C 30 46, 30 30, 50 24 C 70 30, 70 46, 50 50 Z" fill="${color}" opacity="${0.55+ (i%3)*0.1}" transform="rotate(${i*60} 50 50) scale(${0.55+i*0.08})" transform-origin="50 50"/>`;
  return `<circle cx="50" cy="50" r="30" fill="${color}" opacity=".18"/>${inner}<circle cx="50" cy="49" r="7" fill="${color}"/>`;
}
function bloomTulip(color){
  return `<path d="M50 20 C 30 22 26 44 30 62 C 34 78 44 84 50 88 C 56 84 66 78 70 62 C 74 44 70 22 50 20 Z" fill="${color}"/>
  <path d="M50 24 C 40 30 38 46 40 60" stroke="#ffffff55" stroke-width="2" fill="none"/>`;
}
function bloomPeony(color){
  let s="";
  for(let i=0;i<10;i++){
    s += petalPath(50,50,26,i*36);
  }
  return `<g fill="${color}">${s}</g><circle cx="50" cy="50" r="9" fill="${color}" opacity=".5"/>`;
}
function bloomLily(color){
  let s="";
  for(let i=0;i<6;i++){
    s += `<path d="M50 50 L 42 14 C 46 24 54 24 58 14 Z" fill="${color}" transform="rotate(${i*60} 50 50)"/>`;
  }
  return s + `<circle cx="50" cy="50" r="5" fill="#B99A3B"/>`;
}
function bloomOrchid(color){
  return `<g fill="${color}">
    <ellipse cx="50" cy="30" rx="12" ry="18"/>
    <ellipse cx="28" cy="55" rx="16" ry="10" transform="rotate(-25 28 55)"/>
    <ellipse cx="72" cy="55" rx="16" ry="10" transform="rotate(25 72 55)"/>
    <ellipse cx="38" cy="72" rx="12" ry="9" transform="rotate(-15 38 72)"/>
    <ellipse cx="62" cy="72" rx="12" ry="9" transform="rotate(15 62 72)"/>
  </g><ellipse cx="50" cy="58" rx="10" ry="14" fill="#fff" opacity=".5"/><circle cx="50" cy="56" r="5" fill="#C9A66B"/>`;
}
function bloomChrys(color){
  let s="";
  for(let i=0;i<16;i++){
    s += `<path d="M50 50 L 50 12" stroke="${color}" stroke-width="4" stroke-linecap="round" transform="rotate(${i*22.5} 50 50)"/>`;
  }
  return s + `<circle cx="50" cy="50" r="8" fill="${color}"/>`;
}
function bloomDried(color){
  let s="";
  for(let i=0;i<8;i++){
    s += `<ellipse cx="50" cy="30" rx="4" ry="12" fill="${color}" transform="rotate(${i*45} 50 50)"/>`;
  }
  return s + `<circle cx="50" cy="50" r="6" fill="${color}" opacity=".7"/>`;
}
function bloomGreenery(color){
  return `<path d="M50 90 C 48 60 48 30 50 10" stroke="${LEAF_GREEN}" stroke-width="3" fill="none"/>
  <path d="M50 20 C 40 26 32 24 26 18 M50 20 C 60 26 68 24 74 18 M50 40 C 40 46 32 44 26 38 M50 40 C 60 46 68 44 74 38 M50 60 C 40 66 32 64 26 58 M50 60 C 60 66 68 64 74 58" stroke="${color}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
}
function bloomGeneric(color){
  let s="";
  for(let i=0;i<8;i++) s += petalPath(50,50,24,i*45);
  return `<g fill="${color}">${s}</g><circle cx="50" cy="50" r="7" fill="#C9A66B"/>`;
}

const BLOOM_BY_CATEGORY = {
  "розы": bloomRose,
  "тюльпаны": bloomTulip,
  "пионы": bloomPeony,
  "лилии": bloomLily,
  "орхидеи": bloomOrchid,
  "хризантемы": bloomChrys,
  "сухоцветы": bloomDried,
  "зелень": bloomGreenery
};

/** Возвращает markup <svg> одного цветка на "прозрачном фоне" */
function flowerIcon(category, color, opts){
  opts = opts || {};
  const withStem = opts.stem !== false && category !== "зелень";
  const fn = BLOOM_BY_CATEGORY[category] || bloomGeneric;
  const bloom = fn(color);
  const stem = withStem ? `<path d="M50 62 C 48 78 46 92 44 100" stroke="${STEM_GREEN}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M48 82 C 40 84 34 80 30 74" stroke="${LEAF_GREEN}" stroke-width="3" fill="none" stroke-linecap="round"/>` : "";
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${category}">${bloom}${stem}</svg>`;
}

/** Собирает коллаж-букет из массива {category,color,count} в форме купола */
function bouquetCollage(items, wrapColor){
  const stems = [];
  let flat = [];
  items.forEach(it=>{
    for(let i=0;i<Math.min(it.count,1)*Math.max(1,Math.round(it.count/Math.max(1,it.count))); i++){}
  });
  // flatten with capped visual count per type (max 6 glyphs per type for readability)
  items.forEach(it=>{
    const shown = Math.min(it.count, 6);
    for(let i=0;i<shown;i++) flat.push({category:it.category, color:it.color});
  });
  if(flat.length===0) return "";
  const cx=180, cyTop=170, radius=118;
  const n = flat.length;
  flat.forEach((f,i)=>{
    const angleSpread = Math.min(150, 40 + n*8);
    const angle = n===1 ? 0 : (-angleSpread/2 + (angleSpread/(n-1))*i);
    const rad = angle*Math.PI/180;
    const rr = radius * (0.55 + 0.45*Math.abs(Math.sin(rad*0.6)));
    const x = cx + rr*Math.sin(rad);
    const y = cyTop - rr*Math.cos(rad)*0.72 + (i%3)*4;
    const fn = BLOOM_BY_CATEGORY[f.category] || bloomGeneric;
    const size = 66 - Math.abs(angle)*0.18;
    stems.push(`<g transform="translate(${x-size/2} ${y-size/2}) scale(${size/100})">${fn(f.color)}</g>`);
  });
  const wrap = `<path d="M40 250 L180 400 L320 250 C 300 300 260 250 180 320 C 100 250 60 300 40 250 Z" fill="${wrapColor}"/>
    <path d="M60 240 L180 250 L300 240 L320 250 L180 400 L40 250 Z" fill="${wrapColor}" opacity=".9"/>
    <path d="M180 320 L180 380" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
  return `<svg viewBox="0 0 360 400" xmlns="http://www.w3.org/2000/svg">
    <path d="M180 210 L170 320 L190 320 Z" fill="${STEM_GREEN}"/>
    ${stems.join("")}
    ${wrap}
  </svg>`;
}

/* small util icons (line style, stroke=currentColor) reused across UI */
const ICONS = {
  cart: `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 1 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h18M3 6h18M3 18h18"/></svg>`,
  close: `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>`,
  truck: `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="6" width="14" height="11"/><path d="M15 10h4l4 4v3h-8z"/><circle cx="6" cy="19" r="2"/><circle cx="17.5" cy="19" r="2"/></svg>`,
  gift: `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="13"/><path d="M12 8v13M3 12h18M12 8C9 8 8 5 9.5 3.5 11 2 12 5 12 8zM12 8c3 0 4-3 2.5-4.5C13 2 12 5 12 8z"/></svg>`,
  calendar: `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>`,
  sparkle: `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l1.8 5.4L19 9l-5.2 1.6L12 16l-1.8-5.4L5 9l5.2-1.6z"/></svg>`,
  leaf: `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 4 13c0-6 7-11 15-11 0 8-5 15-11 15z"/></svg>`,
  ribbon: `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="5"/><path d="M8 13l-3 8 7-4 7 4-3-8"/></svg>`,
  map: `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.7a2 2 0 0 1-.5 2.1L8 9.7a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.5 2.7.6a2 2 0 0 1 1.7 2z"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/></svg>`
};

function logoMark(){
  return `<svg viewBox="0 0 40 40" fill="none"><circle cx="20" cy="20" r="19" stroke="#33473A" stroke-width="1.5"/>
  <g fill="#B26C74"><path d="M20 20 C13 18 13 10 20 8 C27 10 27 18 20 20 Z" opacity=".85"/></g>
  <g fill="#33473A"><path d="M20 20 C 18 24 15 25 12 24 M20 20 C 22 24 25 25 28 24" stroke="#33473A" stroke-width="1.4" fill="none"/></g>
  </svg>`;
}
