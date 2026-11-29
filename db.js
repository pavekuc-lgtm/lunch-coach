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

async function logout() {
  await db.auth.signOut();
}

// Load all family favourites: a list of { user_id, meal_name }.
async function loadFavorites() {
  if (!db) return [];
  const { data, error } = await db.from("favorites").select("user_id, meal_name");
  if (error) {
    toast("Chyba při načítání oblíbených: " + error.message, true);
    return [];
  }
  return data;
}

async function addFavorite(mealName) {
  const { error } = await db.from("favorites").insert({ meal_name: mealName });
  if (error) toast("Chyba při ukládání: " + error.message, true);
  return !error;
}

async function removeFavorite(mealName, userId) {
  const { error } = await db.from("favorites").delete()
    .eq("meal_name", mealName)
    .eq("user_id", userId);
  if (error) toast("Chyba při odebírání: " + error.message, true);
  return !error;
}
