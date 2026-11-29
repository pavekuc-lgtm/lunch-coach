// meals.js — the list of lunch ideas the app can suggest.
//
// Each meal is an "object" with a few facts about it:
//   name      – what the meal is called
//   minutes   – roughly how long it takes to make
//   type      – "home" (cook at home), "box" (packed lunch) or "out" (eat out)
//   tags      – extra labels we can filter on, e.g. "vegetarian", "kids"
//   allergens – things in the meal someone might need to avoid
//
// To add your own meal, copy one line, paste it below, and change the values.

const MEALS = [
  { name: "Tomato pasta with parmesan", minutes: 20, type: "home", tags: ["vegetarian", "kids"], allergens: ["gluten", "dairy"] },
  { name: "Chicken wraps with salad", minutes: 15, type: "home", tags: ["kids"], allergens: ["gluten"] },
  { name: "Vegetable omelette", minutes: 10, type: "home", tags: ["vegetarian"], allergens: ["egg", "dairy"] },
  { name: "Lentil soup with bread", minutes: 35, type: "home", tags: ["vegetarian"], allergens: ["gluten"] },
  { name: "Fried rice with egg and peas", minutes: 20, type: "home", tags: ["vegetarian", "kids"], allergens: ["egg", "soy"] },
  { name: "Baked potatoes with cottage cheese", minutes: 45, type: "home", tags: ["vegetarian", "kids"], allergens: ["dairy"] },
  { name: "Salmon with rice and broccoli", minutes: 25, type: "home", tags: [], allergens: ["fish"] },
  { name: "Chicken noodle stir-fry", minutes: 20, type: "home", tags: ["kids"], allergens: ["gluten", "soy"] },
  { name: "Greek salad with pita", minutes: 10, type: "home", tags: ["vegetarian"], allergens: ["gluten", "dairy"] },
  { name: "Chili con carne with rice", minutes: 40, type: "home", tags: [], allergens: [] },
  { name: "Pancakes with fruit", minutes: 25, type: "home", tags: ["vegetarian", "kids"], allergens: ["gluten", "egg", "dairy"] },
  { name: "Ham and cheese sandwiches", minutes: 5, type: "box", tags: ["kids"], allergens: ["gluten", "dairy"] },
  { name: "Pasta salad with tuna", minutes: 15, type: "box", tags: [], allergens: ["gluten", "fish"] },
  { name: "Hummus, veggie sticks and crackers", minutes: 5, type: "box", tags: ["vegetarian", "kids"], allergens: ["gluten", "sesame"] },
  { name: "Rice bowl with chicken and corn", minutes: 15, type: "box", tags: ["kids"], allergens: [] },
  { name: "Peanut butter and banana sandwich", minutes: 5, type: "box", tags: ["vegetarian", "kids"], allergens: ["gluten", "nuts"] },
  { name: "Pizza place", minutes: 0, type: "out", tags: ["kids"], allergens: ["gluten", "dairy"] },
  { name: "Asian noodle bar", minutes: 0, type: "out", tags: [], allergens: ["gluten", "soy"] },
  { name: "Salad and soup bistro", minutes: 0, type: "out", tags: ["vegetarian"], allergens: [] },
  { name: "Burger restaurant", minutes: 0, type: "out", tags: ["kids"], allergens: ["gluten", "dairy"] },
];
