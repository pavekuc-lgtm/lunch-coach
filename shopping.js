// shopping.js — the family's shopping list. Made for the phone first.
//
// One list of everything we buy regularly (supabase/shopping.sql), shared by the family.
// The window has two main parts:
//   "Příprava"  (at home):     the whole list. Tick what we need and set how many.
//   "V obchodě" (in the shop): only the ticked things, in big rows. Tap one when it's in the trolley.
// Two more screens:
//   "Upravit seznam": add, rename, move or delete items and set how many we usually buy.
//   "Zkontrolovat zásoby fotkou": a few photos of the fridge and the pantry; the AI finds
//     which things from the list are at home and ticks the ones that are missing.
//
// Ticks work without a signal too: the list is remembered in the browser and
// changes that didn't get through are sent again when the connection is back.

const shopDialog = document.getElementById("shop");
const SHOP_MAX_PHOTOS = 6;

// The parts of the shop, in the order we walk through it: [key, emoji, name].
const SHOP_CATEGORIES = [
  ["bakery", "🥖", "Pečivo"], ["dairy", "🥛", "Mléčné a vejce"], ["meat", "🥩", "Maso, uzeniny a ryby"],
  ["veg", "🥕", "Zelenina"], ["fruit", "🍎", "Ovoce"], ["pantry", "🍝", "Trvanlivé"], ["drinks", "🧃", "Nápoje"],
  ["snacks", "🍪", "Sladké a slané"], ["household", "🧻", "Drogerie a domácnost"], ["other", "🛒", "Ostatní"],
];

let shopItems = [];     // rows of shopping_items
let shopPending = {};   // changes not yet saved in the database: { id: { to_buy: true, … } }
let shopChanges = 0;    // goes up with every change, so a list loaded meanwhile is not trusted
let shopProblem = "";   // why the list could not be loaded ("" = fine)
let shopWaiting = false; // a change could not be sent (no signal); it waits
let shopSending = false;
let shopTimer = null;
let shopView = "pick";  // "pick", "shop", "edit", "photos" or "review"
let shopBack = "pick";  // where "Zpět" goes from the editing screen
let shopSearch = "";
let shopPhotos = [];    // photos of the fridge and the pantry (files)
let shopReview = [];    // what the AI found: [{ item, seen, sure, buy }]
let shopRun = 0;        // goes up with every question to the AI, so a late answer is ignored

function readStored(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch (error) {
    return fallback;
  }
}

function storeShop() {
  localStorage.setItem("shopping-items", JSON.stringify(shopItems));
  localStorage.setItem("shopping-pending", JSON.stringify(shopPending));
}

// Lower case and without accents, so "susenky" finds "Sušenky".
function plainText(text) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function shopCategory(item) {
  return SHOP_CATEGORIES.some(([key]) => key === item.category) ? item.category : "other";
}

function shopToBuy() {
  return shopItems.filter(item => item.to_buy);
}

// ---------- Loading and saving ----------

// Called when someone signs in or out (app.js), and when the window opens.
async function refreshShopping() {
  if (!user) {
    shopItems = [];
    updateShopCounts();
    return;
  }
  if (shopItems.length === 0) {   // show what we remember until the fresh list arrives
    shopItems = readStored("shopping-items", []).filter(item => item && item.id && typeof item.name === "string");
    shopPending = readStored("shopping-pending", {});
    updateShopCounts();
  }
  await sendShopChanges();
  const stamp = shopChanges;
  const { rows, error } = await loadShoppingItems();
  if (stamp !== shopChanges) return refreshShopping();   // something was ticked meanwhile: ask again
  if (rows) {
    // Changes that are still waiting win over what the database says.
    shopItems = rows.map(row => ({ ...row, ...shopPending[row.id] }));
    shopProblem = "";
    storeShop();
  } else {
    const missingTable = error.code === "42P01" || error.code === "PGRST205";
    shopProblem = missingTable
      ? t("Nákupní seznam ještě není v databázi připravený (v Supabase je potřeba spustit supabase/shopping.sql).")
      : shopItems.length ? "" : t("Seznam se nepodařilo načíst. Jsi připojený k internetu?");
    if (!missingTable && shopItems.length) shopWaiting = true;   // we show the remembered list
  }
  updateShopCounts();
  if (shopDialog.open && (shopView === "pick" || shopView === "shop")) drawShop();
}

// Change an item: on the screen right away, in the database a moment later.
function changeShopItem(item, changes) {
  Object.assign(item, changes);
  shopPending[item.id] = { ...shopPending[item.id], ...changes };
  shopChanges++;
  storeShop();
  clearTimeout(shopTimer);
  shopTimer = setTimeout(sendShopChanges, 500);   // several quick taps go as one change
}

async function sendShopChanges() {
  if (shopSending || !user || !db) return;
  shopSending = true;
  let allSent = true;
  const ids = Object.keys(shopPending);
  for (let start = 0; start < ids.length && allSent; start += 6) {   // a few at a time
    const sent = await Promise.all(ids.slice(start, start + 6).map(async id => {
      const changes = shopPending[id];
      delete shopPending[id];
      const ok = await updateShoppingItem(id, changes);
      if (!ok) shopPending[id] = { ...changes, ...shopPending[id] };   // it waits; newer changes win
      return ok;
    }));
    allSent = sent.every(Boolean);
  }
  shopSending = false;
  shopWaiting = !allSent;
  localStorage.setItem("shopping-pending", JSON.stringify(shopPending));
  const note = document.getElementById("shop-wait");
  if (note) note.hidden = !shopWaiting;
  if (allSent && Object.keys(shopPending).length) sendShopChanges();   // changed again while sending
}

window.addEventListener("online", sendShopChanges);
// Coming back to the app (the phone was in the pocket): send what waits and load what others changed.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && shopDialog.open && (shopView === "pick" || shopView === "shop")) refreshShopping();
});

// ---------- The window ----------

function openShop(view) {
  if (!user) {
    toast(t("Pro nákupní seznam se nejdřív přihlas."), true);
    document.getElementById("login").showModal();
    return;
  }
  shopView = view || (localStorage.getItem("shopping-view") === "shop" && shopToBuy().length ? "shop" : "pick");
  shopSearch = "";
  drawShop();
  if (!shopDialog.open) shopDialog.showModal();
  refreshShopping();
}

function showShopView(view) {
  if (view === "edit" && shopView !== "edit") shopBack = shopView === "shop" ? "shop" : "pick";
  shopView = view;
  if (view === "pick" || view === "shop") localStorage.setItem("shopping-view", view);
  drawShop();
  document.getElementById("shop-list").scrollTop = 0;
}

// The little numbers: on the buttons that open the list and inside the window.
function updateShopCounts() {
  const left = shopItems.filter(item => item.to_buy && !item.bought).length;
  document.querySelectorAll(".shop-badge").forEach(badge => {
    badge.textContent = left;
    badge.hidden = left === 0;
  });
  if (!shopDialog.open) return;
  const count = shopToBuy().length;
  const tab = document.getElementById("shop-tab-count");
  if (tab) { tab.textContent = count; tab.hidden = count === 0; }
  const go = document.getElementById("shop-go");
  if (go) {
    go.disabled = count === 0;
    go.textContent = count ? t("Jdu nakupovat") + " (" + count + ")" : t("Zaškrtni, co koupit");
  }
  const finish = document.getElementById("shop-finish");
  if (finish) finish.disabled = !shopItems.some(item => item.to_buy && item.bought);
}

function shopTitle(icon, title, back) {
  return `<div class="shop-title">
    ${back ? `<button class="round" data-view="${back}" title="${t("Zpět")}">←</button>` : ""}
    <h3>${icon} ${title}</h3>
    <span class="shop-wait" id="shop-wait" ${shopWaiting ? "" : "hidden"} title="${t("Změny se odešlou, až bude připojení.")}">⏳ ${t("čeká na připojení")}</span>
    ${back ? "" : `<button class="round" data-view="edit" title="${t("Upravit seznam")}">✏️</button>`}
    <button class="round" data-do="close" title="${t("Zavřít")}">✕</button>
  </div>`;
}

function drawShop() {
  const head = document.getElementById("shop-head");
  const foot = document.getElementById("shop-foot");
  shopDialog.dataset.screen = shopView;   // for the styles

  if (shopView === "pick" || shopView === "shop") {
    head.innerHTML = shopTitle(CART_ICON, t("Nákupní seznam")) + `
      <div class="shop-tabs">
        <button data-view="pick" class="${shopView === "pick" ? "active" : ""}">📝 ${t("Příprava")}</button>
        <button data-view="shop" class="${shopView === "shop" ? "active" : ""}">🛒 ${t("V obchodě")} <b id="shop-tab-count" hidden></b></button>
      </div>
      ${shopView === "pick" ? `<div class="url-row">
        <input type="search" id="shop-search" value="${escapeHtml(shopSearch)}" placeholder="${t("Hledat nebo přidat položku…")}" enterkeyhint="done">
        <button class="ghost add-own" id="shop-add" hidden>＋ ${t("Přidat")}</button>
      </div>` : ""}`;
    foot.innerHTML = shopView === "pick"
      ? `<button class="ghost" data-view="photos">${PHOTO_AI_ICON} ${t("Co chybí? Vyfotit zásoby")}</button>
         <button class="cta" id="shop-go" data-view="shop"></button>`
      : `<button class="cta" id="shop-finish" data-do="finish">✓ ${t("Dokončit nákup")}</button>`;
  } else if (shopView === "edit") {
    head.innerHTML = shopTitle("✏️", t("Upravit seznam"), shopBack) + `
      <div class="shop-new">
        <input id="shop-new-name" placeholder="${t("Nová položka, např. Kečup")}" maxlength="80" enterkeyhint="done">
        <select id="shop-new-category">${shopCategoryOptions("other")}</select>
        <button class="cta" data-do="add-new">＋ ${t("Přidat")}</button>
      </div>`;
    foot.innerHTML = "";
  } else if (shopView === "photos") {
    head.innerHTML = shopTitle(PHOTO_AI_ICON, t("Co máme doma?"), "pick");
    foot.innerHTML = `<button class="cta" id="shop-scan" data-do="scan">${t("Zjistit, co chybí")}</button>`;
  } else {
    head.innerHTML = shopTitle(PHOTO_AI_ICON, t("Co chybí?"), "photos");
    foot.innerHTML = `<button class="cta" id="shop-apply" data-do="apply"></button>`;
  }
  drawShopList();
}

// The scrolling middle part. It keeps its place, so ticking doesn't make the list jump.
function drawShopList() {
  const list = document.getElementById("shop-list");
  const top = list.scrollTop;
  list.innerHTML = { pick: shopPickHtml, shop: shopBuyHtml, edit: shopEditHtml, photos: shopPhotosHtml, review: shopReviewHtml }[shopView]();
  list.scrollTop = top;
  if (shopView === "photos") drawShopThumbs();
  if (shopView === "review") updateShopApply();
  if (shopView === "pick") {
    // "Přidat" appears when the typed words are not on the list yet.
    const words = shopSearch.trim();
    const add = document.getElementById("shop-add");
    add.hidden = !words || shopItems.some(item => plainText(item.name) === plainText(words));
  }
  updateShopCounts();
}

// Items grouped by the part of the shop: [[key, emoji, name, items], …], empty groups left out.
function shopGroups(items) {
  return SHOP_CATEGORIES.map(([key, emoji, name]) => [key, emoji, name, items.filter(item => shopCategory(item) === key)])
    .filter(group => group[3].length);
}

function shopEmpty() {
  return `<p class="shop-empty">${shopProblem || t("Seznam je zatím prázdný. Položky přidáš tužkou nahoře.")}</p>`;
}

// ---------- "Příprava": the whole list, tick what to buy ----------

function shopPickHtml() {
  if (shopItems.length === 0) return shopEmpty();
  const words = plainText(shopSearch.trim());
  const items = shopItems.filter(item => !words || plainText(item.name).includes(words));
  if (items.length === 0) return `<p class="shop-empty">${t("Na seznamu nic takového není. Tlačítkem „Přidat“ to na něj dáš.")}</p>`;
  const ticked = shopToBuy().length;
  return (ticked && !words ? `<p class="shop-summary">${t("Zaškrtnuto")}: <b>${ticked}</b>
      <button class="link" data-do="clear">${t("Zrušit výběr")}</button></p>` : "") +
    shopGroups(items).map(([key, emoji, name, group]) => `
      <h4 class="shop-cat">${emoji} ${t(name)}</h4>
      ${group.map(item => `<div class="shop-row ${item.to_buy ? "on" : ""}" data-id="${item.id}">
        <label class="shop-tick"><input type="checkbox" ${item.to_buy ? "checked" : ""}><span class="shop-box"></span>
          <span class="shop-name">${escapeHtml(item.name)}</span></label>
        ${item.to_buy ? `<div class="shop-stepper">
          <button data-do="less" title="${t("Méně")}" ${item.qty <= 1 ? "disabled" : ""}>−</button>
          <b>${item.qty}×</b>
          <button data-do="more" title="${t("Více")}" ${item.qty >= 99 ? "disabled" : ""}>+</button>
        </div>` : ""}
      </div>`).join("")}`).join("");
}

// ---------- "V obchodě": only what to buy, big rows ----------

function shopBuyHtml() {
  const items = shopToBuy();
  if (items.length === 0) return `<p class="shop-empty">${shopProblem || t("Zatím není nic zaškrtnuté. V „Přípravě“ vyber, co je potřeba koupit.")}</p>`;
  const done = items.filter(item => item.bought).length;
  return `<div class="shop-progress">
      <span>${done === items.length ? "🎉 " + t("Všechno je v košíku") : t("V košíku {done} z {all}", { done, all: items.length })}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.round(100 * done / items.length)}%"></div></div>
    </div>` +
    shopGroups(items).map(([key, emoji, name, group]) => `
      <h4 class="shop-cat">${emoji} ${t(name)}</h4>
      ${group.map(item => `<button class="shop-row big ${item.bought ? "done" : ""}" data-id="${item.id}" data-do="bought">
        <span class="shop-box"></span>
        <span class="shop-name">${escapeHtml(item.name)}</span>
        <b class="shop-qty">${item.qty}×</b>
      </button>`).join("")}`).join("");
}

// ---------- "Upravit seznam": the items themselves ----------

function shopCategoryOptions(chosen) {
  return SHOP_CATEGORIES.map(([key, emoji, name]) =>
    `<option value="${key}" ${key === chosen ? "selected" : ""}>${emoji} ${t(name)}</option>`).join("");
}

function shopEditHtml() {
  if (shopItems.length === 0) return shopEmpty();
  return `<p class="recipe-note">${t("Změny se ukládají hned a platí pro všechny.")} ${t("Číslo je výchozí množství: tolik se nabídne při každém nákupu a před nákupem ho můžeš změnit.")}</p>` +
    shopGroups(shopItems).map(([key, emoji, name, group]) => `
      <h4 class="shop-cat">${emoji} ${t(name)} <small>${group.length}</small></h4>
      ${group.map(item => `<div class="shop-edit-row" data-id="${item.id}">
        <input class="shop-edit-name" value="${escapeHtml(item.name)}" maxlength="80" title="${t("Název")}">
        <select class="shop-edit-category" title="${t("Část obchodu")}">${shopCategoryOptions(shopCategory(item))}</select>
        <label class="shop-edit-qty" title="${t("Výchozí množství")}"><input type="number" min="1" max="99" inputmode="numeric" value="${item.default_qty}"> ×</label>
        <button class="round" data-do="remove" title="${t("Smazat ze seznamu")}">🗑</button>
      </div>`).join("")}`).join("");
}

async function addShopItem(name, category, toBuy) {
  name = name.trim().slice(0, 80);
  if (!name) return null;
  name = name[0].toUpperCase() + name.slice(1);   // like the rest of the list
  if (shopItems.some(item => plainText(item.name) === plainText(name))) {
    toast(t("Tahle položka už na seznamu je."), true);
    return null;
  }
  // New things go to the end of their part of the shop.
  const sort = Math.max(0, ...shopItems.map(item => item.sort || 0)) + 10;
  const row = await addShoppingItem({ name, category, default_qty: 1, qty: 1, to_buy: toBuy, sort });
  if (!row) return null;
  shopItems.push(row);
  shopChanges++;
  storeShop();
  toast("➕ " + t("Přidáno na seznam") + ": " + name);
  return row;
}

// ---------- "Co chybí? Vyfotit zásoby": photos → what is at home → tick the rest ----------

function shopPhotosHtml() {
  return `<p class="recipe-note">${t("Vyfoť lednici, mrazák, spíž nebo komoru (nejvýš 6 fotek). Spoonora najde, co ze seznamu doma je, a zbytek ti nabídne zaškrtnout ke koupi.")}</p>
    <div class="fridge-photos" id="shop-photos"></div>
    <p class="recipe-note">💡 ${t("Nejlíp to funguje při dobrém světle, s otevřenými dvířky a když jsou vidět etikety. Výsledek před použitím uvidíš a můžeš ho opravit.")}</p>`;
}

function drawShopThumbs() {
  const box = document.getElementById("shop-photos");
  box.replaceChildren();
  shopPhotos.forEach((file, index) => {
    const thumb = document.createElement("div");
    thumb.className = "fridge-thumb";
    const img = document.createElement("img");
    img.src = URL.createObjectURL(file);
    img.onload = () => URL.revokeObjectURL(img.src);
    const remove = document.createElement("button");
    remove.textContent = "✕";
    remove.title = t("Odebrat fotku");
    remove.addEventListener("click", () => { shopPhotos.splice(index, 1); drawShopThumbs(); });
    thumb.append(img, remove);
    box.appendChild(thumb);
  });
  if (shopPhotos.length < SHOP_MAX_PHOTOS) {
    const add = document.createElement("label");
    add.className = "fridge-thumb add";
    add.innerHTML = `${PHOTO_AI_ICON}<span>${shopPhotos.length ? t("Další fotka") : t("Vyfotit zásoby")}</span>
      <input type="file" accept="image/*" multiple hidden>`;
    add.querySelector("input").addEventListener("change", event => {
      const files = [...event.target.files].filter(file => file.type.startsWith("image/"));
      if (shopPhotos.length + files.length > SHOP_MAX_PHOTOS) toast(t("Nejvýš 6 fotek. Beru prvních šest."));
      shopPhotos = [...shopPhotos, ...files].slice(0, SHOP_MAX_PHOTOS);
      drawShopThumbs();
    });
    box.appendChild(add);
  }
  document.getElementById("shop-scan").disabled = shopPhotos.length === 0;
}

async function scanShopPhotos() {
  const button = document.getElementById("shop-scan");
  const run = ++shopRun;
  button.disabled = true;
  button.textContent = t("Prohlížím fotky…");
  const asked = [...shopItems];   // the answer points at the items by their number
  let data = null;
  try {
    const images = [];
    for (const file of shopPhotos) images.push(await blobToBase64(await shrinkImage(file, 1280)));
    data = await askFridgeAI({ task: "shopping", images, items: asked.map((item, id) => ({ id, name: item.name })) }, t("Zásoby"));
  } catch (error) {
    toast(t("Zásoby") + ": " + (error.message || t("nepovedlo se")), true);
  }
  if (run !== shopRun || !shopDialog.open || shopView !== "photos") return;   // closed or left meanwhile
  const seen = new Map();
  for (const row of (data && data.have) || []) if (asked[row.id]) seen.set(asked[row.id].id, row.sure !== false);
  if (!data || seen.size === 0) {
    if (data) toast(t("Na fotkách se nenašlo nic ze seznamu. Zkus jiné fotky."), true);
    button.disabled = false;
    button.textContent = t("Zjistit, co chybí");
    return;
  }
  // Only the parts of the shop that were in the photos at all: when nothing from
  // the household shelf is in them, we don't claim that all of it is missing.
  const parts = new Set(asked.filter(item => seen.has(item.id)).map(shopCategory));
  shopReview = asked.filter(item => parts.has(shopCategory(item))).map(item => ({
    item, seen: seen.has(item.id), sure: seen.get(item.id) !== false,
    buy: !seen.has(item.id) || item.to_buy,   // what someone ticked by hand stays ticked
  }));
  showShopView("review");
}

function shopReviewHtml() {
  const chips = rows => rows.map(row => `<label class="chip ${row.sure ? "" : "unsure"}">
      <input type="checkbox" data-index="${shopReview.indexOf(row)}" ${row.buy ? "checked" : ""}> ${escapeHtml(row.item.name)}${row.sure ? "" : " ?"}</label>`).join("");
  const missing = shopReview.filter(row => !row.seen);
  const home = shopReview.filter(row => row.seen);
  return `<p class="recipe-note">${t("Zelené položky se zaškrtnou ke koupi. Klepnutím to u kterékoli změníš. Otazník znamená, že je to jen odhad.")}</p>
    <h4 class="shop-cat">🛒 ${t("Na fotkách není")} <small>${missing.length}</small></h4>
    <div class="chips-row">${chips(missing) || `<span class="recipe-note">${t("Nic nechybí.")}</span>`}</div>
    <h4 class="shop-cat">✓ ${t("Je doma")} <small>${home.length}</small></h4>
    <div class="chips-row">${chips(home)}</div>
    <p class="recipe-note">${t("Částí obchodu, ze kterých na fotkách nic není (třeba drogerie), se výběr nedotkne.")}</p>`;
}

function updateShopApply() {
  document.getElementById("shop-apply").textContent =
    t("Použít") + " (" + t("{n} ke koupi", { n: shopReview.filter(row => row.buy).length }) + ")";
}

function applyShopReview() {
  for (const { item, buy } of shopReview) {
    if (buy !== item.to_buy && shopItems.includes(item)) changeShopItem(item, { to_buy: buy, bought: false, qty: item.default_qty });
  }
  shopPhotos = [];
  showShopView("pick");
  toast("✓ " + t("Výběr je upravený podle fotek"));
}

// ---------- Taps and typing ----------

shopDialog.addEventListener("click", async event => {
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) return showShopView(viewButton.dataset.view);
  if (event.target.id === "shop-add") {
    const row = await addShopItem(shopSearch, "other", true);
    if (!row) return;
    shopSearch = document.getElementById("shop-search").value = "";
    drawShopList();
    return;
  }
  const button = event.target.closest("[data-do]");
  if (!button) return;
  const action = button.dataset.do;
  const row = button.closest("[data-id]");
  const item = row && shopItems.find(candidate => candidate.id === row.dataset.id);

  if (action === "close") shopDialog.close();
  else if (action === "scan") scanShopPhotos();
  else if (action === "apply") applyShopReview();
  else if ((action === "less" || action === "more") && item) {
    changeShopItem(item, { qty: Math.min(99, Math.max(1, item.qty + (action === "more" ? 1 : -1))) });
    drawShopList();
  } else if (action === "bought" && item) {
    changeShopItem(item, { bought: !item.bought });
    drawShopList();
  } else if (action === "clear") {
    if (!confirm(t("Opravdu zrušit celý výběr?"))) return;
    shopToBuy().forEach(ticked => changeShopItem(ticked, { to_buy: false, bought: false, qty: ticked.default_qty }));
    drawShopList();
  } else if (action === "finish") {
    const bought = shopItems.filter(candidate => candidate.to_buy && candidate.bought);
    const left = shopToBuy().length - bought.length;
    if (left && !confirm(t("Dokončit nákup? Co je v košíku, ze seznamu zmizí. Zbylé položky ({n}) zůstanou zaškrtnuté na příště.", { n: left }))) return;
    bought.forEach(done => changeShopItem(done, { to_buy: false, bought: false, qty: done.default_qty }));
    toast("✓ " + t("Nákup dokončen"));
    showShopView(left ? "shop" : "pick");
  } else if (action === "add-new") {
    const name = document.getElementById("shop-new-name");
    if (!await addShopItem(name.value, document.getElementById("shop-new-category").value, false)) return;
    name.value = "";
    drawShopList();
  } else if (action === "remove" && item) {
    if (!confirm(t("Opravdu smazat „{name}“ ze seznamu?", { name: item.name }))) return;
    if (!await removeShoppingItem(item.id)) return;
    shopItems = shopItems.filter(candidate => candidate !== item);
    delete shopPending[item.id];
    shopChanges++;
    storeShop();
    drawShopList();
  }
});

shopDialog.addEventListener("change", event => {
  const box = event.target;
  if (box.matches(".chip input")) {   // the AI's findings: tick or untick one
    shopReview[box.dataset.index].buy = box.checked;
    updateShopApply();
    return;
  }
  const row = box.closest("[data-id]");
  const item = row && shopItems.find(candidate => candidate.id === row.dataset.id);
  if (!item) return;
  if (box.matches(".shop-tick input")) {
    changeShopItem(item, { to_buy: box.checked, bought: false, qty: item.default_qty });
    drawShopList();
  } else if (box.matches(".shop-edit-name")) {
    const name = box.value.trim();
    if (!name || shopItems.some(other => other !== item && plainText(other.name) === plainText(name))) {
      if (name) toast(t("Tahle položka už na seznamu je."), true);
      box.value = item.name;
      return;
    }
    changeShopItem(item, { name });
  } else if (box.matches(".shop-edit-category")) {
    changeShopItem(item, { category: box.value });
    drawShopList();
  } else if (box.matches(".shop-edit-qty input")) {
    const amount = Math.min(99, Math.max(1, Math.round(Number(box.value)) || 1));
    box.value = amount;
    // The amount for the next shopping follows, unless it's already on today's list.
    changeShopItem(item, item.to_buy ? { default_qty: amount } : { default_qty: amount, qty: amount });
  }
});

shopDialog.addEventListener("input", event => {
  if (event.target.id !== "shop-search") return;
  shopSearch = event.target.value;
  drawShopList();
});

shopDialog.addEventListener("keydown", event => {
  if (event.key !== "Enter") return;
  if (event.target.id === "shop-search" && !document.getElementById("shop-add").hidden) document.getElementById("shop-add").click();
  if (event.target.id === "shop-new-name") shopDialog.querySelector('[data-do="add-new"]').click();
});

// Closing the window drops an answer from the AI that is still on its way, and sends what waits.
shopDialog.addEventListener("close", () => { shopRun++; sendShopChanges(); });
document.querySelectorAll(".open-shop").forEach(button => button.addEventListener("click", () => openShop()));
