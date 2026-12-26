// i18n.js — two languages: Czech and English.
//
// ("i18n" is a common short name for "internationalization": i + 18 letters + n.)
//
// How it works:
//  - The app is written in Czech. Every text shown to people goes through t("…").
//  - In Czech, t() returns the text as it is. In English, it looks the Czech text up
//    in the EN list below and returns the English one.
//  - The chosen language is remembered in the browser (localStorage).
//  - The meals have their English names and recipes in meals-en.js.

// The language: "cs" (Czech) or "en" (English).
// For now the app is in Czech only and the switch is hidden (index.html). To bring English back:
// show the switch again and use the line below instead of the fixed "cs".
//   const LANG = localStorage.getItem("lang") || (/^(cs|sk)/i.test(navigator.language || "") ? "cs" : "en");
const LANG = "cs";

const EN = {
  // Parts of the day and kinds of meals
  "Snídaně": "Breakfast", "Ranní svačina": "Morning snack", "Oběd": "Lunch",
  "Odpolední svačina": "Afternoon snack", "Večeře": "Dinner", "Polévka": "Soup", "Svačina": "Snack",
  "snídaně": "breakfast", "polévka": "soup", "oběd": "lunch", "svačina": "snack", "večeře": "dinner",
  "Oběd (teplé jídlo)": "Lunch (warm dish)",

  // Filters
  "Oblíbená jídla": "Favourite meals",
  "Vše": "All", "Oblíbené": "Favourites", "Lehká": "Light", "Vegetariánská": "Vegetarian", "Další země": "More countries",
  "Česká": "Czech", "Evropská": "European", "Italská": "Italian", "Španělská": "Spanish", "Francouzská": "French",
  "Řecká": "Greek", "Americká": "American", "Indická": "Indian", "Asijská": "Asian",

  // The main page
  "jídel v nabídce": "meals on offer",
  "Domů": "Home", "Česky": "Česky", "English": "English",
  "Předchozí návrh": "Previous idea", "Další návrh": "Next idea", "Jiná polévka": "Another soup",
  "Recept": "Recipe", "Další nápady": "More ideas", "Týdenní plán": "Weekly plan", "Graf": "Chart",
  "Graf: kalorie během dne": "Chart: calories through the day",
  "Přidat vlastní jídlo": "Add your own meal",
  "Fotky": "Photos", "a": "and", "Wikipedie": "Wikipedia",
  "Pochutnal jsem si": "I enjoyed it", "Pochutnala jsem si": "I enjoyed it",
  "Odebrat z oblíbených": "Remove from favourites", "Přidat do oblíbených": "Add to favourites",
  "Odebráno z oblíbených": "Removed from favourites", "Přidáno do oblíbených": "Added to favourites",
  "Pro tuto část dne tu zatím nic není. Zkus jiný filtr.": "Nothing here for this part of the day yet. Try another filter.",
  "Pro oblíbená jídla se nejdřív přihlas.": "Sign in first to see your favourites.",
  "Zatím žádná oblíbená. Klikni na ♡ u jídla, které vám chutná.": "No favourites yet. Tap ♡ on a meal you like.",
  "za 30 dní": "in 30 days",
  "bílkoviny": "protein", "sacharidy": "carbs", "tuky": "fat",
  "B": "P", "S": "C", "T": "F",   // short for protein, carbs, fat
  "% cíle": "% of goal", "z denního cíle": "of daily goal", "% denního cíle": "% of daily goal",

  // Recipe window
  "vlastní jídlo": "own meal", "upravený recept": "edited recipe",
  "Výživové hodnoty na 1 běžnou porci (orientačně):": "Nutrition for 1 normal portion (roughly):",
  "Suroviny": "Ingredients", "porce": "portions", "Postup": "Method", "Fotka": "Photo",
  "Upravit": "Edit", "Zavřít": "Close", "Uložit": "Save",
  "Pro přidání vlastní fotky se přihlas.": "Sign in to add your own photo.",
  "Vyfotit nebo nahrát fotku": "Take or upload a photo",
  "nebo vlož odkaz na obrázek z internetu": "or paste a link to a picture from the internet",
  "Odebrat moji fotku": "Remove my photo", "Nahrávám fotku…": "Uploading photo…",
  "Fotka uložena": "Photo saved", "Fotka odebrána": "Photo removed",
  "Odkaz musí začínat https://": "The link must start with https://",

  // Signing in
  "Odhlásit": "Sign out", "Přihlásit": "Sign in", "Profil a denní cíl": "Profile and daily goal",
  "Přihlášení": "Sign in",
  "tvuj@email.cz": "you@email.com", "Poslat odkaz": "Send link",
  "Posílám…": "Sending…", "Nepovedlo se: ": "That didn't work: ",
  "Hotovo! Otevři e-mail na tomto zařízení a klikni na odkaz.": "Done! Open the e-mail on this device and click the link.",
  "Zadej e-mail a heslo. Heslo ještě nemáš? Nech ho prázdné a pošleme ti odkaz pro přihlášení.": "Enter your e-mail and password. No password yet? Leave it empty and we'll send you a sign-in link.",
  "Heslo": "Password", "Přihlašuji…": "Signing in…",
  "Další e-mail můžeš poslat za {n} s. Zatím použij ten, který už přišel.": "You can send another e-mail in {n} s. Use the one that already arrived for now.",
  "Bylo odesláno příliš mnoho e-mailů. Zkus to znovu za hodinu.": "Too many e-mails were sent. Try again in an hour.",
  "E-mail nebo heslo nesedí. Heslo si nastavíš v profilu, až se přihlásíš odkazem.": "The e-mail or password is wrong. You can set a password in your profile after signing in with the link.",
  "Heslo je moc krátké nebo jednoduché.": "The password is too short or too simple.",
  "Heslo pro přihlášení": "Sign-in password",
  "S heslem se přihlásíš na každém zařízení hned, bez čekání na e-mail.": "With a password you sign in on any device right away, without waiting for an e-mail.",
  "Nové heslo (aspoň 8 znaků)": "New password (at least 8 characters)", "Uložit heslo": "Save password",
  "Heslo musí mít aspoň 8 znaků.": "The password must have at least 8 characters.", "Heslo uloženo": "Password saved",
  "Přihlášení vypršelo. Přihlas se znovu a heslo pak změň v profilu.": "Your sign-in has expired. Sign in again, then change the password in your profile.",
  "Zobrazit heslo": "Show password", "Ukládám…": "Saving…",
  "Nepodařilo se načíst databázi, oblíbená nebudou fungovat.": "The database could not be loaded, favourites won't work.",

  // Today's progress, food log
  "Dnes": "Today", "Skenovat": "Scan",
  "Snědl jsem": "I ate", "Snědla jsem": "I ate",
  "Dnes jsem snědl": "Eaten today", "Dnes jsem snědla": "Eaten today",
  "Nastav si denní cíl a uvidíš, jak ho během dne plníš.": "Set a daily goal and see how you fill it through the day.",
  "Nastavit cíl": "Set a goal", "zapsáno": "logged", "Odebrat": "Remove", "Dnes zatím nic.": "Nothing yet today.",

  // Chart
  "Kalorie během dne": "Calories through the day",
  "{part}: průměrně {kcal} kcal ({share} % dne)": "{part}: {kcal} kcal on average ({share} % of the day)",
  ", doporučeno asi {kcal} kcal": ", about {kcal} kcal recommended",
  "Průměr za posledních 30 dní ({days} se záznamem), v kcal. Celkem {sum} kcal za den.":
    "Average over the last 30 days ({days} with a record), in kcal. {sum} kcal a day in total.",
  "den": "day", "dny": "days", "dní": "days",
  "Zatím tu nic není. Klikej na „{button}“ a graf se začne plnit.": "Nothing here yet. Tap “{button}” and the chart will start to fill.",
  "průměrně snědeno": "eaten on average",
  "doporučený podíl z cíle {kcal} kcal": "recommended share of the {kcal} kcal goal",

  // Profile
  "Můj profil a denní cíl": "My profile and daily goal",
  "Vyplň údaje a nech cíl spočítat, nebo ho zadej ručně.": "Fill in your details and let the app work out a goal, or type it in yourself.",
  "Pohlaví": "Sex", "Muž": "Male", "Žena": "Female", "Věk": "Age", "Váha (kg)": "Weight (kg)", "Výška (cm)": "Height (cm)",
  "Pohyb": "Activity", "Cíl": "Goal", "Somatotyp (typ postavy)": "Somatotype (body type)",
  "Skoro žádný pohyb (kancelář)": "Hardly any exercise (office)", "Lehký pohyb 1–3× týdně": "Light exercise 1–3× a week",
  "Sport 3–5× týdně": "Sport 3–5× a week", "Sport 6–7× týdně": "Sport 6–7× a week",
  "Velmi náročný sport / práce": "Very demanding sport / work",
  "Zhubnout": "Lose weight", "Udržet váhu": "Keep my weight", "Nabrat svaly": "Build muscle",
  "Nevím / neřeším": "Don't know / skip",
  "Ektomorf: štíhlý, těžko přibírá": "Ectomorph: slim, gains weight with difficulty",
  "Mezomorf: sportovní postava, snadno nabírá svaly": "Mesomorph: athletic build, gains muscle easily",
  "Endomorf: robustní, snadno přibírá": "Endomorph: sturdy, gains weight easily",
  "Spočítat cíl automaticky": "Work out the goal for me", "Denní cíl": "Daily goal",
  "Bílkoviny (g)": "Protein (g)", "Sacharidy (g)": "Carbs (g)", "Tuky (g)": "Fat (g)",
  "Výpočet je běžný odhad (Mifflin–St Jeor), ne lékařská rada. Somatotyp ho jen lehce upraví: ektomorf má o 5 % víc energie a víc sacharidů, endomorf o 5 % méně energie, víc bílkovin a méně sacharidů.":
    "The calculation is a common estimate (Mifflin–St Jeor), not medical advice. The somatotype only nudges it: an ectomorph gets 5 % more energy and more carbs, an endomorph 5 % less energy, more protein and fewer carbs.",
  "Vyplň věk, váhu a výšku.": "Fill in your age, weight and height.",
  "Vyplň denní cíl, nebo ho nech spočítat.": "Fill in the daily goal, or let the app work it out.",
  "Cíl uložen": "Goal saved",

  // Barcode scanner
  "Pro zapisování jídel se nejdřív přihlas.": "Sign in first to log what you eat.",
  "Namiř foťák na čárový kód (EAN) na obalu. Nebo číslo pod kódem opiš ručně.": "Point the camera at the barcode (EAN) on the pack. Or type in the number under the code.",
  "např.": "e.g.", "Vyhledat": "Look up",
  "Foťák se nepodařilo spustit (chybí povolení, nebo ho zařízení nemá). Opiš číslo pod čárovým kódem ručně.":
    "The camera could not start (no permission, or the device has none). Type in the number under the barcode.",
  "Čárový kód má 8 až 13 číslic.": "A barcode has 8 to 13 digits.",
  "Hledám výrobek {code}…": "Looking up product {code}…",
  "Databázi výrobků se nepodařilo načíst. Zkus to znovu.": "The product database could not be reached. Try again.",
  "Tento výrobek v databázi nemá výživové hodnoty.": "This product has no nutrition values in the database.",
  "Výrobek s tímto kódem v databázi Open Food Facts není.": "Open Food Facts has no product with this code.",
  "Můžeš ho přidat přes „＋ Přidat vlastní jídlo“.": "You can add it with “＋ Add your own meal”.",
  "Výrobek": "Product", "na 100 g": "per 100 g", "Data": "Data", "Započítá se": "This will count",
  "Snědl jsem z balení": "I ate of the pack", "Snědla jsem z balení": "I ate of the pack",
  "Celé balení (g nebo ml)": "Whole pack (g or ml)", "To je (g nebo ml)": "That is (g or ml)",
  "Zadej, kolik gramů to bylo.": "Enter how many grams it was.",

  // What can I cook from my fridge?
  "Co uvařit z lednice": "Cook from my fridge", "Lednice": "Fridge",
  "Pro návrhy z lednice se nejdřív přihlas.": "Sign in first to get ideas from your fridge.",
  "Vyfoť otevřenou lednici, klidně i mrazák nebo spíž (nejvýš 3 fotky). Spoonora pozná suroviny a navrhne, co z nich uvařit.":
    "Take a photo of your open fridge, and the freezer or pantry if you like (3 photos at most). Spoonora recognises the ingredients and suggests what to cook from them.",
  "Nejlíp to funguje při dobrém světle a když jsou vidět etikety. Co na fotce vidět není, připíšeš v dalším kroku.":
    "It works best in good light and with the labels showing. Anything the photo misses you can add in the next step.",
  "Rozpoznat suroviny": "Recognise the ingredients", "Rozpoznávám suroviny…": "Recognising the ingredients…",
  "Napsat suroviny ručně": "Type the ingredients", "Suroviny z minula": "Ingredients from last time",
  "Odebrat fotku": "Remove the photo", "Další fotka": "Another photo", "Vyfotit lednici": "Photograph the fridge",
  "Nejvýš 3 fotky. Beru první tři.": "3 photos at most. Taking the first three.",
  "Na fotkách se žádné suroviny nenašly. Zkus jinou fotku, nebo je napiš ručně.": "No ingredients found in the photos. Try another photo, or type them in.",
  "tohle se nepodařilo zpracovat, zkus jiné fotky": "this could not be processed, try other photos",
  "fotky jsou moc velké": "the photos are too big",
  "Co máš doma": "What you have at home",
  "Odškrtni, co nemáš nebo co je poznané špatně, a připiš, co na fotce nebylo vidět. Otazník znamená, že je to jen odhad.":
    "Untick what you don't have or what was recognised wrongly, and add what the photo didn't show. A question mark means it is only a guess.",
  "Přidat surovinu, např. rajčata": "Add an ingredient, e.g. tomatoes", "Přidat": "Add",
  "Sůl, pepř, cukr, mouku, olej, ocet a koření počítám, že máš vždycky.": "Salt, pepper, sugar, flour, oil, vinegar and spices are assumed to be always at home.",
  "Co z toho uvařit?": "What can I cook?", "Vymýšlím, co uvařit…": "Thinking what to cook…", "Jiné fotky": "Other photos",
  "Zatím tu nic není. Připiš suroviny níže.": "Nothing here yet. Add ingredients below.",
  "chybí": "missing", "máš všechno": "you have everything",
  "Co z toho uvařit": "What to cook", "Z tvých jídel": "From your meals", "Nové nápady": "New ideas",
  "Jídla, která v nabídce ještě nemáš. „Uložit“ doplní recept a přidá ho mezi tvoje jídla.":
    "Meals you don't have on the menu yet. “Save” fills in the recipe and adds it to your meals.",
  "Z tvých jídel se teď nedá uvařit skoro nic. Zkus nové nápady níže.": "Hardly any of your meals can be cooked right now. Try the new ideas below.",
  "Žádný nový nápad se nenašel.": "No new idea was found.", "Upravit suroviny": "Edit the ingredients",
  "Chci uvařit": "I want to cook", "Jiná jídla": "Other meals",
  "Pro tuhle část dne se nic nenašlo. Jiná jídla": "Nothing was found for this part of the day. Other meals",
  "Ukládám…": "Saving…", "Uloženo": "Saved", "Uložení nápadu": "Saving the idea",

  // Weekly plan
  "Pro týdenní plán se nejdřív přihlas.": "Sign in first to use the weekly plan.",
  "Předchozí týden": "Previous week", "Týden": "Week", "Další týden": "Next week",
  "Doplnit prázdná místa": "Fill the empty places", "Vymazat týden": "Clear the week",
  "Průměr na den": "Average per day", "{n} dní s plánem": "{n} days planned",
  "Nastav si v profilu denní cíl a uvidíš, jak ho plán plní.": "Set a daily goal in your profile and see how the plan fills it.",
  "Jiné jídlo": "Another meal",
  "Pondělí": "Monday", "Úterý": "Tuesday", "Středa": "Wednesday", "Čtvrtek": "Thursday",
  "Pátek": "Friday", "Sobota": "Saturday", "Neděle": "Sunday",

  // Meal editor
  "lepek": "gluten", "mléko": "milk", "vejce": "eggs", "ořechy": "nuts", "ryby": "fish", "vegetariánské": "vegetarian",
  "Pro přidání nebo úpravu jídla se nejdřív přihlas.": "Sign in first to add or edit a meal.",
  "Upravit recept": "Edit recipe",
  "Napiš, na co máš chuť, nebo jídlo vyfoť": "Type what you fancy, or take a photo of the meal",
  "Vyfotit jídlo a rozpoznat": "Take a photo and recognise the meal", "Rozpoznávám jídlo…": "Recognising the meal…",
  "Rozpoznáno: {name}. Zkontroluj a ulož.": "Recognised: {name}. Check it and save.",
  "na fotce jsem jídlo nepoznal, zkus jinou": "I couldn't recognise a meal in the photo, try another one",
  "fotka je moc velká": "the photo is too big",
  "odebráno": "removed",
  "Např. „Brynzové halušky“. Spoonora dohledá zbytek: výživu, suroviny, postup i fotku.":
    "For example “Shepherd's pie”. Spoonora finds the rest: nutrition, ingredients, method and a photo.",
  "Název jídla…": "Name of the meal…", "Doplnit": "Fill in",
  "Nebo vyplň vše ručně, případně začni od podobného jídla, které už v nabídce je:":
    "Or fill in everything yourself, or start from a similar meal that is already on offer:",
  "Podobné jídlo, např. Svíčková…": "A similar meal, e.g. Lasagne…", "Předvyplnit": "Copy",
  "Název": "Name", "Chod": "Course", "Kuchyně": "Cuisine", "Příprava (minut)": "Preparation (minutes)", "Ikona (emoji)": "Icon (emoji)",
  "Obsahuje:": "Contains:", "Výživové hodnoty": "Nutrition", "1 porce": "1 portion",
  "porce, každá na nový řádek": "portions, each on a new line", "každý krok na nový řádek": "each step on a new line",
  "Anglický název pro hledání fotky (nepovinné)": "English name to search a photo (optional)",
  "Takové jídlo neznám. Vyber ho z nabídky.": "I don't know that meal. Choose one from the list.",
  "Předvyplněno podle": "Copied from",
  "Smazat jídlo": "Delete meal", "Vrátit původní recept": "Back to the original recipe",
  "Napiš název jídla.": "Type the name of a meal.", "Hledám…": "Searching…",
  "doplňování ještě není zapnuté (chybí klíč v Netlify)": "filling in is not switched on yet (the key is missing in Netlify)",
  "klíč v Netlify nefunguje": "the key in Netlify doesn't work",
  "služba je přetížená, zkus to za chvíli": "the service is busy, try again in a moment",
  "nepovedlo se": "it didn't work", "Automatické doplnění": "Automatic fill-in",
  "Doplněno. Zkontroluj a ulož.": "Filled in. Check it and save.",
  "bez připojení k internetu?": "no internet connection?",
  "Vyplň název jídla.": "Fill in the name of the meal.",
  "Jídlo s tímto názvem už existuje.": "A meal with this name already exists.",
  "Vyplň aspoň kalorie.": "Fill in at least the calories.",
  "Recept uložen": "Recipe saved", "Jídlo přidáno": "Meal added",
  "Opravdu smazat „{name}“?": "Really delete “{name}”?",
  "nepovinné": "optional", "Použít": "Use",
  "Když se fotka nenajde sama nebo se ti nelíbí, nahraj vlastní nebo vlož odkaz.": "If no photo is found automatically, or you don't like it, upload your own or paste a link.",
  "Obrázek se nepodařilo načíst. Zkus jiný odkaz.": "The picture could not be loaded. Try another link.",
  "Správa jídel": "Manage meals", "Hledat jídlo…": "Search meals…", "Všechny chody": "All courses",
  "Všechny kuchyně": "All cuisines", "Upravit celý recept": "Edit the whole recipe", "Smazat z nabídky": "Remove from the menu",
  "Opravdu odebrat „{name}“ z nabídky?": "Really remove “{name}” from the menu?", "Odebráno z nabídky": "Removed from the menu",
  "Odebraná jídla": "Removed meals", "Vrátit": "Restore", "Vráceno do nabídky": "Back on the menu", "Uloženo": "Saved",
  "{n} jídel": "{n} meals", "Nic nenalezeno.": "Nothing found.", "vlastní": "own", "upravené": "edited",
  "Změny se ukládají hned a platí pro všechny.": "Changes are saved right away and apply to everyone.",
  "Jídlo smazáno": "Meal deleted", "Původní recept vrácen": "Original recipe restored",

  // Shopping list
  "Nákupní seznam": "Shopping list", "Pro nákupní seznam se nejdřív přihlas.": "Sign in first to use the shopping list.",
  "Příprava": "At home", "V obchodě": "In the shop", "Zpět": "Back", "Upravit seznam": "Edit the list",
  "čeká na připojení": "waiting for connection",
  "Změny se odešlou, až bude připojení.": "Changes are sent when the connection is back.",
  "Hledat nebo přidat položku…": "Search or add an item…", "Co chybí? Vyfotit zásoby": "What's missing? Photograph supplies",
  "Jdu nakupovat": "Go shopping", "Zaškrtni, co koupit": "Tick what to buy", "Dokončit nákup": "Finish shopping",
  "Co máme doma?": "What do we have at home?", "Zjistit, co chybí": "Find what's missing", "Co chybí?": "What's missing?",
  "Seznam je zatím prázdný. Položky přidáš tužkou nahoře.":
    "The list is empty so far. Add items with the pencil at the top.",
  "Na seznamu nic takového není. Tlačítkem „Přidat“ to na něj dáš.":
    "Nothing like that on the list. Put it there with “Add”.",
  "Zaškrtnuto": "Ticked", "Zrušit výběr": "Clear ticks", "Méně": "Less", "Více": "More",
  "Zatím není nic zaškrtnuté. V „Přípravě“ vyber, co je potřeba koupit.":
    "Nothing is ticked yet. Pick what to buy in “At home”.",
  "Všechno je v košíku": "Everything is in the trolley", "V košíku {done} z {all}": "In the trolley: {done} of {all}",
  "Smazat ze seznamu": "Delete from the list",
  "Tahle položka už na seznamu je.": "This item is already on the list.", "Přidáno na seznam": "Added to the list",
  "Vyfoť lednici, mrazák, spíž nebo komoru (nejvýš 6 fotek). Spoonora najde, co ze seznamu doma je, a zbytek ti nabídne zaškrtnout ke koupi.":
    "Photograph the fridge, freezer, pantry or larder (6 photos at most). Spoonora finds which things from the list are at home and offers to tick the rest to buy.",
  "Nejlíp to funguje při dobrém světle, s otevřenými dvířky a když jsou vidět etikety. Výsledek před použitím uvidíš a můžeš ho opravit.":
    "It works best in good light, with the doors open and the labels visible. You see the result before it is used and can correct it.",
  "Vyfotit zásoby": "Photograph supplies", "Nejvýš 6 fotek. Beru prvních šest.": "6 photos at most. Taking the first six.",
  "Prohlížím fotky…": "Looking at the photos…", "Zásoby": "Supplies",
  "Na fotkách se nenašlo nic ze seznamu. Zkus jiné fotky.":
    "Nothing from the list was found in the photos. Try other photos.",
  "Zelené položky se zaškrtnou ke koupi. Klepnutím to u kterékoli změníš. Otazník znamená, že je to jen odhad.":
    "Green items get ticked to buy. Tap any of them to change that. A question mark means it is only a guess.",
  "Na fotkách není": "Not in the photos", "Nic nechybí.": "Nothing is missing.", "Je doma": "At home", "Použít": "Use",
  "{n} ke koupi": "{n} to buy", "Výběr je upravený podle fotek": "Ticks updated from the photos",
  "Dokončit nákup? Co je v košíku, ze seznamu zmizí. Zbylé položky ({n}) zůstanou zaškrtnuté na příště.":
    "Finish shopping? What is in the trolley leaves the list. The remaining items ({n}) stay ticked for next time.",
  "Opravdu smazat „{name}“ ze seznamu?": "Really delete “{name}” from the list?",
  "Nákupní seznam ještě není v databázi připravený (v Supabase je potřeba spustit supabase/shopping.sql).":
    "The shopping list is not set up in the database yet (supabase/shopping.sql has to be run in Supabase).",
  "Seznam se nepodařilo načíst. Jsi připojený k internetu?":
    "The list could not be loaded. Are you connected to the internet?",
  "Běžné": "Ordinary", "Málo časté": "Rarely bought", "bez množství": "no amount", "Přidáno také": "Also added",
  "Položky": "Items", "Hotovo": "Done", "Poslat seznam": "Send the list",
  "Číslo je typické množství; prázdné pole znamená bez množství (kolik koupit, nechá se na nakupujícím).":
    "The number is the usual amount; an empty box means no amount (how much to buy is left to the shopper).",
  "Typické množství": "Usual amount", "Další nastavení": "More settings", "Jak často": "How often",
  "Když ji zaškrtnu, zaškrtnout i": "When I tick it, also tick", "nic": "nothing", "Vybrat": "Choose",
  "Když zaškrtneš „{name}“, zaškrtnou se v Přípravě i vybrané položky. Třeba k haluškám brynza a slanina.":
    "When you tick “{name}”, the chosen items get ticked too. For example bryndza and bacon with halušky.",
  "Smazat": "Delete", "E-mail": "E-mail", "Není co poslat: nic není zaškrtnuté.": "Nothing to send: nothing is ticked.",
  "Částí obchodu, ze kterých na fotkách nic není (třeba drogerie), se výběr nedotkne. Málo časté položky se samy nezaškrtnou.":
    "Parts of the shop with nothing in the photos (household goods, for example) are left as they are. Rarely bought items are not ticked on their own.",
  "Nákup": "Shopping",
  "z": "of",
  // Home and the areas
  "Seznam a co koupit": "The list and what to buy", "Co dnes uvařit": "What to cook today",
  "Kód, jídlo, lednice": "Barcode, meal, fridge", "Nastavení a správa": "Settings",
  "Nákupy": "Shopping", "Vaření": "Cooking", "Skenování": "Scanning", "Administrace": "Settings",
  "Naskenovat čárový kód": "Scan a barcode", "Potravina z obchodu se započítá do dneška": "A product from the shop is counted into today",
  "Vyfotit jídlo": "Take a photo of a meal", "Spoonora ho rozpozná a odhadne hodnoty": "Spoonora recognises it and estimates its values",
  "Vyfotit lednici": "Take a photo of the fridge", "Co se dá uvařit z toho, co je doma": "What can be cooked from what is at home",
  "Vyfotit zásoby": "Take photos of the pantry", "Co ze seznamu chybí a je potřeba koupit": "What is missing from the list and needs buying",
  "Položky, pořadí, množství, oblíbené a balíčky": "Items, order, amounts, favourites and bundles",
  "Příjemci SMS": "Text message recipients", "Komu dát vědět, že se jede na nákup": "Who to tell that we are going shopping",
  "Moje údaje, cíl a heslo": "My details, goal and password",
  "Celá nabídka jídel a receptů": "All the meals and recipes", "Kdo smí dovnitř a osobní odkazy": "Who is allowed in, and personal links",
  "Dát vědět, že se jede": "Tell them we're going",
  "Další položky": "Other items",
  "Přidat vlastní položku": "Add your own item",
  "Na nákup se jede {when}": "We go shopping {when}",
  "Do té doby zaškrtni, co chybí, nebo přidej vlastní položku.": "Until then, tick what is missing or add your own item.",
  "Skrýt": "Hide",
  "Pořadí změníš tažením za úchyt ⠿ vlevo, myší i prstem.": "Change the order by dragging the grip ⠿ on the left, with a mouse or a finger.",
  "Značka: ⭐ oblíbené (v Přípravě nahoře, zaškrtne je tlačítko „Nový“), 💤 málo časté (sbalené na konci). Šipka ukáže další nastavení.": "The mark: ⭐ favourite (on top in Prepare, ticked by the “New” button), 💤 rarely bought (folded away at the end). The arrow shows more settings.",
  "Přesunout tažením": "Drag to move",
  "Pozice na seznamu": "Place on the list",
  "dnes": "today",
  "zítra": "tomorrow",
  "v": "at",
  "za": "in",
  "Příjemci ještě nejsou v databázi připravení (v Supabase je potřeba spustit supabase/shopping.sql).": "The recipients aren't set up in the database yet (supabase/shopping.sql needs to be run in Supabase).",
  "Příjemce se nepodařilo načíst. Jsi připojený k internetu?": "The recipients could not be loaded. Are you connected to the internet?",
  "Jedeme na nákup {when}. Do té doby doplň do seznamu, co chybí:": "We're going shopping {when}. Until then, add what is missing to the list:",
  "Dej vědět, že se chystá nákup a do kdy jde doplnit, co chybí. Otevřou se Zprávy s připravenou zprávou pro vybrané lidi a ty ji jen odešleš.": "Tell the others that a shopping trip is coming and until when they can add what is missing. Messages opens with the text ready for the chosen people; you just send it.",
  "Kdy se jede": "When we go",
  "nebo v": "or at",
  "Komu": "To whom",
  "Načítám…": "Loading…",
  "Zatím tu nikdo není. Přidej první číslo.": "Nobody here yet. Add the first number.",
  "Jméno": "Name",
  "Telefon": "Phone",
  "Zpráva": "Message",
  "Tenhle čas už byl. Vyber pozdější.": "That time has passed. Pick a later one.",
  "Připravit zprávu": "Prepare the message",
  "Vyber, komu dát vědět": "Choose who to tell",
  "Napiš novou položku a dej Přidat…": "Type a new item and press Add…",
  "Vyplň jméno i telefonní číslo.": "Fill in both the name and the phone number.",
  "Opravdu odebrat „{name}“ z příjemců?": "Really remove “{name}” from the recipients?",
  "Opravdu zrušit celý výběr? Odškrtne se všechno, i oblíbené.":
    "Really clear all ticks? Everything gets unticked, the favourites too.",
  "Nákup dokončen. Další začneš tlačítkem „Nový“.":
    "Shopping finished. Start the next one with the “New” button.",
  "Nový": "New", "Nový nákupní seznam: zaškrtne oblíbené": "A new shopping list: ticks the favourites",
  "Zatím nemáš žádné oblíbené položky. Hvězdičku jim dáš v „Upravit seznam“.":
    "You have no favourites yet. Give them a star in “Edit the list”.",
  "Nový nákup: zaškrtnuto oblíbených: {n}": "New shopping: favourites ticked: {n}",
  "Oblíbené už jsou zaškrtnuté.": "The favourites are already ticked.",
  "Kreslím lísteček…": "Drawing the note…", "Pečivo": "Bakery", "Mléčné a vejce": "Dairy and eggs",
  "Maso, uzeniny a ryby": "Meat, cold cuts and fish", "Zelenina": "Vegetables", "Ovoce": "Fruit", "Trvanlivé": "Pantry",
  "Nápoje": "Drinks", "Sladké a slané": "Sweets and snacks", "Drogerie a domácnost": "Household", "Ostatní": "Other",
  "Poslat jako obrázek": "Send as a picture", "Sdílení se nepovedlo.": "Sharing didn't work.",

  // Database errors
  "Chyba při načítání oblíbených": "Error loading favourites", "Chyba při ukládání": "Error saving",
  "Chyba při odebírání": "Error removing", "Chyba při načítání fotek": "Error loading photos",
  "Soubor není obrázek.": "The file is not a picture.", "Chyba při nahrávání fotky": "Error uploading the photo",
  "Chyba při ukládání fotky": "Error saving the photo", "Chyba při odebírání fotky": "Error removing the photo",
  "Chyba při načítání profilu": "Error loading the profile", "Chyba při ukládání profilu": "Error saving the profile",
  "Uloženo, jen somatotyp ne: v Supabase ještě chybí sloupec (spusť supabase/somatotype.sql).":
    "Saved, except the somatotype: the column is still missing in Supabase (run supabase/somatotype.sql).",
  "Chyba při načítání snědených jídel": "Error loading the food log",
  "Chyba při načítání vlastních jídel": "Error loading own meals", "Chyba při ukládání jídla": "Error saving the meal",
  "Chyba při mazání jídla": "Error deleting the meal", "Chyba při načítání plánu": "Error loading the plan",
  "Chyba při ukládání plánu": "Error saving the plan",
};

// Translate a text. {name} places are filled from `values`:
//   t("Hledám výrobek {code}…", { code: "123" })
function t(text, values = {}) {
  let result = LANG === "en" && EN[text] !== undefined ? EN[text] : text;
  for (const key in values) result = result.replaceAll("{" + key + "}", values[key]);
  return result;
}

// Switch the language: remember it and load the page again in the new one.
function setLanguage(lang) {
  localStorage.setItem("lang", lang);
  location.reload();
}

// ---------- Meals in the chosen language ----------

// Built-in meals have an English version in meals-en.js (MEALS_EN), stored under the Czech name.
// A meal the family added or renamed is shown the way they wrote it.
function englishMeal(meal) {
  if (LANG !== "en" || meal.custom || typeof MEALS_EN === "undefined") return null;
  const original = meal.key || meal.name;          // an edited meal remembers its original name in `key`
  return meal.name === original ? MEALS_EN[original] || null : null;
}

function mealName(meal) {
  const english = englishMeal(meal);
  return english ? english.name : meal.name;
}

// Ingredients and steps. A recipe the family changed stays as they wrote it.
function mealRecipe(meal) {
  const english = meal.edited ? null : englishMeal(meal);
  return english ? { ingredients: english.ingredients, steps: english.steps } : meal.recipe;
}

// The same for a name alone (the food log and the weekly plan remember only names).
function mealNameOf(name) {
  const meal = MEALS.find(m => m.name === name);
  return meal ? mealName(meal) : name;
}

// ---------- Texts written directly in index.html ----------
//
//   data-t        the whole text of the element is translated
//   data-t-icon   a symbol, a space, then the text: only the text is translated
//   title="…" and placeholder="…" are translated everywhere
function translatePage() {
  document.documentElement.lang = LANG;
  document.querySelectorAll("#lang button").forEach(button => {
    button.classList.toggle("active", button.dataset.lang === LANG);
    button.addEventListener("click", () => { if (button.dataset.lang !== LANG) setLanguage(button.dataset.lang); });
  });
  if (LANG !== "en") return;
  document.querySelectorAll("[data-t]").forEach(el => { el.textContent = t(el.textContent.trim()); });
  document.querySelectorAll("[data-t-icon]").forEach(el => {
    const [icon, ...words] = el.textContent.trim().split(" ");
    el.textContent = icon + " " + t(words.join(" "));
  });
  document.querySelectorAll("[title]").forEach(el => { el.title = t(el.title); });
  document.querySelectorAll("[placeholder]").forEach(el => { el.placeholder = t(el.placeholder); });
}

// The scripts sit at the end of the page, so the whole page is already there.
translatePage();

// ---------- Our own icons, drawn as SVG ----------

// "Take a photo and let the AI recognise it": a camera with sparkles.
const PHOTO_AI_ICON = `<svg class="icon" viewBox="0 0 34 28" aria-hidden="true">
  <path fill="currentColor" fill-rule="evenodd" d="M5 10h3l1.6-2.6h5.8L17 10h3a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3z
    M12.5 13a5 5 0 1 0 0 10a5 5 0 0 0 0-10z"/>
  <path fill="currentColor" d="M27 1Q27 7 33 7Q27 7 27 13Q27 7 21 7Q27 7 27 1z M29.5 14.5Q29.5 17.5 32.5 17.5Q29.5 17.5 29.5 20.5Q29.5 17.5 26.5 17.5Q29.5 17.5 29.5 14.5z"/>
</svg>`;

// Weekly plan (a grid) and chart (three bars): the same simple style as in the left menu.
const PLAN_ICON = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 3h5v5H3zM9.5 3h5v5h-5zM16 3h5v5h-5zM3 9.5h5v5H3zM9.5 9.5h5v5h-5zM16 9.5h5v5h-5zM3 16h5v5H3zM9.5 16h5v5h-5zM16 16h5v5h-5z"/></svg>`;
const CHART_ICON = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 13h4v8H3zM10 4h4v17h-4zM17 9h4v12h-4z"/></svg>`;
// Managing the meals: a fork and a knife with a cogwheel.
const ADMIN_ICON = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2 2v5.5a2.5 2.5 0 0 0 1.75 2.4V22h1.5V9.9A2.5 2.5 0 0 0 7 7.500V2H5.900v5H5.050V2h-1.100v5H3.100V2zM11 2C9.600 2.900 8.800 4.800 8.800 7.500V12h1.200v10h1.500V2z"/><circle cx="17.500" cy="16.500" r="4.400" fill="none" stroke="currentColor" stroke-width="2.400" stroke-dasharray="1.730 1.730"/><circle cx="17.500" cy="16.500" r="2.900" fill="none" stroke="currentColor" stroke-width="1.800"/></svg>`;

// The fridge: two doors with handles.
const FRIDGE_ICON = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM7 4v5h10V4zM7 11v9h10v-9zM8.500 5.500h1.500v2.500H8.500zM8.500 12.500h1.500v4H8.500z"/></svg>`;

// The shopping list: a trolley.
const CART_ICON = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M1.5 3h2.700a1 1 0 0 1 .970.760L5.750 6H21a1 1 0 0 1 .970 1.240l-1.750 7a1 1 0 0 1-.970.760H8.250l.300 1.200H19.500v2H7.770a1 1 0 0 1-.970-.760L3.420 5H1.500zM6.250 8l1.500 5h10.720l1.250-5zM9 19.500a1.750 1.750 0 1 0 0 3.500a1.750 1.750 0 0 0 0-3.500zM17.500 19.500a1.750 1.750 0 1 0 0 3.500a1.750 1.750 0 0 0 0-3.500z"/></svg>`;

// "Scan": a camera with a barcode in its lens ----------
const SCAN_ICON = `<svg class="icon" viewBox="0 0 32 26" aria-hidden="true">
  <path fill="currentColor" fill-rule="evenodd" d="M4 5h4.5l2-3h9l2 3H28a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z
    M18.5 6.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 0 0 0-17z M6.5 8a1.6 1.6 0 1 0 0 3.2a1.6 1.6 0 0 0 0-3.2z"/>
  <path fill="currentColor" d="M12.6 11.5h1.3v7h-1.3z M14.9 10h2v10h-2z M17.8 10h.9v10h-.9z M19.6 10h2v10h-2z M22.6 11.5h1.3v7h-1.3z"/>
</svg>`;

// Cooking: a pot with a lid and steam above it.
const COOK_ICON = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <path d="M4 11h16v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M2 11h20"/><path d="M4.500 14H2.800M19.500 14h1.700"/>
  <path d="M9 7.500c-.800-.900.800-1.600 0-2.500M12 7.500c-.800-.900.800-1.600 0-2.500M15 7.500c-.800-.900.800-1.600 0-2.500"/>
</svg>`;

// Put an icon into every element that asks for one: <span data-icon="plan"></span>
document.querySelectorAll("[data-icon]").forEach(el => {
  el.innerHTML = { plan: PLAN_ICON, chart: CHART_ICON, admin: ADMIN_ICON, fridge: FRIDGE_ICON, cart: CART_ICON, scan: SCAN_ICON, photo: PHOTO_AI_ICON, cook: COOK_ICON }[el.dataset.icon] || "";
});
