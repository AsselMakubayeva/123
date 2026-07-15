/* ==========================================================================
   Floral Atelier — каталог: фильтры, поиск, сортировка, пагинация
   ========================================================================== */
const PAGE_SIZE = 24;
let state = {
  categories: new Set(), colors: new Set(), seasons: new Set(), aromas: new Set(),
  sizes: new Set(), occasions: new Set(), priceMin:null, priceMax:null,
  durability:5, availOnly:false, search:"", sort:"pop", page:1
};

function uniq(arr){ return [...new Set(arr)]; }

function buildFilterOptions(){
  document.getElementById("fCategory").innerHTML = CATEGORIES.map(c=>
    `<label class="filter-opt"><input type="checkbox" value="${c}" data-f="categories"> ${c}</label>`).join("");
  document.getElementById("fColor").innerHTML = uniq(COLOR_PALETTE.map(c=>c.name)).map(c=>
    `<label class="filter-opt"><input type="checkbox" value="${c}" data-f="colors"> ${c}</label>`).join("");
  document.getElementById("fSeason").innerHTML = SEASONS.map(s=>
    `<label class="filter-opt"><input type="checkbox" value="${s}" data-f="seasons"> ${s}</label>`).join("");
  document.getElementById("fAroma").innerHTML = AROMAS.map(a=>
    `<label class="filter-opt"><input type="checkbox" value="${a}" data-f="aromas"> ${a}</label>`).join("");
  document.getElementById("fSize").innerHTML = SIZES.map(s=>
    `<label class="filter-opt"><input type="checkbox" value="${s}" data-f="sizes"> ${s}</label>`).join("");
  document.getElementById("fOccasion").innerHTML = OCCASIONS.map(o=>
    `<label class="filter-opt"><input type="checkbox" value="${o}" data-f="occasions"> ${o}</label>`).join("");
}

function applyFilters(){
  return CATALOG.filter(f=>{
    if(state.categories.size && !state.categories.has(f.category)) return false;
    if(state.colors.size && !state.colors.has(f.color)) return false;
    if(state.seasons.size && !state.seasons.has(f.season)) return false;
    if(state.aromas.size && !state.aromas.has(f.aroma)) return false;
    if(state.sizes.size && !state.sizes.has(f.size)) return false;
    if(state.occasions.size && !f.occasions.some(o=>state.occasions.has(o))) return false;
    if(state.priceMin!=null && f.price < state.priceMin) return false;
    if(state.priceMax!=null && f.price > state.priceMax) return false;
    if(f.durability < state.durability) return false;
    if(state.availOnly && !f.available) return false;
    if(state.search){
      const q = state.search.toLowerCase();
      if(!f.name.toLowerCase().includes(q) && !f.category.includes(q) && !f.color.includes(q)) return false;
    }
    return true;
  });
}

function sortItems(items){
  const arr = [...items];
  if(state.sort==="price-asc") arr.sort((a,b)=>a.price-b.price);
  else if(state.sort==="price-desc") arr.sort((a,b)=>b.price-a.price);
  else if(state.sort==="name") arr.sort((a,b)=>a.name.localeCompare(b.name,"ru"));
  else arr.sort((a,b)=>b.stock-a.stock);
  return arr;
}

function flowerCardHTML(f){
  return `<div class="flower-card">
    <div class="thumb">
      ${!f.available ? '<span class="badge out">Нет в наличии</span>' : '<span class="badge">В наличии</span>'}
      ${flowerIcon(f.category, f.colorHex)}
    </div>
    <div class="body">
      <span class="cat">${f.category}</span>
      <h3>${f.name}</h3>
      <div class="meta"><span>${f.color}</span><span>${f.season}</span><span>${f.aroma}</span><span>${f.durability} дней</span></div>
      <div class="row">
        <div class="price">${money(f.price)}<span>за стебель</span></div>
        <button class="btn btn-sm btn-primary" data-add="${f.id}" ${!f.available?'disabled':''}>+ В букет</button>
      </div>
    </div>
  </div>`;
}

function render(){
  const filtered = sortItems(applyFilters());
  document.getElementById("resultCount").textContent = `Найдено: ${filtered.length} позиций`;
  document.getElementById("totalCount").textContent = CATALOG.length;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  state.page = Math.min(state.page, totalPages);
  const start = (state.page-1)*PAGE_SIZE;
  const pageItems = filtered.slice(start, start+PAGE_SIZE);
  const grid = document.getElementById("catalogGrid");
  grid.innerHTML = pageItems.length ? pageItems.map(flowerCardHTML).join("") :
    `<div class="empty-state" style="grid-column:1/-1">
      <p>По вашим фильтрам ничего не найдено. Попробуйте изменить условия поиска.</p>
      <button class="btn btn-outline btn-sm" onclick="document.getElementById('resetFilters').click()">Сбросить фильтры</button>
    </div>`;

  const pag = document.getElementById("pagination");
  let html = "";
  for(let p=1;p<=totalPages;p++){
    if(p===1 || p===totalPages || Math.abs(p-state.page)<=1){
      html += `<button class="${p===state.page?'active':''}" data-page="${p}">${p}</button>`;
    } else if(Math.abs(p-state.page)===2){
      html += `<span style="align-self:center;color:var(--text-muted)">…</span>`;
    }
  }
  pag.innerHTML = html;
}

function bindEvents(){
  document.querySelectorAll("[data-f]").forEach(input=>{
    input.addEventListener("change", ()=>{
      const key = input.dataset.f;
      if(input.checked) state[key].add(input.value); else state[key].delete(input.value);
      state.page = 1;
      render();
    });
  });
  document.getElementById("fPriceMin").addEventListener("input", e=>{ state.priceMin = e.target.value?+e.target.value:null; state.page=1; render(); });
  document.getElementById("fPriceMax").addEventListener("input", e=>{ state.priceMax = e.target.value?+e.target.value:null; state.page=1; render(); });
  document.getElementById("fDurability").addEventListener("input", e=>{
    state.durability = +e.target.value;
    document.getElementById("fDurabilityVal").textContent = e.target.value;
    state.page=1; render();
  });
  document.getElementById("fAvailOnly").addEventListener("change", e=>{ state.availOnly = e.target.checked; state.page=1; render(); });
  document.getElementById("searchInput").addEventListener("input", e=>{ state.search = e.target.value.trim(); state.page=1; render(); });
  document.getElementById("sortSelect").addEventListener("change", e=>{ state.sort = e.target.value; render(); });
  document.getElementById("resetFilters").addEventListener("click", ()=>{
    state = {categories:new Set(),colors:new Set(),seasons:new Set(),aromas:new Set(),sizes:new Set(),occasions:new Set(),priceMin:null,priceMax:null,durability:5,availOnly:false,search:"",sort:"pop",page:1};
    document.querySelectorAll("[data-f]").forEach(i=>i.checked=false);
    document.getElementById("fPriceMin").value="";
    document.getElementById("fPriceMax").value="";
    document.getElementById("fDurability").value=5;
    document.getElementById("fDurabilityVal").textContent=5;
    document.getElementById("fAvailOnly").checked=false;
    document.getElementById("searchInput").value="";
    document.getElementById("sortSelect").value="pop";
    render();
  });
  document.getElementById("pagination").addEventListener("click", e=>{
    const btn = e.target.closest("button[data-page]");
    if(!btn) return;
    state.page = +btn.dataset.page;
    render();
    window.scrollTo({top: document.getElementById("catalogGrid").offsetTop-100, behavior:"smooth"});
  });
  document.getElementById("catalogGrid").addEventListener("click", e=>{
    const btn = e.target.closest("[data-add]");
    if(!btn) return;
    const f = CATALOG.find(x=>x.id==btn.dataset.add);
    addToCart({type:"single", title:f.name, price:f.price, qty:1, meta:`${f.category} · ${f.color}`});
  });
  document.getElementById("filterToggle").addEventListener("click", ()=>{
    document.getElementById("filtersPanel").classList.add("open");
    document.getElementById("filtersBackdrop").classList.add("open");
  });
  document.getElementById("filtersBackdrop").addEventListener("click", ()=>{
    document.getElementById("filtersPanel").classList.remove("open");
    document.getElementById("filtersBackdrop").classList.remove("open");
  });
}

document.addEventListener("DOMContentLoaded", ()=>{
  buildFilterOptions();
  bindEvents();
  render();
});
