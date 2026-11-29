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

// 2. Does a meal fit the active category pill?
function fitsCategory(meal) {
  switch (activeFilter) {
    case "cz":
    case "eu":
      return meal.cuisine === activeFilter;
    case "vegetarian":
    case "kids":
      return meal.tags.includes(activeFilter);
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
}

// 5. Show up to 3 other ideas on the side. Clicking one moves it to the middle.
function showSideList(options) {
  const list = document.getElementById("side-list");
  list.innerHTML = "";

  for (const meal of options.slice(0, 3)) {
    const card = document.createElement("button");
    card.className = "side-card";
    card.innerHTML = `<div class="plate">${plateContent(meal)}</div><span>${meal.name}</span>`;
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

// Show a first suggestion as soon as the page opens.
suggest();
