// app.js — the logic: what happens when you click things.

// 1. Find the parts of the page we need to read from or write to.
const timeSelect = document.getElementById("time");
const suggestButton = document.getElementById("suggest");
const pills = document.querySelectorAll(".pill");

// Which category pill is active ("all", "cz", "eu", "vegetarian", ...).
let activeFilter = "all";

// The meal in the middle, and how many we've shown (for the "01." counter).
let currentMeal = null;
let shownCount = 0;

// Who is signed in (null = nobody), and the family's favourites from the database.
let user = null;
let favorites = [];   // a list of { user_id, meal_name }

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
    case "box":
    case "out":
      return meal.type === activeFilter;
    default:
      return true; // "all"
  }
}

// 3. Keep only the meals that match all the chosen filters.
function matchingMeals() {
  const maxMinutes = Number(timeSelect.value);
  const avoid = [...document.querySelectorAll(".avoid:checked")].map(box => box.value);

  return MEALS.filter(meal =>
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

// Turn minutes into readable Czech text, e.g. 90 -> "1 h 30 min".
function formatTime(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

// What goes inside a round plate: the photo if we have one, otherwise the emoji.
function plateContent(meal) {
  return meal.image
    ? `<img src="${meal.image}" alt="${meal.name}">`
    : meal.emoji;
}

const KIND_LABELS = { home: "🍳 doma", box: "🥡 s sebou", out: "🍽 venku" };

// 4. Show one meal big in the middle.
function showMeal(meal) {
  currentMeal = meal;
  shownCount++;

  const plate = document.getElementById("hero-plate");
  plate.innerHTML = plateContent(meal);
  plate.classList.remove("pop");
  void plate.offsetWidth;      // restart the animation
  plate.classList.add("pop");

  document.getElementById("hero-name").textContent = meal.name;
  document.getElementById("hero-time").textContent =
    meal.type === "out" ? "" : `⏱ ${formatTime(meal.minutes)}`;
  document.getElementById("hero-kind").textContent = KIND_LABELS[meal.type];
  document.getElementById("hero-number").textContent =
    String(shownCount).padStart(2, "0") + ".";
  updateHeart();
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
    card.innerHTML = `<div class="plate">${plateContent(meal)}</div><span>${meal.name}</span>${likesText}`;
    card.addEventListener("click", () => {
      showMeal(meal);
      showSideList(shuffle(matchingMeals()).filter(m => m !== meal));
    });
    list.appendChild(card);
  }
}

// 6. Pick a new meal (not the same as the current one) and refresh everything.
function suggest() {
  const options = matchingMeals();
  document.getElementById("count").textContent = options.length;

  if (options.length === 0) {
    document.getElementById("hero-plate").innerHTML = "🤷";
    document.getElementById("hero-name").textContent = "Nic neodpovídá filtrům. Zkuste je uvolnit.";
    document.getElementById("hero-time").textContent = "";
    document.getElementById("hero-kind").textContent = "";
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

  let shuffled = shuffle(options);
  if (shuffled.length > 1) {
    shuffled = shuffled.filter(meal => meal !== currentMeal);
  }

  showMeal(shuffled[0]);
  showSideList(shuffled.slice(1));
}

// 7. Connect the buttons and filters to the functions above.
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

// 8. Favourites: clicking the heart saves or removes the meal in the database.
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

// 9. Signing in and out.
function renderAccount() {
  const box = document.getElementById("account");
  if (user) {
    box.innerHTML = `<button class="ghost" id="logout">Odhlásit</button>
                     <div class="avatar" title="${user.email}">${user.email[0]}</div>`;
    document.getElementById("logout").addEventListener("click", logout);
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
  renderAccount();
  updateHeart();
  document.getElementById("count").textContent = matchingMeals().length;
}
if (db) {
  db.auth.onAuthStateChange(() => {
    // Run a moment later: Supabase asks us not to call it from inside this listener.
    setTimeout(refreshUser, 0);
  });
}

// Show a first suggestion as soon as the page opens.
suggest();
refreshUser();
if (!db) toast("Nepodařilo se načíst databázi, oblíbená nebudou fungovat.", true);
