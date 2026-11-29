// app.js — the logic: what happens when you press the button.

// 1. Find the parts of the page we need to read from or write to.
const cuisineSelect = document.getElementById("cuisine");
const typeSelect = document.getElementById("type");
const timeSelect = document.getElementById("time");
const vegetarianBox = document.getElementById("vegetarian");
const kidsBox = document.getElementById("kids");
const suggestButton = document.getElementById("suggest");
const resultBox = document.getElementById("result");

// Remember the last suggestion so we don't show the same meal twice in a row.
let lastMeal = null;

// 2. Keep only the meals that match the chosen filters.
function matchingMeals() {
  const cuisine = cuisineSelect.value;
  const type = typeSelect.value;
  const maxMinutes = Number(timeSelect.value);
  const avoid = [...document.querySelectorAll(".avoid:checked")].map(box => box.value);

  return MEALS.filter(meal =>
    (cuisine === "any" || meal.cuisine === cuisine) &&
    (type === "any" || meal.type === type) &&
    meal.minutes <= maxMinutes &&
    (!vegetarianBox.checked || meal.tags.includes("vegetarian")) &&
    (!kidsBox.checked || meal.tags.includes("kids")) &&
    !meal.allergens.some(allergen => avoid.includes(allergen))
  );
}

// Turn minutes into readable Czech text, e.g. 90 -> "1 h 30 min".
function formatTime(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

// 3. Pick one meal at random and show it.
function suggest() {
  let options = matchingMeals();

  // Skip the previous suggestion, if there is anything else to choose from.
  if (options.length > 1) {
    options = options.filter(meal => meal !== lastMeal);
  }

  resultBox.hidden = false;

  if (options.length === 0) {
    resultBox.textContent = "Tomuto výběru neodpovídá žádné jídlo. Zkuste uvolnit filtry.";
    return;
  }

  const meal = options[Math.floor(Math.random() * options.length)];
  lastMeal = meal;

  const details = meal.type === "out" ? "Jdeme ven" : `Asi ${formatTime(meal.minutes)}`;
  resultBox.innerHTML = `<strong>${meal.name}</strong><small>${details}</small>`;
  suggestButton.textContent = "Navrhni jiný";
}

// 4. Run suggest() every time the button is clicked.
suggestButton.addEventListener("click", suggest);
