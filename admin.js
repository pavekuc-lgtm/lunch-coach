// admin.js — the administrator's window: the whole list of meals in one place.
//
// Only the administrator sees the button (the database decides who that is,
// see supabase/admin.sql). In the window they can:
//   - rename a meal, change its course (part of the day) and cuisine: saved right away
//   - open the full editor for everything else (✏️)
//   - remove a meal from the menu (🗑), and bring a removed built-in meal back
//   - jump to the shopping list's items and default amounts (shopping.js)
//
// Changes use the same table as family edits (custom_meals). A removed
// built-in meal is remembered in hidden_meals; an own meal is deleted for good.

const adminDialog = document.getElementById("admin");
let adminSearch = "";
let adminCourse = "";
let adminCuisine = "";

function openAdmin() {
  if (!isAdmin) return;
  adminSearch = adminCourse = adminCuisine = "";
  document.getElementById("admin-body").innerHTML = `
    <div class="admin-head">
      <h3>${ADMIN_ICON} ${t("Správa jídel")}</h3>
      <button class="ghost" id="admin-shop">${CART_ICON} ${t("Nákupní seznam")}</button>
      <button class="ghost add-own" id="admin-add">＋ ${t("Přidat vlastní jídlo")}</button>
    </div>
    <p class="recipe-note">${t("Změny se ukládají hned a platí pro všechny.")}</p>
    <div class="admin-filters">
      <input id="admin-search" type="search" placeholder="${t("Hledat jídlo…")}">
      <select id="admin-course"><option value="">${t("Všechny chody")}</option>${selectOptions(COURSES, "")}</select>
      <select id="admin-cuisine"><option value="">${t("Všechny kuchyně")}</option>${selectOptions(CUISINES, "")}</select>
    </div>
    <p class="recipe-note" id="admin-count"></p>
    <div class="admin-list" id="admin-list"></div>
    <div id="admin-hidden"></div>`;
  document.getElementById("admin-search").addEventListener("input", event => { adminSearch = event.target.value; renderAdminList(); });
  document.getElementById("admin-course").addEventListener("change", event => { adminCourse = event.target.value; renderAdminList(); });
  document.getElementById("admin-cuisine").addEventListener("change", event => { adminCuisine = event.target.value; renderAdminList(); });
  // The shopping list's items and their default amounts are managed in its own window.
  document.getElementById("admin-shop").addEventListener("click", () => { adminDialog.close(); openShop("edit"); });
  document.getElementById("admin-add").addEventListener("click", addMeal);   // the editor opens over this window
  renderAdminList();
  adminDialog.showModal();
}

// A meal's place in the database: its original name (built-in) or first name (own).
function mealKey(meal) {
  return meal.key || meal.name;
}

function renderAdminList() {
  const words = adminSearch.trim().toLowerCase();
  const meals = MEALS
    .filter(meal => (!adminCourse || meal.course === adminCourse) && (!adminCuisine || meal.cuisine === adminCuisine)
      && (!words || meal.name.toLowerCase().includes(words) || mealName(meal).toLowerCase().includes(words)))
    .sort((a, b) => a.name.localeCompare(b.name, "cs"));

  document.getElementById("admin-count").textContent = t("{n} jídel", { n: meals.length });
  document.getElementById("admin-list").innerHTML = meals.length ? meals.map(meal => `
    <div class="admin-row" data-key="${escapeHtml(mealKey(meal))}">
      <span class="admin-emoji">${escapeHtml(meal.emoji || "🍽️")}</span>
      <input class="admin-name" value="${escapeHtml(meal.name)}" title="${t("Název")}">
      <select class="admin-course" title="${t("Chod")}">${selectOptions(COURSES, meal.course)}</select>
      <select class="admin-cuisine" title="${t("Kuchyně")}">${selectOptions(CUISINES, meal.cuisine)}</select>
      <button class="round" data-do="edit" title="${t("Upravit celý recept")}">✏️</button>
      <button class="round" data-do="remove" title="${t("Smazat z nabídky")}">🗑</button>
      ${meal.custom || meal.edited ? `<small class="admin-tag">${meal.custom ? t("vlastní") : t("upravené")}</small>` : ""}
    </div>`).join("") : `<p class="recipe-note">${t("Nic nenalezeno.")}</p>`;

  document.getElementById("admin-hidden").innerHTML = hiddenMeals.length ? `
    <h3>${t("Odebraná jídla")} <small>(${hiddenMeals.length})</small></h3>
    ${hiddenMeals.map(meal => `
      <div class="admin-row gone" data-key="${escapeHtml(mealKey(meal))}">
        <span class="admin-emoji">${escapeHtml(meal.emoji || "🍽️")}</span>
        <span class="admin-gone-name">${escapeHtml(meal.name)}</span>
        <button class="ghost" data-do="restore">↺ ${t("Vrátit")}</button>
      </div>`).join("")}` : "";
}

// After a change: load the list again and redraw the page and this window.
async function afterAdminChange(message) {
  await refreshCustomMeals();
  selectCourse(activeCourse);
  document.getElementById("count").textContent = matchingMeals().length;
  renderAdminList();
  toast(message);
}

// Save a small change (name, course or cuisine) of one meal.
async function adminSave(meal, changes) {
  const { key, edited, custom, ...plain } = meal;   // these three are our own notes, not part of the meal
  return saveCustomMeal(mealKey(meal), { ...plain, ...changes });
}

// A changed name, course or cuisine in a row is saved right away.
adminDialog.addEventListener("change", async event => {
  const row = event.target.closest(".admin-row");
  if (!row) return;
  const meal = MEALS.find(m => mealKey(m) === row.dataset.key);
  if (!meal) return;
  const changes = {};
  if (event.target.classList.contains("admin-name")) {
    const name = event.target.value.trim();
    if (!name || name === meal.name) { event.target.value = meal.name; return; }
    if (MEALS.concat(hiddenMeals).some(m => m !== meal && m.name.toLowerCase() === name.toLowerCase())) {
      toast(t("Jídlo s tímto názvem už existuje."), true);
      event.target.value = meal.name;
      return;
    }
    changes.name = name;
  } else if (event.target.classList.contains("admin-course")) changes.course = event.target.value;
  else if (event.target.classList.contains("admin-cuisine")) changes.cuisine = event.target.value;
  else return;
  if (await adminSave(meal, changes)) await afterAdminChange("✏️ " + t("Uloženo"));
});

adminDialog.addEventListener("click", async event => {
  const button = event.target.closest("[data-do]");
  if (!button) return;
  const key = button.closest(".admin-row").dataset.key;

  if (button.dataset.do === "restore") {
    if (await unhideMeal(key)) await afterAdminChange("↺ " + t("Vráceno do nabídky"));
    return;
  }
  const meal = MEALS.find(m => mealKey(m) === key);
  if (!meal) return;
  if (button.dataset.do === "edit") {
    openEditor(meal);   // the full editor opens over this window
    return;
  }
  // Remove: an own meal is deleted, a built-in one is only hidden (it can come back).
  if (meal.custom) {
    if (!confirm(t("Opravdu smazat „{name}“?", { name: meal.name }))) return;
    if (await removeCustomMeal(key)) await afterAdminChange(t("Jídlo smazáno"));
  } else {
    if (!confirm(t("Opravdu odebrat „{name}“ z nabídky?", { name: meal.name }))) return;
    if (await hideMeal(key)) await afterAdminChange(t("Odebráno z nabídky"));
  }
});

// When the full editor closes, show its changes in the list.
editorDialog.addEventListener("close", () => { if (adminDialog.open) renderAdminList(); });

document.getElementById("open-admin").addEventListener("click", openAdmin);
document.getElementById("nav-admin").addEventListener("click", openAdmin);
document.getElementById("admin-close").addEventListener("click", () => adminDialog.close());
