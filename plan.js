// plan.js — the weekly plan: what the family eats Monday to Sunday,
// and how each day fits my daily goal.
//
// The plan is saved in Supabase (table week_plans), one row per week, shared by the family.

const SLOTS = [
  { key: "breakfast", emoji: "🌅", label: t("Snídaně") },
  { key: "soup",      emoji: "🥣", label: t("Polévka") },
  { key: "main",      emoji: "🍲", label: t("Oběd") },
  { key: "snack",     emoji: "🍎", label: t("Svačina") },
  { key: "dinner",    emoji: "🌙", label: t("Večeře") },
];
const DAY_NAMES = ["Pondělí", "Úterý", "Středa", "Čtvrtek", "Pátek", "Sobota", "Neděle"].map(day => t(day));

const planDialog = document.getElementById("week");
let weekStart = mondayOf(new Date());   // a Date: the Monday of the week on screen
let weekPlan = {};                       // { "2026-12-07": { breakfast: "name", ... }, ... }

function mondayOf(date) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));   // Sunday = 0 in JavaScript
  return monday;
}

function addDays(date, days) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

// The 7 dates of the week on screen, as "2026-12-07" strings.
function weekDays() {
  return DAY_NAMES.map((_, i) => todayString(addDays(weekStart, i)));
}

function findMeal(name) {
  return MEALS.find(m => m.name === name) || null;
}

// The meals planned for one day (only the ones we know).
function dayMeals(date) {
  const day = weekPlan[date] || {};
  return SLOTS.map(slot => findMeal(day[slot.key])).filter(Boolean);
}

function dayTotal(date) {
  return sumValues(dayMeals(date).map(meal => meal.nutrition));
}

// Meals that may go into a slot.
function mealsForSlot(slotKey) {
  return MEALS.filter(m => m.course === slotKey);
}

// ---------- Making a plan automatically ----------

// Fill the empty places of the week. For each day we try a few random
// combinations and keep the one closest to my daily goal (if I have one),
// and we avoid repeating the same soup, lunch or dinner within the week.
function fillWeek() {
  const used = new Set();
  for (const date of weekDays()) {
    for (const slot of SLOTS) {
      const name = (weekPlan[date] || {})[slot.key];
      if (name) used.add(name);
    }
  }

  for (const date of weekDays()) {
    const day = { ...(weekPlan[date] || {}) };
    let best = null;
    let bestScore = Infinity;
    for (let attempt = 0; attempt < 40; attempt++) {
      const option = { ...day };
      for (const slot of SLOTS) {
        if (option[slot.key]) continue;
        const fresh = mealsForSlot(slot.key).filter(m => !used.has(m.name));
        const choices = fresh.length ? fresh : mealsForSlot(slot.key);
        if (choices.length) option[slot.key] = choices[Math.floor(Math.random() * choices.length)].name;
      }
      const score = hasGoal() ? planScore(option) : 0;
      if (score < bestScore) { best = option; bestScore = score; }
      if (!hasGoal()) break;
    }
    weekPlan[date] = best;
    // Breakfasts and snacks may repeat; soups, lunches and dinners shouldn't.
    for (const key of ["soup", "main", "dinner"]) if (best[key]) used.add(best[key]);
  }
}

// How far a day is from my goal: the sum of the differences in %, protein counts double.
function planScore(day) {
  const total = sumValues(SLOTS.map(s => findMeal(day[s.key])).filter(Boolean).map(m => m.nutrition));
  const off = key => Math.abs(total[key] - profile[key]) / profile[key];
  return off("kcal") + 2 * off("protein") + off("carbs") + off("fat");
}

// ---------- The plan window ----------

async function openPlan() {
  if (!user) {
    toast(t("Pro týdenní plán se nejdřív přihlas."), true);
    document.getElementById("login").showModal();
    return;
  }
  weekPlan = await loadWeekPlan(todayString(weekStart));
  renderPlan();
  if (!planDialog.open) planDialog.showModal();
}

function renderPlan() {
  const days = weekDays();
  const today = todayString();
  const label = date => {
    const [y, m, d] = date.split("-").map(Number);
    return LANG === "en" ? `${d}/${m}` : `${d}. ${m}.`;
  };

  // Average per day, counting only days that have something planned.
  const plannedDays = days.filter(date => dayMeals(date).length > 0);
  const average = sumValues(plannedDays.map(dayTotal));
  for (const key in average) average[key] = plannedDays.length ? average[key] / plannedDays.length : 0;

  document.getElementById("week-body").innerHTML = `
    <div class="week-head">
      <button class="round small" id="week-prev" title="${t("Předchozí týden")}">‹</button>
      <h3>${t("Týden")} ${label(days[0])} – ${label(days[6])}</h3>
      <button class="round small" id="week-next" title="${t("Další týden")}">›</button>
    </div>
    <div class="week-actions">
      <button class="cta" id="week-fill">🎲 ${t("Doplnit prázdná místa")}</button>
      <button class="ghost" id="week-clear">${t("Vymazat týden")}</button>
    </div>
    ${hasGoal()
      ? `<div class="week-summary"><strong>${t("Průměr na den")}</strong> <small>(${t("{n} dní s plánem", { n: plannedDays.length })})</small>
           <div class="bars">${progressBars(average)}</div></div>`
      : `<p class="recipe-note">🎯 ${t("Nastav si v profilu denní cíl a uvidíš, jak ho plán plní.")}</p>`}
    <div class="week-grid">
      ${days.map((date, i) => `
        <div class="day-card ${date === today ? "today" : ""}">
          <div class="day-title"><strong>${DAY_NAMES[i]}</strong> <small>${label(date)}</small>
            <span class="day-kcal">${Math.round(dayTotal(date).kcal)} kcal${
              hasGoal() ? ` · ${Math.round(100 * dayTotal(date).kcal / profile.kcal)} %` : ""}</span></div>
          ${SLOTS.map(slot => slotRow(date, slot)).join("")}
          ${hasGoal() && dayMeals(date).length ? `<div class="bars mini">${progressBars(dayTotal(date))}</div>` : ""}
        </div>`).join("")}
    </div>`;

  document.getElementById("week-prev").addEventListener("click", () => moveWeek(-7));
  document.getElementById("week-next").addEventListener("click", () => moveWeek(7));
  document.getElementById("week-fill").addEventListener("click", () => { fillWeek(); changed(); });
  document.getElementById("week-clear").addEventListener("click", () => {
    for (const date of days) delete weekPlan[date];
    changed();
  });

  planDialog.querySelectorAll(".slot select").forEach(select => {
    select.addEventListener("change", () => setSlot(select.dataset.date, select.dataset.slot, select.value));
  });
  planDialog.querySelectorAll(".slot .swap").forEach(button => {
    button.addEventListener("click", () => {
      const { date, slot } = button.dataset;
      const current = (weekPlan[date] || {})[slot];
      const next = pickOther(mealsForSlot(slot), findMeal(current));
      if (next) setSlot(date, slot, next.name);
    });
  });
  planDialog.querySelectorAll(".slot .open").forEach(button => {
    button.addEventListener("click", () => openRecipe(findMeal(button.dataset.name)));
  });
}

// One row in a day card: part of the day, a list to choose the meal, 📖 and ↻.
function slotRow(date, slot) {
  const chosen = (weekPlan[date] || {})[slot.key] || "";
  const names = mealsForSlot(slot.key).map(m => m.name);
  if (chosen && !names.includes(chosen)) names.unshift(chosen);   // keep it even if filtered out
  const meal = findMeal(chosen);
  return `<div class="slot">
    <span class="slot-label" title="${slot.label}">${slot.emoji}<span class="slot-text"> ${slot.label}</span></span>
    <select data-date="${date}" data-slot="${slot.key}">
      <option value="">—</option>
      ${names.map(name => `<option value="${escapeHtml(name)}" ${name === chosen ? "selected" : ""}>${escapeHtml(mealNameOf(name))}</option>`).join("")}
    </select>
    ${meal ? `<button class="round small open" data-name="${escapeHtml(chosen)}" title="${t("Recept")}">📖</button>` : ""}
    <button class="round small swap" data-date="${date}" data-slot="${slot.key}" title="${t("Jiné jídlo")}">↻</button>
  </div>`;
}

function setSlot(date, slot, name) {
  weekPlan[date] = { ...(weekPlan[date] || {}), [slot]: name || undefined };
  changed();
}

// Redraw at once, save to the database in the background.
async function changed() {
  renderPlan();
  await saveWeekPlan(todayString(weekStart), weekPlan);
}

async function moveWeek(days) {
  weekStart = addDays(weekStart, days);
  await openPlan();
}

document.getElementById("week-close").addEventListener("click", () => planDialog.close());
