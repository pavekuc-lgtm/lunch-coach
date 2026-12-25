// meal-ai.mjs — "Write the name of a meal, the app fills in the rest."
//
// The page calls /.netlify/functions/meal-ai?name=Brynzové halušky
// or sends a photo of a meal (POST with JSON: { image: "<base64 JPEG>", lang }),
// and Claude recognises the dish in the picture.
// This function asks Claude (Anthropic's AI) for the meal's details:
// course, time, allergens, nutrition, ingredients, steps, and English words
// for finding a photo. It answers with JSON in the same shape as meals.js.
//
// Two more tasks help with "what can I cook from my fridge?" (fridge.js):
//   POST { task: "fridge", images: ["<base64 JPEG>", …], lang }
//        → { ingredients: [{ name, sure }] }      what Claude sees in the photos
//   POST { task: "cook", have: ["vejce", …], meals: [{ id, name, course, ingredients }], wanted: "lunch", lang }
//        (wanted = the part of the day they cook for: "breakfast", "snack", "lunch" or "dinner"; those meals come first)
//        → { library: [{ id, missing }], ideas: [{ name, emoji, minutes, course, note, missing }] }
//
// One more helps the shopping list (shopping.js) to find what is missing at home:
//   POST { task: "shopping", images: ["<base64 JPEG>", …], items: [{ id, name }], lang }
//        → { have: [{ id, sure }] }               the things from the list Claude sees in the photos
//
// The secret key lives in Netlify: Site configuration → Environment variables →
// ANTHROPIC_API_KEY. It never reaches the browser.

import Anthropic from "@anthropic-ai/sdk";

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["name", "course", "minutes", "cuisine", "tags", "allergens", "emoji",
             "nutrition", "ingredients", "steps", "photoQuery", "wikiTitle"],
  properties: {
    name:       { type: "string", description: "Name of the meal in the requested language, properly capitalised" },
    course:     { type: "string", enum: ["breakfast", "soup", "main", "snack", "dinner"] },
    minutes:    { type: "integer" },
    cuisine:    { type: "string", enum: ["cz", "eu", "it", "es", "fr", "gr", "us", "in", "as"] },
    tags:       { type: "array", items: { type: "string", enum: ["vegetarian", "kids"] } },
    allergens:  { type: "array", items: { type: "string", enum: ["gluten", "dairy", "egg", "nuts", "fish"] } },
    emoji:      { type: "string" },
    nutrition: {
      type: "object", additionalProperties: false,
      required: ["kcal", "protein", "carbs", "fat"],
      properties: {
        kcal: { type: "integer" }, protein: { type: "integer" },
        carbs: { type: "integer" }, fat: { type: "integer" },
      },
    },
    ingredients: { type: "array", items: { type: "string" } },
    steps:       { type: "array", items: { type: "string" } },
    photoQuery:  { type: "string", description: "2-4 English words to search a food photo" },
    wikiTitle:   { type: "string", description: "Title of the English Wikipedia article about this dish, or empty" },
  },
};

// LANGUAGE is replaced by "Czech" or "English", the language the app is shown in.
const PROMPT = `You fill in a family meal app. The user typed the name of a meal they want to add.
Return its details:
- name: the usual LANGUAGE name of the dish.
- course: "breakfast", "soup", "main" (warm lunch), "snack" or "dinner" (usually cold).
- minutes: typical home preparation time. cuisine: "cz" Czech/Slovak, "it" Italian, "es" Spanish, "fr" French, "gr" Greek, "us" American, "in" Indian, "as" Asian, "eu" any other.
- tags: "vegetarian" if it has no meat or fish, "kids" if children usually like it.
- allergens: only from the list given.
- nutrition: one normal adult portion, realistic estimates (kcal, grams of protein, carbs, fat).
- ingredients: for 4 portions, in LANGUAGE, metric amounts, 4-10 items.
- steps: short LANGUAGE steps, 3-7 items.
- photoQuery: English words to find a photo. wikiTitle: English Wikipedia article title if one exists, else "".
If the text is not a meal, still return your best guess of a meal with that name.

Meal: `;

// The same task, but the meal comes as a photo instead of a name.
const PHOTO_PROMPT = PROMPT
  .replace("The user typed the name of a meal they want to add.", "The user took a photo of a meal they want to add. Recognise the dish in the photo.")
  .replace("If the text is not a meal, still return your best guess of a meal with that name.",
           "Estimate the nutrition for the dish as a normal portion. If the photo shows several foods, describe them as one meal. If you are unsure, return your best guess.")
  .replace("Meal: ", "");

// ---------- "What can I cook from my fridge?" ----------

// Step 1: the ingredients Claude recognises in 1-3 photos of the fridge.
const FRIDGE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["ingredients"],
  properties: {
    ingredients: {
      type: "array",
      items: {
        type: "object", additionalProperties: false,
        required: ["name", "sure"],
        properties: {
          name: { type: "string", description: "Short generic name in the requested language, lowercase" },
          sure: { type: "boolean", description: "false when it is only a guess" },
        },
      },
    },
  },
};

const FRIDGE_PROMPT = `The photos show the inside of a home fridge (maybe also a freezer, pantry shelf or kitchen counter).
List the foods you can recognise that someone could cook with.
- name: short, generic LANGUAGE name in its basic form, lowercase (for example "milk", "eggs", "chicken breast", "cheddar", "carrot" — but in LANGUAGE). No brands, no amounts.
- sure: true when you can clearly see or read what it is; false when you are guessing (closed boxes, blurred labels, things half hidden).
- Each food once, even if it is in several photos. At most 40 items, the most useful for cooking first.
- Leave out drinks (except milk), sweets, medicine and anything that is not food.
- Leave out pantry basics: salt, pepper, sugar, flour, oil, vinegar, dried spices. The app assumes they are at home.
If the photos show no food at all, return an empty list.`;

// Step 2: what to cook from the ingredients — from the family's own meals, plus new ideas.
const STRINGS = { type: "array", items: { type: "string" } };
const COOK_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["library", "ideas"],
  properties: {
    library: {
      type: "array",
      items: {
        type: "object", additionalProperties: false,
        required: ["id", "missing"],
        properties: { id: { type: "integer" }, missing: STRINGS },
      },
    },
    ideas: {
      type: "array",
      items: {
        type: "object", additionalProperties: false,
        required: ["name", "emoji", "minutes", "course", "note", "missing"],
        properties: {
          name:    { type: "string" },
          emoji:   { type: "string" },
          minutes: { type: "integer" },
          course:  { type: "string", enum: ["breakfast", "soup", "main", "snack", "dinner"] },
          note:    { type: "string", description: "One short sentence: which of their ingredients it uses" },
          missing: STRINGS,
        },
      },
    },
  },
};

const COOK_PROMPT = `A home cook wants to know what they can make from what they have at home.

They have these ingredients:
{HAVE}

They also always have pantry basics: salt, pepper, sugar, flour, oil, vinegar, water and common dried spices and herbs. Never report those as missing.
{WANTED}
1. "library": from THEIR MEALS below, pick the meals they can cook now, or almost: at most 3 real ingredients missing.
   - id: the number of the meal in the list.
   - missing: the ingredients they would have to buy, as short LANGUAGE names (an empty list when they have everything).
   - Judge like a sensible cook: a close substitute counts as having it (another hard cheese, another pasta shape, onion for shallot), and garnishes or "optional" items never count as missing. But do not pretend: no meat means the meat is missing.
   - At most 14 meals, the ones with the fewest missing ingredients first. If nothing fits, return an empty list.
2. "ideas": 3 to 5 other well-known dishes that are NOT in their list and can be cooked mostly from what they have (at most 2 ingredients missing). Prefer dishes that use up the fresh food. Vary them.
   - name: the usual LANGUAGE name. emoji: one fitting emoji. minutes: typical home preparation time.
   - course: "breakfast", "soup", "main" (warm lunch), "snack" or "dinner" (usually cold).
   - note: one short LANGUAGE sentence saying which of their ingredients it uses.
   - missing: what they would have to buy, short LANGUAGE names (an empty list when nothing).

THEIR MEALS (number | course | name | ingredients):
{MEALS}`;

// ---------- Shopping list: which of its items are at home? ----------

const SHOPPING_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["have"],
  properties: {
    have: {
      type: "array",
      items: {
        type: "object", additionalProperties: false,
        required: ["id", "sure"],
        properties: {
          id:   { type: "integer", description: "The number of the item in the list" },
          sure: { type: "boolean", description: "false when it is only a guess" },
        },
      },
    },
  },
};

const SHOPPING_PROMPT = `The photos show where a family keeps its supplies at home: the fridge, the freezer, pantry shelves, cupboards, a fruit bowl, maybe a bathroom or cleaning shelf.
Below is the list of things this family buys regularly (number | name, mostly in Czech). Find which of them are at home right now, so the app can tick the rest as "to buy".

Return "have": every item of THE LIST that you can see in the photos.
- id: the number of the item in the list. Each item once. Never return a number that is not in the list.
- sure: true when you can clearly see or read that it is this product; false when it is a reasonable guess (half hidden, blurred label, a closed box that probably holds it).
- Match like a sensible shopper: any brand or pack size of the same kind of product counts. A name with alternatives ("A / B") counts when any of them is there. A specific name ("Sýr Eidam 30%", "Mouka hladká") needs that kind of product, not just something similar; when the kind is right but the detail can't be read, return it with sure = false.
- An obviously empty or nearly empty pack does not count: they need to buy it.
- Do not guess what might be inside opaque drawers, bags or boxes with nothing to tell. Leave out items you cannot see.

THE LIST (number | name):
{ITEMS}`;

// The part of the day they cook for, in the words of the prompt.
const WANTED = {
  breakfast: 'breakfast (course "breakfast")',
  snack: 'a snack (course "snack")',
  lunch: 'lunch (courses "main" and "soup")',
  dinner: 'dinner (course "dinner")',
};
const WANTED_PROMPT = `
Right now they want to make KIND. Meals of that kind matter most, in both lists:
- "library": first every meal of that kind that fits the rule below, then meals of other kinds in the places that are left.
- "ideas": 4 to 6 dishes, and at least 3 of them of that kind whenever sensible ones exist. List those first.
`;
const COURSES = ["breakfast", "soup", "main", "snack", "dinner"];

// Tidy a list of short texts that came from the browser: only strings, trimmed, not too many or too long.
function cleanList(list, maxItems, maxLength) {
  if (!Array.isArray(list)) return [];
  return list.filter(item => typeof item === "string").map(item => item.trim().slice(0, maxLength))
    .filter(Boolean).slice(0, maxItems);
}

// What to send to Claude for one of the fridge tasks, or { error, status } when the request is wrong.
function fridgeRequest(body, language) {
  if (body.task === "fridge") {
    const images = Array.isArray(body.images) ? body.images.filter(image => typeof image === "string" && image) : [];
    if (images.length === 0) return { error: "missing image", status: 400 };
    if (images.length > 3 || images.join("").length > 5_000_000) return { error: "too big", status: 413 };
    return {
      schema: FRIDGE_SCHEMA,
      content: [
        ...images.map(data => ({ type: "image", source: { type: "base64", media_type: "image/jpeg", data } })),
        { type: "text", text: FRIDGE_PROMPT.replaceAll("LANGUAGE", language) },
      ],
    };
  }
  if (body.task === "shopping") {
    const images = Array.isArray(body.images) ? body.images.filter(image => typeof image === "string" && image) : [];
    if (images.length === 0) return { error: "missing image", status: 400 };
    // Netlify takes at most 6 MB in one request.
    if (images.length > 6 || images.join("").length > 5_500_000) return { error: "too big", status: 413 };
    const items = (Array.isArray(body.items) ? body.items : []).slice(0, 400)
      .filter(item => item && Number.isInteger(item.id) && typeof item.name === "string" && item.name.trim())
      .map(item => `${item.id} | ${item.name.trim().slice(0, 80).replace(/\s+/g, " ")}`);
    if (items.length === 0) return { error: "missing items", status: 400 };
    return {
      schema: SHOPPING_SCHEMA,
      content: [
        ...images.map(data => ({ type: "image", source: { type: "base64", media_type: "image/jpeg", data } })),
        // The list goes in last, in one step, so a name can never be mistaken for a placeholder.
        { type: "text", text: SHOPPING_PROMPT.replace("{ITEMS}", () => items.join("\n")) },
      ],
    };
  }
  const have = cleanList(body.have, 80, 60);
  if (have.length === 0) return { error: "missing ingredients", status: 400 };
  const meals = (Array.isArray(body.meals) ? body.meals : []).slice(0, 400)
    .filter(meal => meal && Number.isInteger(meal.id) && typeof meal.name === "string")
    .map(meal => `${meal.id} | ${COURSES.includes(meal.course) ? meal.course : "?"} | ${meal.name.trim().slice(0, 80)} | ${cleanList(meal.ingredients, 20, 80).join("; ")}`);
  const wanted = Object.hasOwn(WANTED, body.wanted) ? WANTED_PROMPT.replace("KIND", WANTED[body.wanted]) : "";
  return {
    schema: COOK_SCHEMA,
    // Both lists are filled in one go, so text typed by the user can never be mistaken for a placeholder.
    content: COOK_PROMPT.replaceAll("LANGUAGE", language).replace(/\{(HAVE|MEALS|WANTED)\}/g, (all, which) =>
      which === "HAVE" ? have.join(", ") : which === "WANTED" ? wanted : meals.join("\n") || "(the list is empty)"),
  };
}

export default async (request) => {
  const params = new URL(request.url).searchParams;
  let name = (params.get("name") || "").trim().slice(0, 80);
  // Optional: what the cook has at home, so the recipe is built around it.
  const have = (params.get("have") || "").trim().slice(0, 600);
  let lang = params.get("lang");
  let image = "";
  let body = {};
  if (request.method === "POST") {
    body = await request.json().catch(() => ({})) || {};
    image = typeof body.image === "string" ? body.image : "";
    lang = body.lang;
    if (image.length > 4_000_000) return Response.json({ error: "too big" }, { status: 413 });
  }
  const language = lang === "en" ? "English" : "Czech";

  // What we send to Claude, and the shape of the answer we want back.
  let content, schema = SCHEMA;
  if (body.task === "fridge" || body.task === "cook" || body.task === "shopping") {
    const task = fridgeRequest(body, language);
    if (task.error) return Response.json({ error: task.error }, { status: task.status });
    ({ content, schema } = task);
  } else {
    if (!name && !image) return Response.json({ error: "missing name" }, { status: 400 });
    // The photo and the task, or the task with the name.
    content = image
      ? [{ type: "image", source: { type: "base64", media_type: "image/jpeg", data: image } },
         { type: "text", text: PHOTO_PROMPT.replaceAll("LANGUAGE", language) }]
      : PROMPT.replaceAll("LANGUAGE", language) + name +
        (have ? `\n\nThe cook has these ingredients at home: ${have}. Build the recipe mainly around them.` : "");
  }
  if (!process.env.ANTHROPIC_API_KEY) return Response.json({ error: "no key" }, { status: 500 });

  const client = new Anthropic();
  try {
    const response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      // If a safety check declines the request, Anthropic retries it on another model.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: {
        effort: "low",   // a simple task: keep it quick and cheap
        format: { type: "json_schema", schema },
      },
      messages: [{ role: "user", content }],
    });

    if (response.stop_reason === "refusal") {
      return Response.json({ error: "refused" }, { status: 422 });
    }
    const text = response.content.find(block => block.type === "text");
    if (!text) return Response.json({ error: "empty answer" }, { status: 502 });
    return Response.json(JSON.parse(text.text));
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      return Response.json({ error: "bad key" }, { status: 500 });
    }
    if (error instanceof Anthropic.RateLimitError) {
      return Response.json({ error: "busy" }, { status: 429 });
    }
    if (error instanceof Anthropic.APIError) {
      return Response.json({ error: `api ${error.status}` }, { status: 502 });
    }
    return Response.json({ error: String(error.message || error) }, { status: 500 });
  }
};
