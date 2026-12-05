// photos.js — finds a photo for each meal.
//
// Order of preference:
//   1. your own photo: the newest family photo from the database,
//      or meal.image in meals.js
//   2. a photo borrowed from Wikipedia (meal.wiki, e.g. "en:Goulash")
//   3. the emoji, if there's no photo or it fails to load
//
// Photos found on Wikipedia are remembered in the browser (localStorage),
// so each one is looked up only once. Failures are NOT remembered,
// so the app tries again next time.

const CACHE_KEY = "photoCache-v2";   // new name: forget answers saved by the old version
localStorage.removeItem("photoCache");
const photoCache = JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");

function savePhotoCache() {
  localStorage.setItem(CACHE_KEY, JSON.stringify(photoCache));
}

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
  if (photoCache[meal.wiki]) return photoCache[meal.wiki];

  const [lang, title] = meal.wiki.split(":");
  const url = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/` +
              encodeURIComponent(title.replace(/ /g, "_"));
  let photo = null;
  try {
    const answer = await fetch(url);
    if (answer.ok) {
      const data = await answer.json();
      // Use the picture exactly as Wikipedia offers it. (Asking for a
      // different size can give a link that does not work.)
      if (data.thumbnail) photo = data.thumbnail.source;
      else if (data.originalimage) photo = data.originalimage.source;
    }
  } catch (error) {
    return null; // no internet, try again next time
  }
  if (photo) {
    photoCache[meal.wiki] = photo;
    savePhotoCache();
  }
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
    img.onerror = () => {
      plate.textContent = meal.emoji;
      // A broken Wikipedia link: forget it so we look it up again next time.
      if (photoCache[meal.wiki] === photo) {
        delete photoCache[meal.wiki];
        savePhotoCache();
      }
    };
    plate.replaceChildren(img);
  }
}
