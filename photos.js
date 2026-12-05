// photos.js — finds a photo for each meal.
//
// Order of preference:
//   1. your own photo: the newest family photo from the database,
//      or meal.image in meals.js
//   2. a photo borrowed from Wikipedia (meal.wiki, e.g. "en:Goulash")
//   3. the emoji, if there's no photo or it fails to load
//
// Wikipedia answers are remembered in the browser (localStorage),
// so each photo is looked up only once.

const photoCache = JSON.parse(localStorage.getItem("photoCache") || "{}");

// Family photos from the database: meal name -> newest photo row.
// app.js fills this in after sign-in.
let familyPhotos = {};

function setFamilyPhotos(rows) {
  familyPhotos = {};
  for (const row of rows) {            // rows come newest first
    if (!familyPhotos[row.meal_name]) familyPhotos[row.meal_name] = row;
  }
  // Redraw every plate on the page with the new photos.
  document.querySelectorAll(".plate[data-meal]").forEach(plate => {
    const meal = MEALS.find(m => m.name === plate.dataset.meal);
    if (meal) fillPlate(plate, meal);
  });
}

async function findPhoto(meal) {
  if (familyPhotos[meal.name]) return familyPhotos[meal.name].url;
  if (meal.image) return meal.image;
  if (!meal.wiki) return null;
  if (meal.wiki in photoCache) return photoCache[meal.wiki];

  const [lang, title] = meal.wiki.split(":");
  const url = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/` +
              encodeURIComponent(title.replace(/ /g, "_"));
  let photo = null;
  try {
    const answer = await fetch(url);
    if (answer.ok) {
      const data = await answer.json();
      if (data.thumbnail) {
        // Ask for a 600px wide version instead of the small default.
        photo = data.thumbnail.source.replace(/\/\d+px-/, "/600px-");
      }
    }
  } catch (error) {
    return null; // no internet, try again next time
  }
  photoCache[meal.wiki] = photo;
  localStorage.setItem("photoCache", JSON.stringify(photoCache));
  return photo;
}

// Put the photo into a round plate element (it shows the emoji until then).
async function fillPlate(plate, meal) {
  plate.textContent = meal.emoji;
  const photo = await findPhoto(meal);
  // The plate may show a different meal by now; only update if it's still ours.
  if (photo && plate.dataset.meal === meal.name) {
    const img = document.createElement("img");
    img.src = photo;
    img.alt = meal.name;
    img.onerror = () => { plate.textContent = meal.emoji; };
    plate.replaceChildren(img);
  }
}
