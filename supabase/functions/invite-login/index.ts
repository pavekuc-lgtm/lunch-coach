// invite-login — signs a family member in with their personal link.
//
// The page sends the secret part of the link (64 characters). If it belongs
// to someone in family_members (see supabase/family.sql), we ask Supabase for
// a one-time sign-in ticket for that person's e-mail and send it back; the
// page swaps the ticket for a normal sign-in. No e-mail is sent, so there is
// nothing to wait for and no e-mail limit to hit.
//
// This runs on Supabase, where the service key is available. That key never
// reaches the browser.
//
// Deploy: supabase functions deploy invite-login --no-verify-jwt
// (no sign-in is needed to call it: the secret in the link is the proof)

import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (request.method !== "POST") return reply({ error: "POST only" }, 405);

  let token = "";
  try {
    token = String((await request.json()).token || "");
  } catch (_) { /* not JSON: handled below */ }
  if (!/^[0-9a-f]{64}$/.test(token)) return reply({ error: "invalid" }, 403);

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  const { data: member, error: lookupError } = await admin
    .from("family_members").select("email").eq("invite_token", token).maybeSingle();
  if (lookupError) return reply({ error: "lookup failed" }, 500);
  if (!member) return reply({ error: "invalid" }, 403);

  // First visit: create the account (already confirmed, since the family
  // administrator put the address on the list). Later visits: it exists,
  // and the error about that is expected.
  await admin.auth.admin.createUser({ email: member.email, email_confirm: true });

  const { data, error } = await admin.auth.admin.generateLink({ type: "magiclink", email: member.email });
  if (error || !data?.properties?.hashed_token) return reply({ error: "ticket failed" }, 500);

  return reply({ token_hash: data.properties.hashed_token });
});
