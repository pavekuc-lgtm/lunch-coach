// netlify/functions/food-photo.mjs — a tiny server-side helper on Netlify.
//
// Why a "function"? The Pexels API needs a secret key. If we put the key in
// the web page, anyone could read and misuse it. This code runs on Netlify's
// server instead, where the key stays hidden (environment variable PEXELS_API_KEY).
//
// The page calls:  /.netlify/functions/food-photo?q=spaghetti carbonara
// and gets back:   { "url": "...", "photographer": "...", "link": "..." }

export default async (request) => {
  const query = new URL(request.url).searchParams.get("q");
  if (!query) return Response.json({ error: "Missing ?q=" }, { status: 400 });

  const key = process.env.PEXELS_API_KEY;
  if (!key) return Response.json({ error: "PEXELS_API_KEY is not set on Netlify" }, { status: 500 });

  const search = "https://api.pexels.com/v1/search?per_page=1&orientation=square&query=" +
                 encodeURIComponent(query);
  const answer = await fetch(search, { headers: { Authorization: key } });
  if (!answer.ok) return Response.json({ error: "Pexels answered " + answer.status }, { status: 502 });

  const data = await answer.json();
  const photo = data.photos && data.photos[0];
  if (!photo) return Response.json({ url: null });

  return Response.json(
    { url: photo.src.medium, photographer: photo.photographer, link: photo.url },
    // Let browsers and Netlify's CDN remember the answer for a day.
    { headers: { "Cache-Control": "public, max-age=86400" } }
  );
};
