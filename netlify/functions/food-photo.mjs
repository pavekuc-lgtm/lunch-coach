// netlify/functions/food-photo.mjs — a tiny server-side helper on Netlify.
//
// Why a "function"? Photo services (Unsplash, Pexels) need a secret key. If we
// put the key in the web page, anyone could read and misuse it. This code runs
// on Netlify's server instead, where the key stays hidden in an environment
// variable: UNSPLASH_ACCESS_KEY (preferred) or PEXELS_API_KEY.
//
// The page calls:  /.netlify/functions/food-photo?q=spaghetti carbonara
// and gets back:   { "url": "...", "photographer": "...", "link": "..." }

async function fromUnsplash(query, key) {
  const search = "https://api.unsplash.com/search/photos?per_page=1&orientation=squarish&query=" +
                 encodeURIComponent(query);
  const answer = await fetch(search, { headers: { Authorization: "Client-ID " + key } });
  if (!answer.ok) throw new Error("Unsplash answered " + answer.status);
  const photo = (await answer.json()).results?.[0];
  if (!photo) return { url: null };
  return { url: photo.urls.small, photographer: photo.user.name, link: photo.links.html, source: "Unsplash" };
}

async function fromPexels(query, key) {
  const search = "https://api.pexels.com/v1/search?per_page=1&orientation=square&query=" +
                 encodeURIComponent(query);
  const answer = await fetch(search, { headers: { Authorization: key } });
  if (!answer.ok) throw new Error("Pexels answered " + answer.status);
  const photo = (await answer.json()).photos?.[0];
  if (!photo) return { url: null };
  return { url: photo.src.medium, photographer: photo.photographer, link: photo.url, source: "Pexels" };
}

export default async (request) => {
  const query = new URL(request.url).searchParams.get("q");
  if (!query) return Response.json({ error: "Missing ?q=" }, { status: 400 });

  const unsplashKey = process.env.UNSPLASH_ACCESS_KEY;
  const pexelsKey = process.env.PEXELS_API_KEY;
  if (!unsplashKey && !pexelsKey) {
    return Response.json({ error: "No photo key (UNSPLASH_ACCESS_KEY) is set on Netlify" }, { status: 500 });
  }

  try {
    const result = unsplashKey ? await fromUnsplash(query, unsplashKey) : await fromPexels(query, pexelsKey);
    // Let browsers and Netlify's CDN remember the answer for a day.
    return Response.json(result, { headers: { "Cache-Control": "public, max-age=86400" } });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 502 });
  }
};
