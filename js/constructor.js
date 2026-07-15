/* ==========================================================================
   Floral Atelier — конструктор букета
   ========================================================================== */
let draft = {
  items: [],        // [{itemId, qty}]
  packaging: "kraft",
  ribbon: "none",
  addons: [],        // ids
  cardText: ""
};
let miniState = { category: null, search: "" };

function saveDraft(){ localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); }
function loadDraft(){
  try{ const d = JSON.parse(localStorage.getItem(DRAFT_KEY)); if(d) draft = Object.assign(draft,d); }catch(e){}
}

function findCatalogMatch(category, color){
  let item = CATALOG.find(f=>f.category===category && f.color===color && f.available);
  if(!item) item = CATALOG.find(f=>f.category===category && f.available);
  if(!item) item = CATALOG.find(f=>f.category===category);
  return item;
}

function loadFromQuery(){
  const params = new URLSearchParams(location.search);
  const rb = params.get("bouquet");
  const zSign = params.get("zodiac");
  if(rb){
    const b = READY_BOUQUETS.find(x=>x.id===rb);
    if(b){
      draft.items = [];
      b.composition.forEach(c=>{
        const item = findCatalogMatch(c.category, c.color);
        if(item) draft.items.push({itemId:item.id, qty:c.count});
      });
      saveDraft();
    }
  } else if(zSign){
    const z = ZODIAC.find(x=>x.sign===zSign);
    if(z){
      const rb2 = READY_BOUQUETS.find(x=>x.id===z.bouquets[0]);
      if(rb2){
        draft.items = [];
        rb2.composition.forEach(c=>{
          const item = findCatalogMatch(c.category, c.color);
          if(item) draft.items.push({itemId:item.id, qty:c.count});
        });
        saveDraft();
      }
    }
  }
}

function addFlower(itemId){
  const existing = draft.items.find(i=>i.itemId===itemId);
  if(existing) existing.qty++;
  else draft.items.push({itemId, qty:1});
  saveDraft(); renderAll();
}
function changeQty(itemId, delta){
  const it = draft.items.find(i=>i.itemId===itemId);
  if(!it) return;
  it.qty += delta;
  if(it.qty<=0) draft.items = draft.items.filter(i=>i.itemId!==itemId);
  saveDraft(); renderAll();
}

function buildMiniList(){
  const chips = ["все", ...CATEGORIES];
  document.getElementById("catChips").innerHTML = chips.map(c=>
    `<button class="chip ${(!miniState.category && c==="все")||miniState.category===c?'active':''}" data-cat="${c}">${c}</button>`
  ).join("");
  renderMiniFlowers();
}
function renderMiniFlowers(){
  let items = CATALOG.filter(f=>f.available);
  if(miniState.category && miniState.category!=="все") items = items.filter(f=>f.category===miniState.category);
  if(miniState.search){
    const q = miniState.search.toLowerCase();
    items = items.filter(f=>f.name.toLowerCase().includes(q) || f.category.includes(q));
  }
  items = items.slice(0,40);
  document.getElementById("miniList").innerHTML = items.map(f=>`
    <div class="mini-flower">
      <div class="ic">${flowerIcon(f.category, f.colorHex, {stem:false})}</div>
      <div class="info"><strong>${f.name}</strong><span>${f.color} · ${money(f.price)}</span></div>
      <button data-add="${f.id}" aria-label="Добавить">+</button>
    </div>`).join("") || `<p style="color:var(--text-muted);font-size:13px">Ничего не найдено</p>`;
}

function tipsFor(items){
  const tips = [];
  if(items.length===0) return tips;
  const hasGreenery = items.some(i=>catalogItem(i.itemId).category==="зелень");
  if(!hasGreenery) tips.push("Добавьте зелень — она подчеркнёт цвет и добавит объём");
  const colorCounts = {};
  let totalQty = 0;
  items.forEach(i=>{
    const c = catalogItem(i.itemId);
    colorCounts[c.color] = (colorCounts[c.color]||0)+i.qty;
    totalQty += i.qty;
  });
  const dominant = Object.entries(colorCounts).sort((a,b)=>b[1]-a[1])[0];
  if(dominant && totalQty>4 && dominant[1]/totalQty > 0.8) tips.push("Букет монохромный — попробуйте добавить контрастный акцент");
  const outOfSeason = items.some(i=>{
    const c = catalogItem(i.itemId);
    return c.season!=="круглый год" && c.season!=="весна" && c.season!=="лето";
  });
  if(outOfSeason) tips.push("Один из цветов сейчас не в основном сезоне — возможна замена похожим");
  return tips;
}

function catalogItem(id){ return CATALOG.find(f=>f.id===id); }

function renderStage(){
  const stage = document.getElementById("stage");
  if(draft.items.length===0){
    stage.innerHTML = `<div class="stage-empty">
      <svg viewBox="0 0 24 24" fill="none" stroke="#B26C74" stroke-width="1.4"><path d="M12 21s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12z"/></svg>
      <p>Букет пока пуст — добавьте первый цветок слева</p>
    </div>`;
    return;
  }
  const composition = draft.items.map(i=>{
    const c = catalogItem(i.itemId);
    return {category:c.category, color:c.colorHex, count:i.qty};
  });
  const wrapColors = {kraft:"#D9C7A3",film:"#EDEAE2",paper:"#EAD9B6",box:"#EFE6D8",basket:"#C9A66B",hatbox:"#EBC7C9",mesh:"#F3EBE0",eco:"#E9EEE3"};
  stage.innerHTML = bouquetCollage(composition, wrapColors[draft.packaging]||"#EFE6D8");
  const tips = tipsFor(draft.items);
  if(tips.length){
    const tipEl = document.createElement("div");
    tipEl.className = "stage-tip";
    tipEl.innerHTML = `${ICONS.sparkle}<span>${tips[0]}</span>`;
    stage.appendChild(tipEl);
  }
}

function renderComposition(){
  const el = document.getElementById("compositionList");
  if(draft.items.length===0){ el.innerHTML = `<p style="color:var(--text-muted);font-size:13.5px">Пока нет добавленных цветов.</p>`; return; }
  el.innerHTML = draft.items.map(i=>{
    const c = catalogItem(i.itemId);
    return `<div class="comp-row">
      <span class="dot" style="background:${c.colorHex}"></span>
      <span class="name">${c.name} <span style="color:var(--text-muted)">(${c.category})</span></span>
      <span class="qty">
        <button data-dec="${c.id}">−</button>${i.qty}<button data-inc="${c.id}">+</button>
      </span>
      <span>${money(c.price*i.qty)}</span>
    </div>`;
  }).join("");
}

function renderOptions(){
  document.getElementById("packagingSelect").innerHTML = PACKAGING_OPTIONS.map(p=>
    `<button class="pill ${draft.packaging===p.id?'active':''}" data-pack="${p.id}">${p.name}${p.price?` +${money(p.price)}`:""}</button>`).join("");
  document.getElementById("ribbonSelect").innerHTML = RIBBON_OPTIONS.map(r=>
    `<button class="pill ${draft.ribbon===r.id?'active':''}" data-ribbon="${r.id}">${r.name}${r.price?` +${money(r.price)}`:""}</button>`).join("");
  document.getElementById("addonsList").innerHTML = ADDON_OPTIONS.map(a=>`
    <div class="addon-row">
      <label style="display:flex;align-items:center;gap:8px"><input type="checkbox" data-addon="${a.id}" ${draft.addons.includes(a.id)?'checked':''}> ${a.name}</label>
      <span>${a.price?`+${money(a.price)}`:"бесплатно"}</span>
    </div>`).join("");
  document.getElementById("cardText").value = draft.cardText;
}

function computeTotals(){
  let stems = 0, subtotal = 0, unavailable = 0;
  draft.items.forEach(i=>{
    const c = catalogItem(i.itemId);
    stems += i.qty; subtotal += c.price*i.qty;
    if(!c.available) unavailable++;
  });
  const pack = PACKAGING_OPTIONS.find(p=>p.id===draft.packaging);
  const ribbon = RIBBON_OPTIONS.find(r=>r.id===draft.ribbon);
  const addonsTotal = draft.addons.reduce((s,id)=>{
    const a = ADDON_OPTIONS.find(x=>x.id===id); return s + (a?a.price:0);
  },0);
  const total = subtotal + (pack?pack.price:0) + (ribbon?ribbon.price:0) + addonsTotal;
  return {stems, total, unavailable};
}

function renderSummary(){
  const {stems, total, unavailable} = computeTotals();
  document.getElementById("stemCount").textContent = stems;
  document.getElementById("sizeEstimate").textContent = stems===0?"—":stems<8?"мини (15–20 см)":stems<16?"стандарт (25–35 см)":"крупный (40+ см)";
  document.getElementById("availEstimate").textContent = stems===0?"—":unavailable>0?`частично, ${unavailable} позиций под замену`:"всё в наличии";
  document.getElementById("totalPrice").textContent = money(total);
  document.getElementById("checkoutBtn").disabled = stems===0;
}

function renderAll(){
  renderStage();
  renderComposition();
  renderSummary();
}

function bindEvents(){
  document.getElementById("catChips").addEventListener("click", e=>{
    const btn = e.target.closest("[data-cat]"); if(!btn) return;
    miniState.category = btn.dataset.cat==="все" ? null : btn.dataset.cat;
    buildMiniList();
  });
  document.getElementById("miniSearch").addEventListener("input", e=>{ miniState.search = e.target.value.trim(); renderMiniFlowers(); });
  document.getElementById("miniList").addEventListener("click", e=>{
    const btn = e.target.closest("[data-add]"); if(!btn) return;
    addFlower(+btn.dataset.add);
  });
  document.getElementById("compositionList").addEventListener("click", e=>{
    const inc = e.target.closest("[data-inc]"); const dec = e.target.closest("[data-dec]");
    if(inc) changeQty(+inc.dataset.inc, 1);
    if(dec) changeQty(+dec.dataset.dec, -1);
  });
  document.getElementById("packagingSelect").addEventListener("click", e=>{
    const btn = e.target.closest("[data-pack]"); if(!btn) return;
    draft.packaging = btn.dataset.pack; saveDraft(); renderOptions(); renderAll();
  });
  document.getElementById("ribbonSelect").addEventListener("click", e=>{
    const btn = e.target.closest("[data-ribbon]"); if(!btn) return;
    draft.ribbon = btn.dataset.ribbon; saveDraft(); renderOptions(); renderSummary();
  });
  document.getElementById("addonsList").addEventListener("change", e=>{
    const box = e.target.closest("[data-addon]"); if(!box) return;
    if(box.checked) draft.addons.push(box.dataset.addon);
    else draft.addons = draft.addons.filter(a=>a!==box.dataset.addon);
    saveDraft(); renderSummary();
  });
  document.getElementById("cardText").addEventListener("input", e=>{ draft.cardText = e.target.value; saveDraft(); });
  document.getElementById("checkoutBtn").addEventListener("click", ()=>{
    const {stems, total} = computeTotals();
    if(stems===0) return;
    const pack = PACKAGING_OPTIONS.find(p=>p.id===draft.packaging);
    const ribbon = RIBBON_OPTIONS.find(r=>r.id===draft.ribbon);
    const addonNames = draft.addons.map(id=>ADDON_OPTIONS.find(a=>a.id===id).name);
    addToCart({
      type:"custom", title:"Букет по вашему конструктору", price: total, qty:1,
      meta:`${stems} стеблей · упаковка: ${pack.name} · лента: ${ribbon.name}${addonNames.length?` · ${addonNames.join(", ")}`:""}`,
      cardText: draft.cardText
    });
    setTimeout(()=>{ location.href="cart.html"; }, 400);
  });
  document.getElementById("saveBtn").addEventListener("click", ()=>{
    saveDraft();
    showToast("Букет сохранён. Ссылка на эту страницу откроет его снова на этом устройстве.");
  });
}

document.addEventListener("DOMContentLoaded", ()=>{
  loadDraft();
  loadFromQuery();
  buildMiniList();
  renderOptions();
  renderAll();
  bindEvents();
});
