// editor.js — add your own meal, or change an existing recipe.
//
// Own meals and changed recipes are saved in Supabase (table custom_meals)
// and shared by the whole family. When the app loads them, it mixes them
// into the MEALS list from meals.js:
//   - a changed built-in meal replaces the original (matched by its original name)
//   - a new meal is added to the list

// The meals from meals.js exactly as written there, before any family changes.
const BUILTIN_MEALS = [...MEALS];
const BUILTIN_NAMES = new Set(BUILTIN_MEALS.map(m => m.name));

// Mix the family's rows into MEALS. Each meal remembers its `key`,
// so the editor knows which database row to update.
function applyCustomMeals(rows) {
  const changes = {};
  for (const row of rows) changes[row.key] = row.meal;

  const merged = BUILTIN_MEALS.map(meal =>
    changes[meal.name] ? { ...meal, ...changes[meal.name], key: meal.name, edited: true } : meal);
  for (const row of rows) {
    if (!BUILTIN_NAMES.has(row.key)) merged.push({ ...row.meal, key: row.key, custom: true });
  }
  // MEALS is a const list, so we swap its contents instead of the list itself.
  MEALS.splice(0, MEALS.length, ...merged);
}

async function refreshCustomMeals() {
  applyCustomMeals(user ? await loadCustomMeals() : []);
}

// ---------- The editor window ----------

const editorDialog = document.getElementById("editor");
const COURSES = { breakfast: "🌅 Snídaně", soup: "🥣 Polévka", main: "🍲 Oběd (teplé jídlo)", snack: "🍎 Svačina", dinner: "🌙 Večeře" };
const ALLERGENS = { gluten: "lepek", dairy: "mléko", egg: "vejce", nuts: "ořechy", fish: "ryby" };
const TAGS = { vegetarian: "vegetariánské" };
const CUISINES = { cz: "🇨🇿 Česká", eu: "🇪🇺 Evropská", it: "🇮🇹 Italská", es: "🇪🇸 Španělská", fr: "🇫🇷 Francouzská",
                   gr: "🇬🇷 Řecká", us: "🇺🇸 Americká", in: "🇮🇳 Indická", as: "🥢 Asijská" };

let editing = null;   // the meal being changed (null = a brand new meal)

function selectOptions(map, selected) {
  return Object.entries(map)
    .map(([value, label]) => `<option value="${value}" ${value === selected ? "selected" : ""}>${label}</option>`)
    .join("");
}

function checkboxes(map, chosen, cls) {
  return Object.entries(map)
    .map(([value, label]) =>
      `<label class="chip"><input type="checkbox" class="${cls}" value="${value}" ${chosen.includes(value) ? "checked" : ""}> ${label}</label>`)
    .join("");
}

// Text in a form field must not break the page: escape < > & and quotes.
function escapeHtml(text) {
  return String(text ?? "").replace(/[&<>"']/g, ch =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

// Open the editor. `meal` = change this meal; nothing = add a new one.
function openEditor(meal = null, course = null) {
  if (!user) {
    toast("Pro přidání nebo úpravu jídla se nejdřív přihlas.", true);
    document.getElementById("login").showModal();
    return;
  }
  editing = meal;
  const start = meal || {
    name: "", course: course || "main", minutes: 30, cuisine: "cz", tags: [], allergens: [],
    emoji: "🍽️", nutrition: { kcal: "", protein: "", carbs: "", fat: "" }, recipe: { ingredients: [], steps: [] },
  };

  document.getElementById("editor-body").innerHTML = `
    <h3>${meal ? "Upravit recept" : "Přidat vlastní jídlo"}</h3>
    ${meal ? "" : `
      <div class="ai-box">
        <div class="plate" id="ed-plate"></div>
        <div>
          <strong>✨ Napiš, na co máš chuť</strong>
          <p class="recipe-note">Např. „Brynzové halušky“. Spoonora dohledá zbytek: výživu, suroviny, postup i fotku.</p>
          <div class="url-row">
            <input id="ed-ai-name" placeholder="Název jídla…">
            <button class="cta" id="ed-ai">Doplnit</button>
          </div>
        </div>
      </div>
      <p class="recipe-note">Nebo vyplň vše ručně, případně začni od podobného jídla, které už v nabídce je:</p>
      <div class="url-row">
        <input id="ed-similar" list="ed-meal-names" placeholder="Podobné jídlo, např. Svíčková…">
        <button class="ghost" id="ed-copy">Předvyplnit</button>
      </div>
      <datalist id="ed-meal-names">${MEALS.map(m => `<option value="${escapeHtml(m.name)}">`).join("")}</datalist>`}
    <div class="form-grid">
      <label class="wide">Název <input id="ed-name" required></label>
      <label>Chod <select id="ed-course">${selectOptions(COURSES, start.course)}</select></label>
      <label>Kuchyně <select id="ed-cuisine">${selectOptions(CUISINES, start.cuisine)}</select></label>
      <label>Příprava (minut) <input id="ed-minutes" type="number" min="1" max="600"></label>
      <label>Ikona (emoji) <input id="ed-emoji" maxlength="4"></label>
    </div>
    <div class="chips-row">${checkboxes(TAGS, start.tags, "ed-tag")}</div>
    <div class="chips-row"><span class="options-label">Obsahuje:</span>${checkboxes(ALLERGENS, start.allergens, "ed-allergen")}</div>
    <h3>Výživové hodnoty <small>(1 porce)</small></h3>
    <div class="form-grid four">
      <label>kcal <input id="ed-kcal" type="number" min="0"></label>
      <label>Bílkoviny (g) <input id="ed-protein" type="number" min="0"></label>
      <label>Sacharidy (g) <input id="ed-carbs" type="number" min="0"></label>
      <label>Tuky (g) <input id="ed-fat" type="number" min="0"></label>
    </div>
    <h3>Suroviny <small>(${SERVINGS} porce, každá na nový řádek)</small></h3>
    <textarea id="ed-ingredients" rows="6"></textarea>
    <h3>Postup <small>(každý krok na nový řádek)</small></h3>
    <textarea id="ed-steps" rows="6"></textarea>
    ${meal && !meal.custom ? "" : `
      <div class="form-grid"><label class="wide">Anglický název pro hledání fotky (nepovinné)
        <input id="ed-photo" placeholder="např. beef goulash"></label></div>`}`;

  fillEditor(start);
  aiWiki = "";
  if (!meal) {
    const aiName = document.getElementById("ed-ai-name");
    document.getElementById("ed-ai").addEventListener("click", () => fillFromAI(aiName.value.trim()));
    aiName.addEventListener("keydown", event => { if (event.key === "Enter") fillFromAI(aiName.value.trim()); });
    // The name of the copied meal is NOT taken over: a new meal needs its own name.
    const similar = document.getElementById("ed-similar");
    const copy = () => {
      const source = MEALS.find(m => m.name === similar.value.trim());
      if (!source) {
        toast("Takové jídlo neznám. Vyber ho z nabídky.", true);
        return;
      }
      fillEditor({ ...source, name: document.getElementById("ed-name").value });
      toast(`Předvyplněno podle: ${source.name}`);
    };
    document.getElementById("ed-copy").addEventListener("click", copy);
    similar.addEventListener("change", () => { if (MEALS.some(m => m.name === similar.value.trim())) copy(); });
  }

  // "Delete" for own meals, "Back to the original" for a changed built-in meal.
  const removeButton = document.getElementById("editor-remove");
  removeButton.hidden = !(meal && (meal.custom || meal.edited));
  removeButton.textContent = meal && meal.custom ? "🗑 Smazat jídlo" : "↺ Vrátit původní recept";

  editorDialog.showModal();
}

// ---------- "Write a name, the app fills in the rest" ----------

let aiWiki = "";   // Wikipedia page the AI suggested (for the photo)

async function fillFromAI(name) {
  if (!name) { toast("Napiš název jídla.", true); return; }
  const button = document.getElementById("ed-ai");
  button.disabled = true;
  button.textContent = "Hledám…";
  try {
    const answer = await fetch("/.netlify/functions/meal-ai?name=" + encodeURIComponent(name));
    const data = await answer.json().catch(() => ({}));
    if (!answer.ok) {
      const why = {
        "no key": "doplňování ještě není zapnuté (chybí klíč v Netlify)",
        "bad key": "klíč v Netlify nefunguje",
        "busy": "služba je přetížená, zkus to za chvíli",
      }[data.error] || "nepovedlo se (" + (data.error || answer.status) + ")";
      toast("Automatické doplnění: " + why, true);
      return;
    }
    aiWiki = data.wikiTitle ? "en:" + data.wikiTitle : "";
    fillEditor({
      name: data.name || name, course: data.course, minutes: data.minutes, cuisine: data.cuisine,
      tags: data.tags || [], allergens: data.allergens || [], emoji: data.emoji,
      nutrition: data.nutrition, recipe: { ingredients: data.ingredients || [], steps: data.steps || [] },
    });
    document.getElementById("ed-photo").value = data.photoQuery || "";
    // Show the photo the app would use.
    const plate = document.getElementById("ed-plate");
    const preview = { name: data.name || name, emoji: data.emoji || "🍽️", image: "", photoQuery: data.photoQuery, wiki: aiWiki };
    plate.dataset.meal = preview.name;
    fillPlate(plate, preview);
    toast("✨ Doplněno. Zkontroluj a ulož.");
  } catch (error) {
    toast("Automatické doplnění: bez připojení k internetu?", true);
  } finally {
    button.disabled = false;
    button.textContent = "Doplnit";
  }
}

function fillEditor(meal) {
  const set = (id, value) => { document.getElementById(id).value = value ?? ""; };
  set("ed-name", meal.name);
  set("ed-course", meal.course);
  set("ed-cuisine", meal.cuisine);
  set("ed-minutes", meal.minutes);
  set("ed-emoji", meal.emoji);
  for (const key of ["kcal", "protein", "carbs", "fat"]) set("ed-" + key, meal.nutrition[key]);
  set("ed-ingredients", meal.recipe.ingredients.join("\n"));
  set("ed-steps", meal.recipe.steps.join("\n"));
  document.querySelectorAll(".ed-tag").forEach(box => { box.checked = meal.tags.includes(box.value); });
  document.querySelectorAll(".ed-allergen").forEach(box => { box.checked = meal.allergens.includes(box.value); });
  const photo = document.getElementById("ed-photo");
  if (photo) photo.value = editing && editing.custom ? editing.photoQuery || "" : "";
}

// Read the form back into a meal object (or return null and say what's missing).
function readEditor() {
  const value = id => document.getElementById(id).value.trim();
  const number = id => Number(value(id));
  const lines = id => value(id).split("\n").map(line => line.trim()).filter(Boolean);

  const name = value("ed-name");
  if (!name) { toast("Vyplň název jídla.", true); return null; }
  const clash = MEALS.find(m => m.name.toLowerCase() === name.toLowerCase() && m !== editing);
  if (clash) { toast("Jídlo s tímto názvem už existuje.", true); return null; }
  if (!value("ed-kcal")) { toast("Vyplň aspoň kalorie.", true); return null; }

  const photo = document.getElementById("ed-photo");
  const photoQuery = photo ? photo.value.trim() : "";
  return {
    name,
    course: value("ed-course"),
    cuisine: value("ed-cuisine"),
    minutes: number("ed-minutes") || 30,
    emoji: value("ed-emoji") || "🍽️",
    tags: [...document.querySelectorAll(".ed-tag:checked")].map(box => box.value),
    allergens: [...document.querySelectorAll(".ed-allergen:checked")].map(box => box.value),
    nutrition: { kcal: number("ed-kcal"), protein: number("ed-protein"), carbs: number("ed-carbs"), fat: number("ed-fat") },
    recipe: { ingredients: lines("ed-ingredients"), steps: lines("ed-steps") },
    // Photo search: a built-in meal keeps its own; a new meal uses the English name, if given.
    image: editing && !editing.custom ? editing.image : "",
    wiki: editing && !editing.custom ? editing.wiki : (aiWiki || (photoQuery ? "en:" + photoQuery : "")),
    photoQuery: editing && !editing.custom ? editing.photoQuery : photoQuery,
  };
}

// After saving or deleting: reload the list and show the meal (if any).
async function afterEditorChange(name) {
  await refreshCustomMeals();
  editorDialog.close();
  const meal = MEALS.find(m => m.name === name);
  if (!meal) {
    selectCourse(activeCourse);
    return;
  }
  const course = meal.course === "main" || meal.course === "soup" ? "lunch" : meal.course;
  selectCourse(course);
  if (meal.course === "soup") showSoup(meal);
  else showMeal(meal);
}

document.getElementById("editor-save").addEventListener("click", async () => {
  const meal = readEditor();
  if (!meal) return;
  const key = editing ? (editing.key || editing.name) : meal.name;
  if (await saveCustomMeal(key, meal)) {
    await afterEditorChange(meal.name);
    toast(editing ? "✏️ Recept uložen" : "➕ Jídlo přidáno");
  }
});

document.getElementById("editor-remove").addEventListener("click", async () => {
  if (!editing) return;
  const custom = editing.custom;
  if (custom && !confirm(`Opravdu smazat „${editing.name}“?`)) return;
  if (await removeCustomMeal(editing.key)) {
    await afterEditorChange(custom ? null : editing.key);
    toast(custom ? "Jídlo smazáno" : "↺ Původní recept vrácen");
  }
});

document.getElementById("editor-close").addEventListener("click", () => editorDialog.close());
