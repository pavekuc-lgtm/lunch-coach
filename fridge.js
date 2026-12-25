// fridge.js — "What can I cook from my fridge?"
//
// Three steps in one window:
//   1. Take 1-3 photos of the open fridge.
//   2. The AI lists the ingredients it sees. I untick what's wrong and add what it missed.
//   3. The app shows what to cook: my own meals first (with what's missing),
//      then a few new ideas that I can save among my meals with one click.
//
// Meals for the current part of the day (breakfast in the morning, lunch around noon, …)
// come first. A row of chips switches to another kind of meal.
//
// The AI runs on Netlify (netlify/functions/meal-ai.mjs), the same helper
// that fills in a new meal from its name or photo.

const fridgeDialog = document.getElementById("fridge");
const FRIDGE_MAX_PHOTOS = 3;

let fridgePhotos = [];   // the photos picked in step 1 (files)
let fridgeItems = [];    // step 2: [{ name, sure, on }]  (on = ticked, I have it)
let fridgeAsked = [];    // the meals we sent to the AI; its answer points at them by number
let fridgeKind = "lunch"; // the kind of meal I want: "breakfast", "snack", "lunch" or "dinner"
let fridgeAnswers = {};  // the AI's answers so far, so going back to a kind of meal doesn't ask again
let fridgeRun = 0;       // goes up with every question, so a late answer to an old one is ignored

// The list from last time is remembered in the browser: the fridge rarely changes within a day.
function loadLastFridge() {
  try {
    const list = JSON.parse(localStorage.getItem("fridge-items")) || [];
    return list.filter(item => item && typeof item.name === "string");
  } catch (error) {
    return [];
  }
}

function openFridge() {
  if (!user) {
    toast(t("Pro návrhy z lednice se nejdřív přihlas."), true);
    document.getElementById("login").showModal();
    return;
  }
  fridgePhotos = [];
  fridgeKind = DAY_STEPS[stepFromClock()];   // by the clock (app.js); the chips can change it
  showFridgePhotos();
  fridgeDialog.showModal();
}

function fridgeBody(html) {
  const body = document.getElementById("fridge-body");
  body.innerHTML = html;
  fridgeDialog.scrollTop = 0;
  return body;
}

// Send a question to the AI helper. Returns the answer, or null (and says why) when it failed.
// `label` starts the error message: the shopping list asks through here too.
async function askFridgeAI(question, label = t("Lednice")) {
  try {
    const answer = await fetch("/.netlify/functions/meal-ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lang: LANG, ...question }),
    });
    const data = await answer.json().catch(() => ({}));
    if (answer.ok) return data;
    const why = {
      "no key": t("doplňování ještě není zapnuté (chybí klíč v Netlify)"),
      "bad key": t("klíč v Netlify nefunguje"),
      "busy": t("služba je přetížená, zkus to za chvíli"),
      "refused": t("tohle se nepodařilo zpracovat, zkus jiné fotky"),
      "too big": t("fotky jsou moc velké"),
    }[data.error] || t("nepovedlo se") + " (" + (data.error || answer.status) + ")";
    toast(label + ": " + why, true);
  } catch (error) {
    toast(label + ": " + t("bez připojení k internetu?"), true);
  }
  return null;
}

// The chips "breakfast / snack / lunch / dinner". The one for the current time is chosen at first.
const FRIDGE_KINDS = [["breakfast", "🌅", "Snídaně"], ["snack", "🍎", "Svačina"], ["lunch", "🍲", "Oběd"], ["dinner", "🌙", "Večeře"]];

function fridgeKindChips() {
  return `<div class="chips-row" id="fridge-kinds"><span class="recipe-note">${t("Chci uvařit")}:</span>
    ${FRIDGE_KINDS.map(([kind, emoji, label]) => `<label class="chip">
      <input type="radio" name="fridge-kind" value="${kind}" ${kind === fridgeKind ? "checked" : ""}> ${emoji} ${t(label)}</label>`).join("")}
  </div>`;
}

// Does a meal belong to the kind I want? Lunch is a warm main dish or a soup.
function fitsFridgeKind(course) {
  return fridgeKind === "lunch" ? course === "main" || course === "soup" : course === fridgeKind;
}

// ---------- Step 1: the photos ----------

function showFridgePhotos() {
  const last = loadLastFridge();
  const lastCount = last.filter(item => item.on).length;
  const body = fridgeBody(`
    <h3>${FRIDGE_ICON} ${t("Co uvařit z lednice")}</h3>
    <p class="recipe-note">${t("Vyfoť otevřenou lednici, klidně i mrazák nebo spíž (nejvýš 3 fotky). Spoonora pozná suroviny a navrhne, co z nich uvařit.")}</p>
    <div class="fridge-photos" id="fridge-photos"></div>
    <p class="recipe-note">💡 ${t("Nejlíp to funguje při dobrém světle a když jsou vidět etikety. Co na fotce vidět není, připíšeš v dalším kroku.")}</p>
    <div class="fridge-actions">
      <button class="cta" id="fridge-scan">${t("Rozpoznat suroviny")}</button>
      <button class="ghost" id="fridge-manual">${t("Napsat suroviny ručně")}</button>
      ${lastCount ? `<button class="ghost" id="fridge-last">${t("Suroviny z minula")} (${lastCount})</button>` : ""}
    </div>`);

  drawFridgeThumbs();
  body.querySelector("#fridge-scan").addEventListener("click", recogniseFridge);
  body.querySelector("#fridge-manual").addEventListener("click", () => { fridgeItems = []; showFridgeItems(); });
  body.querySelector("#fridge-last")?.addEventListener("click", () => { fridgeItems = last; showFridgeItems(); });
}

// The small pictures of the chosen photos, and a tile to add another one.
function drawFridgeThumbs() {
  const box = document.getElementById("fridge-photos");
  box.replaceChildren();
  fridgePhotos.forEach((file, index) => {
    const thumb = document.createElement("div");
    thumb.className = "fridge-thumb";
    const img = document.createElement("img");
    img.src = URL.createObjectURL(file);
    img.onload = () => URL.revokeObjectURL(img.src);
    const remove = document.createElement("button");
    remove.textContent = "✕";
    remove.title = t("Odebrat fotku");
    remove.addEventListener("click", () => { fridgePhotos.splice(index, 1); drawFridgeThumbs(); });
    thumb.append(img, remove);
    box.appendChild(thumb);
  });
  if (fridgePhotos.length < FRIDGE_MAX_PHOTOS) {
    const add = document.createElement("label");
    add.className = "fridge-thumb add";
    add.innerHTML = `${PHOTO_AI_ICON}<span>${fridgePhotos.length ? t("Další fotka") : t("Vyfotit lednici")}</span>
      <input type="file" accept="image/*" multiple hidden>`;
    add.querySelector("input").addEventListener("change", event => {
      const files = [...event.target.files].filter(file => file.type.startsWith("image/"));
      if (fridgePhotos.length + files.length > FRIDGE_MAX_PHOTOS) toast(t("Nejvýš 3 fotky. Beru první tři."));
      fridgePhotos = [...fridgePhotos, ...files].slice(0, FRIDGE_MAX_PHOTOS);
      drawFridgeThumbs();
    });
    box.appendChild(add);
  }
  document.getElementById("fridge-scan").disabled = fridgePhotos.length === 0;
}

async function recogniseFridge() {
  const button = document.getElementById("fridge-scan");
  const run = ++fridgeRun;
  button.disabled = true;
  button.textContent = t("Rozpoznávám suroviny…");
  let data = null;
  try {
    // Phone photos are big: send smaller copies. A fridge is full of small things,
    // so they stay a bit larger (1400 px) than a photo of one meal.
    const images = [];
    for (const file of fridgePhotos) images.push(await blobToBase64(await shrinkImage(file, 1400)));
    data = await askFridgeAI({ task: "fridge", images });
  } catch (error) {
    toast(t("Lednice") + ": " + (error.message || t("nepovedlo se")), true);
  }
  if (run !== fridgeRun || !fridgeDialog.open) return;   // the window was closed meanwhile
  if (!data) {
    button.disabled = false;
    button.textContent = t("Rozpoznat suroviny");
    return;
  }
  const seen = new Set();
  fridgeItems = (data.ingredients || [])
    .map(item => ({ name: String(item.name || "").trim().toLowerCase(), sure: item.sure !== false, on: true }))
    .filter(item => item.name && !seen.has(item.name) && seen.add(item.name));
  if (fridgeItems.length === 0) toast(t("Na fotkách se žádné suroviny nenašly. Zkus jinou fotku, nebo je napiš ručně."), true);
  showFridgeItems();
}

// ---------- Step 2: the ingredients I have ----------

function showFridgeItems() {
  const body = fridgeBody(`
    <h3>${FRIDGE_ICON} ${t("Co máš doma")}</h3>
    <p class="recipe-note">${t("Odškrtni, co nemáš nebo co je poznané špatně, a připiš, co na fotce nebylo vidět. Otazník znamená, že je to jen odhad.")}</p>
    <div class="chips-row" id="fridge-chips"></div>
    <div class="url-row">
      <input id="fridge-add" placeholder="${t("Přidat surovinu, např. rajčata")}">
      <button class="ghost" id="fridge-add-button">${t("Přidat")}</button>
    </div>
    <p class="recipe-note">🧂 ${t("Sůl, pepř, cukr, mouku, olej, ocet a koření počítám, že máš vždycky.")}</p>
    ${fridgeKindChips()}
    <div class="fridge-actions">
      <button class="cta" id="fridge-cook">${t("Co z toho uvařit?")}</button>
      <button class="ghost" id="fridge-back">← ${t("Jiné fotky")}</button>
    </div>`);

  drawFridgeChips();
  const input = body.querySelector("#fridge-add");
  // Several ingredients can be typed at once, separated by commas.
  const add = () => {
    for (const name of input.value.toLowerCase().split(/[,;\n]/).map(part => part.trim().slice(0, 60)).filter(Boolean)) {
      const known = fridgeItems.find(item => item.name === name);
      if (known) { known.on = true; known.sure = true; }
      else fridgeItems.push({ name, sure: true, on: true });
    }
    input.value = "";
    drawFridgeChips();
    input.focus();
  };
  body.querySelector("#fridge-add-button").addEventListener("click", add);
  input.addEventListener("keydown", event => { if (event.key === "Enter") add(); });
  body.querySelectorAll("#fridge-kinds input").forEach(chip =>
    chip.addEventListener("change", () => { fridgeKind = chip.value; }));
  body.querySelector("#fridge-cook").addEventListener("click", findFridgeMeals);
  body.querySelector("#fridge-back").addEventListener("click", showFridgePhotos);
}

function drawFridgeChips() {
  const box = document.getElementById("fridge-chips");
  box.innerHTML = fridgeItems.length
    ? fridgeItems.map((item, index) => `<label class="chip ${item.sure ? "" : "unsure"}">
        <input type="checkbox" data-index="${index}" ${item.on ? "checked" : ""}> ${escapeHtml(item.name)}${item.sure ? "" : " ?"}</label>`).join("")
    : `<span class="recipe-note">${t("Zatím tu nic není. Připiš suroviny níže.")}</span>`;
  box.querySelectorAll("input").forEach(tick => tick.addEventListener("change", () => {
    fridgeItems[tick.dataset.index].on = tick.checked;
    updateFridgeCook();
  }));
  updateFridgeCook();
}

function fridgeHave() {
  return fridgeItems.filter(item => item.on).map(item => item.name);
}

function updateFridgeCook() {
  document.getElementById("fridge-cook").disabled = fridgeHave().length === 0;
}

// Ask the AI what to cook from what I have, for the kind of meal I want.
// The answer is remembered, so switching back to a kind of meal is instant.
async function askFridgeMeals() {
  const have = fridgeHave();
  const key = fridgeKind + "|" + have.join("|");
  if (!fridgeAnswers[key]) {
    // The AI gets every meal on the menu with its ingredients, and answers with their numbers.
    const asked = [...MEALS];
    const meals = asked.map((meal, id) => ({ id, name: mealName(meal), course: meal.course, ingredients: mealRecipe(meal).ingredients }));
    const data = await askFridgeAI({ task: "cook", have, meals, wanted: fridgeKind });
    if (!data) return null;
    fridgeAnswers[key] = { data, asked };
  }
  fridgeAsked = fridgeAnswers[key].asked;
  return fridgeAnswers[key].data;
}

async function findFridgeMeals() {
  if (fridgeHave().length === 0) return;
  localStorage.setItem("fridge-items", JSON.stringify(fridgeItems));
  const button = document.getElementById("fridge-cook");
  const run = ++fridgeRun;
  button.disabled = true;
  button.textContent = t("Vymýšlím, co uvařit…");
  const data = await askFridgeMeals();
  if (run !== fridgeRun || !fridgeDialog.open) return;
  if (!data) {
    button.disabled = false;
    button.textContent = t("Co z toho uvařit?");
    return;
  }
  showFridgeResults(data);
}

// In step 3: another kind of meal was picked. Ask again and show the new lists.
async function switchFridgeKind(kind, shown) {
  const before = fridgeKind;
  fridgeKind = kind;
  const run = ++fridgeRun;
  const thinking = `<p class="recipe-note">${t("Vymýšlím, co uvařit…")}</p>`;
  document.getElementById("fridge-library").innerHTML = thinking;
  document.getElementById("fridge-ideas").innerHTML = thinking;
  const data = await askFridgeMeals();
  if (run !== fridgeRun || !fridgeDialog.open) return;
  if (!data) {            // it failed: back to what was on screen
    fridgeKind = before;
    await askFridgeMeals();   // from memory: points the numbers at the right meals again
  }
  showFridgeResults(data || shown);
}

// ---------- Step 3: what to cook ----------

function missingText(missing) {
  return missing.length
    ? `<span class="fridge-missing">${t("chybí")}: ${escapeHtml(missing.join(", "))}</span>`
    : `<span class="fridge-ready">✓ ${t("máš všechno")}</span>`;
}

function showFridgeResults(data) {
  const used = new Set();
  const library = (data.library || [])
    .map(row => ({ meal: fridgeAsked[row.id], missing: (row.missing || []).filter(Boolean) }))
    .filter(row => row.meal && !used.has(row.meal) && used.add(row.meal))
    // The kind of meal I want comes first; within it, what I can cook right now.
    .sort((a, b) => fitsFridgeKind(b.meal.course) - fitsFridgeKind(a.meal.course) || a.missing.length - b.missing.length);
  // An idea that is already among my meals is not new.
  const ideas = (data.ideas || []).filter(idea => idea.name && !findMealByName(idea.name))
    .sort((a, b) => fitsFridgeKind(b.course) - fitsFridgeKind(a.course));
  // A small label between the meals of the wanted kind and the rest.
  const otherLabel = (box, course, index, list, courseOf) => {
    if (!fitsFridgeKind(course) && (index === 0 || fitsFridgeKind(courseOf(list[index - 1]))))
      box.insertAdjacentHTML("beforeend", `<p class="fridge-other">${index === 0 ? t("Pro tuhle část dne se nic nenašlo. Jiná jídla") : t("Jiná jídla")}</p>`);
  };

  const body = fridgeBody(`
    <h3>${FRIDGE_ICON} ${t("Co z toho uvařit")}</h3>
    ${fridgeKindChips()}
    <h3 class="fridge-section">${t("Z tvých jídel")}</h3>
    <div class="fav-list" id="fridge-library"></div>
    <h3 class="fridge-section">✨ ${t("Nové nápady")}</h3>
    <p class="recipe-note">${t("Jídla, která v nabídce ještě nemáš. „Uložit“ doplní recept a přidá ho mezi tvoje jídla.")}</p>
    <div class="fav-list" id="fridge-ideas"></div>
    <div class="fridge-actions">
      <button class="ghost" id="fridge-edit">← ${t("Upravit suroviny")}</button>
    </div>`);

  const libraryBox = body.querySelector("#fridge-library");
  if (library.length === 0) libraryBox.innerHTML = `<p class="recipe-note">${t("Z tvých jídel se teď nedá uvařit skoro nic. Zkus nové nápady níže.")}</p>`;
  library.forEach(({ meal, missing }, index) => {
    otherLabel(libraryBox, meal.course, index, library, row => row.meal.course);
    const row = document.createElement("button");
    row.className = "fav-row";
    row.innerHTML = `<div class="plate"></div>
      <div class="fav-text"><strong>${escapeHtml(mealName(meal))}</strong>
        <span>${COURSE_LABELS[meal.course]} · ⏱ ${formatTime(meal.minutes)}</span>${missingText(missing)}</div>`;
    setPlate(row.querySelector(".plate"), meal);
    row.addEventListener("click", () => openRecipe(findMealByName(meal.name) || meal));
    libraryBox.appendChild(row);
  });

  const ideasBox = body.querySelector("#fridge-ideas");
  if (ideas.length === 0) ideasBox.innerHTML = `<p class="recipe-note">${t("Žádný nový nápad se nenašel.")}</p>`;
  ideas.forEach((idea, index) => {
    otherLabel(ideasBox, idea.course, index, ideas, other => other.course);
    const row = document.createElement("div");
    row.className = "fav-row idea";
    row.innerHTML = `<div class="plate emoji">${escapeHtml(idea.emoji || "🍽️")}</div>
      <div class="fav-text"><strong>${escapeHtml(idea.name)}</strong>
        <span>${COURSE_LABELS[idea.course] || ""} · ⏱ ${formatTime(idea.minutes || 30)}</span>
        <span>${escapeHtml(idea.note || "")}</span>${missingText((idea.missing || []).filter(Boolean))}</div>
      <button class="ghost add-own">＋ ${t("Uložit")}</button>`;
    row.querySelector("button").addEventListener("click", event => {
      event.stopPropagation();
      saveFridgeIdea(idea, row);
    });
    // Once saved, the whole row opens the recipe.
    row.addEventListener("click", () => { if (row.classList.contains("saved")) openRecipe(findMealByName(idea.name)); });
    ideasBox.appendChild(row);
  });
  body.querySelectorAll("#fridge-kinds input").forEach(chip =>
    chip.addEventListener("change", () => switchFridgeKind(chip.value, data)));
  body.querySelector("#fridge-edit").addEventListener("click", showFridgeItems);
}

function findMealByName(name) {
  const wanted = name.trim().toLowerCase();
  return MEALS.find(meal => meal.name.toLowerCase() === wanted || mealName(meal).toLowerCase() === wanted);
}

// "Save": the AI writes the whole recipe (built around what I have) and it goes among my meals.
async function saveFridgeIdea(idea, row) {
  const button = row.querySelector("button");
  button.disabled = true;
  button.textContent = t("Ukládám…");
  let saved = false;
  try {
    const answer = await fetch("/.netlify/functions/meal-ai?lang=" + LANG +
      "&name=" + encodeURIComponent(idea.name) + "&have=" + encodeURIComponent(fridgeHave().join(", ").slice(0, 600)));
    const data = await answer.json().catch(() => ({}));
    if (!answer.ok) throw new Error(data.error || answer.status);
    const meal = {
      name: idea.name, course: data.course || idea.course || "main", cuisine: data.cuisine || "eu",
      minutes: data.minutes || idea.minutes || 30, emoji: data.emoji || idea.emoji || "🍽️",
      tags: data.tags || [], allergens: data.allergens || [],
      nutrition: data.nutrition || { kcal: 0, protein: 0, carbs: 0, fat: 0 },
      recipe: { ingredients: data.ingredients || [], steps: data.steps || [] },
      image: "", wiki: data.wikiTitle ? "en:" + data.wikiTitle : "", photoQuery: data.photoQuery || "",
    };
    saved = await saveCustomMeal(meal.name, meal);
    if (saved) await refreshCustomMeals();
  } catch (error) {
    toast(t("Uložení nápadu") + ": " + t("nepovedlo se") + " (" + error.message + ")", true);
  }
  if (!saved) {
    button.disabled = false;
    button.textContent = "＋ " + t("Uložit");
    return;
  }
  row.classList.add("saved");
  button.textContent = "✓ " + t("Uloženo");
  const meal = findMealByName(idea.name);
  if (meal) setPlate(row.querySelector(".plate"), meal);   // the saved meal gets a real photo
  toast("➕ " + t("Jídlo přidáno") + ": " + idea.name);
}

document.getElementById("fridge-close").addEventListener("click", () => fridgeDialog.close());
// Closing the window drops any answer that is still on its way.
fridgeDialog.addEventListener("close", () => { fridgeRun++; });
document.getElementById("open-fridge").addEventListener("click", openFridge);
document.getElementById("nav-fridge").addEventListener("click", openFridge);
