// meal-ai.mjs — "Write the name of a meal, the app fills in the rest."
//
// The page calls /.netlify/functions/meal-ai?name=Brynzové halušky
// or sends a photo of a meal (POST with JSON: { image: "<base64 JPEG>", lang }),
// and Claude recognises the dish in the picture.
// This function asks Claude (Anthropic's AI) for the meal's details:
// course, time, allergens, nutrition, ingredients, steps, and English words
// for finding a photo. It answers with JSON in the same shape as meals.js.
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

export default async (request) => {
  const params = new URL(request.url).searchParams;
  let name = (params.get("name") || "").trim().slice(0, 80);
  let lang = params.get("lang");
  let image = "";
  if (request.method === "POST") {
    const body = await request.json().catch(() => ({}));
    image = typeof body.image === "string" ? body.image : "";
    lang = body.lang;
    if (image.length > 4_000_000) return Response.json({ error: "too big" }, { status: 413 });
  }
  const language = lang === "en" ? "English" : "Czech";
  if (!name && !image) return Response.json({ error: "missing name" }, { status: 400 });

  // What we send to Claude: the photo and the task, or the task with the name.
  const content = image
    ? [{ type: "image", source: { type: "base64", media_type: "image/jpeg", data: image } },
       { type: "text", text: PHOTO_PROMPT.replaceAll("LANGUAGE", language) }]
    : PROMPT.replaceAll("LANGUAGE", language) + name;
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
        format: { type: "json_schema", schema: SCHEMA },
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
