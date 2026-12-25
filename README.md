# Spoonora

Spoonora: a personal meal advisor. A simple web app that suggests Czech and European meals for the whole day (breakfast, lunch with soup, snack, dinner), with recipes and nutrition.

Live at https://lunch-coach.netlify.app

## Files

- `index.html`: what's on the page
- `style.css`: how it looks
- `meals.js`: the list of meals with nutrition and recipes (add your own here)
- `photos.js`: finds a photo for each meal (own photo, Wikipedia, or emoji)
- `app.js`: the logic that filters and picks a meal
- `goals.js`: profile, daily goal, % of goal and what I ate today
- `editor.js`: add your own meal or change a recipe (saved for the whole family)
- `plan.js`: the weekly plan and how each day fits the daily goal
- `scan.js`: scan a product's barcode and count it into today (data from Open Food Facts)
- `vendor/`: other people's free code we use: `html5-qrcode` (reads barcodes, Apache-2.0) and the Twemoji flag font (so flags show on Windows)
- `fridge.js`: photograph the fridge, check the ingredients the AI found, and see what to cook from them
- `home.js`: the screens of the app: home with four areas (Nákupy, Vaření, Skenování, Administrace) and the bar at the bottom that leads between them
- `shopping.js`: the family's shopping list: tick what to buy, tap it off in the shop, let photos of the fridge and pantry find what is missing, send the list as a sticky-note picture, and tell the family by text message when the trip is
- `db.js`: talks to the Supabase database (sign-in and favourites)
- `family.js`: who is allowed in (administrator's window) and signing in with a personal link
- `supabase/family.sql`: the family list and the rule that only people on it see or save anything
- `supabase/functions/invite-login`: checks a personal link on the server and signs the person in
- `supabase/schema.sql`: the favourites table and its security rules
- `supabase/photos.sql`: storage and table for your own meal photos
- `supabase/goals.sql`: profiles (daily goal) and the log of eaten meals
- `supabase/custom-meals.sql`: own meals and changed recipes
- `supabase/week-plan.sql`: the family's weekly plans
- `supabase/shopping.sql`: the shopping list with its starting items, and who gets the text message

## Ideas for later

- Tailor the meals to our family: who eats, allergies, favourite dishes
- Weekly plan: 5 lunches for Monday to Friday, with a shopping list

## Two languages (Czech / English)

- `i18n.js` holds the English texts of the app. Every text goes through `t("…")`:
  in Czech it stays as written, in English it is looked up in the `EN` list.
- `meals-en.js` holds the English names and recipes of the built-in meals.
- The flags in the header switch the language; the choice is remembered in the browser.

## Somatotype

The profile has a body type (ectomorph, mesomorph, endomorph) that nudges the daily goal.
Run `supabase/somatotype.sql` once in Supabase to add the column.
