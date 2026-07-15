/* ==========================================================================
   Floral Atelier — общая логика: header/footer, корзина, тосты
   ========================================================================== */

const CART_KEY = "fa_cart_v1";
const DRAFT_KEY = "fa_constructor_draft_v1";

function readCart(){
  try{ return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch(e){ return []; }
}
function writeCart(items){
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  updateCartBadge();
}
function cartCount(){
  return readCart().reduce((s,i)=>s+(i.qty||1),0);
}
function addToCart(entry){
  const cart = readCart();
  cart.push(entry);
  writeCart(cart);
  showToast(`Добавлено в корзину: ${entry.title}`);
}
function removeFromCartAt(idx){
  const cart = readCart();
  cart.splice(idx,1);
  writeCart(cart);
}
function updateCartBadge(){
  document.querySelectorAll(".cart-count").forEach(el=>{
    const n = cartCount();
    el.textContent = n;
    el.style.display = n>0 ? "flex" : "none";
  });
}

function showToast(msg){
  let t = document.querySelector(".toast");
  if(!t){
    t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = `${ICONS.check}<span></span>`;
    document.body.appendChild(t);
  }
  t.querySelector("span").textContent = msg;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(()=>t.classList.remove("show"), 2600);
}

const NAV_LINKS = [
  {href:"index.html", label:"Главная"},
  {href:"catalog.html", label:"Каталог"},
  {href:"constructor.html", label:"Конструктор"},
  {href:"bouquets.html", label:"Готовые букеты"},
  {href:"holidays.html", label:"Праздники"},
  {href:"zodiac.html", label:"По знаку зодиака"},
  {href:"contacts.html", label:"Контакты"}
];

function renderHeader(activePage){
  const el = document.getElementById("site-header");
  if(!el) return;
  el.innerHTML = `
  <div class="container">
    <a href="index.html" class="logo">${logoMark()}<span>Floral Atelier</span></a>
    <nav class="main-nav" id="mainNav">
      ${NAV_LINKS.map(l=>`<a href="${l.href}" class="${activePage===l.href ? "active":""}">${l.label}</a>`).join("")}
    </nav>
    <div class="header-actions">
      <a href="cart.html" class="icon-btn" aria-label="Корзина">${ICONS.cart}<span class="cart-count">0</span></a>
      <button class="nav-toggle" id="navToggle" aria-label="Меню">${ICONS.menu}</button>
    </div>
  </div>`;
  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("mainNav");
  toggle.addEventListener("click", ()=>{
    nav.classList.toggle("open");
    toggle.innerHTML = nav.classList.contains("open") ? ICONS.close : ICONS.menu;
  });
  updateCartBadge();
}

function renderFooter(){
  const el = document.getElementById("site-footer");
  if(!el) return;
  el.innerHTML = `
  <div class="container">
    <div class="footer-grid">
      <div class="footer-brand">
        ${logoMark().replace('#33473A','#EDE7DA').replace('#33473A','#EDE7DA')}
        <p>Floral Atelier — конструктор букетов, в котором вы видите цветы, цену и результат ещё до заказа.</p>
      </div>
      <div>
        <h4>Разделы</h4>
        <ul>
          <li><a href="catalog.html">Каталог</a></li>
          <li><a href="constructor.html">Конструктор букета</a></li>
          <li><a href="bouquets.html">Готовые букеты</a></li>
          <li><a href="holidays.html">Праздничные подборки</a></li>
          <li><a href="zodiac.html">По знаку зодиака</a></li>
        </ul>
      </div>
      <div>
        <h4>Покупателям</h4>
        <ul>
          <li><a href="cart.html">Корзина</a></li>
          <li><a href="contacts.html#delivery">Доставка и оплата</a></li>
          <li><a href="contacts.html#faq">Вопросы и ответы</a></li>
          <li><a href="contacts.html">Контакты</a></li>
        </ul>
      </div>
      <div>
        <h4>Контакты</h4>
        <p>Астана, ул. Кенесары, 15</p>
        <p>+7 (700) 123-45-67</p>
        <p>hello@floral-atelier.kz</p>
        <p>Ежедневно 8:00–22:00</p>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© 2026 Floral Atelier. Демонстрационный проект.</span>
      <span>Русский · Қазақша (скоро) · English (soon)</span>
    </div>
  </div>`;
}

function initFaq(container){
  (container||document).querySelectorAll(".faq-item").forEach(item=>{
    const q = item.querySelector(".faq-q");
    q.addEventListener("click", ()=>{
      const wasOpen = item.classList.contains("open");
      item.parentElement.querySelectorAll(".faq-item").forEach(i=>i.classList.remove("open"));
      if(!wasOpen) item.classList.add("open");
    });
  });
}

function money(n){
  return n.toLocaleString("ru-RU") + " ₸";
}

function formatDateInput(d){
  return d.toISOString().split("T")[0];
}

document.addEventListener("DOMContentLoaded", ()=>{
  const page = document.body.getAttribute("data-page") || "index.html";
  renderHeader(page);
  renderFooter();
});
