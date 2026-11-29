// meals.js — the list of lunch ideas the app can suggest.
//
// Each meal is an "object" with a few facts about it:
//   name      – what the meal is called (in Czech)
//   minutes   – roughly how long it takes to make
//   type      – "home" (cook at home), "box" (packed lunch) or "out" (eat out)
//   cuisine   – "cz" (Czech) or "eu" (other European)
//   tags      – extra labels we can filter on: "vegetarian", "kids"
//   emoji     – shown in the circle when there's no photo yet
//   image     – path to a photo, e.g. "images/svickova.jpg" (leave "" for none)
//   allergens – things in the meal someone might need to avoid
//
// To add your own meal, copy one line, paste it below, and change the values.

const MEALS = [
  // Czech classics, cooked at home
  { name: "Svíčková na smetaně s knedlíkem", minutes: 180, type: "home", cuisine: "cz", tags: [], emoji: "🥩", image: "", allergens: ["gluten", "dairy", "egg"] },
  { name: "Vepřo knedlo zelo", minutes: 150, type: "home", cuisine: "cz", tags: [], emoji: "🍖", image: "", allergens: ["gluten", "egg"] },
  { name: "Guláš s chlebem", minutes: 120, type: "home", cuisine: "cz", tags: [], emoji: "🍲", image: "", allergens: ["gluten"] },
  { name: "Kuřecí řízek s bramborovou kaší", minutes: 40, type: "home", cuisine: "cz", tags: ["kids"], emoji: "🍗", image: "", allergens: ["gluten", "egg", "dairy"] },
  { name: "Smažený sýr s hranolky", minutes: 25, type: "home", cuisine: "cz", tags: ["vegetarian", "kids"], emoji: "🧀", image: "", allergens: ["gluten", "egg", "dairy"] },
  { name: "Rajská omáčka s těstovinami", minutes: 45, type: "home", cuisine: "cz", tags: ["kids"], emoji: "🍅", image: "", allergens: ["gluten", "dairy"] },
  { name: "Koprovka s vejcem a bramborem", minutes: 35, type: "home", cuisine: "cz", tags: ["vegetarian"], emoji: "🥣", image: "", allergens: ["dairy", "egg", "gluten"] },
  { name: "Čočka na kyselo s vejcem", minutes: 40, type: "home", cuisine: "cz", tags: ["vegetarian"], emoji: "🫘", image: "", allergens: ["egg"] },
  { name: "Bramboráky", minutes: 35, type: "home", cuisine: "cz", tags: ["vegetarian", "kids"], emoji: "🥔", image: "", allergens: ["gluten", "egg"] },
  { name: "Ovocné knedlíky", minutes: 50, type: "home", cuisine: "cz", tags: ["vegetarian", "kids"], emoji: "🍑", image: "", allergens: ["gluten", "dairy", "egg"] },
  { name: "Kulajda", minutes: 40, type: "home", cuisine: "cz", tags: ["vegetarian"], emoji: "🍄", image: "", allergens: ["dairy", "egg", "gluten"] },
  { name: "Bramborová polévka (bramboračka)", minutes: 45, type: "home", cuisine: "cz", tags: ["vegetarian"], emoji: "🥣", image: "", allergens: [] },
  { name: "Kuře na paprice s těstovinami", minutes: 50, type: "home", cuisine: "cz", tags: ["kids"], emoji: "🍗", image: "", allergens: ["gluten", "dairy"] },
  { name: "Krupicová kaše s kakaem", minutes: 10, type: "home", cuisine: "cz", tags: ["vegetarian", "kids"], emoji: "🥛", image: "", allergens: ["gluten", "dairy"] },
  { name: "Míchaná vejce s chlebem", minutes: 10, type: "home", cuisine: "cz", tags: ["vegetarian", "kids"], emoji: "🍳", image: "", allergens: ["egg", "gluten", "dairy"] },

  // Other European dishes, cooked at home
  { name: "Špagety carbonara", minutes: 20, type: "home", cuisine: "eu", tags: ["kids"], emoji: "🍝", image: "", allergens: ["gluten", "egg", "dairy"] },
  { name: "Rizoto s houbami", minutes: 35, type: "home", cuisine: "eu", tags: ["vegetarian"], emoji: "🍚", image: "", allergens: ["dairy"] },
  { name: "Řecký salát s pitou", minutes: 10, type: "home", cuisine: "eu", tags: ["vegetarian"], emoji: "🥗", image: "", allergens: ["gluten", "dairy"] },
  { name: "Losos s bramborem a brokolicí", minutes: 30, type: "home", cuisine: "eu", tags: [], emoji: "🐟", image: "", allergens: ["fish"] },
  { name: "Francouzská quiche se špenátem", minutes: 50, type: "home", cuisine: "eu", tags: ["vegetarian"], emoji: "🥧", image: "", allergens: ["gluten", "egg", "dairy"] },
  { name: "Španělská tortilla (bramborová omeleta)", minutes: 30, type: "home", cuisine: "eu", tags: ["vegetarian", "kids"], emoji: "🍳", image: "", allergens: ["egg"] },
  { name: "Lasagne", minutes: 75, type: "home", cuisine: "eu", tags: ["kids"], emoji: "🍝", image: "", allergens: ["gluten", "dairy", "egg"] },
  { name: "Minestrone", minutes: 40, type: "home", cuisine: "eu", tags: ["vegetarian"], emoji: "🥣", image: "", allergens: ["gluten"] },
  { name: "Palačinky s tvarohem", minutes: 25, type: "home", cuisine: "eu", tags: ["vegetarian", "kids"], emoji: "🥞", image: "", allergens: ["gluten", "egg", "dairy"] },

  // Packed lunchboxes
  { name: "Chlebíčky se šunkou a vajíčkem", minutes: 15, type: "box", cuisine: "cz", tags: ["kids"], emoji: "🥪", image: "", allergens: ["gluten", "egg"] },
  { name: "Bramborový salát s řízkem", minutes: 40, type: "box", cuisine: "cz", tags: ["kids"], emoji: "🥗", image: "", allergens: ["gluten", "egg"] },
  { name: "Rohlík s pomazánkou a zeleninou", minutes: 5, type: "box", cuisine: "cz", tags: ["vegetarian", "kids"], emoji: "🥖", image: "", allergens: ["gluten", "dairy"] },
  { name: "Těstovinový salát s tuňákem", minutes: 15, type: "box", cuisine: "eu", tags: [], emoji: "🥗", image: "", allergens: ["gluten", "fish"] },
  { name: "Wrap s kuřetem a zeleninou", minutes: 15, type: "box", cuisine: "eu", tags: ["kids"], emoji: "🌯", image: "", allergens: ["gluten"] },

  // Eating out
  { name: "Polední menu v české hospodě", minutes: 0, type: "out", cuisine: "cz", tags: ["kids"], emoji: "🍺", image: "", allergens: ["gluten"] },
  { name: "Italská pizzerie", minutes: 0, type: "out", cuisine: "eu", tags: ["kids"], emoji: "🍕", image: "", allergens: ["gluten", "dairy"] },
  { name: "Bistro s polévkou a salátem", minutes: 0, type: "out", cuisine: "eu", tags: ["vegetarian"], emoji: "🥗", image: "", allergens: [] },
];
