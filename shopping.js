// shopping.js — the family's shopping list. Made for the phone first.
//
// One list of everything we buy regularly (supabase/shopping.sql), shared by the family.
// The window has two main parts:
//   "Příprava"  (at home):     the whole list. Tick what we need and set how many.
//                              Favourites come first and are ticked in advance for every shopping trip;
//                              things we buy rarely are folded away at the end.
//   "V obchodě" (in the shop): only the ticked things, in big rows. Tap one when it's in the trolley.
// More screens:
//   "Upravit seznam": add, rename, move or delete items, set how many we usually buy (or no amount),
//     mark favourites and rarely bought things, and tie items into bundles (Halušky → Bryndza, Slanina).
//   "Co chybí? Vyfotit zásoby": a few photos of the fridge and the pantry; the AI finds
//     which things from the list are at home and ticks the ones that are missing.
//   "Poslat seznam": a picture of the list as a yellow sticky note, with one button to send it from the phone.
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
// How often we buy a thing: [key, mark, name]. Tapping the mark in "Upravit seznam" goes to the next one.
const SHOP_FREQUENCIES = [["normal", "☆", "Běžné"], ["fav", "⭐", "Oblíbené"], ["rare", "💤", "Málo časté"]];

let shopItems = [];     // rows of shopping_items
let shopPending = {};   // changes not yet saved in the database: { id: { to_buy: true, … } }
let shopChanges = 0;    // goes up with every change, so a list loaded meanwhile is not trusted
let shopProblem = "";   // why the list could not be loaded ("" = fine)
let shopWaiting = false; // a change could not be sent (no signal); it waits
let shopSending = false;
let shopTimer = null;
let shopView = "pick";  // "pick", "shop", "edit", "bundle", "photos", "review" or "send"
let shopBack = "pick";  // where "Zpět" goes from the editing screens
let shopSearch = "";    // what is typed in "Příprava"
let shopEditSearch = ""; // what is typed in "Upravit seznam"
let shopOpenId = "";    // the item whose details are unfolded in "Upravit seznam"
let shopBundleId = "";  // the item whose bundle is being picked
let shopRareOpen = false; // is "Málo časté" unfolded in "Příprava"?
let shopPhotos = [];    // photos of the fridge and the pantry (files)
let shopReview = [];    // what the AI found: [{ item, seen, sure, buy }]
let shopRun = 0;        // goes up with every question to the AI, so a late answer is ignored
let shopNote = null;    // the sticky-note picture of the list (a file), drawn when "Poslat seznam" opens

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

function shopFrequency(item) {
  return item.frequency === "fav" || item.frequency === "rare" ? item.frequency : "normal";
}

function shopToBuy() {
  return shopItems.filter(item => item.to_buy);
}

function shopItemById(id) {
  return shopItems.find(item => item.id === id);
}

// The other items of an item's bundle (ones deleted meanwhile are skipped).
function shopBundle(item) {
  return (item.with_items || []).map(shopItemById).filter(other => other && other !== item);
}

// What a tick looks like when it is fresh: not in the trolley yet, the usual amount.
function shopTicked(item) {
  return { to_buy: true, bought: false, qty: item.default_qty };
}

function shopUnticked(item) {
  return { to_buy: false, bought: false, qty: item.default_qty };
}

// "3×", or nothing when the amount is left to the shopper.
function shopAmount(item) {
  return item.qty ? item.qty + "×" : "";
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
    sortShopItems();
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
  shopSearch = shopEditSearch = shopOpenId = "";
  drawShop();
  if (!shopDialog.open) shopDialog.showModal();
  refreshShopping();
}

function showShopView(view) {
  const editing = ["edit", "bundle"];
  if (editing.includes(view) && !editing.includes(shopView)) shopBack = shopView === "shop" || shopView === "send" ? "shop" : "pick";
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
  const send = document.getElementById("shop-send");
  if (send) send.disabled = left === 0;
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

function shopTabs(tabs) {
  return `<div class="shop-tabs">${tabs.map(([view, label]) =>
    `<button data-view="${view}" class="${shopView === view ? "active" : ""}">${label}</button>`).join("")}</div>`;
}

function drawShop() {
  const head = document.getElementById("shop-head");
  const foot = document.getElementById("shop-foot");
  shopDialog.dataset.screen = shopView;   // for the styles

  if (shopView === "pick" || shopView === "shop") {
    head.innerHTML = shopTitle(CART_ICON, t("Nákupní seznam")) +
      shopTabs([["pick", "📝 " + t("Příprava")], ["shop", "🛒 " + t("V obchodě") + ` <b id="shop-tab-count" hidden></b>`]]) +
      (shopView === "pick" ? `<div class="url-row">
        <input type="search" id="shop-search" value="${escapeHtml(shopSearch)}" placeholder="${t("Hledat nebo přidat položku…")}" enterkeyhint="done">
        <button class="ghost add-own" id="shop-add" hidden>＋ ${t("Přidat")}</button>
      </div>` : "");
    foot.innerHTML = shopView === "pick"
      ? `<button class="ghost" data-view="photos">${PHOTO_AI_ICON} ${t("Co chybí? Vyfotit zásoby")}</button>
         <button class="cta" id="shop-go" data-view="shop"></button>`
      : `<button class="ghost" id="shop-send" data-view="send">📤 ${t("Poslat seznam")}</button>
         <button class="cta" id="shop-finish" data-do="finish">✓ ${t("Dokončit nákup")}</button>`;
  } else if (shopView === "edit") {
    head.innerHTML = shopTitle("✏️", t("Upravit seznam"), shopBack) + `<div class="url-row">
        <input type="search" id="shop-edit-search" value="${escapeHtml(shopEditSearch)}" placeholder="${t("Hledat nebo přidat položku…")}" enterkeyhint="done">
        <button class="ghost add-own" id="shop-edit-add" hidden>＋ ${t("Přidat")}</button>
      </div>`;
    foot.innerHTML = "";
  } else if (shopView === "bundle") {
    const item = shopItemById(shopBundleId);
    head.innerHTML = shopTitle("🔗", escapeHtml(item ? item.name : ""), "edit");
    foot.innerHTML = `<button class="cta" data-view="edit">${t("Hotovo")}</button>`;
  } else if (shopView === "photos") {
    head.innerHTML = shopTitle(PHOTO_AI_ICON, t("Co máme doma?"), "pick");
    foot.innerHTML = `<button class="cta" id="shop-scan" data-do="scan">${t("Zjistit, co chybí")}</button>`;
  } else if (shopView === "send") {
    head.innerHTML = shopTitle("📤", t("Poslat seznam"), "shop");
    foot.innerHTML = "";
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
  list.innerHTML = { pick: shopPickHtml, shop: shopBuyHtml, edit: shopEditHtml, bundle: shopBundleHtml,
    photos: shopPhotosHtml, review: shopReviewHtml, send: shopSendHtml }[shopView]();
  list.scrollTop = top;
  if (shopView === "photos") drawShopThumbs();
  if (shopView === "review") updateShopApply();
  if (shopView === "send") drawShopNote();
  // "Přidat" appears when the typed words are not on the list yet.
  for (const [view, words, id] of [["pick", shopSearch, "shop-add"], ["edit", shopEditSearch, "shop-edit-add"]]) {
    if (shopView === view) document.getElementById(id).hidden = !words.trim() || shopItems.some(item => plainText(item.name) === plainText(words.trim()));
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

function shopPickRow(item) {
  return `<div class="shop-row ${item.to_buy ? "on" : ""}" data-id="${item.id}">
    <label class="shop-tick"><input type="checkbox" ${item.to_buy ? "checked" : ""}><span class="shop-box"></span>
      <span class="shop-name">${escapeHtml(item.name)}</span></label>
    ${item.to_buy ? `<div class="shop-stepper">
      <button data-do="less" title="${t("Méně")}" ${item.qty ? "" : "disabled"}>−</button>
      <b title="${item.qty ? "" : t("bez množství")}">${shopAmount(item) || "–"}</b>
      <button data-do="more" title="${t("Více")}" ${item.qty >= 99 ? "disabled" : ""}>+</button>
    </div>` : ""}
  </div>`;
}

function shopPickGroups(items) {
  return shopGroups(items).map(([key, emoji, name, group]) =>
    `<h4 class="shop-cat">${emoji} ${t(name)}</h4>${group.map(shopPickRow).join("")}`).join("");
}

function shopPickHtml() {
  if (shopItems.length === 0) return shopEmpty();
  const words = plainText(shopSearch.trim());
  if (words) {   // searching: everything that fits, wherever it normally sits
    const found = shopItems.filter(item => plainText(item.name).includes(words));
    return found.length ? shopPickGroups(found)
      : `<p class="shop-empty">${t("Na seznamu nic takového není. Tlačítkem „Přidat“ to na něj dáš.")}</p>`;
  }
  const ticked = shopToBuy().length;
  const favourites = shopItems.filter(item => shopFrequency(item) === "fav");
  const rare = shopItems.filter(item => shopFrequency(item) === "rare");
  const rest = shopItems.filter(item => !favourites.includes(item) && !rare.includes(item));
  const rareTicked = rare.filter(item => item.to_buy).length;
  return (ticked ? `<p class="shop-summary">${t("Zaškrtnuto")}: <b>${ticked}</b>
      <button class="link" data-do="clear">${t("Zrušit výběr")}</button></p>` : "") +
    (favourites.length ? `<h4 class="shop-cat fav">⭐ ${t("Oblíbené")}</h4>${shopGroups(favourites).map(group => group[3].map(shopPickRow).join("")).join("")}` : "") +
    shopPickGroups(rest) +
    (rare.length ? `<details class="shop-rare" ${shopRareOpen ? "open" : ""}>
      <summary>💤 ${t("Málo časté")} <small>${rare.length}</small>${rareTicked ? ` <b>${rareTicked} ✓</b>` : ""}</summary>
      ${shopGroups(rare).map(group => group[3].map(shopPickRow).join("")).join("")}
    </details>` : "");
}

// Tick or untick by hand. Ticking also brings in the item's bundle.
function tickShopItem(item, on) {
  changeShopItem(item, on ? shopTicked(item) : shopUnticked(item));
  if (!on) return;
  const added = shopBundle(item).filter(other => !other.to_buy);
  added.forEach(other => changeShopItem(other, shopTicked(other)));
  if (added.length) toast("🔗 " + t("Přidáno také") + ": " + added.map(other => other.name).join(", "));
}

// How often we buy it. A favourite is ticked in advance: right now, and again after every shopping trip.
// Taking the star away takes the tick away too.
function setShopFrequency(item, key) {
  const was = shopFrequency(item);
  // The tick comes with the star and goes with it (unless the thing is already in the trolley).
  const tick = key === "fav" && !item.to_buy ? shopTicked(item) : was === "fav" && key !== "fav" && !item.bought ? shopUnticked(item) : {};
  changeShopItem(item, { frequency: key, ...tick });
}

// A fresh start: nothing ticked except the favourites.
function resetShopTicks(items) {
  items.forEach(item => changeShopItem(item, shopFrequency(item) === "fav" ? shopTicked(item) : shopUnticked(item)));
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
        <b class="shop-qty">${shopAmount(item)}</b>
      </button>`).join("")}`).join("");
}

// ---------- "Upravit seznam": the items themselves ----------

// The items in the same part of the shop, in their order on the list.
function shopNeighbours(item) {
  return shopItems.filter(other => shopCategory(other) === shopCategory(item));
}

// Put an item on a given place (1 = first) within its part of the shop.
// The others move up or down to make room; the whole part is numbered again.
function moveShopItem(item, position) {
  const others = shopNeighbours(item).filter(other => other !== item);
  const place = Math.min(others.length, Math.max(0, Math.round(position) - 1));
  others.splice(place, 0, item);
  others.forEach((other, index) => {
    if (other.sort !== (index + 1) * 10) changeShopItem(other, { sort: (index + 1) * 10 });
  });
  sortShopItems();
}

// Keep the list in the order of its "sort" numbers (the same order the database gives).
function sortShopItems() {
  shopItems.sort((a, b) => (a.sort || 0) - (b.sort || 0) || a.name.localeCompare(b.name, "cs"));
}

function shopOptions(list, chosen) {
  return list.map(([key, emoji, name]) =>
    `<option value="${key}" ${key === chosen ? "selected" : ""}>${emoji} ${t(name)}</option>`).join("");
}

function shopEditHtml() {
  if (shopItems.length === 0) return shopEmpty();
  const words = plainText(shopEditSearch.trim());
  const items = shopItems.filter(item => !words || plainText(item.name).includes(words));
  if (items.length === 0) return `<p class="shop-empty">${t("Na seznamu nic takového není. Tlačítkem „Přidat“ to na něj dáš.")}</p>`;
  return `<p class="recipe-note">${t("Změny se ukládají hned a platí pro všechny.")} ${t("Číslo je typické množství; prázdné pole znamená bez množství (kolik koupit, nechá se na nakupujícím).")}
      ${t("Značka vlevo: ⭐ oblíbené (v Přípravě nahoře a vždy předzaškrtnuté), 💤 málo časté (sbalené na konci). Šipka ukáže další nastavení, i pozici na seznamu.")}</p>` +
    shopGroups(items).map(([key, emoji, name, group]) => `
      <h4 class="shop-cat">${emoji} ${t(name)} <small>${group.length}</small></h4>
      ${group.map(item => {
        const frequency = SHOP_FREQUENCIES.find(([mark]) => mark === shopFrequency(item));
        const bundle = shopBundle(item);
        const open = item.id === shopOpenId;
        const neighbours = open ? shopNeighbours(item) : [];
        const position = neighbours.indexOf(item) + 1;
        return `<div class="shop-edit-row ${open ? "open" : ""}" data-id="${item.id}">
          <button class="round shop-mark ${frequency[0]}" data-do="frequency" title="${t(frequency[2])}">${frequency[1]}</button>
          <input class="shop-edit-name" value="${escapeHtml(item.name)}" maxlength="80" title="${t("Název")}">
          <label class="shop-edit-qty" title="${t("Typické množství")}"><input type="number" min="1" max="99" inputmode="numeric" placeholder="–" value="${item.default_qty || ""}"> ×</label>
          <button class="round" data-do="unfold" title="${t("Další nastavení")}">${open ? "▴" : bundle.length ? "🔗" : "▾"}</button>
          ${open ? `<div class="shop-edit-more">
            <label>${t("Část obchodu")}<select class="shop-edit-category">${shopOptions(SHOP_CATEGORIES, shopCategory(item))}</select></label>
            <label>${t("Jak často")}<select class="shop-edit-frequency">${shopOptions(SHOP_FREQUENCIES, frequency[0])}</select></label>
            <div class="shop-edit-position">
              <span>↕️ ${t("Pozice v části obchodu")}</span>
              <button class="round" data-do="up" title="${t("Výš")}" ${position <= 1 ? "disabled" : ""}>▲</button>
              <input type="number" class="shop-edit-place" min="1" max="${neighbours.length}" inputmode="numeric" value="${position}">
              <span>${t("z")} ${neighbours.length}</span>
              <button class="round" data-do="down" title="${t("Níž")}" ${position >= neighbours.length ? "disabled" : ""}>▼</button>
            </div>
            <div class="shop-edit-bundle">
              <span>🔗 ${t("Když ji zaškrtnu, zaškrtnout i")}: <b>${bundle.length ? escapeHtml(bundle.map(other => other.name).join(", ")) : t("nic")}</b></span>
              <button class="ghost" data-do="bundle">${t("Vybrat")}</button>
            </div>
            <button class="ghost danger" data-do="remove">🗑 ${t("Smazat ze seznamu")}</button>
          </div>` : ""}
        </div>`;
      }).join("")}`).join("");
}

async function addShopItem(name, toBuy) {
  name = name.trim().slice(0, 80);
  if (!name) return null;
  name = name[0].toUpperCase() + name.slice(1);   // like the rest of the list
  if (shopItems.some(item => plainText(item.name) === plainText(name))) {
    toast(t("Tahle položka už na seznamu je."), true);
    return null;
  }
  // At the end of "Ostatní", without an amount.
  const sort = Math.max(0, ...shopItems.filter(item => shopCategory(item) === "other").map(item => item.sort || 0)) + 10;
  const row = await addShoppingItem({ name, category: "other", default_qty: null, qty: null, to_buy: toBuy, sort });
  if (!row) return null;
  shopItems.push(row);
  sortShopItems();
  shopChanges++;
  storeShop();
  toast("➕ " + t("Přidáno na seznam") + ": " + name);
  return row;
}

// A bundle: which other items get ticked together with this one.
function shopBundleHtml() {
  const item = shopItemById(shopBundleId);
  if (!item) return shopEmpty();
  const chosen = shopBundle(item);
  // The chosen ones first, then the rest in the order of the shop.
  const others = [...chosen, ...shopGroups(shopItems).flatMap(group => group[3]).filter(other => other !== item && !chosen.includes(other))];
  return `<p class="recipe-note">${t("Když zaškrtneš „{name}“, zaškrtnou se v Přípravě i vybrané položky. Třeba k haluškám brynza a slanina.", { name: escapeHtml(item.name) })}</p>
    <div class="chips-row">${others.map(other => `<label class="chip">
      <input type="checkbox" data-bundle="${other.id}" ${chosen.includes(other) ? "checked" : ""}> ${escapeHtml(other.name)}</label>`).join("")}</div>`;
}

// ---------- "Poslat seznam": a picture of the list ----------

// What is still to buy, in the order of the shop.
function shopLeft() {
  return shopGroups(shopItems.filter(item => item.to_buy && !item.bought)).flatMap(group => group[3]);
}

function shopSendHtml() {
  if (shopLeft().length === 0) return `<p class="shop-empty">${t("Není co poslat: nic není zaškrtnuté.")}</p>`;
  return `<div class="shop-note" id="shop-note"><span class="recipe-note">${t("Kreslím lísteček…")}</span></div>
    <div class="fridge-actions shop-note-actions">
      <button class="cta" data-do="share-note" id="shop-note-share" hidden>📤 ${t("Poslat jako obrázek")}</button>
    </div>`;
}

// The handwriting font for the note is loaded only when someone wants the note.
let shopFontReady = null;
function loadShopFont() {
  if (!shopFontReady) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Caveat:wght@600&display=swap";
    shopFontReady = new Promise(resolve => {
      link.onload = () => document.fonts.load('600 48px "Caveat"', "Nákup žluťoučký 3×").then(resolve, resolve);
      link.onerror = resolve;
      setTimeout(resolve, 4000);   // no font? Draw with the phone's own handwriting font instead.
    });
    document.head.appendChild(link);
  }
  return shopFontReady;
}

// Draw the list as a yellow, ruled sticky note with two columns.
async function drawShopNote() {
  const box = document.getElementById("shop-note");
  if (!box) return;
  const run = ++shopRun;
  shopNote = null;
  await loadShopFont();
  const items = shopLeft();
  const WIDTH = 1080, LINE = 66, TOP = 230, SIDE = 70, GAP = 40;
  const rows = Math.ceil(items.length / 2);
  const height = Math.max(WIDTH, TOP + rows * LINE + 110);
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = height;
  const pen = canvas.getContext("2d");
  const font = size => `600 ${size}px "Caveat", "Segoe Print", "Bradley Hand", cursive`;

  // The paper: yellow, a little darker towards the bottom, with the sticky strip on top.
  const paper = pen.createLinearGradient(0, 0, 0, height);
  paper.addColorStop(0, "#fff38a");
  paper.addColorStop(1, "#fbe45f");
  pen.fillStyle = paper;
  pen.fillRect(0, 0, WIDTH, height);
  pen.fillStyle = "rgba(190, 150, 0, 0.16)";
  pen.fillRect(0, 0, WIDTH, 84);
  // The folded corner.
  pen.fillStyle = "#1c1c1c";
  pen.beginPath(); pen.moveTo(WIDTH, height - 90); pen.lineTo(WIDTH - 90, height); pen.lineTo(WIDTH, height); pen.fill();
  pen.fillStyle = "#e6cb3f";
  pen.beginPath(); pen.moveTo(WIDTH, height - 90); pen.lineTo(WIDTH - 90, height); pen.lineTo(WIDTH - 90, height - 90); pen.fill();

  // The title and the date, then the ruled lines.
  pen.fillStyle = "#1d2b6b";
  pen.textBaseline = "alphabetic";
  pen.font = font(88);
  pen.fillText(t("Nákup"), SIDE, 172);
  pen.font = font(44);
  pen.textAlign = "right";
  pen.fillText(new Date().toLocaleDateString(LANG === "en" ? "en-GB" : "cs-CZ", { weekday: "short", day: "numeric", month: "numeric" }), WIDTH - SIDE, 172);
  pen.textAlign = "left";
  pen.strokeStyle = "rgba(60, 100, 190, 0.35)";
  pen.lineWidth = 2;
  for (let y = TOP; y <= height - 100; y += LINE) {
    pen.beginPath(); pen.moveTo(SIDE - 20, y); pen.lineTo(WIDTH - SIDE + 20, y); pen.stroke();
  }

  // Two columns, filled downwards: the left one first.
  const columnWidth = (WIDTH - 2 * SIDE - GAP) / 2;
  items.forEach((item, index) => {
    const x = SIDE + (index < rows ? 0 : columnWidth + GAP);
    const y = TOP + ((index < rows ? index : index - rows) + 1) * LINE - 16;
    let text = (item.qty > 1 ? item.qty + "× " : "") + item.name;   // "1×" goes without saying
    let size = 50;
    pen.font = font(size);
    // Long names get smaller, and the longest ones are cut short.
    while (size > 36 && pen.measureText(text).width > columnWidth - 44) pen.font = font(size -= 2);
    while (text.length > 4 && pen.measureText(text).width > columnWidth - 44) text = text.slice(0, -2).trimEnd() + "…";
    pen.strokeStyle = "#1d2b6b";
    pen.lineWidth = 3;
    pen.strokeRect(x + 2, y - 28, 26, 26);   // a little box to tick with a pen
    pen.fillText(text, x + 44, y);
  });

  const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
  if (run !== shopRun || shopView !== "send" || !blob || !box.isConnected) return;
  shopNote = new File([blob], "nakupni-seznam.png", { type: "image/png" });
  const img = document.createElement("img");
  img.alt = t("Nákupní seznam");
  img.src = URL.createObjectURL(blob);
  box.replaceChildren(img);
  document.getElementById("shop-note-share").hidden = false;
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
    // A favourite is ticked unless the photos show it at home. Otherwise: what someone ticked by hand
    // stays ticked, and things we buy rarely are not offered just because they aren't at home.
    buy: shopFrequency(item) === "fav" ? !seen.has(item.id) : item.to_buy || (!seen.has(item.id) && shopFrequency(item) !== "rare"),
  }));
  showShopView("review");
}

function shopReviewHtml() {
  const chips = rows => rows.map(row => `<label class="chip ${row.sure ? "" : "unsure"}">
      <input type="checkbox" data-index="${shopReview.indexOf(row)}" ${row.buy ? "checked" : ""}> ${shopFrequency(row.item) === "fav" ? "⭐ " : ""}${escapeHtml(row.item.name)}${row.sure ? "" : " ?"}</label>`).join("");
  const missing = shopReview.filter(row => !row.seen);
  const home = shopReview.filter(row => row.seen);
  return `<p class="recipe-note">${t("Zelené položky se zaškrtnou ke koupi. Klepnutím to u kterékoli změníš. Otazník znamená, že je to jen odhad.")}</p>
    <h4 class="shop-cat">🛒 ${t("Na fotkách není")} <small>${missing.length}</small></h4>
    <div class="chips-row">${chips(missing) || `<span class="recipe-note">${t("Nic nechybí.")}</span>`}</div>
    <h4 class="shop-cat">✓ ${t("Je doma")} <small>${home.length}</small></h4>
    <div class="chips-row">${chips(home)}</div>
    <p class="recipe-note">${t("Částí obchodu, ze kterých na fotkách nic není (třeba drogerie), se výběr nedotkne. Málo časté položky se samy nezaškrtnou.")}</p>`;
}

function updateShopApply() {
  document.getElementById("shop-apply").textContent =
    t("Použít") + " (" + t("{n} ke koupi", { n: shopReview.filter(row => row.buy).length }) + ")";
}

function applyShopReview() {
  for (const { item, buy } of shopReview) {
    if (buy !== item.to_buy && shopItems.includes(item)) changeShopItem(item, buy ? shopTicked(item) : shopUnticked(item));
  }
  shopPhotos = [];
  showShopView("pick");
  toast("✓ " + t("Výběr je upravený podle fotek"));
}

// ---------- Taps and typing ----------

shopDialog.addEventListener("click", async event => {
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) return showShopView(viewButton.dataset.view);
  if (event.target.id === "shop-add" || event.target.id === "shop-edit-add") {
    const inPick = event.target.id === "shop-add";
    const row = await addShopItem(inPick ? shopSearch : shopEditSearch, inPick);
    if (!row) return;
    if (inPick) shopSearch = document.getElementById("shop-search").value = "";
    else {
      shopEditSearch = document.getElementById("shop-edit-search").value = "";
      shopOpenId = row.id;   // unfolded, so the part of the shop can be set right away
    }
    drawShopList();
    if (!inPick) shopDialog.querySelector(`[data-id="${row.id}"]`).scrollIntoView({ block: "center" });
    return;
  }
  const button = event.target.closest("[data-do]");
  if (!button) return;
  const action = button.dataset.do;
  const row = button.closest("[data-id]");
  const item = row && shopItemById(row.dataset.id);

  if (action === "close") shopDialog.close();
  else if (action === "scan") scanShopPhotos();
  else if (action === "apply") applyShopReview();
  else if ((action === "less" || action === "more") && item) {
    // Below 1 there is "no amount": the shopper decides.
    const amount = (item.qty || 0) + (action === "more" ? 1 : -1);
    changeShopItem(item, { qty: amount < 1 ? null : Math.min(99, amount) });
    drawShopList();
  } else if (action === "bought" && item) {
    changeShopItem(item, { bought: !item.bought });
    drawShopList();
  } else if (action === "clear") {
    if (!confirm(t("Opravdu zrušit celý výběr? Zaškrtnuté zůstanou jen oblíbené."))) return;
    resetShopTicks(shopItems.filter(candidate => candidate.to_buy || shopFrequency(candidate) === "fav"));
    drawShopList();
  } else if (action === "finish") {
    const bought = shopItems.filter(candidate => candidate.to_buy && candidate.bought);
    const left = shopToBuy().length - bought.length;
    if (left && !confirm(t("Dokončit nákup? Co je v košíku, ze seznamu zmizí. Zbylé položky ({n}) zůstanou zaškrtnuté na příště.", { n: left }))) return;
    // What was bought leaves the list, and the favourites are ticked again for next time.
    resetShopTicks(shopItems.filter(candidate => (candidate.to_buy && candidate.bought) || (shopFrequency(candidate) === "fav" && !candidate.to_buy)));
    toast("✓ " + t("Nákup dokončen. Oblíbené jsou zaškrtnuté na příště."));
    showShopView(left ? "shop" : "pick");
  } else if (action === "frequency" && item) {
    // The mark goes round: ordinary → favourite → rare → ordinary.
    const next = SHOP_FREQUENCIES[(SHOP_FREQUENCIES.findIndex(([key]) => key === shopFrequency(item)) + 1) % SHOP_FREQUENCIES.length];
    setShopFrequency(item, next[0]);
    toast(next[1] + " " + item.name + ": " + t(next[2]));
    drawShopList();
  } else if ((action === "up" || action === "down") && item) {
    moveShopItem(item, shopNeighbours(item).indexOf(item) + 1 + (action === "up" ? -1 : 1));
    drawShopList();
  } else if (action === "unfold" && item) {
    shopOpenId = shopOpenId === item.id ? "" : item.id;
    drawShopList();
  } else if (action === "bundle" && item) {
    shopBundleId = item.id;
    showShopView("bundle");
  } else if (action === "remove" && item) {
    if (!confirm(t("Opravdu smazat „{name}“ ze seznamu?", { name: item.name }))) return;
    if (!await removeShoppingItem(item.id)) return;
    shopItems = shopItems.filter(candidate => candidate !== item);
    delete shopPending[item.id];
    shopChanges++;
    storeShop();
    drawShopList();
  } else if (action === "share-note" && shopNote) {
    if (navigator.canShare && navigator.canShare({ files: [shopNote] })) {
      try {
        await navigator.share({ files: [shopNote] });   // the phone's own sharing sheet
      } catch (error) {
        if (error.name !== "AbortError") toast(t("Sdílení se nepovedlo."), true);   // closing the sheet is not an error
      }
    } else {
      // No sharing here (a computer): the picture is downloaded instead.
      const link = document.createElement("a");
      link.href = URL.createObjectURL(shopNote);
      link.download = shopNote.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    }
  }
});

shopDialog.addEventListener("change", async event => {
  const box = event.target;
  if (box.matches(".chip input[data-index]")) {   // the AI's findings: tick or untick one
    shopReview[box.dataset.index].buy = box.checked;
    updateShopApply();
    return;
  }
  if (box.matches(".chip input[data-bundle]")) {   // one more (or one less) in the bundle
    const item = shopItemById(shopBundleId);
    if (!item) return;
    const ids = shopBundle(item).map(other => other.id).filter(id => id !== box.dataset.bundle);
    if (box.checked) ids.push(box.dataset.bundle);
    changeShopItem(item, { with_items: ids });
    return;
  }
  const row = box.closest("[data-id]");
  const item = row && shopItemById(row.dataset.id);
  if (!item) return;
  if (box.matches(".shop-tick input")) {
    tickShopItem(item, box.checked);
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
    // It goes to the end of its new part of the shop.
    const last = Math.max(0, ...shopItems.filter(other => other !== item && shopCategory(other) === box.value).map(other => other.sort || 0));
    changeShopItem(item, { category: box.value, sort: last + 10 });
    sortShopItems();
    drawShopList();
  } else if (box.matches(".shop-edit-place")) {
    moveShopItem(item, Number(box.value) || 1);
    drawShopList();
  } else if (box.matches(".shop-edit-frequency")) {
    setShopFrequency(item, box.value);
    drawShopList();
  } else if (box.matches(".shop-edit-qty input")) {
    // An empty box = no amount. Otherwise a whole number from 1 to 99.
    const amount = box.value.trim() === "" ? null : Math.min(99, Math.max(1, Math.round(Number(box.value)) || 1));
    box.value = amount || "";
    // The amount for the next shopping follows, unless it's already on today's list.
    changeShopItem(item, item.to_buy ? { default_qty: amount } : { default_qty: amount, qty: amount });
  }
});

shopDialog.addEventListener("input", event => {
  if (event.target.id === "shop-search") shopSearch = event.target.value;
  else if (event.target.id === "shop-edit-search") shopEditSearch = event.target.value;
  else return;
  drawShopList();
});

// Remember whether "Málo časté" is unfolded, so ticking inside doesn't fold it.
shopDialog.addEventListener("toggle", event => {
  if (event.target.matches && event.target.matches(".shop-rare")) shopRareOpen = event.target.open;
}, true);

shopDialog.addEventListener("keydown", event => {
  if (event.key !== "Enter") return;
  const add = { "shop-search": "shop-add", "shop-edit-search": "shop-edit-add" }[event.target.id];
  if (add && !document.getElementById(add).hidden) document.getElementById(add).click();
});

// Closing the window drops an answer from the AI that is still on its way, and sends what waits.
shopDialog.addEventListener("close", () => { shopRun++; sendShopChanges(); });
document.querySelectorAll(".open-shop").forEach(button => button.addEventListener("click", () => openShop()));
