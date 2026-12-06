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
function applyCustomMeals(rows, hidden = []) {
  const changes = {};
  for (const row of rows) changes[row.key] = row.meal;

  const merged = BUILTIN_MEALS.map(meal =>
    changes[meal.name] ? { ...meal, ...changes[meal.name], key: meal.name, edited: true } : meal);
  for (const row of rows) {
    if (!BUILTIN_NAMES.has(row.key)) merged.push({ ...row.meal, key: row.key, custom: true });
  }
  // Meals the administrator removed from the menu stay out (admin.js can bring them back).
  const gone = new Set(hidden);
  hiddenMeals = merged.filter(meal => gone.has(meal.key || meal.name));
  // MEALS is a const list, so we swap its contents instead of the list itself.
  MEALS.splice(0, MEALS.length, ...merged.filter(meal => !gone.has(meal.key || meal.name)));
}

let hiddenMeals = [];   // removed from the menu by the administrator
let isAdmin = false;    // may the signed-in person manage all meals?

async function refreshCustomMeals() {
  const [rows, hidden, admin] = await Promise.all([
    user ? loadCustomMeals() : [], loadHiddenMeals(), checkAdmin()]);
  isAdmin = admin;
  applyCustomMeals(rows, hidden);
  document.querySelectorAll(".admin-only").forEach(el => { el.hidden = !isAdmin; });
}

// ---------- The editor window ----------

const editorDialog = document.getElementById("editor");
const COURSES = { breakfast: t("Snídaně"), soup: t("Polévka"), main: t("Oběd (teplé jídlo)"),
                  snack: t("Svačina"), dinner: t("Večeře") };
const ALLERGENS = { gluten: t("lepek"), dairy: t("mléko"), egg: t("vejce"), nuts: t("ořechy"), fish: t("ryby") };
const TAGS = { vegetarian: t("vegetariánské") };
const CUISINES = { cz: "🇨🇿 " + t("Česká"), eu: "🇪🇺 " + t("Evropská"), it: "🇮🇹 " + t("Italská"), es: "🇪🇸 " + t("Španělská"),
                   fr: "🇫🇷 " + t("Francouzská"), gr: "🇬🇷 " + t("Řecká"), us: "🇺🇸 " + t("Americká"), in: "🇮🇳 " + t("Indická"),
                   as: "🥢 " + t("Asijská") };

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
    toast(t("Pro přidání nebo úpravu jídla se nejdřív přihlas."), true);
    document.getElementById("login").showModal();
    return;
  }
  editing = meal;
  // A built-in meal opened in English starts from its English name and recipe.
  const start = meal ? { ...meal, name: mealName(meal), recipe: mealRecipe(meal) } : {
    name: "", course: course || "main", minutes: 30, cuisine: "cz", tags: [], allergens: [],
    emoji: "🍽️", nutrition: { kcal: "", protein: "", carbs: "", fat: "" }, recipe: { ingredients: [], steps: [] },
  };

  document.getElementById("editor-body").innerHTML = `
    <h3>${meal ? t("Upravit recept") : t("Přidat vlastní jídlo")}</h3>
    ${meal ? "" : `
      <div class="ai-box">
        <div class="plate question" id="ed-plate">?</div>
        <div>
          <strong>✨ ${t("Napiš, na co máš chuť, nebo jídlo vyfoť")}</strong>
          <p class="recipe-note">${t("Např. „Brynzové halušky“. Spoonora dohledá zbytek: výživu, suroviny, postup i fotku.")}</p>
          <div class="url-row">
            <input id="ed-ai-name" placeholder="${t("Název jídla…")}">
            <button class="cta" id="ed-ai">${t("Doplnit")}</button>
          </div>
          <label class="ghost upload ai-photo" id="ed-ai-photo-label">${PHOTO_AI_ICON} <span>${t("Vyfotit jídlo a rozpoznat")}</span>
            <input type="file" accept="image/*" id="ed-ai-photo" hidden>
          </label>
        </div>
      </div>
      <h3>${t("Fotka")} <small>(${t("nepovinné")})</small></h3>
      <p class="recipe-note">${t("Když se fotka nenajde sama nebo se ti nelíbí, nahraj vlastní nebo vlož odkaz.")}</p>
      <div class="photo-tools">
        <label class="ghost upload">📷 ${t("Vyfotit nebo nahrát fotku")}
          <input type="file" accept="image/*" id="ed-own-file" hidden>
        </label>
        <div class="url-row">
          <input type="url" id="ed-own-url" placeholder="${t("nebo vlož odkaz na obrázek z internetu")}">
          <button class="ghost" id="ed-own-url-use">${t("Použít")}</button>
        </div>
      </div>
      <p class="recipe-note">${t("Nebo vyplň vše ručně, případně začni od podobného jídla, které už v nabídce je:")}</p>
      <div class="url-row">
        <input id="ed-similar" list="ed-meal-names" placeholder="${t("Podobné jídlo, např. Svíčková…")}">
        <button class="ghost" id="ed-copy">${t("Předvyplnit")}</button>
      </div>
      <datalist id="ed-meal-names">${MEALS.map(m => `<option value="${escapeHtml(mealName(m))}">`).join("")}</datalist>`}
    <div class="form-grid">
      <label class="wide">${t("Název")} <input id="ed-name" required></label>
      <label>${t("Chod")} <select id="ed-course">${selectOptions(COURSES, start.course)}</select></label>
      <label>${t("Kuchyně")} <select id="ed-cuisine">${selectOptions(CUISINES, start.cuisine)}</select></label>
      <label>${t("Příprava (minut)")} <input id="ed-minutes" type="number" min="1" max="600"></label>
      <label>${t("Ikona (emoji)")} <input id="ed-emoji" maxlength="4"></label>
    </div>
    <div class="chips-row">${checkboxes(TAGS, start.tags, "ed-tag")}</div>
    <div class="chips-row"><span class="options-label">${t("Obsahuje:")}</span>${checkboxes(ALLERGENS, start.allergens, "ed-allergen")}</div>
    <h3>${t("Výživové hodnoty")} <small>(${t("1 porce")})</small></h3>
    <div class="form-grid four">
      <label>kcal <input id="ed-kcal" type="number" min="0"></label>
      <label>${t("Bílkoviny (g)")} <input id="ed-protein" type="number" min="0"></label>
      <label>${t("Sacharidy (g)")} <input id="ed-carbs" type="number" min="0"></label>
      <label>${t("Tuky (g)")} <input id="ed-fat" type="number" min="0"></label>
    </div>
    <h3>${t("Suroviny")} <small>(${SERVINGS} ${t("porce, každá na nový řádek")})</small></h3>
    <textarea id="ed-ingredients" rows="6"></textarea>
    <h3>${t("Postup")} <small>(${t("každý krok na nový řádek")})</small></h3>
    <textarea id="ed-steps" rows="6"></textarea>
    ${meal && !meal.custom ? "" : `
      <div class="form-grid"><label class="wide">${t("Anglický název pro hledání fotky (nepovinné)")}
        <input id="ed-photo" placeholder="${t("např.")} beef goulash"></label></div>`}`;

  fillEditor(start);
  aiWiki = "";
  aiPhoto = null;
  ownPhotoUrl = "";
  photoChosen = false;
  if (!meal) {
    // My own photo for the new meal: a file from the phone/computer, or a link.
    document.getElementById("ed-own-file").addEventListener("change", event => {
      const file = event.target.files[0];
      event.target.value = "";
      if (!file) return;
      aiPhoto = file;
      ownPhotoUrl = "";
      photoChosen = true;
      showOwnPhoto(URL.createObjectURL(file));
    });
    const useLink = () => {
      const url = document.getElementById("ed-own-url").value.trim();
      if (!url) return;
      if (!url.startsWith("https://")) { toast(t("Odkaz musí začínat https://"), true); return; }
      ownPhotoUrl = url;
      aiPhoto = null;
      photoChosen = true;
      showOwnPhoto(url);
    };
    document.getElementById("ed-own-url-use").addEventListener("click", useLink);
    document.getElementById("ed-own-url").addEventListener("change", useLink);
    document.getElementById("ed-ai-photo").addEventListener("change", event => {
      if (event.target.files[0]) fillFromAI("", event.target.files[0]);
      event.target.value = "";   // so the same photo can be chosen again
    });
    const aiName = document.getElementById("ed-ai-name");
    document.getElementById("ed-ai").addEventListener("click", () => fillFromAI(aiName.value.trim()));
    aiName.addEventListener("keydown", event => { if (event.key === "Enter") fillFromAI(aiName.value.trim()); });
    // The name of the copied meal is NOT taken over: a new meal needs its own name.
    const similar = document.getElementById("ed-similar");
    const copy = () => {
      const source = MEALS.find(m => mealName(m) === similar.value.trim());
      if (!source) {
        toast(t("Takové jídlo neznám. Vyber ho z nabídky."), true);
        return;
      }
      // In English, the recipe is copied in English too.
      fillEditor({ ...source, recipe: mealRecipe(source), name: document.getElementById("ed-name").value });
      const plate = document.getElementById("ed-plate");   // show the copied meal's photo instead of the "?"
      plate.classList.remove("question");
      setPlate(plate, source);
      toast(`${t("Předvyplněno podle")}: ${mealName(source)}`);
    };
    document.getElementById("ed-copy").addEventListener("click", copy);
    similar.addEventListener("change", () => { if (MEALS.some(m => mealName(m) === similar.value.trim())) copy(); });
  }

  // "Delete" for own meals, "Back to the original" for a changed built-in meal.
  const removeButton = document.getElementById("editor-remove");
  removeButton.hidden = !(meal && (meal.custom || meal.edited));
  removeButton.textContent = meal && meal.custom ? "🗑 " + t("Smazat jídlo") : "↺ " + t("Vrátit původní recept");

  editorDialog.showModal();
}

// ---------- "Write a name, the app fills in the rest" ----------

let aiWiki = "";    // Wikipedia page the AI suggested (for the photo)
let aiPhoto = null; // my own photo file: the one the meal was recognised from, or one I added by hand
let ownPhotoUrl = "";     // a link to a photo I pasted for the new meal
let photoChosen = false;  // did I pick the photo by hand? Then automatic filling leaves it alone.

// Show my own photo in the round plate at the top of the editor.
function showOwnPhoto(src) {
  const plate = document.getElementById("ed-plate");
  plate.dataset.meal = "";
  plate.classList.remove("question", "emoji");
  const img = document.createElement("img");
  img.onerror = () => {
    toast(t("Obrázek se nepodařilo načíst. Zkus jiný odkaz."), true);
    if (ownPhotoUrl === src) ownPhotoUrl = "";
    plate.replaceChildren();
    plate.classList.add("question");
    plate.textContent = "?";
  };
  img.src = src;
  plate.replaceChildren(img);
}

// Turn a picture into text (base64), so it can travel inside a JSON message.
function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);   // drop the "data:image/jpeg;base64," start
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// Ask the AI about a meal: by its `name`, or by a `photo` of it.
async function fillFromAI(name, photo = null) {
  if (!name && !photo) { toast(t("Napiš název jídla."), true); return; }
  const button = document.getElementById("ed-ai");
  const photoText = document.querySelector("#ed-ai-photo-label span");
  button.disabled = true;
  if (photo) photoText.textContent = t("Rozpoznávám jídlo…");
  else button.textContent = t("Hledám…");
  try {
    let answer;
    if (photo) {
      // A phone photo is big: send a smaller copy (at most 1024 px).
      const image = await blobToBase64(await shrinkImage(photo, 1024));
      answer = await fetch("/.netlify/functions/meal-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang: LANG, image }),
      });
    } else {
      answer = await fetch("/.netlify/functions/meal-ai?lang=" + LANG + "&name=" + encodeURIComponent(name));
    }
    const data = await answer.json().catch(() => ({}));
    if (!answer.ok) {
      const why = {
        "no key": t("doplňování ještě není zapnuté (chybí klíč v Netlify)"),
        "bad key": t("klíč v Netlify nefunguje"),
        "busy": t("služba je přetížená, zkus to za chvíli"),
        "refused": t("na fotce jsem jídlo nepoznal, zkus jinou"),
        "too big": t("fotka je moc velká"),
      }[data.error] || t("nepovedlo se") + " (" + (data.error || answer.status) + ")";
      toast(t("Automatické doplnění") + ": " + why, true);
      return;
    }
    aiWiki = data.wikiTitle ? "en:" + data.wikiTitle : "";
    fillEditor({
      name: data.name || name, course: data.course, minutes: data.minutes, cuisine: data.cuisine,
      tags: data.tags || [], allergens: data.allergens || [], emoji: data.emoji,
      nutrition: data.nutrition, recipe: { ingredients: data.ingredients || [], steps: data.steps || [] },
    });
    document.getElementById("ed-photo").value = data.photoQuery || "";
    const plate = document.getElementById("ed-plate");
    plate.classList.remove("question");
    if (photo) {
      // My own photo: show it, and keep it to save with the meal.
      aiPhoto = photo;
      ownPhotoUrl = "";
      document.getElementById("ed-ai-name").value = data.name || "";
      showOwnPhoto(URL.createObjectURL(photo));
    } else if (!photoChosen) {
      // Show the photo the app would use.
      aiPhoto = null;
      const preview = { name: data.name || name, emoji: data.emoji || "🍽️", image: "", photoQuery: data.photoQuery, wiki: aiWiki };
      plate.dataset.meal = preview.name;
      fillPlate(plate, preview);
    }
    toast("✨ " + (photo ? t("Rozpoznáno: {name}. Zkontroluj a ulož.", { name: data.name || "?" }) : t("Doplněno. Zkontroluj a ulož.")));
  } catch (error) {
    toast(t("Automatické doplnění") + ": " + t("bez připojení k internetu?"), true);
  } finally {
    button.disabled = false;
    button.textContent = t("Doplnit");
    photoText.textContent = t("Vyfotit jídlo a rozpoznat");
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

  let name = value("ed-name");
  // A built-in meal edited in English keeps its original (Czech) name underneath,
  // so favourites and the food log still find it.
  if (editing && !editing.custom && name === mealName(editing)) name = editing.name;
  if (!name) { toast(t("Vyplň název jídla."), true); return null; }
  const clash = MEALS.find(m => m.name.toLowerCase() === name.toLowerCase() && m !== editing);
  if (clash) { toast(t("Jídlo s tímto názvem už existuje."), true); return null; }
  if (!value("ed-kcal")) { toast(t("Vyplň aspoň kalorie."), true); return null; }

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
    // A meal recognised from my photo keeps that photo.
    // My own photo (a file or a link) is saved with the new meal.
    if (!editing && (aiPhoto ? await uploadMealPhoto(meal.name, aiPhoto)
                             : ownPhotoUrl && await saveMealPhotoUrl(meal.name, ownPhotoUrl))) {
      setFamilyPhotos(await loadMealPhotos());
    }
    aiPhoto = null;
    ownPhotoUrl = "";
    await afterEditorChange(meal.name);
    toast(editing ? "✏️ " + t("Recept uložen") : "➕ " + t("Jídlo přidáno"));
  }
});

document.getElementById("editor-remove").addEventListener("click", async () => {
  if (!editing) return;
  const custom = editing.custom;
  if (custom && !confirm(t("Opravdu smazat „{name}“?", { name: editing.name }))) return;
  if (await removeCustomMeal(editing.key)) {
    await afterEditorChange(custom ? null : editing.key);
    toast(custom ? t("Jídlo smazáno") : "↺ " + t("Původní recept vrácen"));
  }
});

document.getElementById("editor-close").addEventListener("click", () => editorDialog.close());
