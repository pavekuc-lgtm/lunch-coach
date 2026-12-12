// goals.js — daily nutrition goal, "I ate this", and progress through the day.
//
// Uses `user` from app.js and the database helpers from db.js.

let profile = null;   // my profile row from the database (or null)
let todayLog = [];    // what I ate today: rows from meal_log
let monthLog = [];    // what I ate in the last 30 days (today included)

const ACTIVITY = {
  low:      { label: t("Skoro žádný pohyb (kancelář)"), factor: 1.2 },
  light:    { label: t("Lehký pohyb 1–3× týdně"),        factor: 1.375 },
  moderate: { label: t("Sport 3–5× týdně"),              factor: 1.55 },
  high:     { label: t("Sport 6–7× týdně"),              factor: 1.725 },
  very:     { label: t("Velmi náročný sport / práce"),   factor: 1.9 },
};
const GOALS = {
  lose: { label: t("Zhubnout"),  kcal: 0.85 },
  keep: { label: t("Udržet váhu"), kcal: 1.0 },
  gain: { label: t("Nabrat svaly"), kcal: 1.1 },
};
// Body type (somatotype). It nudges the goal a little:
//   kcal    – multiplies the energy (a fast or slow metabolism)
//   protein – extra grams of protein per kg of weight
//   fat     – the share of energy that comes from fat (the rest after protein is carbs)
const SOMATOTYPES = {
  "":        { label: t("Nevím / neřeším"),                                kcal: 1.0,  protein: 0,   fat: 0.30 },
  ectomorph: { label: t("Ektomorf: štíhlý, těžko přibírá"),               kcal: 1.05, protein: 0,   fat: 0.25 },
  mesomorph: { label: t("Mezomorf: sportovní postava, snadno nabírá svaly"), kcal: 1.0,  protein: 0.1, fat: 0.30 },
  endomorph: { label: t("Endomorf: robustní, snadno přibírá"),            kcal: 0.95, protein: 0.2, fat: 0.35 },
};
const MACROS = [
  { key: "kcal",    label: "kcal",         unit: "" },
  { key: "protein", label: t("bílkoviny"), unit: " g" },
  { key: "carbs",   label: t("sacharidy"), unit: " g" },
  { key: "fat",     label: t("tuky"),      unit: " g" },
];

// A word that depends on the sex in my profile: byGender("snědl", "snědla").
function byGender(male, female) {
  return profile && profile.sex === "f" ? female : male;
}

// Estimate a daily goal from body data.
//  - Energy: Mifflin–St Jeor formula × activity, adjusted for the goal.
//  - Protein: 1.6 g per kg (1.8 when losing weight, to keep muscles).
//  - Fat: 30 % of energy. Carbs: the rest.
//  - Body type (somatotype) shifts these a little, see SOMATOTYPES above.
// It's a common rule of thumb, not medical advice.
function calculateGoal(p) {
  const type = SOMATOTYPES[p.somatotype] || SOMATOTYPES[""];
  const base = 10 * p.weight_kg + 6.25 * p.height_cm - 5 * p.age + (p.sex === "f" ? -161 : 5);
  const kcal = Math.round(base * ACTIVITY[p.activity].factor * GOALS[p.goal].kcal * type.kcal / 10) * 10;
  const protein = Math.round(p.weight_kg * ((p.goal === "lose" ? 1.8 : 1.6) + type.protein));
  const fat = Math.round(kcal * type.fat / 9);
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
  return `🎯 ${t("z denního cíle")}: ${s.kcal} % kcal · ${t("B")} ${s.protein} % · ${t("S")} ${s.carbs} % · ${t("T")} ${s.fat} %`;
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
    // Up to 100 % green, a little over (up to +20 %) yellow, more than that red.
    const state = pct > 120 ? " over" : pct > 100 ? " warn" : "";
    return `<div class="bar${state}">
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
  // Three columns: "Dnes" on the left, "Skenovat" exactly in the middle, "Snědl jsem" on the right.
  const head = `<div class="progress-head"><strong>${t("Dnes")}</strong>
      <button class="link" id="progress-scan">${SCAN_ICON} ${t("Skenovat")}</button>
      <button class="link white" id="progress-list">${byGender(t("Snědl jsem"), t("Snědla jsem"))} (${todayLog.length})</button></div>`;
  box.innerHTML = hasGoal()
    ? `${head}<div class="bars">${progressBars(sumValues(todayLog))}</div>`
    : `${head}<p>🎯 ${t("Nastav si denní cíl a uvidíš, jak ho během dne plníš.")}</p>
       <button class="ghost" id="progress-setup">${t("Nastavit cíl")}</button>`;
  if (!hasGoal()) document.getElementById("progress-setup").addEventListener("click", openProfile);
  document.getElementById("progress-list").addEventListener("click", openTodayLog);
  document.getElementById("progress-scan").addEventListener("click", openScanner);
}

async function refreshGoals() {
  profile = user ? await loadProfile() : null;
  await reloadLog();
}

// Load the last 30 days from the database; today's rows are a part of them.
async function reloadLog() {
  const from = new Date();
  from.setDate(from.getDate() - 29);
  monthLog = user ? await loadMealLog(todayString(from), todayString()) : [];
  todayLog = monthLog.filter(row => row.eaten_on === todayString());
  renderProgress();
  updateEatButton();   // app.js: the green tick and the wording of the "I ate this" button
}

// "I ate this": save the meal's values to my log for today.
// `advance` = move on to the next part of the day afterwards (not for scanned products).
// Write a meal into today. The page stays on the same part of the day.
async function eatMeal(meal) {
  if (!meal) return false;
  if (!user) { document.getElementById("login").showModal(); return false; }
  // The afternoon snack is saved as "snack2", so the chart can tell the two snacks apart.
  const course = meal.course === "snack" && dayStep === 3 ? "snack2" : meal.course;
  if (!(await logMeal(meal, course))) return false;
  await reloadLog();
  toast(`✓ ${mealName(meal)}: ${t("zapsáno")}`);
  return true;
}

// The "Pochutnal jsem si" buttons work as a switch:
// the first click writes the meal into today, the second click takes it out again.
async function toggleEaten(meal) {
  if (!meal) return;
  const row = todayLog.find(row => row.meal_name === meal.name);
  if (!row) { await eatMeal(meal); return; }
  if (await removeLogEntry(row.id)) {
    await reloadLog();
    toast(`${mealName(meal)}: ${t("odebráno")}`);
  }
}

// ---------- Suggesting meals that fit what's left of my goal ----------
//
// The day has 5 meals. Each gets a share of the daily goal:
const DAY_SLOTS = [
  { course: "breakfast", share: 0.25 },
  { course: "snack",     share: 0.10 },   // morning snack
  { course: "lunch",     share: 0.35 },   // soup + warm main dish
  { course: "snack",     share: 0.10 },   // afternoon snack
  { course: "dinner",    share: 0.20 },
];

function ateToday(course) {
  return todayLog.some(row => row.course === course);
}

// Which of the 5 meals is this? Usually the step the app is at.
function slotIndex(course) {
  if (DAY_SLOTS[dayStep].course === course) return dayStep;   // dayStep: app.js
  if (course === "snack") return ateToday("main") ? 3 : 1;
  return DAY_SLOTS.findIndex(slot => slot.course === course);
}

// What this meal should roughly bring: what's left of today's goal,
// divided among the meals still to come. Dinner, the last one, gets all that's left.
function mealTarget(course) {
  const eaten = sumValues(todayLog);
  const left = {};
  for (const m of MACROS) left[m.key] = Math.max(0, profile[m.key] - eaten[m.key]);
  const rest = DAY_SLOTS.slice(slotIndex(course));
  const part = rest[0].share / rest.reduce((sum, slot) => sum + slot.share, 0);
  const target = {};
  for (const m of MACROS) target[m.key] = left[m.key] * part;
  return target;
}

// How far a meal is from the target (smaller = better).
// Calories and protein count 3×, carbs and fat 1×. A bit more protein is fine, so it counts less.
function goalDistance(values, target) {
  let distance = 0;
  for (const m of MACROS) {
    const diff = (values[m.key] - target[m.key]) / profile[m.key];
    let weight = m.key === "kcal" || m.key === "protein" ? 3 : 1;
    if (m.key === "protein" && diff > 0) weight = 1.5;
    distance += weight * Math.abs(diff);
  }
  return distance;
}

// Sort meals from the best fit to the worst. For lunch, the soup (if not eaten yet) counts too.
function rankByGoal(meals, course, soup = null) {
  if (!hasGoal()) return meals;
  const target = mealTarget(course);
  const extra = course === "lunch" && soup && !ateToday("soup") ? soup.nutrition : null;
  const score = meal => goalDistance(extra ? sumValues([meal.nutrition, extra]) : meal.nutrition, target);
  return [...meals].sort((a, b) => score(a) - score(b));
}

// ---------- Today's list (to remove a mistake) ----------

function openTodayLog() {
  const dialog = document.getElementById("today");
  const list = todayLog.length
    ? todayLog.map(row => `<li><span>${escapeHtml(mealNameOf(row.meal_name))} <small>${Math.round(row.kcal)} kcal</small></span>
                             <button class="round small" data-id="${row.id}" title="${t("Odebrat")}">✕</button></li>`).join("")
    : `<li>${t("Dnes zatím nic.")}</li>`;
  document.getElementById("today-body").innerHTML = `<h3>${byGender(t("Dnes jsem snědl"), t("Dnes jsem snědla"))}</h3><ul class="log">${list}</ul>`;
  dialog.querySelectorAll("button[data-id]").forEach(button => {
    button.addEventListener("click", async () => {
      if (await removeLogEntry(button.dataset.id)) {
        await reloadLog();
        openTodayLog();
      }
    });
  });
  if (!dialog.open) dialog.showModal();
}

// ---------- Chart: how my calories spread over the day ----------

const DAY_PARTS = [t("Snídaně"), t("Ranní svačina"), t("Oběd"), t("Odpolední svačina"), t("Večeře")];

// Which of the 5 parts of the day a log row belongs to.
function partOfDay(row) {
  switch (row.course) {
    case "breakfast": return 0;
    case "snack2":    return 3;
    case "dinner":    return 4;
    case "snack":     // older rows don't say which snack: decide by the time it was saved
      return row.created_at && new Date(row.created_at).getHours() >= 13 ? 3 : 1;
    default:          return 2;   // soup and main dish = lunch
  }
}

function openStats() {
  // Average over the days when I wrote down at least one meal.
  const days = new Set(monthLog.map(row => row.eaten_on)).size;
  const totals = [0, 0, 0, 0, 0];
  for (const row of monthLog) totals[partOfDay(row)] += Number(row.kcal);
  const average = totals.map(total => (days ? total / days : 0));
  const sum = average.reduce((a, b) => a + b, 0);
  // The recommended split of my goal (the same one the suggestions use).
  const targets = hasGoal() ? DAY_SLOTS.map(slot => slot.share * profile.kcal) : null;
  const top = Math.max(...average, ...(targets || []), 1);

  const columns = average.map((kcal, i) => {
    const share = sum ? Math.round(100 * kcal / sum) : 0;
    const tip = t("{part}: průměrně {kcal} kcal ({share} % dne)", { part: DAY_PARTS[i], kcal: Math.round(kcal), share }) +
                (targets ? t(", doporučeno asi {kcal} kcal", { kcal: Math.round(targets[i]) }) : "");
    return `<div class="day-col" title="${tip}">
      <div class="col" style="height:${(92 * kcal / top).toFixed(1)}%"></div>
      ${targets ? `<div class="target" style="bottom:${(92 * targets[i] / top).toFixed(1)}%"></div>` : ""}
    </div>`;
  }).join("");

  document.getElementById("stats-body").innerHTML = `
    <h3>${t("Kalorie během dne")}</h3>
    <p class="recipe-note">${days
      ? t("Průměr za posledních 30 dní ({days} se záznamem), v kcal. Celkem {sum} kcal za den.",
          { days: `${days} ${days === 1 ? t("den") : days < 5 ? t("dny") : t("dní")}`, sum: Math.round(sum) })
      : t("Zatím tu nic není. Klikej na „{button}“ a graf se začne plnit.", { button: enjoyedText() })}</p>
    <div class="day-chart">${columns}</div>
    <div class="day-axis">${DAY_PARTS.map((name, i) =>
      `<span>${name}<b>${Math.round(average[i])}</b><small>${sum ? Math.round(100 * average[i] / sum) : 0} %</small></span>`).join("")}</div>
    <div class="chart-legend"><span><i></i>${t("průměrně snědeno")}</span>
      ${targets ? `<span><i class="dash"></i>${t("doporučený podíl z cíle {kcal} kcal", { kcal: profile.kcal })}</span>` : ""}</div>`;
  document.getElementById("stats").showModal();
}
document.getElementById("stats-close").addEventListener("click", () => document.getElementById("stats").close());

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
    <h3>${t("Můj profil a denní cíl")}</h3>
    <p class="recipe-note">${t("Vyplň údaje a nech cíl spočítat, nebo ho zadej ručně.")}</p>
    <div class="form-grid">
      <label>${t("Pohlaví")} <select id="pf-sex">
        <option value="m" ${p.sex !== "f" ? "selected" : ""}>${t("Muž")}</option>
        <option value="f" ${p.sex === "f" ? "selected" : ""}>${t("Žena")}</option></select></label>
      <label>${t("Věk")} <input id="pf-age" type="number" min="10" max="100" value="${p.age ?? ""}"></label>
      <label>${t("Váha (kg)")} <input id="pf-weight" type="number" min="30" max="250" value="${p.weight_kg ?? ""}"></label>
      <label>${t("Výška (cm)")} <input id="pf-height" type="number" min="120" max="230" value="${p.height_cm ?? ""}"></label>
      <label class="wide">${t("Pohyb")} <select id="pf-activity">${options(ACTIVITY, p.activity || "light")}</select></label>
      <label class="wide">${t("Somatotyp (typ postavy)")} <select id="pf-somatotype">${options(SOMATOTYPES, p.somatotype || "")}</select></label>
      <label class="wide">${t("Cíl")} <select id="pf-goal">${options(GOALS, p.goal || "keep")}</select></label>
    </div>
    <button class="ghost" id="pf-calc">🧮 ${t("Spočítat cíl automaticky")}</button>
    <h3>${t("Denní cíl")}</h3>
    <div class="form-grid four">
      <label>kcal <input id="pf-kcal" type="number" value="${p.kcal ?? ""}"></label>
      <label>${t("Bílkoviny (g)")} <input id="pf-protein" type="number" value="${p.protein ?? ""}"></label>
      <label>${t("Sacharidy (g)")} <input id="pf-carbs" type="number" value="${p.carbs ?? ""}"></label>
      <label>${t("Tuky (g)")} <input id="pf-fat" type="number" value="${p.fat ?? ""}"></label>
    </div>
    <p class="recipe-note">${t("Výpočet je běžný odhad (Mifflin–St Jeor), ne lékařská rada. Somatotyp ho jen lehce upraví: ektomorf má o 5 % víc energie a víc sacharidů, endomorf o 5 % méně energie, víc bílkovin a méně sacharidů.")}</p>
    <h3>${t("Heslo pro přihlášení")}</h3>
    <p class="recipe-note">${t("S heslem se přihlásíš na každém zařízení hned, bez čekání na e-mail.")}</p>
    <div class="password-row">
      <input id="pf-password" type="text" autocomplete="new-password" placeholder="${t("Nové heslo (aspoň 8 znaků)")}">
      <button type="button" class="ghost" id="pf-password-save">${t("Uložit heslo")}</button>
    </div>
    <p class="login-msg" id="pf-password-msg"></p>`;
  // The answer is written under the box: a toast would hide behind this window.
  document.getElementById("pf-password-save").addEventListener("click", async () => {
    const box = document.getElementById("pf-password");
    const message = document.getElementById("pf-password-msg");
    if (box.value.length < 8) { message.textContent = t("Heslo musí mít aspoň 8 znaků."); return; }
    message.textContent = t("Ukládám…");
    const error = await savePassword(box.value);
    if (error && isSessionGone(error)) {
      // The page still looked signed in, but the sign-in has ended. Ask to sign in again.
      await logout();
      document.getElementById("profile").close();
      document.getElementById("login-msg").textContent = t("Přihlášení vypršelo. Přihlas se znovu a heslo pak změň v profilu.");
      document.getElementById("login").showModal();
      return;
    }
    if (error) { message.textContent = loginErrorText(error); return; }
    box.value = "";
    message.textContent = t("Heslo uloženo") + " ✓";
  });

  const num = id => Number(document.getElementById(id).value) || null;

  document.getElementById("pf-calc").addEventListener("click", () => {
    const body = {
      sex: document.getElementById("pf-sex").value, age: num("pf-age"),
      weight_kg: num("pf-weight"), height_cm: num("pf-height"),
      activity: document.getElementById("pf-activity").value, goal: document.getElementById("pf-goal").value,
      somatotype: document.getElementById("pf-somatotype").value,
    };
    if (!body.age || !body.weight_kg || !body.height_cm) {
      toast(t("Vyplň věk, váhu a výšku."), true);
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
      somatotype: document.getElementById("pf-somatotype").value || null,
      kcal: num("pf-kcal"), protein: num("pf-protein"), carbs: num("pf-carbs"), fat: num("pf-fat"),
    };
    if (!data.kcal || !data.protein || !data.carbs || !data.fat) {
      toast(t("Vyplň denní cíl, nebo ho nech spočítat."), true);
      return;
    }
    if (await saveProfile(data)) {
      profile = { ...profile, ...data };
      dialog.close();
      renderProgress();
      updateEatButton();   // the wording follows the sex in the profile
      if (currentMeal) document.getElementById("hero-share").textContent = goalShareText(currentMeal);
      toast("🎯 " + t("Cíl uložen"));
    }
  };
  dialog.showModal();
}

document.getElementById("profile-close").addEventListener("click", () => document.getElementById("profile").close());
document.getElementById("today-close").addEventListener("click", () => document.getElementById("today").close());
