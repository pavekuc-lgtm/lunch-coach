// family.js — who gets into Spoonora, and signing in with a personal link.
//
// Two things live here:
//
// 1. The personal link. Every family member has a link like
//      https://lunch-coach.netlify.app/#p=<64 characters>
//    Opening it signs them in: no password, no e-mail to wait for. The secret
//    part is remembered in this browser, so if the sign-in is ever lost, the
//    app quietly signs in again. It also stays in the address, so an icon
//    saved to the phone's home screen carries it too.
//    The link works on any address of the app, also on Netlify previews.
//
// 2. The "Rodina a přístup" window (administrator only): the list of people
//    who are allowed in, with their links.
//
// The database decides who is allowed (supabase/family.sql); the link is
// checked on the server (supabase/functions/invite-login).
//
// This file loads after all the others (see "defer" in index.html).

// English texts of this file (the rest is in i18n.js; a text that is already there stays as it is).
const FAMILY_EN = {
  "Rodina a přístup": "Family and access",
  "Do Spoonory se dostanou jen lidé z tohoto seznamu. Každý má svůj osobní odkaz: stačí ho jednou otevřít a je přihlášený, bez hesla. Odkaz je jako klíč, pošli ho jen tomu, komu patří.":
    "Only the people on this list get into Spoonora. Everyone has a personal link: open it once and you are signed in, no password. The link is like a key, send it only to its owner.",
  "Jméno": "Name", "E-mail": "E-mail", "Přidat": "Add",
  "Poslat odkaz": "Send the link", "Poslat": "Send", "Kopírovat": "Copy", "Kopírovat odkaz": "Copy the link",
  "Nový odkaz (starý přestane platit)": "New link (the old one stops working)",
  "Odebrat ze seznamu": "Remove from the list",
  "Odkaz zkopírován": "Link copied", "Uloženo": "Saved",
  "Tvůj osobní odkaz do Spoonory. Otevři ho a jsi přihlášen(a), bez hesla. Na telefonu si pak stránku přidej na plochu.":
    "Your personal link to Spoonora. Open it and you are signed in, no password. On a phone, then add the page to your home screen.",
  "Opravdu odebrat „{name}“? Do Spoonory se už nedostane.": "Really remove “{name}”? They will no longer get into Spoonora.",
  "Vytvořit nový odkaz pro „{name}“? Starý přestane platit.": "Create a new link for “{name}”? The old one will stop working.",
  "Nový odkaz je připraven. Pošli ho znovu.": "The new link is ready. Send it again.",
  "Odebráno": "Removed", "Přidáno. Teď pošli odkaz.": "Added. Now send the link.",
  "Tento e-mail už na seznamu je.": "This e-mail is already on the list.",
  "Chyba při načítání rodiny": "Error loading the family", "Chyba při ukládání": "Error saving",
  "Zatím tu nikdo není.": "Nobody here yet.",
  "Odkazy vedou na": "Links lead to",
  "Pro náhled nové verze sem vlož jeho adresu: stejný odkaz tě přihlásí i tam.":
    "For a preview of a new version, paste its address here: the same link signs you in there too.",
  "Vítej, {name}! Jsi přihlášen(a).": "Welcome, {name}! You are signed in.",
  "Tento odkaz už neplatí. Požádej o nový.": "This link no longer works. Ask for a new one.",
  "Přihlášení odkazem se nepovedlo. Zkus stránku načíst znovu.": "Signing in with the link failed. Try loading the page again.",
  "Tento e-mail nemá do Spoonory přístup. Požádej správce, ať tě přidá.":
    "This e-mail has no access to Spoonora. Ask the administrator to add you.",
};
for (const text in FAMILY_EN) if (EN[text] === undefined) EN[text] = FAMILY_EN[text];
if (LANG === "en") {
  document.querySelectorAll("#open-family [data-t]").forEach(el => { el.textContent = t(el.textContent.trim()); });
}

// ---------- 1. Signing in with the personal link ----------

const INVITE_KEY = "spoonora-invite";
let inviteBusy = false;

// The secret part of the link, if the address has one: …/#p=0123abc…
function inviteFromAddress() {
  const found = location.hash.match(/^#p=([0-9a-f]{64})$/);
  return found ? found[1] : null;
}

// Nobody signed in, but we have a personal link (in the address, or remembered
// from last time)? Then sign in with it.
async function signInWithInvite() {
  if (!db || inviteBusy) return;
  const fromAddress = inviteFromAddress();
  const token = fromAddress || localStorage.getItem(INVITE_KEY);
  if (!token || await getUser()) return;

  inviteBusy = true;
  try {
    const answer = await fetch(SUPABASE_URL + "/functions/v1/invite-login", {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY },
      body: JSON.stringify({ token }),
    });
    if (answer.status === 403) {          // removed from the list, or the link was replaced
      forgetInvite();
      toast(t("Tento odkaz už neplatí. Požádej o nový."), true);
      return;
    }
    const ticket = answer.ok ? (await answer.json()).token_hash : null;
    const { data, error } = ticket
      ? await db.auth.verifyOtp({ token_hash: ticket, type: "email" })
      : { error: true };
    if (error) {
      toast(t("Přihlášení odkazem se nepovedlo. Zkus stránku načíst znovu."), true);
      return;
    }
    localStorage.setItem(INVITE_KEY, token);
    if (fromAddress) toast(t("Vítej, {name}! Jsi přihlášen(a).", { name: data.user.email.split("@")[0] }));
  } catch (problem) {                      // no internet and the like
    toast(t("Přihlášení odkazem se nepovedlo. Zkus stránku načíst znovu."), true);
  } finally {
    inviteBusy = false;
  }
}

// Forget the personal link in this browser (after "Odhlásit", or when it stopped working).
function forgetInvite() {
  localStorage.removeItem(INVITE_KEY);
  if (inviteFromAddress()) history.replaceState(null, "", location.pathname + location.search);
}

// Signed in, but not on the family list? Say so and sign out again.
// (The database would show such a person nothing anyway.)
async function checkFamily() {
  if (!db || !(await getUser())) return;
  const { data, error } = await db.rpc("is_family");
  if (error || data !== false) return;     // an error = family.sql wasn't run yet: no list, no check
  toast(t("Tento e-mail nemá do Spoonory přístup. Požádej správce, ať tě přidá."), true);
  await logout();
}

if (db) {
  db.auth.onAuthStateChange(event => {
    // A moment later: Supabase asks us not to call it from inside this listener.
    if (event === "SIGNED_IN") setTimeout(checkFamily, 0);
    // The sign-in ended by itself (not by "Odhlásit", which forgets the link first): sign in again.
    if (event === "SIGNED_OUT") setTimeout(signInWithInvite, 0);
  });
  signInWithInvite().then(checkFamily);
}

// ---------- 2. The "Rodina a přístup" window ----------

const familyDialog = document.getElementById("family");
let familyMembers = [];                    // rows of { email, name, invite_token }
let familySite = location.origin;          // where the links lead

function inviteLink(member) {
  return familySite.replace(/\/+$/, "") + "/#p=" + member.invite_token;
}

async function loadFamily() {
  const { data, error } = await db.from("family_members")
    .select("email, name, invite_token").order("created_at");
  if (error) {
    toast(t("Chyba při načítání rodiny") + ": " + error.message, true);
    return;
  }
  familyMembers = data;
}

async function openFamily() {
  if (!isAdmin) return;
  await loadFamily();
  document.getElementById("family-body").innerHTML = `
    <h3>👪 ${t("Rodina a přístup")}</h3>
    <p class="recipe-note">${t("Do Spoonory se dostanou jen lidé z tohoto seznamu. Každý má svůj osobní odkaz: stačí ho jednou otevřít a je přihlášený, bez hesla. Odkaz je jako klíč, pošli ho jen tomu, komu patří.")}</p>
    <div class="admin-list" id="family-list"></div>
    <form class="family-add" id="family-add">
      <input id="family-new-name" placeholder="${t("Jméno")}" required>
      <input id="family-new-email" type="email" placeholder="${t("E-mail")}" required>
      <button class="cta" type="submit">＋ ${t("Přidat")}</button>
    </form>
    <label class="family-site">${t("Odkazy vedou na")}
      <input id="family-site" type="url" value="${escapeHtml(familySite)}">
    </label>
    <p class="recipe-note">${t("Pro náhled nové verze sem vlož jeho adresu: stejný odkaz tě přihlásí i tam.")}</p>`;
  renderFamily();
  if (!familyDialog.open) familyDialog.showModal();
}

function renderFamily() {
  const canShare = typeof navigator.share === "function";
  document.getElementById("family-list").innerHTML = familyMembers.length ? familyMembers.map(member => `
    <div class="admin-row family-row" data-email="${escapeHtml(member.email)}">
      <input class="family-name" value="${escapeHtml(member.name)}" title="${t("Jméno")}">
      <span class="family-email">${escapeHtml(member.email)}</span>
      ${canShare ? `<button class="ghost" data-do="share" title="${t("Poslat odkaz")}">📤 ${t("Poslat")}</button>` : ""}
      <button class="ghost" data-do="copy" title="${t("Kopírovat odkaz")}">📋 ${t("Kopírovat")}</button>
      <button class="round" data-do="renew" title="${t("Nový odkaz (starý přestane platit)")}">↻</button>
      <button class="round" data-do="remove" title="${t("Odebrat ze seznamu")}">🗑</button>
    </div>`).join("") : `<p class="recipe-note">${t("Zatím tu nikdo není.")}</p>`;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (problem) {                      // older browsers: show it so it can be copied by hand
    prompt(t("Kopírovat odkaz"), text);
    return;
  }
  toast("📋 " + t("Odkaz zkopírován"));
}

familyDialog.addEventListener("click", async event => {
  const button = event.target.closest("[data-do]");
  if (!button) return;
  const member = familyMembers.find(m => m.email === button.closest(".family-row").dataset.email);
  if (!member) return;
  const name = member.name || member.email;

  if (button.dataset.do === "copy") return copyText(inviteLink(member));
  if (button.dataset.do === "share") {
    const text = t("Tvůj osobní odkaz do Spoonory. Otevři ho a jsi přihlášen(a), bez hesla. Na telefonu si pak stránku přidej na plochu.");
    try {
      await navigator.share({ title: "Spoonora", text, url: inviteLink(member) });
    } catch (problem) { /* the person closed the share sheet */ }
    return;
  }
  if (button.dataset.do === "renew") {
    if (!confirm(t("Vytvořit nový odkaz pro „{name}“? Starý přestane platit.", { name }))) return;
    const { data, error } = await db.rpc("new_invite_token", { member_email: member.email });
    if (error || !data) return toast(t("Chyba při ukládání") + (error ? ": " + error.message : ""), true);
    member.invite_token = data;
    toast("↻ " + t("Nový odkaz je připraven. Pošli ho znovu."));
    return;
  }
  if (button.dataset.do === "remove") {
    if (!confirm(t("Opravdu odebrat „{name}“? Do Spoonory se už nedostane.", { name }))) return;
    const { error } = await db.from("family_members").delete().eq("email", member.email);
    if (error) return toast(t("Chyba při ukládání") + ": " + error.message, true);
    familyMembers = familyMembers.filter(m => m !== member);
    renderFamily();
    toast(t("Odebráno"));
  }
});

// A changed name is saved right away; a changed address only changes where the links lead.
familyDialog.addEventListener("change", async event => {
  if (event.target.id === "family-site") {
    familySite = event.target.value.trim() || location.origin;
    return;
  }
  if (!event.target.classList.contains("family-name")) return;
  const email = event.target.closest(".family-row").dataset.email;
  const member = familyMembers.find(m => m.email === email);
  const name = event.target.value.trim();
  const { error } = await db.from("family_members").update({ name }).eq("email", email);
  if (error) return toast(t("Chyba při ukládání") + ": " + error.message, true);
  member.name = name;
  toast("✏️ " + t("Uloženo"));
});

familyDialog.addEventListener("submit", async event => {
  if (event.target.id !== "family-add") return;
  event.preventDefault();
  const name = document.getElementById("family-new-name").value.trim();
  const email = document.getElementById("family-new-email").value.trim().toLowerCase();
  if (familyMembers.some(m => m.email === email)) return toast(t("Tento e-mail už na seznamu je."), true);
  const { error } = await db.from("family_members").insert({ name, email });
  if (error) return toast(t("Chyba při ukládání") + ": " + error.message, true);
  await openFamily();                      // load again: the new row has its link now
  toast(t("Přidáno. Teď pošli odkaz."));
});

document.getElementById("open-family").addEventListener("click", openFamily);
document.getElementById("family-close").addEventListener("click", () => familyDialog.close());
