// shopping.js — the family's shopping list. Made for the phone first.
//
// One list of everything we buy regularly (supabase/shopping.sql), shared by the family.
// The window has two main parts:
//   "Příprava"  (at home):     the whole list. Tick what we need and set how many.
//                              Favourites come first, things we buy rarely are folded away at the end.
//   "V obchodě" (in the shop): only the ticked things, in big rows. Tap one when it's in the trolley.
// More screens:
//   "Upravit seznam": add, rename, move or delete items, set how many we usually buy (or no amount),
//     mark favourites and rarely bought things, and tie items into bundles (Halušky → Bryndza, Slanina).
//     A second tab holds the people the list can be sent to.
//   "Co chybí? Vyfotit zásoby": a few photos of the fridge and the pantry; the AI finds
//     which things from the list are at home and ticks the ones that are missing.
//   "Poslat seznam": by e-mail or text message to one of those people, through the phone's
//     own sharing, or as a picture of a yellow sticky note.
//
// Ticks work without a signal too: the list is remembered in the browser and
// changes that didn't get through are sent again when the connection is back.

const shopDialog = document.getElementById("shop");
const SHOP_MAX_PHOTOS = 6;
// A favourite the photos showed at home stays out of the top group for this long.
const SHOP_HOME_DAYS = 3;

// The parts of the shop, in the order we walk through it: [key, emoji, name].
const SHOP_CATEGORIES = [
  ["bakery", "🥖", "Pečivo"], ["dairy", "🥛", "Mléčné a vejce"], ["meat", "🥩", "Maso, uzeniny a ryby"],
  ["veg", "🥕", "Zelenina"], ["fruit", "🍎", "Ovoce"], ["pantry", "🍝", "Trvanlivé"], ["drinks", "🧃", "Nápoje"],
  ["snacks", "🍪", "Sladké a slané"], ["household", "🧻", "Drogerie a domácnost"], ["other", "🛒", "Ostatní"],
];
// How often we buy a thing: [key, mark, name]. Tapping the mark in "Upravit seznam" goes to the next one.
const SHOP_FREQUENCIES = [["normal", "☆", "Běžné"], ["fav", "⭐", "Oblíbené"], ["rare", "💤", "Málo časté"]];

let shopItems = [];     // rows of shopping_items
let shopPeople = [];    // rows of shopping_recipients: who the list can be sent to
let shopPending = {};   // changes not yet saved in the database: { id: { to_buy: true, … } }
let shopChanges = 0;    // goes up with every change, so a list loaded meanwhile is not trusted
let shopProblem = "";   // why the list could not be loaded ("" = fine)
let shopWaiting = false; // a change could not be sent (no signal); it waits
let shopSending = false;
let shopTimer = null;
let shopView = "pick";  // "pick", "shop", "edit", "people", "bundle", "photos", "review" or "send"
let shopBack = "pick";  // where "Zpět" goes from the editing screens
let shopSearch = "";    // what is typed in "Příprava"
let shopEditSearch = ""; // what is typed in "Upravit seznam"
let shopOpenId = "";    // the item whose details are unfolded in "Upravit seznam"
let shopBundleId = "";  // the item whose bundle is being picked
let shopRareOpen = false; // is "Málo časté" unfolded in "Příprava"?
let shopPhotos = [];    // photos of the fridge and the pantry (files)
let shopReview = [];    // what the AI found: [{ item, seen, sure, buy }]
let shopRun = 0;        // goes up with every question to the AI, so a late answer is ignored
let shopNote = null;    // the sticky-note picture (a file), made when "Poslat seznam" opens
// Opened from a link in a sent list (…/?nakup): go straight to the list once we know who is signed in.
let shopFromLink = new URLSearchParams(location.search).has("nakup");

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

// Did photos show it at home in the last few days?
function shopSeenAtHome(item) {
  return item.home_seen_at && Date.now() - new Date(item.home_seen_at).getTime() < SHOP_HOME_DAYS * 86400000;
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
    if (shopFromLink && !document.getElementById("login").open) {
      toast(t("Pro nákupní seznam se nejdřív přihlas."));
      document.getElementById("login").showModal();
    }
    return;
  }
  if (shopFromLink) {
    shopFromLink = false;
    history.replaceState(null, "", location.pathname);   // a reload shouldn't open it again
    return openShop("shop");
  }
  if (shopItems.length === 0) {   // show what we remember until the fresh list arrives
    shopItems = readStored("shopping-items", []).filter(item => item && item.id && typeof item.name === "string");
    shopPending = readStored("shopping-pending", {});
    updateShopCounts();
  }
  await sendShopChanges();
  const stamp = shopChanges;
  const [{ rows, error }, people] = await Promise.all([loadShoppingItems(), loadShoppingRecipients()]);
  if (stamp !== shopChanges) return refreshShopping();   // something was ticked meanwhile: ask again
  if (people) shopPeople = people;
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
  shopSearch = shopEditSearch = shopOpenId = "";
  drawShop();
  if (!shopDialog.open) shopDialog.showModal();
  refreshShopping();
}

function showShopView(view) {
  const editing = ["edit", "people", "bundle"];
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
  } else if (shopView === "edit" || shopView === "people") {
    head.innerHTML = shopTitle("✏️", t("Upravit seznam"), shopBack) +
      shopTabs([["edit", "🧾 " + t("Položky")], ["people", "👥 " + t("Příjemci")]]) +
      (shopView === "edit" ? `<div class="url-row">
        <input type="search" id="shop-edit-search" value="${escapeHtml(shopEditSearch)}" placeholder="${t("Hledat nebo přidat položku…")}" enterkeyhint="done">
        <button class="ghost add-own" id="shop-edit-add" hidden>＋ ${t("Přidat")}</button>
      </div>` : "");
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
  list.innerHTML = { pick: shopPickHtml, shop: shopBuyHtml, edit: shopEditHtml, people: shopPeopleHtml, bundle: shopBundleHtml,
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
  // Favourites sit at the top, unless photos just showed them at home (ticked ones stay in sight).
  const favourites = shopItems.filter(item => shopFrequency(item) === "fav" && (item.to_buy || !shopSeenAtHome(item)));
  const rare = shopItems.filter(item => shopFrequency(item) === "rare");
  const rest = shopItems.filter(item => !favourites.includes(item) && !rare.includes(item));
  const rareTicked = rare.filter(item => item.to_buy).length;
  return (ticked ? `<p class="shop-summary">${t("Zaškrtnuto")}: <b>${ticked}</b>
      <button class="link" data-do="clear">${t("Zrušit výběr")}</button></p>` : "") +
    (favourites.length ? `<h4 class="shop-cat fav">⭐ ${t("Oblíbené")}</h4>${favourites.map(shopPickRow).join("")}` : "") +
    shopPickGroups(rest) +
    (rare.length ? `<details class="shop-rare" ${shopRareOpen ? "open" : ""}>
      <summary>💤 ${t("Málo časté")} <small>${rare.length}</small>${rareTicked ? ` <b>${rareTicked} ✓</b>` : ""}</summary>
      ${shopGroups(rare).map(group => group[3].map(shopPickRow).join("")).join("")}
    </details>` : "");
}

// Tick or untick by hand. Ticking also brings in the item's bundle.
function tickShopItem(item, on) {
  changeShopItem(item, { to_buy: on, bought: false, qty: item.default_qty });
  if (!on) return;
  const added = shopBundle(item).filter(other => !other.to_buy);
  added.forEach(other => changeShopItem(other, { to_buy: true, bought: false, qty: other.default_qty }));
  if (added.length) toast("🔗 " + t("Přidáno také") + ": " + added.map(other => other.name).join(", "));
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
      ${t("Značka vlevo: ⭐ oblíbené (v Přípravě nahoře), 💤 málo časté (sbalené na konci). Šipka ukáže další nastavení.")}</p>` +
    shopGroups(items).map(([key, emoji, name, group]) => `
      <h4 class="shop-cat">${emoji} ${t(name)} <small>${group.length}</small></h4>
      ${group.map(item => {
        const frequency = SHOP_FREQUENCIES.find(([mark]) => mark === shopFrequency(item));
        const bundle = shopBundle(item);
        const open = item.id === shopOpenId;
        return `<div class="shop-edit-row ${open ? "open" : ""}" data-id="${item.id}">
          <button class="round shop-mark ${frequency[0]}" data-do="frequency" title="${t(frequency[2])}">${frequency[1]}</button>
          <input class="shop-edit-name" value="${escapeHtml(item.name)}" maxlength="80" title="${t("Název")}">
          <label class="shop-edit-qty" title="${t("Typické množství")}"><input type="number" min="1" max="99" inputmode="numeric" placeholder="–" value="${item.default_qty || ""}"> ×</label>
          <button class="round" data-do="unfold" title="${t("Další nastavení")}">${open ? "▴" : bundle.length ? "🔗" : "▾"}</button>
          ${open ? `<div class="shop-edit-more">
            <label>${t("Část obchodu")}<select class="shop-edit-category">${shopOptions(SHOP_CATEGORIES, shopCategory(item))}</select></label>
            <label>${t("Jak často")}<select class="shop-edit-frequency">${shopOptions(SHOP_FREQUENCIES, frequency[0])}</select></label>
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
  const sort = Math.max(0, ...shopItems.map(item => item.sort || 0)) + 10;
  const row = await addShoppingItem({ name, category: "other", default_qty: 1, qty: 1, to_buy: toBuy, sort });
  if (!row) return null;
  shopItems.push(row);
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

// ---------- "Příjemci": who the list can be sent to ----------

function shopPeopleHtml() {
  return `<p class="recipe-note">${t("Komu se dá seznam poslat. Stačí e-mail nebo telefon; zpráva se otevře ve tvé poště nebo ve zprávách a odešleš ji sám.")}</p>
    ${shopPeople.map(person => `<div class="shop-person" data-person="${person.id}">
      <input class="shop-person-name" value="${escapeHtml(person.name)}" maxlength="60" placeholder="${t("Jméno")}">
      <button class="round" data-do="remove-person" title="${t("Smazat")}">🗑</button>
      <input class="shop-person-email" type="email" value="${escapeHtml(person.email || "")}" placeholder="${t("E-mail")}" autocomplete="off">
      <input class="shop-person-phone" type="tel" value="${escapeHtml(person.phone || "")}" placeholder="${t("Telefon")}" autocomplete="off">
    </div>`).join("")}
    <h4 class="shop-cat">＋ ${t("Nový příjemce")}</h4>
    <div class="shop-person new">
      <input id="shop-person-name" maxlength="60" placeholder="${t("Jméno")}">
      <input id="shop-person-email" class="shop-person-email" type="email" placeholder="${t("E-mail")}" autocomplete="off">
      <input id="shop-person-phone" class="shop-person-phone" type="tel" placeholder="${t("Telefon")}" autocomplete="off">
      <button class="cta" data-do="add-person">＋ ${t("Přidat")}</button>
    </div>`;
}

// ---------- "Poslat seznam" ----------

// The address that opens the list straight away.
function shopLink() {
  return location.origin + location.pathname + "?nakup";
}

// What is still to buy, in the order of the shop.
function shopLeft() {
  return shopGroups(shopItems.filter(item => item.to_buy && !item.bought));
}

// The list as plain text, by part of the shop: for an e-mail or the phone's sharing.
function shopListText() {
  const groups = shopLeft();
  return t("Nákupní seznam") + " (" + groups.flatMap(group => group[3]).length + ")\n\n" +
    groups.map(([key, emoji, name, group]) =>
      t(name).toUpperCase() + "\n" + group.map(item => "• " + item.name + (item.qty > 1 ? " " + item.qty + "×" : "")).join("\n")).join("\n\n") +
    "\n\n" + t("Odškrtávat můžeš tady") + ": " + shopLink();
}

// A short one for a text message.
function shopListSms() {
  return t("Nákup") + ": " + shopLeft().flatMap(group => group[3])
    .map(item => (item.qty > 1 ? item.qty + "× " : "") + item.name).join(", ") + "\n" + shopLink();
}

function shopSendHtml() {
  const count = shopLeft().flatMap(group => group[3]).length;
  if (count === 0) return `<p class="shop-empty">${t("Není co poslat: nic není zaškrtnuté.")}</p>`;
  const mail = "?subject=" + encodeURIComponent(t("Nákupní seznam")) + "&body=" + encodeURIComponent(shopListText());
  const sms = "?&body=" + encodeURIComponent(shopListSms());   // "?&" works on both iPhone and Android
  return `<p class="recipe-note">${t("Zpráva obsahuje seznam ({n} položek) a odkaz, na kterém se dá odškrtávat. Otevře se připravená ve tvé poště nebo ve zprávách.", { n: count })}</p>
    ${shopPeople.map(person => `<div class="shop-send-row">
      <strong>${escapeHtml(person.name)}</strong>
      ${person.email ? `<a class="ghost" href="mailto:${encodeURIComponent(person.email)}${mail}">✉️ ${t("E-mail")}</a>` : ""}
      ${person.phone ? `<a class="ghost" href="sms:${encodeURIComponent(person.phone.replace(/[^\d+]/g, ""))}${sms}">💬 SMS</a>` : ""}
    </div>`).join("") || `<p class="recipe-note">${t("Zatím tu není žádný příjemce.")}</p>`}
    <div class="fridge-actions">
      <button class="ghost" data-view="people">👥 ${t("Upravit příjemce")}</button>
      ${navigator.share ? `<button class="ghost" data-do="share-text">📤 ${t("Sdílet jinak")}</button>` : ""}
      <button class="ghost" data-do="copy-text">📋 ${t("Zkopírovat")}</button>
    </div>
    <h4 class="shop-cat">📝 ${t("Jako lísteček")}</h4>
    <p class="recipe-note">${t("Obrázek seznamu, který pošleš komukoli. Odškrtávat se na něm nedá.")}</p>
    <div class="shop-note" id="shop-note"><span class="recipe-note">${t("Kreslím lísteček…")}</span></div>
    <div class="fridge-actions">
      <button class="cta" data-do="share-note" id="shop-note-share" hidden>📤 ${t("Sdílet obrázek")}</button>
      <button class="ghost" data-do="save-note" id="shop-note-save" hidden>⬇️ ${t("Stáhnout")}</button>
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
  const items = shopLeft().flatMap(group => group[3]);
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
  document.getElementById("shop-note-save").hidden = false;
  document.getElementById("shop-note-share").hidden = !(navigator.canShare && navigator.canShare({ files: [shopNote] }));
}

// The phone's own sharing sheet. Closing it without sending is not an error.
async function shareShop(data) {
  try {
    await navigator.share(data);
  } catch (error) {
    if (error.name !== "AbortError") toast(t("Sdílení se nepovedlo."), true);
  }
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
    // What someone ticked by hand stays ticked. Things we buy rarely are not offered just because they aren't at home.
    buy: item.to_buy || (!seen.has(item.id) && shopFrequency(item) !== "rare"),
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
  const now = new Date().toISOString();
  for (const { item, buy, seen } of shopReview) {
    if (!shopItems.includes(item)) continue;
    // Remember what is at home: a favourite that is there doesn't have to sit at the top.
    const home = seen && !buy ? now : null;
    if (buy !== item.to_buy) changeShopItem(item, { to_buy: buy, bought: false, qty: item.default_qty, home_seen_at: home });
    else if (home || item.home_seen_at) changeShopItem(item, { home_seen_at: home });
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
  } else if (action === "frequency" && item) {
    // The mark goes round: ordinary → favourite → rare → ordinary.
    const next = SHOP_FREQUENCIES[(SHOP_FREQUENCIES.findIndex(([key]) => key === shopFrequency(item)) + 1) % SHOP_FREQUENCIES.length];
    changeShopItem(item, { frequency: next[0] });
    toast(next[1] + " " + item.name + ": " + t(next[2]));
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
  } else if (action === "add-person") {
    const name = document.getElementById("shop-person-name").value.trim();
    const email = document.getElementById("shop-person-email").value.trim();
    const phone = document.getElementById("shop-person-phone").value.trim();
    if (!name || (!email && !phone)) return toast(t("Vyplň jméno a e-mail nebo telefon."), true);
    const person = await addShoppingRecipient({ name, email, phone });
    if (!person) return;
    shopPeople.push(person);
    drawShopList();
  } else if (action === "remove-person") {
    const person = shopPeople.find(candidate => candidate.id === button.closest("[data-person]").dataset.person);
    if (!person || !confirm(t("Opravdu smazat příjemce „{name}“?", { name: person.name }))) return;
    if (!await removeShoppingRecipient(person.id)) return;
    shopPeople = shopPeople.filter(candidate => candidate !== person);
    drawShopList();
  } else if (action === "share-text") {
    shareShop({ title: t("Nákupní seznam"), text: shopListText() });
  } else if (action === "copy-text") {
    try {
      await navigator.clipboard.writeText(shopListText());
      toast("📋 " + t("Zkopírováno"));
    } catch (error) {
      toast(t("Zkopírovat se nepovedlo."), true);
    }
  } else if (action === "share-note" && shopNote) {
    shareShop({ files: [shopNote], title: t("Nákupní seznam") });
  } else if (action === "save-note" && shopNote) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(shopNote);
    link.download = shopNote.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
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
  const personRow = box.closest("[data-person]");
  if (personRow) {   // a recipient's name, e-mail or phone
    const person = shopPeople.find(candidate => candidate.id === personRow.dataset.person);
    const field = ["name", "email", "phone"].find(name => box.classList.contains("shop-person-" + name));
    if (!person || !field) return;
    const value = box.value.trim();
    if (field === "name" && !value) { box.value = person.name; return; }
    if (await updateShoppingRecipient(person.id, { [field]: value })) person[field] = value;
    else box.value = person[field];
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
    changeShopItem(item, { category: box.value });
    drawShopList();
  } else if (box.matches(".shop-edit-frequency")) {
    changeShopItem(item, { frequency: box.value });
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
  if (event.target.closest(".shop-person.new")) shopDialog.querySelector('[data-do="add-person"]').click();
});

// Closing the window drops an answer from the AI that is still on its way, and sends what waits.
shopDialog.addEventListener("close", () => { shopRun++; sendShopChanges(); });
document.querySelectorAll(".open-shop").forEach(button => button.addEventListener("click", () => openShop()));
