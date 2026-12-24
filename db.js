// db.js — everything that talks to Supabase (our database) lives here.
//
// These two values are public on purpose: the database is protected by
// Row Level Security rules (see supabase/schema.sql), not by hiding the key.
const SUPABASE_URL = "https://zvqcfnhjnqpelqczkyeo.supabase.co";
const SUPABASE_KEY = "sb_publishable_RUDJtIkDT6Qdd8ylklGfnw_JmG5bNKv";

// The supabase library (loaded in index.html) gives us a ready-made client.
// If the library failed to load (e.g. no internet), db stays null and the
// app still suggests meals, just without favourites.
const db = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

// Show a short message at the bottom of the page for a few seconds.
// We use it for errors too, so problems are visible without opening the console.
function toast(message, isError = false) {
  const box = document.getElementById("toast");
  box.textContent = message;
  box.classList.toggle("error", isError);
  box.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => box.classList.remove("show"), isError ? 8000 : 3000);
}

// Who is signed in right now? Returns the user, or null.
async function getUser() {
  if (!db) return null;
  const { data } = await db.auth.getSession();
  return data.session ? data.session.user : null;
}

// Send a sign-in link to an email address. Clicking it brings you back here, signed in.
async function sendLoginLink(email) {
  const { error } = await db.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: window.location.origin + window.location.pathname },
  });
  return error;
}

// Sign in with e-mail and password. No e-mail is sent, so it works on any
// device (also from the home-screen icon) and never hits the e-mail limits.
async function loginWithPassword(email, password) {
  const { error } = await db.auth.signInWithPassword({ email, password });
  return error;
}

// Set or change the password of the person who is signed in right now.
async function savePassword(password) {
  const { error } = await db.auth.updateUser({ password });
  return error;
}

// Sign out on this device only. (Without "local" Supabase signs the person
// out everywhere, so the phone would also log out the computer.)
async function logout() {
  await db.auth.signOut({ scope: "local" });
}

// True when Supabase says our sign-in is no longer valid, e.g. it was ended from another device.
function isSessionGone(error) {
  return error.name === "AuthSessionMissingError" || error.code === "session_not_found" || error.status === 403;
}

// Load all family favourites: a list of { user_id, meal_name }.
async function loadFavorites() {
  if (!db) return [];
  const { data, error } = await db.from("favorites").select("user_id, meal_name");
  if (error) {
    toast(t("Chyba při načítání oblíbených") + ": " + error.message, true);
    return [];
  }
  return data;
}

async function addFavorite(mealName) {
  const { error } = await db.from("favorites").insert({ meal_name: mealName });
  if (error) toast(t("Chyba při ukládání") + ": " + error.message, true);
  return !error;
}

async function removeFavorite(mealName, userId) {
  const { error } = await db.from("favorites").delete()
    .eq("meal_name", mealName)
    .eq("user_id", userId);
  if (error) toast(t("Chyba při odebírání") + ": " + error.message, true);
  return !error;
}

// ---------- Meal photos ----------

// Load all family photos: a list of { id, user_id, meal_name, url }, newest first.
async function loadMealPhotos() {
  if (!db) return [];
  const { data, error } = await db.from("meal_photos")
    .select("id, user_id, meal_name, url")
    .order("created_at", { ascending: false });
  if (error) {
    toast(t("Chyba při načítání fotek") + ": " + error.message, true);
    return [];
  }
  return data;
}

// Shrink a phone photo (often 4000 px, several MB) to at most 1200 px wide JPEG.
// Smaller files upload faster and use less of the free storage.
function shrinkImage(file, maxSize = 1200) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(resolve, "image/jpeg", 0.85);
      URL.revokeObjectURL(img.src);
    };
    img.onerror = () => reject(new Error(t("Soubor není obrázek.")));
    img.src = URL.createObjectURL(file);
  });
}

// Upload a photo file to the meal-photos bucket and remember it for the meal.
async function uploadMealPhoto(mealName, file) {
  const blob = await shrinkImage(file);
  // A unique file name, e.g. "1733400000000-ab12cd.jpg"
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const { error } = await db.storage.from("meal-photos")
    .upload(path, blob, { contentType: "image/jpeg" });
  if (error) {
    toast(t("Chyba při nahrávání fotky") + ": " + error.message, true);
    return false;
  }
  const url = db.storage.from("meal-photos").getPublicUrl(path).data.publicUrl;
  return saveMealPhotoUrl(mealName, url);
}

// Remember a photo link (from our bucket or from the internet) for a meal.
async function saveMealPhotoUrl(mealName, url) {
  const { error } = await db.from("meal_photos").insert({ meal_name: mealName, url });
  if (error) {
    toast(t("Chyba při ukládání fotky") + ": " + error.message, true);
    return false;
  }
  return true;
}

async function removeMealPhoto(id) {
  const { error } = await db.from("meal_photos").delete().eq("id", id);
  if (error) toast(t("Chyba při odebírání fotky") + ": " + error.message, true);
  return !error;
}

// ---------- Profile, daily goal and what I ate ----------

// Today's date as "2026-12-05" in the browser's own time zone.
function todayString(date = new Date()) {
  const pad = n => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

async function loadProfile() {
  if (!db) return null;
  const { data, error } = await db.from("profiles").select("*").maybeSingle();
  if (error) {
    toast(t("Chyba při načítání profilu") + ": " + error.message, true);
    return null;
  }
  return data;
}

async function saveProfile(profile) {
  const row = { ...profile, user_id: user.id, updated_at: new Date().toISOString() };
  let { error } = await db.from("profiles").upsert(row);
  // The "somatotype" column is new. If the database doesn't have it yet
  // (supabase/somatotype.sql wasn't run), save the rest so nothing is lost.
  if (error && /somatotype/.test(error.message)) {
    delete row.somatotype;
    ({ error } = await db.from("profiles").upsert(row));
    if (!error) toast(t("Uloženo, jen somatotyp ne: v Supabase ještě chybí sloupec (spusť supabase/somatotype.sql)."), true);
  }
  if (error) toast(t("Chyba při ukládání profilu") + ": " + error.message, true);
  return !error;
}

// What I ate between two dates (both included), oldest first.
async function loadMealLog(fromDate, toDate = fromDate) {
  if (!db) return [];
  const { data, error } = await db.from("meal_log")
    .select("id, eaten_on, meal_name, course, kcal, protein, carbs, fat, created_at")
    .gte("eaten_on", fromDate).lte("eaten_on", toDate)
    .order("created_at", { ascending: true });
  if (error) {
    toast(t("Chyba při načítání snědených jídel") + ": " + error.message, true);
    return [];
  }
  return data;
}

// `course` says which part of the day it counts to (the afternoon snack is saved as "snack2").
async function logMeal(meal, course = meal.course, date = todayString()) {
  const n = meal.nutrition;
  const { error } = await db.from("meal_log").insert({
    eaten_on: date, meal_name: meal.name, course,
    kcal: n.kcal, protein: n.protein, carbs: n.carbs, fat: n.fat,
  });
  if (error) toast(t("Chyba při ukládání") + ": " + error.message, true);
  return !error;
}

async function removeLogEntry(id) {
  const { error } = await db.from("meal_log").delete().eq("id", id);
  if (error) toast(t("Chyba při odebírání") + ": " + error.message, true);
  return !error;
}

// ---------- Own meals and edited recipes (shared by the family) ----------

async function loadCustomMeals() {
  if (!db) return [];
  const { data, error } = await db.from("custom_meals").select("key, meal");
  if (error) {
    toast(t("Chyba při načítání vlastních jídel") + ": " + error.message, true);
    return [];
  }
  return data;
}

async function saveCustomMeal(key, meal) {
  const { error } = await db.from("custom_meals")
    .upsert({ key, meal, user_id: user.id, updated_at: new Date().toISOString() });
  if (error) toast(t("Chyba při ukládání jídla") + ": " + error.message, true);
  return !error;
}

async function removeCustomMeal(key) {
  const { error } = await db.from("custom_meals").delete().eq("key", key);
  if (error) toast(t("Chyba při mazání jídla") + ": " + error.message, true);
  return !error;
}

// ---------- Weekly plan (shared by the family) ----------

async function loadWeekPlan(weekStart) {
  if (!db) return {};
  const { data, error } = await db.from("week_plans").select("plan").eq("week_start", weekStart).maybeSingle();
  if (error) {
    toast(t("Chyba při načítání plánu") + ": " + error.message, true);
    return {};
  }
  return data ? data.plan : {};
}

async function saveWeekPlan(weekStart, plan) {
  const { error } = await db.from("week_plans")
    .upsert({ week_start: weekStart, plan, user_id: user.id, updated_at: new Date().toISOString() });
  if (error) toast(t("Chyba při ukládání plánu") + ": " + error.message, true);
  return !error;
}

// ---------- Administrator: manage the whole list of meals ----------

// Is the signed-in person an administrator? The database decides (supabase/admin.sql).
async function checkAdmin() {
  if (!db || !user) return false;
  const { data, error } = await db.rpc("is_admin");
  return !error && data === true;
}

// Names of built-in meals the administrator removed from the menu.
// (No error message: before supabase/admin.sql is run, the table just isn't there.)
async function loadHiddenMeals() {
  if (!db) return [];
  const { data, error } = await db.from("hidden_meals").select("name");
  return error ? [] : data.map(row => row.name);
}

async function hideMeal(name) {
  const { error } = await db.from("hidden_meals").insert({ name });
  if (error) toast(t("Chyba při mazání jídla") + ": " + error.message, true);
  return !error;
}

async function unhideMeal(name) {
  const { error } = await db.from("hidden_meals").delete().eq("name", name);
  if (error) toast(t("Chyba při ukládání jídla") + ": " + error.message, true);
  return !error;
}

// ---------- Shopping list (shared by the family) ----------

// The whole list in its order. Returns null when it can't be loaded
// (no internet in the shop, or supabase/shopping.sql wasn't run yet): the caller says why.
async function loadShoppingItems() {
  if (!db) return { rows: null, error: { message: "no database" } };
  const { data, error } = await db.from("shopping_items").select("*")
    .order("sort", { ascending: true }).order("name", { ascending: true });
  return { rows: error ? null : data, error };
}

// Change one item (a tick, the amount, the name…). No message here:
// a change that didn't get through waits and is sent again (shopping.js).
async function updateShoppingItem(id, changes) {
  try {
    const { error } = await db.from("shopping_items")
      .update({ ...changes, updated_at: new Date().toISOString() }).eq("id", id);
    return !error;
  } catch (error) {
    return false;   // no connection
  }
}

async function addShoppingItem(item) {
  const { data, error } = await db.from("shopping_items").insert(item).select("*").single();
  if (error) toast(t("Chyba při ukládání") + ": " + error.message, true);
  return error ? null : data;
}

async function removeShoppingItem(id) {
  const { error } = await db.from("shopping_items").delete().eq("id", id);
  if (error) toast(t("Chyba při odebírání") + ": " + error.message, true);
  return !error;
}

// People the shopping list can be sent to: [{ id, name, email, phone }].
async function loadShoppingRecipients() {
  if (!db) return null;
  const { data, error } = await db.from("shopping_recipients").select("id, name, email, phone").order("created_at", { ascending: true });
  return error ? null : data;
}

async function addShoppingRecipient(person) {
  const { data, error } = await db.from("shopping_recipients").insert(person).select("id, name, email, phone").single();
  if (error) toast(t("Chyba při ukládání") + ": " + error.message, true);
  return error ? null : data;
}

async function updateShoppingRecipient(id, changes) {
  const { error } = await db.from("shopping_recipients").update(changes).eq("id", id);
  if (error) toast(t("Chyba při ukládání") + ": " + error.message, true);
  return !error;
}

async function removeShoppingRecipient(id) {
  const { error } = await db.from("shopping_recipients").delete().eq("id", id);
  if (error) toast(t("Chyba při odebírání") + ": " + error.message, true);
  return !error;
}

// Put the sticky-note picture of the shopping list where a link can show it
// (the same public storage as the meal photos). Returns its address, or null.
async function uploadShoppingNote(blob) {
  const path = `shopping-notes/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.png`;
  try {
    const { error } = await db.storage.from("meal-photos").upload(path, blob, { contentType: "image/png" });
    if (error) return null;
    return db.storage.from("meal-photos").getPublicUrl(path).data.publicUrl;
  } catch (error) {
    return null;   // no connection
  }
}
