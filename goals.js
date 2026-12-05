// goals.js — daily nutrition goal, "I ate this", and progress through the day.
//
// Uses `user` from app.js and the database helpers from db.js.

let profile = null;   // my profile row from the database (or null)
let todayLog = [];    // what I ate today: rows from meal_log

const ACTIVITY = {
  low:      { label: "Skoro žádný pohyb (kancelář)", factor: 1.2 },
  light:    { label: "Lehký pohyb 1–3× týdně",        factor: 1.375 },
  moderate: { label: "Sport 3–5× týdně",              factor: 1.55 },
  high:     { label: "Sport 6–7× týdně",              factor: 1.725 },
  very:     { label: "Velmi náročný sport / práce",   factor: 1.9 },
};
const GOALS = {
  lose: { label: "Zhubnout",  kcal: 0.85 },
  keep: { label: "Udržet váhu", kcal: 1.0 },
  gain: { label: "Nabrat svaly", kcal: 1.1 },
};
const MACROS = [
  { key: "kcal",    label: "kcal",      unit: "" },
  { key: "protein", label: "bílkoviny", unit: " g" },
  { key: "carbs",   label: "sacharidy", unit: " g" },
  { key: "fat",     label: "tuky",      unit: " g" },
];

// Estimate a daily goal from body data.
//  - Energy: Mifflin–St Jeor formula × activity, adjusted for the goal.
//  - Protein: 1.6 g per kg (1.8 when losing weight, to keep muscles).
//  - Fat: 30 % of energy. Carbs: the rest.
// It's a common rule of thumb, not medical advice.
function calculateGoal(p) {
  const base = 10 * p.weight_kg + 6.25 * p.height_cm - 5 * p.age + (p.sex === "f" ? -161 : 5);
  const kcal = Math.round(base * ACTIVITY[p.activity].factor * GOALS[p.goal].kcal / 10) * 10;
  const protein = Math.round(p.weight_kg * (p.goal === "lose" ? 1.8 : 1.6));
  const fat = Math.round(kcal * 0.30 / 9);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { kcal, protein, carbs, fat };
}

function hasGoal() {
  return Boolean(user && profile && profile.kcal);
}

// How much of my daily goal one portion covers, e.g. { kcal: 28, protein: 35, ... }
function goalShare(values) {
  if (!hasGoal()) return null;
  const share = {};
  for (const m of MACROS) share[m.key] = Math.round(100 * values[m.key] / profile[m.key]);
  return share;
}

function goalShareText(meal) {
  const s = goalShare(meal.nutrition);
  if (!s) return "";
  return `🎯 z denního cíle: ${s.kcal} % kcal · B ${s.protein} % · S ${s.carbs} % · T ${s.fat} %`;
}

// Add up values of several meals / log rows.
function sumValues(rows) {
  const total = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  for (const row of rows) for (const m of MACROS) total[m.key] += Number(row[m.key]);
  return total;
}

// Bars showing totals against the goal. Used for today and in the weekly plan.
function progressBars(total) {
  return MACROS.map(m => {
    const goal = profile[m.key];
    const pct = Math.round(100 * total[m.key] / goal);
    const over = pct > 110 ? " over" : "";
    return `<div class="bar${over}">
      <div class="bar-label"><span>${m.label}</span><span>${Math.round(total[m.key])} / ${goal}${m.unit}</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.min(pct, 100)}%"></div></div>
    </div>`;
  }).join("");
}

// ---------- Today's progress card ----------

function renderProgress() {
  const box = document.getElementById("progress");
  if (!user) { box.hidden = true; return; }
  box.hidden = false;
  if (!hasGoal()) {
    box.innerHTML = `<p>🎯 Nastav si denní cíl a uvidíš, jak ho během dne plníš.</p>
                     <button class="ghost" id="progress-setup">Nastavit cíl</button>`;
    document.getElementById("progress-setup").addEventListener("click", openProfile);
    return;
  }
  box.innerHTML = `<div class="progress-head"><strong>Dnes</strong>
                     <button class="link" id="progress-list">Co jsem snědl (${todayLog.length})</button></div>
                   <div class="bars">${progressBars(sumValues(todayLog))}</div>`;
  document.getElementById("progress-list").addEventListener("click", openTodayLog);
}

async function refreshGoals() {
  profile = user ? await loadProfile() : null;
  todayLog = user ? await loadMealLog(todayString()) : [];
  renderProgress();
}

// "I ate this": save the meal's values to my log for today.
async function eatMeal(meal) {
  if (!meal) return;
  if (!user) { document.getElementById("login").showModal(); return; }
  if (await logMeal(meal)) {
    todayLog = await loadMealLog(todayString());
    renderProgress();
    toast(`✓ ${meal.name} zapsáno`);
  }
}

// ---------- Today's list (to remove a mistake) ----------

function openTodayLog() {
  const dialog = document.getElementById("today");
  const list = todayLog.length
    ? todayLog.map(row => `<li><span>${escapeHtml(row.meal_name)} <small>${Math.round(row.kcal)} kcal</small></span>
                             <button class="round small" data-id="${row.id}" title="Odebrat">✕</button></li>`).join("")
    : `<li>Dnes zatím nic.</li>`;
  document.getElementById("today-body").innerHTML = `<h3>Dnes jsem snědl</h3><ul class="log">${list}</ul>`;
  dialog.querySelectorAll("button[data-id]").forEach(button => {
    button.addEventListener("click", async () => {
      if (await removeLogEntry(button.dataset.id)) {
        todayLog = await loadMealLog(todayString());
        renderProgress();
        openTodayLog();
      }
    });
  });
  if (!dialog.open) dialog.showModal();
}

// ---------- Profile window ----------

function options(map, selected) {
  return Object.entries(map)
    .map(([value, o]) => `<option value="${value}" ${value === selected ? "selected" : ""}>${o.label}</option>`)
    .join("");
}

function openProfile() {
  const p = profile || {};
  const dialog = document.getElementById("profile");
  document.getElementById("profile-body").innerHTML = `
    <h3>Můj profil a denní cíl</h3>
    <p class="recipe-note">Vyplň údaje a nech cíl spočítat, nebo ho zadej ručně.</p>
    <div class="form-grid">
      <label>Pohlaví <select id="pf-sex">
        <option value="m" ${p.sex !== "f" ? "selected" : ""}>Muž</option>
        <option value="f" ${p.sex === "f" ? "selected" : ""}>Žena</option></select></label>
      <label>Věk <input id="pf-age" type="number" min="10" max="100" value="${p.age ?? ""}"></label>
      <label>Váha (kg) <input id="pf-weight" type="number" min="30" max="250" value="${p.weight_kg ?? ""}"></label>
      <label>Výška (cm) <input id="pf-height" type="number" min="120" max="230" value="${p.height_cm ?? ""}"></label>
      <label class="wide">Pohyb <select id="pf-activity">${options(ACTIVITY, p.activity || "light")}</select></label>
      <label class="wide">Cíl <select id="pf-goal">${options(GOALS, p.goal || "keep")}</select></label>
    </div>
    <button class="ghost" id="pf-calc">🧮 Spočítat cíl automaticky</button>
    <h3>Denní cíl</h3>
    <div class="form-grid four">
      <label>kcal <input id="pf-kcal" type="number" value="${p.kcal ?? ""}"></label>
      <label>Bílkoviny (g) <input id="pf-protein" type="number" value="${p.protein ?? ""}"></label>
      <label>Sacharidy (g) <input id="pf-carbs" type="number" value="${p.carbs ?? ""}"></label>
      <label>Tuky (g) <input id="pf-fat" type="number" value="${p.fat ?? ""}"></label>
    </div>
    <p class="recipe-note">Výpočet je běžný odhad (Mifflin–St Jeor), ne lékařská rada.</p>`;

  const num = id => Number(document.getElementById(id).value) || null;

  document.getElementById("pf-calc").addEventListener("click", () => {
    const body = {
      sex: document.getElementById("pf-sex").value, age: num("pf-age"),
      weight_kg: num("pf-weight"), height_cm: num("pf-height"),
      activity: document.getElementById("pf-activity").value, goal: document.getElementById("pf-goal").value,
    };
    if (!body.age || !body.weight_kg || !body.height_cm) {
      toast("Vyplň věk, váhu a výšku.", true);
      return;
    }
    const g = calculateGoal(body);
    for (const m of MACROS) document.getElementById("pf-" + m.key).value = g[m.key];
  });

  document.getElementById("profile-save").onclick = async () => {
    const data = {
      sex: document.getElementById("pf-sex").value, age: num("pf-age"),
      weight_kg: num("pf-weight"), height_cm: num("pf-height"),
      activity: document.getElementById("pf-activity").value, goal: document.getElementById("pf-goal").value,
      kcal: num("pf-kcal"), protein: num("pf-protein"), carbs: num("pf-carbs"), fat: num("pf-fat"),
    };
    if (!data.kcal || !data.protein || !data.carbs || !data.fat) {
      toast("Vyplň denní cíl, nebo ho nech spočítat.", true);
      return;
    }
    if (await saveProfile(data)) {
      profile = { ...profile, ...data };
      dialog.close();
      renderProgress();
      if (currentMeal) document.getElementById("hero-share").textContent = goalShareText(currentMeal);
      toast("🎯 Cíl uložen");
    }
  };
  dialog.showModal();
}

document.getElementById("profile-close").addEventListener("click", () => document.getElementById("profile").close());
document.getElementById("today-close").addEventListener("click", () => document.getElementById("today").close());
