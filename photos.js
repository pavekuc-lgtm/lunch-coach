// photos.js — finds a photo for each meal.
//
// Order of preference:
//   1. your own photo: the newest family photo from the database,
//      or meal.image in meals.js
//   2. a free photo from Unsplash (meal.photoQuery, e.g. "lasagna")
//   3. a photo borrowed from Wikipedia (meal.wiki, e.g. "en:Goulash")
//   4. the emoji, if there's no photo or it fails to load
//
// Photos found on Unsplash or Wikipedia are remembered in the browser (localStorage),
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
  return (await fromPhotoService(meal)) || (await fromWikipedia(meal));
}

// Look something up once and remember a good answer in the browser.
async function cached(key, lookUp) {
  if (photoCache[key]) return photoCache[key];
  let photo = null;
  try {
    photo = await lookUp();
  } catch (error) {
    return null; // no internet or the service failed: try again next time
  }
  if (photo) {
    photoCache[key] = photo;
    savePhotoCache();
  }
  return photo;
}

// Unsplash: asks our own Netlify function, which holds the secret key.
function fromPhotoService(meal) {
  if (!meal.photoQuery) return null;
  return cached("photo:" + meal.photoQuery, async () => {
    const answer = await fetch("/.netlify/functions/food-photo?q=" + encodeURIComponent(meal.photoQuery));
    if (!answer.ok) return null;
    const data = await answer.json();
    return data.url;
  });
}

// Wikipedia: its public API can be called straight from the page.
function fromWikipedia(meal) {
  if (!meal.wiki) return null;
  return cached(meal.wiki, async () => {
    const [lang, title] = meal.wiki.split(":");
    const answer = await fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/` +
                               encodeURIComponent(title.replace(/ /g, "_")));
    if (!answer.ok) return null;
    const data = await answer.json();
    // Use the picture exactly as Wikipedia offers it. (Asking for a
    // different size can give a link that does not work.)
    if (data.thumbnail) return data.thumbnail.source;
    if (data.originalimage) return data.originalimage.source;
    return null;
  });
}

// Show the emoji in a plate (only used when there is no photo).
function showEmoji(plate, meal) {
  plate.textContent = meal.emoji;
  plate.classList.add("emoji");
}

// Put the photo into a round plate element. While we look for the photo
// the plate stays empty (no emoji flash); the emoji appears only if there
// is no photo or the photo fails to load.
async function fillPlate(plate, meal) {
  plate.replaceChildren();
  plate.classList.remove("emoji");
  const photo = await findPhoto(meal);
  // The plate may show a different meal by now; only update if it's still ours.
  if (plate.dataset.meal !== meal.name) return;
  if (!photo) {
    showEmoji(plate, meal);
    return;
  }
  const img = document.createElement("img");
  img.alt = meal.name;
  img.onerror = () => {
    if (plate.dataset.meal === meal.name) showEmoji(plate, meal);
    // A broken link: forget it so we look it up again next time.
    for (const key in photoCache) {
      if (photoCache[key] === photo) delete photoCache[key];
    }
    savePhotoCache();
  };
  img.src = photo;
  plate.replaceChildren(img);
}
