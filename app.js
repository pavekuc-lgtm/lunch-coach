// app.js — the logic: what happens when you click things.

// 1. Find the parts of the page we need to read from or write to.
const timeSelect = document.getElementById("time");
const suggestButton = document.getElementById("suggest");
const pills = document.querySelectorAll(".pill");
const dayTabs = document.querySelectorAll(".day-tab");

// Which part of the day ("breakfast", "lunch", "snack", "dinner")
// and which category pill ("all", "fav", "cz", ...) are active.
// The day goes in 5 steps: breakfast → snack → lunch → snack → dinner.
// We remember which step you're at (for today) in the browser.
const DAY_STEPS = ["breakfast", "snack", "lunch", "snack", "dinner"];
let dayStep = loadDayStep();
let activeCourse = DAY_STEPS[dayStep];
let activeFilter = "all";

// The meals on screen, and how many we've shown (for the "01." counter).
let currentMeal = null;
let currentSoup = null;
let shownCount = 0;

// Who is signed in (null = nobody), and the family's favourites from the database.
let user = null;
let favorites = [];   // a list of { user_id, meal_name }

function loadDayStep() {
  const saved = JSON.parse(localStorage.getItem("dayStep") || "null");
  if (saved && saved.date === todayString()) return saved.step;
  return stepFromClock();
}

function saveDayStep(step) {
  dayStep = step;
  localStorage.setItem("dayStep", JSON.stringify({ date: todayString(), step }));
}

// A new day (or no saved step): start from the clock.
function stepFromClock() {
  const hour = new Date().getHours();
  if (hour < 10) return 0;   // breakfast
  if (hour < 12) return 1;   // morning snack
  if (hour < 15) return 2;   // lunch
  if (hour < 17) return 3;   // afternoon snack
  return 4;                  // dinner
}

// Which step a tab means. The snack tab: the morning one before lunch, else the afternoon one.
function stepForCourse(course) {
  if (course === "snack") return dayStep <= 1 ? 1 : 3;
  return DAY_STEPS.indexOf(course);
}

const COURSE_LABELS = { breakfast: "🌅 snídaně", soup: "🥣 polévka", main: "🍲 oběd", snack: "🍎 svačina", dinner: "🌙 večeře" };

// Is this meal a favourite of the signed-in person? Of anyone in the family?
function isMyFavorite(meal) {
  return user !== null && favorites.some(f => f.meal_name === meal.name && f.user_id === user.id);
}
function familyLikes(meal) {
  return favorites.filter(f => f.meal_name === meal.name).length;
}

// 2. Does a meal fit the active category pill?
function fitsCategory(meal) {
  switch (activeFilter) {
    case "cz":
    case "eu":
      return meal.cuisine === activeFilter;
    case "vegetarian":
    case "kids":
      return meal.tags.includes(activeFilter);
    case "fav":
      return familyLikes(meal) > 0;
    default:
      return true; // "all"
  }
}

// 3. Keep only the meals of one course that match all the chosen filters.
//    For lunch, the big suggestion is the warm "main" dish; soups are picked separately.
function matchingMeals(course = activeCourse === "lunch" ? "main" : activeCourse) {
  const maxMinutes = Number(timeSelect.value);
  const avoid = [...document.querySelectorAll(".avoid:checked")].map(box => box.value);

  return MEALS.filter(meal =>
    meal.course === course &&
    fitsCategory(meal) &&
    meal.minutes <= maxMinutes &&
    !meal.allergens.some(allergen => avoid.includes(allergen))
  );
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
  return `${n.kcal} kcal · bílkoviny ${n.protein} g · sacharidy ${n.carbs} g · tuky ${n.fat} g`;
}

// Point a round plate at a meal and let photos.js fill in the picture.
function setPlate(plate, meal) {
  plate.dataset.meal = meal.name;
  fillPlate(plate, meal);
}

// 4. Show one meal big in the middle.
function showMeal(meal) {
  currentMeal = meal;
  shownCount++;

  const plate = document.getElementById("hero-plate");
  setPlate(plate, meal);
  plate.classList.remove("pop");
  void plate.offsetWidth;      // restart the animation
  plate.classList.add("pop");

  document.getElementById("hero-name").textContent = meal.name;
  document.getElementById("hero-time").textContent = `⏱ ${formatTime(meal.minutes)}`;
  document.getElementById("hero-kind").textContent = COURSE_LABELS[meal.course];
  document.getElementById("hero-nutrition").textContent = "🔥 " + nutritionText(meal);
  document.getElementById("hero-share").textContent = goalShareText(meal);
  document.getElementById("hero-number").textContent =
    String(shownCount).padStart(2, "0") + ".";
  updateHeart();
}

// Lunch only: show a soup above the main dish.
function showSoup(soup) {
  const box = document.getElementById("soup");
  currentSoup = soup;
  box.hidden = !soup;
  if (!soup) return;
  setPlate(document.getElementById("soup-plate"), soup);
  document.getElementById("soup-name").textContent = soup.name;
  document.getElementById("soup-kcal").textContent =
    `${soup.nutrition.kcal} kcal${sideShare(soup)} · ⏱ ${formatTime(soup.minutes)}`;
}

// Fill or empty the heart next to the main meal.
function updateHeart() {
  const heart = document.getElementById("hero-heart");
  const on = currentMeal !== null && isMyFavorite(currentMeal);
  heart.textContent = on ? "♥" : "♡";
  heart.classList.toggle("on", on);
  heart.title = on ? "Odebrat z oblíbených" : "Přidat do oblíbených";
}

// 5. Show up to 3 other ideas on the side. Clicking one moves it to the middle.
function showSideList(options) {
  const list = document.getElementById("side-list");
  list.innerHTML = "";

  for (const meal of options.slice(0, 3)) {
    const card = document.createElement("button");
    card.className = "side-card";
    const likes = familyLikes(meal);
    const likesText = likes > 0 ? `<span class="fav-count">♥ ${likes}</span>` : "";
    card.innerHTML = `<div class="plate"></div><span>${escapeHtml(meal.name)}</span>
                      <span class="side-kcal">${meal.nutrition.kcal} kcal${sideShare(meal)}</span>${likesText}`;
    setPlate(card.querySelector(".plate"), meal);
    card.addEventListener("click", () => {
      showMeal(meal);
      showSideList(shuffle(matchingMeals()).filter(m => m !== meal));
    });
    list.appendChild(card);
  }
}

// " · 28 % cíle" after the calories, when I have a daily goal.
function sideShare(meal) {
  const share = goalShare(meal.nutrition);
  return share ? ` · ${share.kcal} % cíle` : "";
}

// 6. Pick new meals for the active part of the day and refresh everything.
function suggest() {
  const options = matchingMeals();
  document.getElementById("count").textContent = options.length;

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
    document.getElementById("hero-name").textContent = "Nic neodpovídá filtrům. Zkuste je uvolnit.";
    document.getElementById("hero-time").textContent = "";
    document.getElementById("hero-kind").textContent = "";
    document.getElementById("hero-nutrition").textContent = "";
    document.getElementById("hero-share").textContent = "";
    document.getElementById("side-list").innerHTML = "";
    currentMeal = null;
    updateHeart();
    if (activeFilter === "fav") {
      document.getElementById("hero-name").textContent = user
        ? "Zatím žádná oblíbená. Klikni na ♡ u jídla, které vám chutná."
        : "Pro oblíbená jídla se nejdřív přihlas.";
    }
    return;
  }

  // With a daily goal: choose among the few meals that fit what's left of it best.
  // Without one: any matching meal.
  const ranked = rankByGoal(options, activeCourse, currentSoup);
  const pool = hasGoal() ? ranked.slice(0, Math.max(4, Math.ceil(ranked.length / 4))) : options;
  const meal = pickOther(pool, currentMeal);
  showMeal(meal);
  const others = ranked.filter(m => m !== meal);
  showSideList(hasGoal() ? others : shuffle(others));
}

// After "I ate this": jump to the next meal of the day.
// Breakfast → snack → lunch → snack → dinner → (next day) breakfast.
// Eating the soup keeps you on lunch, so you can eat the main dish too.
function afterEating(meal) {
  if (meal.course === "soup") return;   // after the soup comes the main dish
  const course = meal.course === "main" ? "lunch" : meal.course;
  if (course !== activeCourse) return;  // eaten from the weekly plan etc.: stay where you are
  selectStep((dayStep + 1) % DAY_STEPS.length);
}

// 7. The recipe window: photo, nutrition, ingredients and steps.
const recipeDialog = document.getElementById("recipe");
let recipeMeal = null;   // the meal shown in the recipe window

function openRecipe(meal) {
  if (!meal) return;
  const n = meal.nutrition;
  const share = goalShare(n);
  const shareTag = key => share ? `<em>${share[key]} % cíle</em>` : "";
  recipeMeal = meal;
  document.getElementById("recipe-body").innerHTML = `
    <div class="recipe-top">
      <div class="plate" id="recipe-plate"></div>
      <div>
        <span class="badge">${COURSE_LABELS[meal.course]} · ⏱ ${formatTime(meal.minutes)}${
          meal.custom ? " · 👪 vlastní jídlo" : meal.edited ? " · ✏️ upravený recept" : ""}</span>
        <h2>${escapeHtml(meal.name)}</h2>
      </div>
    </div>
    <p class="recipe-note">Výživové hodnoty na 1 běžnou porci (orientačně):</p>
    <div class="macros">
      <div><strong>${n.kcal}</strong><span>kcal</span>${shareTag("kcal")}</div>
      <div><strong>${n.protein} g</strong><span>bílkoviny</span>${shareTag("protein")}</div>
      <div><strong>${n.carbs} g</strong><span>sacharidy</span>${shareTag("carbs")}</div>
      <div><strong>${n.fat} g</strong><span>tuky</span>${shareTag("fat")}</div>
    </div>
    <h3>Suroviny <small>(${SERVINGS} porce)</small></h3>
    <ul>${meal.recipe.ingredients.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    <h3>Postup</h3>
    <ol>${meal.recipe.steps.map(step => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
    <h3>Fotka</h3>
    <div class="photo-tools" id="photo-tools"></div>`;
  setPlate(document.getElementById("recipe-plate"), meal);
  renderPhotoTools(meal);
  recipeDialog.showModal();
}

// The photo part of the recipe window: take/upload a photo, or paste a link.
function renderPhotoTools(meal) {
  const box = document.getElementById("photo-tools");
  if (!user) {
    box.innerHTML = `<p class="recipe-note">Pro přidání vlastní fotky se přihlas.</p>`;
    return;
  }
  const photo = familyPhotos[meal.name];
  const mine = photo && photo.user_id === user.id;
  box.innerHTML = `
    <label class="ghost big upload">📷 Vyfotit nebo nahrát fotku
      <input type="file" accept="image/*" id="photo-file" hidden>
    </label>
    <div class="url-row">
      <input type="url" id="photo-url" placeholder="nebo vlož odkaz na obrázek z internetu">
      <button class="ghost" id="photo-url-save">Uložit</button>
    </div>
    ${mine ? `<button class="ghost" id="photo-remove">Odebrat moji fotku</button>` : ""}`;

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
    toast("Nahrávám fotku…");
    done(await uploadMealPhoto(meal.name, file), "📷 Fotka uložena");
  });

  document.getElementById("photo-url-save").addEventListener("click", async () => {
    const url = document.getElementById("photo-url").value.trim();
    if (!url.startsWith("https://")) {
      toast("Odkaz musí začínat https://", true);
      return;
    }
    done(await saveMealPhotoUrl(meal.name, url), "🔗 Fotka uložena");
  });

  if (mine) {
    document.getElementById("photo-remove").addEventListener("click", async () => {
      done(await removeMealPhoto(photo.id), "Fotka odebrána");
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
document.getElementById("eat-main").addEventListener("click", () => eatMeal(currentMeal));
document.getElementById("soup-eat").addEventListener("click", () => eatMeal(currentSoup));
document.getElementById("recipe-eat").addEventListener("click", () => eatMeal(recipeMeal));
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
document.getElementById("soup-next").addEventListener("click", () => {
  showSoup(pickOther(matchingMeals("soup"), currentSoup) || null);
});

// 8. Connect the buttons, tabs and filters to the functions above.
suggestButton.addEventListener("click", suggest);
timeSelect.addEventListener("change", suggest);
document.querySelectorAll(".avoid").forEach(box => box.addEventListener("change", suggest));

pills.forEach(pill => {
  pill.addEventListener("click", () => {
    pills.forEach(p => p.classList.remove("active"));
    pill.classList.add("active");
    activeFilter = pill.dataset.filter;
    suggest();
  });
});

function selectCourse(course) {
  if (DAY_STEPS[dayStep] !== course) saveDayStep(stepForCourse(course));
  activeCourse = course;
  dayTabs.forEach(tab => tab.classList.toggle("active", tab.dataset.course === course));
  // Show which snack it is: "Svačina 1" (morning) or "Svačina 2" (afternoon).
  document.querySelector('.day-tab[data-course="snack"]').textContent =
    "🍎 Svačina " + (dayStep === 3 ? "2" : "1");
  currentMeal = null;
  suggest();
}
dayTabs.forEach(tab => tab.addEventListener("click", () => selectCourse(tab.dataset.course)));

// Go to one step of the day (used after "I ate this").
function selectStep(step) {
  saveDayStep(step);
  selectCourse(DAY_STEPS[step]);
}

// A new day: reset today's numbers and start again from the clock.
// Checked when you come back to the app and once a minute.
let shownDay = todayString();
async function checkNewDay() {
  if (todayString() === shownDay) return;
  shownDay = todayString();
  await refreshGoals();
  selectStep(stepFromClock());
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
    if (await removeFavorite(currentMeal.name, user.id)) toast("Odebráno z oblíbených");
  } else {
    if (await addFavorite(currentMeal.name)) toast("♥ Přidáno do oblíbených");
  }
  favorites = await loadFavorites();
  updateHeart();
});

// The heart in the left menu bar opens the favourites pill.
document.getElementById("nav-fav").addEventListener("click", () => {
  document.querySelector('.pill[data-filter="fav"]').click();
});

// 10. Signing in and out.
function renderAccount() {
  const box = document.getElementById("account");
  if (user) {
    box.innerHTML = `<button class="ghost" id="logout">Odhlásit</button>
                     <button class="avatar" id="open-profile" title="Profil a denní cíl">${user.email[0]}</button>`;
    document.getElementById("logout").addEventListener("click", logout);
    document.getElementById("open-profile").addEventListener("click", openProfile);
  } else {
    box.innerHTML = `<button class="ghost" id="open-login">Přihlásit</button>`;
    document.getElementById("open-login").addEventListener("click", () => loginDialog.showModal());
  }
}

document.getElementById("login-close").addEventListener("click", () => loginDialog.close());

document.getElementById("login-form").addEventListener("submit", async event => {
  event.preventDefault();  // stay on the page instead of reloading it
  const message = document.getElementById("login-msg");
  message.textContent = "Posílám…";
  const error = await sendLoginLink(document.getElementById("login-email").value);
  message.textContent = error
    ? "Nepovedlo se: " + error.message
    : "Hotovo! Otevři e-mail a klikni na odkaz.";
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
  if (currentMeal) document.getElementById("hero-share").textContent = goalShareText(currentMeal);
  document.getElementById("count").textContent = matchingMeals().length;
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
if (!db) toast("Nepodařilo se načíst databázi, oblíbená nebudou fungovat.", true);
