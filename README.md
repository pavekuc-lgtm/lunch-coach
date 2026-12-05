# lunch-coach

Personal meal advisor: Obědový rádce. A simple web app that suggests Czech and European meals for the whole day (breakfast, lunch with soup, snack, dinner), with recipes and nutrition.

Live at https://lunch-coach.netlify.app

## Files

- `index.html`: what's on the page
- `style.css`: how it looks
- `meals.js`: the list of meals with nutrition and recipes (add your own here)
- `photos.js`: finds a photo for each meal (own photo, Wikipedia, or emoji)
- `app.js`: the logic that filters and picks a meal
- `db.js`: talks to the Supabase database (sign-in and favourites)
- `supabase/schema.sql`: the favourites table and its security rules
- `supabase/photos.sql`: storage and table for your own meal photos

## Ideas for later

- Tailor the meals to our family: who eats, allergies, favourite dishes
- Weekly plan: 5 lunches for Monday to Friday, with a shopping list
