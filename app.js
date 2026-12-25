// app.js — the logic: what happens when you click things.

// 1. Find the parts of the page we need to read from or write to.
const pills = document.querySelectorAll(".pill[data-filter]");
const moreCuisines = document.getElementById("more-cuisines");
const dayTabs = document.querySelectorAll(".day-tab");

// Which part of the day ("breakfast", "lunch", "snack", "dinner")
// and which category pill ("all", "fav", "cz", ...) are active.
// The day goes in 5 steps: breakfast → snack → lunch → snack → dinner.
// We remember which step you're at (for today) in the browser.
const DAY_STEPS = ["breakfast", "snack", "lunch", "snack", "dinner"];
let dayStep = loadDayStep();
let activeCourse = DAY_STEPS[dayStep];
let activeFilter = "all";

// The meals on screen.
let currentMeal = null;
let currentSoup = null;

// The ideas shown so far in this part of the day, so the arrows can go back and forth.
let shownMeals = [];
let shownIndex = -1;

// Who is signed in (null = nobody), and the family's favourites from the database.
let user = null;
let favorites = [];   // a list of { user_id, meal_name }

// A step I picked by hand holds only for the part of the day I picked it in.
// When the clock moves on to the next part, the app follows the clock again.
function loadDayStep() {
  const saved = JSON.parse(localStorage.getItem("dayStep") || "null");
  if (saved && saved.date === todayString() && saved.clock === stepFromClock()) return saved.step;
  return stepFromClock();
}

function saveDayStep(step) {
  dayStep = step;
  localStorage.setItem("dayStep", JSON.stringify({ date: todayString(), step, clock: stepFromClock() }));
}

// Which part of the day it is by the clock:
// breakfast until 9:30, morning snack until 10:30, lunch until 12:15,
// afternoon snack until 16:00, then dinner for the rest of the day.
function stepFromClock(now = new Date()) {
  const minutes = now.getHours() * 60 + now.getMinutes();
  if (minutes < 9 * 60 + 30) return 0;    // breakfast
  if (minutes < 10 * 60 + 30) return 1;   // morning snack
  if (minutes < 12 * 60 + 15) return 2;   // lunch
  if (minutes < 16 * 60) return 3;        // afternoon snack
  return 4;                               // dinner
}

// Which step a kind of meal means. A snack: the morning one before lunch, else the afternoon one.
function stepForCourse(course) {
  if (course === "snack") return dayStep <= 1 ? 1 : 3;
  return DAY_STEPS.indexOf(course);
}

const COURSE_LABELS = { breakfast: "🌅 " + t("snídaně"), soup: "🥣 " + t("polévka"), main: "🍲 " + t("oběd"),
                        snack: "🍎 " + t("svačina"), dinner: "🌙 " + t("večeře") };

// Is this meal a favourite of the signed-in person? Of anyone in the family?
function isMyFavorite(meal) {
  return user !== null && favorites.some(f => f.meal_name === meal.name && f.user_id === user.id);
}
function familyLikes(meal) {
  return favorites.filter(f => f.meal_name === meal.name).length;
}

// 2. Does a meal fit the active filter?
const EUROPEAN = ["eu", "it", "es", "fr", "gr"];            // "Evropská" = Europe except Czech
// A "light" meal has at most this many kcal, depending on the part of the day.
const LIGHT_KCAL = { breakfast: 350, soup: 250, main: 550, snack: 220, dinner: 450 };

function fitsCategory(meal) {
  switch (activeFilter) {
    case "all":
      return true;
    case "fav":
      return familyLikes(meal) > 0;
    case "eu":
      return EUROPEAN.includes(meal.cuisine);
    case "light":
      return meal.nutrition.kcal <= LIGHT_KCAL[meal.course];
    case "vegetarian":
      return meal.tags.includes("vegetarian");
    default:
      return meal.cuisine === activeFilter;   // "cz", "it", "us", ...
  }
}

// 3. Keep only the meals of one course that match the chosen filter.
//    For lunch, the big suggestion is the warm "main" dish; soups are picked separately.
function matchingMeals(course = activeCourse === "lunch" ? "main" : activeCourse) {
  return MEALS.filter(meal => meal.course === course && fitsCategory(meal));
}

// Shuffle a list into random order (a classic trick called Fisher–Yates).
function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Pick a random item that isn't `avoid` (if there's any other choice).
function pickOther(list, avoid) {
  const others = list.length > 1 ? list.filter(item => item !== avoid) : list;
  return others[Math.floor(Math.random() * others.length)];
}

// Turn minutes into readable Czech text, e.g. 90 -> "1 h 30 min".
function formatTime(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

// Short nutrition line, e.g. "650 kcal · B 30 g · S 70 g · T 26 g".
function nutritionText(meal) {
  const n = meal.nutrition;
  return `${n.kcal} kcal · ${t("bílkoviny")} ${n.protein} g · ${t("sacharidy")} ${n.carbs} g · ${t("tuky")} ${n.fat} g`;
}

// Point a round plate at a meal and let photos.js fill in the picture.
function setPlate(plate, meal) {
  plate.dataset.meal = meal.name;
  fillPlate(plate, meal);
}

// 4. Show one meal big in the middle.
function showMeal(meal) {
  // A new idea: add it after the one on screen (dropping any we went back over).
  shownMeals = shownMeals.slice(0, shownIndex + 1);
  shownMeals.push(meal);
  shownIndex = shownMeals.length - 1;
  displayMeal(meal);
}

// Draw a meal in the middle (without touching the list of shown ideas).
function displayMeal(meal) {
  currentMeal = meal;

  const plate = document.getElementById("hero-plate");
  setPlate(plate, meal);
  plate.classList.remove("pop");
  void plate.offsetWidth;      // restart the animation
  plate.classList.add("pop");

  document.getElementById("hero-name").textContent = mealName(meal);
  document.getElementById("hero-time").textContent = `⏱ ${formatTime(meal.minutes)}`;
  document.getElementById("hero-nutrition").textContent = "🔥 " + nutritionText(meal);
  document.getElementById("hero-share").textContent = goalShareText(meal);
  document.getElementById("hero-prev").disabled = shownIndex <= 0;
  document.getElementById("hero-next").disabled = false;
  updateHeart();
  updateEatButton();
}

// "Pochutnal jsem si" / "Pochutnala jsem si", by the sex in my profile.
function enjoyedText() {
  return byGender(t("Pochutnal jsem si"), t("Pochutnala jsem si"));
}

// The button is grey at first. Once I ate this meal today, it turns green and gets a tick.
function updateEatButton() {
  const button = document.getElementById("eat-main");
  const eaten = currentMeal !== null && todayLog.some(row => row.meal_name === currentMeal.name);
  button.classList.toggle("done", eaten);
  button.textContent = eaten ? "✓ " + enjoyedText() : enjoyedText();
  // The same on the other "I ate this" buttons: the soup and the recipe window.
  const ate = meal => Boolean(meal) && todayLog.some(row => row.meal_name === meal.name);
  const recipeButton = document.getElementById("recipe-eat");
  recipeButton.classList.toggle("done", ate(recipeMeal));
  recipeButton.textContent = ate(recipeMeal) ? "✓ " + enjoyedText() : enjoyedText();
  const soupButton = document.getElementById("soup-eat");
  soupButton.classList.toggle("done", ate(currentSoup));
  soupButton.title = enjoyedText();
  document.getElementById("scan-eat").textContent = "✓ " + enjoyedText();
}

// The arrows: ‹ back to the previous idea, › forward (or a brand new idea at the end).
function previousMeal() {
  if (shownIndex <= 0) return;
  shownIndex--;
  displayMeal(shownMeals[shownIndex]);
}

function nextMeal() {
  if (shownIndex < shownMeals.length - 1) {
    shownIndex++;
    displayMeal(shownMeals[shownIndex]);
    return;
  }
  const meal = pickMeal();
  if (!meal) return;
  showMeal(meal);
  showSideList(sideOptions(meal));
}

// Choose the next idea. With a daily goal: among the few meals that fit what's left
// of it best. Without one: any matching meal. Ideas already shown wait until the rest had a turn.
function pickMeal() {
  const options = matchingMeals();
  if (options.length === 0) return null;
  const ranked = rankByGoal(options, activeCourse, currentSoup);
  let pool = hasGoal() ? ranked.slice(0, Math.max(4, Math.ceil(ranked.length / 4))) : options;
  const fresh = pool.filter(meal => !shownMeals.includes(meal));
  const freshAny = ranked.filter(meal => !shownMeals.includes(meal));
  if (fresh.length) pool = fresh;
  else if (freshAny.length) pool = freshAny.slice(0, 4);
  return pickOther(pool, currentMeal);
}

// The other ideas for the side list (best fit first when I have a goal).
function sideOptions(meal) {
  const others = rankByGoal(matchingMeals(), activeCourse, currentSoup).filter(m => m !== meal);
  return hasGoal() ? others : shuffle(others);
}

// Lunch only: show a soup above the main dish.
function showSoup(soup) {
  const box = document.getElementById("soup");
  currentSoup = soup;
  box.hidden = !soup;
  if (!soup) return;
  setPlate(document.getElementById("soup-plate"), soup);
  document.getElementById("soup-name").textContent = mealName(soup);
  document.getElementById("soup-kcal").textContent =
    `${soup.nutrition.kcal} kcal${sideShare(soup)} · ⏱ ${formatTime(soup.minutes)}`;
}

// Fill or empty the heart next to the main meal.
function updateHeart() {
  const heart = document.getElementById("hero-heart");
  const on = currentMeal !== null && isMyFavorite(currentMeal);
  heart.textContent = on ? "♥" : "♡";
  heart.classList.toggle("on", on);
  heart.title = on ? t("Odebrat z oblíbených") : t("Přidat do oblíbených");
}

// 5. Show other ideas on the side. Clicking one moves it to the middle.
//    A computer shows the first 3; on a phone they form a strip you can swipe through.
function showSideList(options) {
  const list = document.getElementById("side-list");
  list.innerHTML = "";

  list.scrollLeft = 0;
  for (const meal of options.slice(0, 9)) {
    const card = document.createElement("button");
    card.className = "side-card";
    const likes = familyLikes(meal);
    const likesText = likes > 0 ? `<span class="fav-count">♥ ${likes}</span>` : "";
    card.innerHTML = `<div class="plate"></div><span>${escapeHtml(mealName(meal))}</span>
                      <span class="side-kcal">${meal.nutrition.kcal} kcal${sideShare(meal)}</span>${likesText}`;
    setPlate(card.querySelector(".plate"), meal);
    card.addEventListener("click", () => {
      showMeal(meal);
      showSideList(sideOptions(meal));
    });
    list.appendChild(card);
  }
}

// " · 28 % cíle" after the calories, when I have a daily goal.
function sideShare(meal) {
  const share = goalShare(meal.nutrition);
  return share ? ` · ${share.kcal} ${t("% cíle")}` : "";
}

// 6. Start over for the active part of the day and filter: new soup, new idea.
function suggest() {
  const options = matchingMeals();
  document.getElementById("count").textContent = options.length;
  shownMeals = [];
  shownIndex = -1;

  // "Oblíbené" shows a list instead of one suggestion.
  const favMode = activeFilter === "fav";
  document.getElementById("fav-list").hidden = !favMode;
  document.getElementById("hero").hidden = favMode;
  if (favMode) {
    showSoup(null);
    document.getElementById("side-list").innerHTML = "";
    currentMeal = null;
    renderFavorites();
    return;
  }

  if (activeCourse === "lunch") {
    showSoup(pickOther(matchingMeals("soup"), currentSoup) || null);
  } else {
    showSoup(null);
  }

  if (options.length === 0) {
    const plate = document.getElementById("hero-plate");
    plate.dataset.meal = "";
    plate.textContent = "🤷";
    plate.classList.add("emoji");
    document.getElementById("hero-name").textContent = t("Pro tuto část dne tu zatím nic není. Zkus jiný filtr.");
    document.getElementById("hero-time").textContent = "";
    document.getElementById("hero-nutrition").textContent = "";
    document.getElementById("hero-share").textContent = "";
    document.getElementById("side-list").innerHTML = "";
    document.getElementById("hero-prev").disabled = true;
    document.getElementById("hero-next").disabled = true;
    currentMeal = null;
    updateHeart();
    return;
  }

  // Coming back to a part of the day I already ate: show that meal first (with its green tick).
  const meal = eatenInStep(options) || pickMeal();
  showMeal(meal);
  showSideList(sideOptions(meal));
}

// The meal I ate today in the active step of the day, if it is among the options.
function eatenInStep(options) {
  const logCourse = ["breakfast", "snack", "main", "snack2", "dinner"][dayStep];
  const row = todayLog.find(row => row.course === logCourse);
  return row ? options.find(meal => meal.name === row.meal_name) : undefined;
}

// The favourites list: every meal the family likes, with a photo and
// how many times I ate it in the last 30 days (most eaten first).
function renderFavorites(box = document.getElementById("fav-list")) {
  box.innerHTML = "";
  if (!user) {
    box.innerHTML = `<p class="empty">${t("Pro oblíbená jídla se nejdřív přihlas.")}</p>`;
    return;
  }
  const eaten = meal => monthLog.filter(row => row.meal_name === meal.name).length;
  const meals = MEALS.filter(meal => familyLikes(meal) > 0).sort((a, b) => eaten(b) - eaten(a));
  if (meals.length === 0) {
    box.innerHTML = `<p class="empty">${t("Zatím žádná oblíbená. Klikni na ♡ u jídla, které vám chutná.")}</p>`;
    return;
  }
  for (const meal of meals) {
    const count = eaten(meal);
    const row = document.createElement("button");
    row.className = "fav-row";
    row.innerHTML = `<div class="plate"></div>
      <div class="fav-text"><strong>${escapeHtml(mealName(meal))}</strong>
        <span>${COURSE_LABELS[meal.course]} · ${meal.nutrition.kcal} kcal · ♥ ${familyLikes(meal)}</span></div>
      <div class="fav-eaten ${count ? "" : "none"}"><b>${count}×</b>${t("za 30 dní")}</div>`;
    setPlate(row.querySelector(".plate"), meal);
    row.addEventListener("click", () => openRecipe(meal));
    box.appendChild(row);
  }
}

// 7. The recipe window: photo, nutrition, ingredients and steps.
const recipeDialog = document.getElementById("recipe");
let recipeMeal = null;   // the meal shown in the recipe window

function openRecipe(meal) {
  if (!meal) return;
  const n = meal.nutrition;
  const share = goalShare(n);
  const shareTag = key => share ? `<em>${share[key]} ${t("% cíle")}</em>` : "";
  const recipe = mealRecipe(meal);
  recipeMeal = meal;
  document.getElementById("recipe-body").innerHTML = `
    <div class="recipe-top">
      <div class="plate" id="recipe-plate"></div>
      <div>
        <span class="badge">${COURSE_LABELS[meal.course]} · ⏱ ${formatTime(meal.minutes)}${
          meal.custom ? " · 👪 " + t("vlastní jídlo") : meal.edited ? " · ✏️ " + t("upravený recept") : ""}</span>
        <h2>${escapeHtml(mealName(meal))}</h2>
      </div>
    </div>
    <p class="recipe-note">${t("Výživové hodnoty na 1 běžnou porci (orientačně):")}</p>
    <div class="macros">
      <div><strong>${n.kcal}</strong><span>kcal</span>${shareTag("kcal")}</div>
      <div><strong>${n.protein} g</strong><span>${t("bílkoviny")}</span>${shareTag("protein")}</div>
      <div><strong>${n.carbs} g</strong><span>${t("sacharidy")}</span>${shareTag("carbs")}</div>
      <div><strong>${n.fat} g</strong><span>${t("tuky")}</span>${shareTag("fat")}</div>
    </div>
    <h3>${t("Suroviny")} <small>(${SERVINGS} ${t("porce")})</small></h3>
    <ul>${recipe.ingredients.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    <h3>${t("Postup")}</h3>
    <ol>${recipe.steps.map(step => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
    <h3>${t("Fotka")}</h3>
    <div class="photo-tools" id="photo-tools"></div>`;
  setPlate(document.getElementById("recipe-plate"), meal);
  updateEatButton();   // is this meal already eaten today?
  renderPhotoTools(meal);
  recipeDialog.showModal();
}

// The photo part of the recipe window: take/upload a photo, or paste a link.
function renderPhotoTools(meal) {
  const box = document.getElementById("photo-tools");
  if (!user) {
    box.innerHTML = `<p class="recipe-note">${t("Pro přidání vlastní fotky se přihlas.")}</p>`;
    return;
  }
  const photo = familyPhotos[meal.name];
  const mine = photo && photo.user_id === user.id;
  box.innerHTML = `
    <label class="ghost big upload">📷 ${t("Vyfotit nebo nahrát fotku")}
      <input type="file" accept="image/*" id="photo-file" hidden>
    </label>
    <div class="url-row">
      <input type="url" id="photo-url" placeholder="${t("nebo vlož odkaz na obrázek z internetu")}">
      <button class="ghost" id="photo-url-save">${t("Uložit")}</button>
    </div>
    ${mine ? `<button class="ghost" id="photo-remove">${t("Odebrat moji fotku")}</button>` : ""}`;

  // After any change: reload family photos, redraw plates and this box.
  async function done(ok, message) {
    if (!ok) return;
    setFamilyPhotos(await loadMealPhotos());
    renderPhotoTools(meal);
    toast(message);
  }

  document.getElementById("photo-file").addEventListener("change", async event => {
    const file = event.target.files[0];
    if (!file) return;
    toast(t("Nahrávám fotku…"));
    done(await uploadMealPhoto(meal.name, file), "📷 " + t("Fotka uložena"));
  });

  document.getElementById("photo-url-save").addEventListener("click", async () => {
    const url = document.getElementById("photo-url").value.trim();
    if (!url.startsWith("https://")) {
      toast(t("Odkaz musí začínat https://"), true);
      return;
    }
    done(await saveMealPhotoUrl(meal.name, url), "🔗 " + t("Fotka uložena"));
  });

  if (mine) {
    document.getElementById("photo-remove").addEventListener("click", async () => {
      done(await removeMealPhoto(photo.id), t("Fotka odebrána"));
    });
  }
}

document.getElementById("recipe-close").addEventListener("click", () => recipeDialog.close());
// Clicking outside the window (on the dark backdrop) closes it too.
recipeDialog.addEventListener("click", event => {
  if (event.target === recipeDialog) recipeDialog.close();
});

document.getElementById("open-recipe").addEventListener("click", () => openRecipe(currentMeal));
document.getElementById("hero-plate").addEventListener("click", () => openRecipe(currentMeal));
document.getElementById("hero-name").addEventListener("click", () => openRecipe(currentMeal));
document.getElementById("soup-plate").addEventListener("click", () => openRecipe(currentSoup));
document.getElementById("soup-name").addEventListener("click", () => openRecipe(currentSoup));
document.getElementById("eat-main").addEventListener("click", () => toggleEaten(currentMeal));
document.getElementById("soup-eat").addEventListener("click", () => toggleEaten(currentSoup));
document.getElementById("recipe-eat").addEventListener("click", () => toggleEaten(recipeMeal));
document.getElementById("recipe-edit").addEventListener("click", () => {
  recipeDialog.close();
  openEditor(recipeMeal);
});
// "+ Add your own meal": starts on the course of the active tab.
function addMeal() {
  openEditor(null, activeCourse === "lunch" ? "main" : activeCourse);
}
document.getElementById("add-meal").addEventListener("click", addMeal);
document.getElementById("nav-add").addEventListener("click", addMeal);
document.getElementById("open-plan").addEventListener("click", openPlan);
document.getElementById("nav-plan").addEventListener("click", openPlan);
document.getElementById("open-stats").addEventListener("click", openStats);
document.getElementById("nav-stats").addEventListener("click", openStats);
document.getElementById("soup-next").addEventListener("click", () => {
  showSoup(pickOther(matchingMeals("soup"), currentSoup) || null);
  updateEatButton();
});

// 8. Connect the buttons, tabs and filters to the functions above.
document.getElementById("hero-prev").addEventListener("click", previousMeal);
document.getElementById("hero-next").addEventListener("click", nextMeal);

// Filters: the pills, and the list of more countries. Only one is active at a time.
function setFilter(filter) {
  activeFilter = filter;
  pills.forEach(pill => pill.classList.toggle("active", pill.dataset.filter === filter));
  const inList = [...moreCuisines.options].some(option => option.value === filter);
  moreCuisines.value = inList ? filter : "";
  moreCuisines.classList.toggle("active", inList);
  suggest();
}
pills.forEach(pill => pill.addEventListener("click", () => {
  // Favourites on a computer open in a window of their own; on a phone they are a filter like the others.
  if (pill.dataset.filter === "fav" && !isPhone()) openFavorites();
  else setFilter(pill.dataset.filter);
}));

// Is the page shown in the narrow (phone) layout? The same width as in style.css.
function isPhone() {
  return window.matchMedia("(max-width: 800px)").matches;
}

// The favourites window (computer).
const favsDialog = document.getElementById("favs");
function openFavorites() {
  renderFavorites(document.getElementById("favs-body"));
  if (!favsDialog.open) favsDialog.showModal();
}
document.getElementById("favs-close").addEventListener("click", () => favsDialog.close());
favsDialog.addEventListener("click", event => { if (event.target === favsDialog) favsDialog.close(); });
moreCuisines.addEventListener("change", () => setFilter(moreCuisines.value || "all"));

// Go to one of the 5 steps of the day (a tab, or after "I ate this").
function selectStep(step) {
  saveDayStep(step);
  activeCourse = DAY_STEPS[step];
  dayTabs.forEach(tab => tab.classList.toggle("active", Number(tab.dataset.step) === step));
  currentMeal = null;
  suggest();
}
dayTabs.forEach(tab => tab.addEventListener("click", () => selectStep(Number(tab.dataset.step))));

// Go to a kind of meal ("lunch", "snack", ...). Stays on the current step when it already fits.
function selectCourse(course) {
  selectStep(DAY_STEPS[dayStep] === course ? dayStep : stepForCourse(course));
}

// A new day: reset today's numbers and start again from the clock.
// A new part of the day (breakfast time is over, …): move to it, unless a window is open.
// Checked when you come back to the app and once a minute.
let shownDay = todayString();
let shownClockStep = stepFromClock();
async function checkNewDay() {
  if (todayString() !== shownDay) {
    shownDay = todayString();
    shownClockStep = stepFromClock();
    await refreshGoals();
    selectStep(shownClockStep);
  } else if (stepFromClock() !== shownClockStep && !document.querySelector("dialog[open]")) {
    shownClockStep = stepFromClock();
    if (dayStep !== shownClockStep) selectStep(shownClockStep);
  }
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) checkNewDay(); });
window.addEventListener("focus", checkNewDay);
setInterval(checkNewDay, 60 * 1000);

// 9. Favourites: clicking the heart saves or removes the meal in the database.
const loginDialog = document.getElementById("login");

document.getElementById("hero-heart").addEventListener("click", async () => {
  if (!currentMeal) return;
  if (!user) {             // must be signed in to save favourites
    loginDialog.showModal();
    return;
  }
  if (isMyFavorite(currentMeal)) {
    if (await removeFavorite(currentMeal.name, user.id)) toast(t("Odebráno z oblíbených"));
  } else {
    if (await addFavorite(currentMeal.name)) toast("♥ " + t("Přidáno do oblíbených"));
  }
  favorites = await loadFavorites();
  updateHeart();
});

// The heart in the left menu bar opens the favourites pill.
document.getElementById("nav-fav").addEventListener("click", openFavorites);

// 10. Signing in and out.
function renderAccount() {
  const box = document.getElementById("account");
  if (user) {
    box.innerHTML = `<button class="ghost" id="logout">${t("Odhlásit")}</button>
                     <button class="avatar" id="open-profile" title="${t("Profil a denní cíl")}">${user.email[0]}</button>`;
    document.getElementById("logout").addEventListener("click", logout);
    document.getElementById("open-profile").addEventListener("click", openProfile);
  } else {
    box.innerHTML = `<button class="ghost" id="open-login">${t("Přihlásit")}</button>`;
    document.getElementById("open-login").addEventListener("click", () => loginDialog.showModal());
  }
}

document.getElementById("login-close").addEventListener("click", () => loginDialog.close());

// Supabase answers in English; turn the answers people really meet into plain words.
function loginErrorText(error) {
  const wait = /after (\d+) seconds/.exec(error.message || "");
  if (wait) return t("Další e-mail můžeš poslat za {n} s. Zatím použij ten, který už přišel.").replace("{n}", wait[1]);
  if (error.code === "over_email_send_rate_limit") return t("Bylo odesláno příliš mnoho e-mailů. Zkus to znovu za hodinu.");
  if (error.code === "invalid_credentials") return t("E-mail nebo heslo nesedí. Heslo si nastavíš v profilu, až se přihlásíš odkazem.");
  if (error.code === "weak_password") return t("Heslo je moc krátké nebo jednoduché.");
  return t("Nepovedlo se: ") + error.message;
}

// With a password: sign in right away. Without one: send the sign-in link.
document.getElementById("login-form").addEventListener("submit", async event => {
  event.preventDefault();  // stay on the page instead of reloading it
  const password = document.getElementById("login-password").value;
  if (!password) return sendLink();
  const message = document.getElementById("login-msg");
  message.textContent = t("Přihlašuji…");
  const error = await loginWithPassword(document.getElementById("login-email").value.trim(), password);
  if (error) {
    message.textContent = loginErrorText(error);
    return;
  }
  message.textContent = "";
  document.getElementById("login-password").value = "";
  loginDialog.close();
});

async function sendLink() {
  const form = document.getElementById("login-form");
  const emailBox = document.getElementById("login-email");
  if (!emailBox.reportValidity()) return;
  const message = document.getElementById("login-msg");
  const linkButton = document.getElementById("login-link");
  message.textContent = t("Posílám…");
  linkButton.disabled = true;  // a second tap would only hit the one-minute limit
  const error = await sendLoginLink(emailBox.value.trim());
  linkButton.disabled = false;
  message.textContent = error
    ? loginErrorText(error)
    : t("Hotovo! Otevři e-mail na tomto zařízení a klikni na odkaz.");
}
document.getElementById("login-link").addEventListener("click", sendLink);

// A typo is easy on a phone keyboard: let people see what they typed.
document.getElementById("login-show").addEventListener("change", event => {
  document.getElementById("login-password").type = event.target.checked ? "text" : "password";
});

// Whenever someone signs in or out (also after clicking the e-mail link),
// remember who it is, reload favourites and redraw.
async function refreshUser() {
  user = await getUser();
  favorites = user ? await loadFavorites() : [];
  setFamilyPhotos(user ? await loadMealPhotos() : []);
  await refreshCustomMeals();
  renderAccount();
  updateHeart();
  await refreshGoals();
  refreshShopping();   // in the background: the page doesn't wait for the shopping list
  if (currentMeal) document.getElementById("hero-share").textContent = goalShareText(currentMeal);
  document.getElementById("count").textContent = matchingMeals().length;
  if (activeFilter === "fav") renderFavorites();
  if (favsDialog.open) openFavorites();
}
if (db) {
  db.auth.onAuthStateChange(() => {
    // Run a moment later: Supabase asks us not to call it from inside this listener.
    setTimeout(refreshUser, 0);
  });
}

// Show a first suggestion as soon as the page opens.
selectCourse(activeCourse);
refreshUser();
if (!db) toast(t("Nepodařilo se načíst databázi, oblíbená nebudou fungovat."), true);
