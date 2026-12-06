// meals.js — all the meals the app can suggest, for the whole day.
//
// Each meal is an "object" with these facts:
//   name       – what the meal is called
//   course     – part of the day: "breakfast", "soup", "main" (warm lunch),
//                "snack" or "dinner" (cold)
//   minutes    – roughly how long it takes to make
//   cuisine    – "cz" Czech, "eu" other European, "it" Italian, "es" Spanish, "fr" French,
//                "gr" Greek, "us" American, "in" Indian, "as" Asian
//   tags       – extra labels: "vegetarian" (we filter on it), "kids"
//   allergens  – things in the meal someone might need to avoid
//   emoji      – shown when there's no photo
//   image      – your own photo, e.g. "images/svickova.jpg" (leave "" for none)
//   wiki       – Wikipedia page to borrow a photo from, e.g. "en:Goulash"
//   photoQuery – (optional) English words to search a free photo (Unsplash), e.g. "lasagna".
//                Left out for very Czech dishes, where Wikipedia is more accurate.
//   nutrition  – ONE normal adult portion, roughly: kcal, protein, carbs, fat (grams)
//   recipe     – ingredients (for 4 portions) and steps
//
// The nutrition values are estimates for a typical home recipe, not lab values.
// To add your own meal, copy one block, paste it below, and change the values.

const SERVINGS = 4; // recipes are written for this many portions

const MEALS = [

  // ===================== SNÍDANĚ (breakfast) =====================

  { name: "Ovesná kaše s ovocem", course: "breakfast", minutes: 10, cuisine: "eu", tags: ["vegetarian", "kids"], allergens: ["gluten", "dairy"],
    emoji: "🥣", image: "", wiki: "en:Porridge", photoQuery: "oatmeal porridge berries", nutrition: { kcal: 380, protein: 13, carbs: 60, fat: 9 },
    recipe: {
      ingredients: ["200 g ovesných vloček", "800 ml mléka", "2 banány", "1 hrnek borůvek nebo jiného ovoce", "2 lžíce medu", "špetka skořice"],
      steps: ["Vločky zalij mlékem a přiveď k varu.", "Vař 3–5 minut za stálého míchání, dokud kaše nezhoustne.", "Přidej skořici a med.", "Nandej do misek a ozdob nakrájeným banánem a borůvkami."] } },

  { name: "Míchaná vejce s chlebem", course: "breakfast", minutes: 10, cuisine: "cz", tags: ["vegetarian", "kids"], allergens: ["egg", "gluten", "dairy"],
    emoji: "🍳", image: "", wiki: "en:Scrambled eggs", photoQuery: "scrambled eggs toast", nutrition: { kcal: 420, protein: 22, carbs: 32, fat: 22 },
    recipe: {
      ingredients: ["8 vajec", "2 lžíce másla", "1 cibule nebo pažitka", "sůl, pepř", "8 krajíců chleba", "rajčata na ozdobu"],
      steps: ["Na pánvi rozpusť máslo a krátce osmahni nakrájenou cibuli.", "Vejce rozklepni do misky, osol, opepři a rozšlehej.", "Vlij vejce na pánev a na mírném ohni pomalu míchej, dokud nezačnou tuhnout.", "Stáhni z ohně ještě vláčná, posyp pažitkou a podávej s chlebem a rajčaty."] } },

  { name: "Krupicová kaše s kakaem", course: "breakfast", minutes: 10, cuisine: "cz", tags: ["vegetarian", "kids"], allergens: ["gluten", "dairy"],
    emoji: "🥛", image: "", wiki: "en:Semolina pudding", photoQuery: "semolina porridge", nutrition: { kcal: 400, protein: 13, carbs: 62, fat: 11 },
    recipe: {
      ingredients: ["1 l mléka", "100 g dětské krupice", "2 lžíce cukru", "špetka soli", "2 lžíce kakaa smíchaného s cukrem", "40 g másla"],
      steps: ["Mléko s cukrem a solí přiveď k varu.", "Za stálého míchání postupně sypej krupici.", "Vař na mírném ohni asi 3 minuty, dokud nezhoustne.", "Nandej do talířů, navrch dej kousek másla a posyp kakaem."] } },

  { name: "Jogurt s granolou a ovocem", course: "breakfast", minutes: 5, cuisine: "eu", tags: ["vegetarian", "kids"], allergens: ["dairy", "gluten", "nuts"],
    emoji: "🍓", image: "", wiki: "en:Granola", photoQuery: "yogurt granola fruit bowl", nutrition: { kcal: 350, protein: 15, carbs: 45, fat: 12 },
    recipe: {
      ingredients: ["800 g bílého jogurtu", "200 g granoly", "2 hrnky ovoce (jahody, borůvky, banán)", "2 lžíce medu"],
      steps: ["Ovoce omyj a větší kusy nakrájej.", "Do sklenic nebo misek dej vrstvu jogurtu.", "Přidej granolu a ovoce, opakuj vrstvy.", "Navrch pokapej medem."] } },

  { name: "Lívance s borůvkami", course: "breakfast", minutes: 25, cuisine: "cz", tags: ["vegetarian", "kids"], allergens: ["gluten", "egg", "dairy"],
    emoji: "🥞", image: "", wiki: "en:Pancake", photoQuery: "blueberry pancakes", nutrition: { kcal: 450, protein: 14, carbs: 65, fat: 14 },
    recipe: {
      ingredients: ["250 g polohrubé mouky", "400 ml mléka", "2 vejce", "2 lžíce cukru", "1 prášek do pečiva", "olej na smažení", "borůvky, tvaroh nebo marmeláda"],
      steps: ["Smíchej mouku, cukr a prášek do pečiva.", "Přidej mléko a vejce a vyšlehej husté hladké těsto.", "Na lívanečníku nebo pánvi s trochou oleje peč malé lívance z obou stran dozlatova.", "Podávej s borůvkami, tvarohem nebo marmeládou."] } },

  { name: "Omeleta se sýrem a zeleninou", course: "breakfast", minutes: 15, cuisine: "eu", tags: ["vegetarian"], allergens: ["egg", "dairy"],
    emoji: "🧀", image: "", wiki: "en:Omelette", photoQuery: "vegetable omelette", nutrition: { kcal: 380, protein: 24, carbs: 6, fat: 28 },
    recipe: {
      ingredients: ["8 vajec", "100 g strouhaného sýra", "1 paprika", "2 rajčata", "hrst špenátu", "máslo, sůl, pepř"],
      steps: ["Zeleninu nakrájej na malé kousky.", "Vejce rozšlehej se solí a pepřem.", "Na pánvi s máslem krátce opeč zeleninu, zalij vejci.", "Když omeleta zespodu ztuhne, posyp sýrem, přelož napůl a podávej."] } },

  { name: "Chléb s avokádem a vejcem", course: "breakfast", minutes: 15, cuisine: "eu", tags: ["vegetarian"], allergens: ["gluten", "egg"],
    emoji: "🥑", image: "", wiki: "en:Avocado toast", photoQuery: "avocado toast egg", nutrition: { kcal: 420, protein: 16, carbs: 35, fat: 24 },
    recipe: {
      ingredients: ["8 krajíců kváskového chleba", "2 zralá avokáda", "4 vejce", "citronová šťáva", "sůl, pepř, chilli vločky"],
      steps: ["Vejce uvař natvrdo (9 minut) nebo připrav volská oka.", "Avokádo rozmačkej vidličkou s citronem, solí a pepřem.", "Chléb opeč v toustovači.", "Namaž avokádem, přidej nakrájené vejce a posyp chilli."] } },

  { name: "Pečivo s máslem, šunkou a sýrem", course: "breakfast", minutes: 5, cuisine: "cz", tags: ["kids"], allergens: ["gluten", "dairy"],
    emoji: "🥐", image: "", wiki: "en:Rohlík", photoQuery: "ham cheese sandwich breakfast", nutrition: { kcal: 420, protein: 20, carbs: 42, fat: 18 },
    recipe: {
      ingredients: ["8 rohlíků nebo housek", "máslo", "200 g šunky", "200 g eidamu", "okurka, rajče, paprika"],
      steps: ["Pečivo podélně rozkroj a namaž máslem.", "Oblož šunkou a sýrem.", "Přidej nakrájenou zeleninu.", "Podávej s čajem nebo kakaem."] } },

  // ===================== POLÉVKY (soups for lunch) =====================

  { name: "Kulajda", course: "soup", minutes: 40, cuisine: "cz", tags: ["vegetarian"], allergens: ["dairy", "egg", "gluten"],
    emoji: "🍄", image: "", wiki: "en:Kulajda", nutrition: { kcal: 280, protein: 10, carbs: 22, fat: 17 },
    recipe: {
      ingredients: ["4 brambory", "hrst sušených hub nebo 200 g čerstvých", "250 ml smetany ke šlehání", "2 lžíce hladké mouky", "4 vejce", "kopr, ocet, kmín, sůl"],
      steps: ["Brambory nakrájej na kostky a vař v 1,2 l osolené vody s kmínem a houbami asi 15 minut.", "Smetanu rozmíchej s moukou a vlij do polévky, povař 5 minut.", "Dochuť octem a solí, přidej nasekaný kopr.", "Vejce zastřel ve vroucí vodě s octem (3 minuty) a dej do talířů, zalij polévkou."] } },

  { name: "Bramborová polévka (bramboračka)", course: "soup", minutes: 45, cuisine: "cz", tags: ["vegetarian"], allergens: ["gluten"],
    emoji: "🥣", image: "", wiki: "cs:Bramboračka", nutrition: { kcal: 220, protein: 5, carbs: 32, fat: 8 },
    recipe: {
      ingredients: ["5 brambor", "1 mrkev, 1 petržel, kousek celeru", "1 cibule", "hrst sušených hub", "2 lžíce hladké mouky a 2 lžíce oleje", "majoránka, česnek, kmín, sůl"],
      steps: ["Na oleji osmahni cibuli, přidej mouku a udělej světlou jíšku.", "Zalij 1,5 l vody, rozšlehej a přidej nakrájenou zeleninu, brambory a houby.", "Vař asi 25 minut doměkka.", "Dochuť prolisovaným česnekem, majoránkou, kmínem a solí."] } },

  { name: "Hovězí vývar s nudlemi", course: "soup", minutes: 150, cuisine: "cz", tags: ["kids"], allergens: ["gluten", "egg"],
    emoji: "🍜", image: "", wiki: "en:Chicken soup", photoQuery: "beef noodle soup broth", nutrition: { kcal: 180, protein: 14, carbs: 18, fat: 6 },
    recipe: {
      ingredients: ["500 g hovězího masa s kostí", "2 mrkve, 1 petržel, kousek celeru", "1 cibule (opečená napůl)", "pepř celý, nové koření, bobkový list", "150 g polévkových nudlí", "petrželka, sůl"],
      steps: ["Maso a kosti dej do 2,5 l studené vody a pomalu přiveď k varu, sbírej pěnu.", "Přidej opečenou cibuli a koření, táhni na mírném ohni 2 hodiny.", "Posledních 20 minut vař se zeleninou.", "Nudle uvař zvlášť. Do talíře dej nudle, nakrájené maso a zeleninu, zalij vývarem a posyp petrželkou."] } },

  { name: "Česnečka", course: "soup", minutes: 25, cuisine: "cz", tags: ["vegetarian"], allergens: ["gluten", "dairy"],
    emoji: "🧄", image: "", wiki: "en:Garlic soup", photoQuery: "garlic soup", nutrition: { kcal: 260, protein: 9, carbs: 30, fat: 12 },
    recipe: {
      ingredients: ["4 brambory", "6 stroužků česneku", "1,2 l zeleninového vývaru", "kmín, majoránka, sůl", "4 krajíce chleba na krutony", "100 g strouhaného sýra"],
      steps: ["Brambory nakrájej na kostičky a uvař ve vývaru s kmínem doměkka (15 minut).", "Stáhni z ohně a přidej prolisovaný česnek a majoránku. Už nevař.", "Chléb nakrájej na kostičky a opeč na pánvi do křupava.", "Do talíře dej krutony a sýr, zalij polévkou."] } },

  { name: "Hrachová polévka", course: "soup", minutes: 60, cuisine: "cz", tags: ["vegetarian"], allergens: ["gluten"],
    emoji: "🫛", image: "", wiki: "en:Pea soup", photoQuery: "pea soup", nutrition: { kcal: 300, protein: 16, carbs: 45, fat: 6 },
    recipe: {
      ingredients: ["300 g půleného hrachu (namočit přes noc)", "1 cibule", "1 mrkev", "2 stroužky česneku", "majoránka, sůl, pepř", "krutony z chleba"],
      steps: ["Namočený hrách sceď a vař v 1,5 l vody asi 40 minut doměkka.", "Přidej nakrájenou mrkev a osmaženou cibuli, vař dalších 10 minut.", "Polévku rozmixuj dohladka.", "Dochuť česnekem, majoránkou, solí a pepřem. Podávej s krutony."] } },

  { name: "Rajčatová polévka", course: "soup", minutes: 30, cuisine: "eu", tags: ["vegetarian", "kids"], allergens: ["dairy"],
    emoji: "🍅", image: "", wiki: "en:Tomato soup", photoQuery: "tomato soup", nutrition: { kcal: 180, protein: 4, carbs: 18, fat: 10 },
    recipe: {
      ingredients: ["800 g rajčat z konzervy", "1 cibule", "2 stroužky česneku", "500 ml zeleninového vývaru", "100 ml smetany", "bazalka, cukr, sůl, olivový olej"],
      steps: ["Na olivovém oleji osmahni cibuli a česnek.", "Přidej rajčata a vývar, vař 15 minut.", "Rozmixuj, dochuť solí a špetkou cukru.", "Vmíchej smetanu a podávej s bazalkou."] } },

  { name: "Gulášová polévka", course: "soup", minutes: 75, cuisine: "cz", tags: [], allergens: [],
    emoji: "🌶️", image: "", wiki: "en:Goulash", photoQuery: "goulash soup", nutrition: { kcal: 320, protein: 20, carbs: 25, fat: 15 },
    recipe: {
      ingredients: ["300 g hovězí plece", "3 cibule", "4 brambory", "2 lžíce sladké papriky", "1 lžíce rajčatového protlaku", "kmín, majoránka, česnek, sůl, olej"],
      steps: ["Na oleji osmahni nadrobno nakrájenou cibuli dozlatova.", "Přidej maso na kostičky, opeč, zasyp paprikou a přidej protlak.", "Zalij 1,5 l vody a vař 45 minut.", "Přidej brambory na kostky a vař dalších 20 minut. Dochuť česnekem, majoránkou a solí."] } },

  { name: "Minestrone", course: "soup", minutes: 40, cuisine: "it", tags: ["vegetarian"], allergens: ["gluten"],
    emoji: "🥕", image: "", wiki: "en:Minestrone", photoQuery: "minestrone soup", nutrition: { kcal: 230, protein: 9, carbs: 35, fat: 6 },
    recipe: {
      ingredients: ["1 cibule, 2 mrkve, 1 cuketa, 2 řapíky celeru", "400 g rajčat z konzervy", "1 konzerva bílých fazolí", "80 g drobných těstovin", "1,2 l zeleninového vývaru", "olivový olej, bazalka, parmazán"],
      steps: ["Na olivovém oleji osmahni cibuli, mrkev a celer.", "Přidej cuketu, rajčata a vývar, vař 15 minut.", "Přidej fazole a těstoviny a vař, dokud nejsou těstoviny měkké.", "Podávej s bazalkou a parmazánem."] } },

  // ===================== OBĚDY: teplá jídla (warm main dishes) =====================

  { name: "Svíčková na smetaně s knedlíkem", course: "main", minutes: 180, cuisine: "cz", tags: [], allergens: ["gluten", "dairy", "egg"],
    emoji: "🥩", image: "", wiki: "en:Svíčková", nutrition: { kcal: 750, protein: 38, carbs: 70, fat: 33 },
    recipe: {
      ingredients: ["800 g hovězí svíčkové nebo zadního", "100 g slaniny", "2 mrkve, 1 petržel, 1/2 celeru, 1 cibule", "250 ml smetany ke šlehání", "nové koření, pepř, bobkový list, ocet, cukr, citron", "houskový knedlík, brusinky"],
      steps: ["Maso prošpikuj slaninou, osol a opeč ze všech stran.", "Zeleninu nakrájej a opeč, přidej koření, maso a zalij vodou.", "Duš pod pokličkou v troubě na 160 °C asi 2,5 hodiny.", "Maso vyndej, zeleninu rozmixuj se smetanou. Dochuť octem, cukrem a citronem.", "Podávej s nakrájeným masem, knedlíkem, citronem a brusinkami."] } },

  { name: "Vepřo knedlo zelo", course: "main", minutes: 150, cuisine: "cz", tags: [], allergens: ["gluten", "egg"],
    emoji: "🍖", image: "", wiki: "en:Vepřo knedlo zelo", nutrition: { kcal: 850, protein: 40, carbs: 85, fat: 38 },
    recipe: {
      ingredients: ["1 kg vepřové plece", "2 cibule", "kmín, sůl, česnek", "1 kg kysaného zelí", "cukr, ocet", "houskový nebo bramborový knedlík"],
      steps: ["Maso potři solí, česnekem a kmínem.", "Dej na plech na nakrájenou cibuli, podlij vodou a peč 2 hodiny na 170 °C, občas přelij výpekem.", "Zelí duš s cibulkou a trochou vody 30 minut, dochuť cukrem a octem.", "Podávej maso s knedlíkem, zelím a výpekem."] } },

  { name: "Guláš s chlebem", course: "main", minutes: 120, cuisine: "cz", tags: [], allergens: ["gluten"],
    emoji: "🍲", image: "", wiki: "en:Goulash", photoQuery: "beef goulash stew", nutrition: { kcal: 620, protein: 38, carbs: 45, fat: 30 },
    recipe: {
      ingredients: ["800 g hovězí kližky", "4 cibule", "3 lžíce sladké papriky", "2 lžíce rajčatového protlaku", "kmín, majoránka, česnek, sůl, sádlo", "chléb nebo knedlík"],
      steps: ["Na sádle dlouze osmahni nakrájenou cibuli dozlatova.", "Přidej maso na kostky a opeč ze všech stran.", "Zasyp paprikou, přidej protlak a kmín, podlij vodou.", "Duš 1,5–2 hodiny doměkka, občas podlij.", "Dochuť česnekem, majoránkou a solí. Podávej s chlebem."] } },

  { name: "Kuřecí řízek s bramborovou kaší", course: "main", minutes: 40, cuisine: "cz", tags: ["kids"], allergens: ["gluten", "egg", "dairy"],
    emoji: "🍗", image: "", wiki: "en:Schnitzel", photoQuery: "chicken schnitzel mashed potatoes", nutrition: { kcal: 720, protein: 42, carbs: 60, fat: 32 },
    recipe: {
      ingredients: ["4 kuřecí prsa", "mouka, 2 vejce, strouhanka", "1 kg brambor", "200 ml mléka a 50 g másla", "olej na smažení", "sůl, citron"],
      steps: ["Prsa rozkroj na plátky, naklepej a osol.", "Obal v mouce, rozšlehaném vejci a strouhance.", "Smaž na oleji z obou stran dozlatova (asi 4 minuty z každé strany).", "Brambory uvař v osolené vodě, sceď, rozmačkej s teplým mlékem a máslem.", "Podávej s citronem a okurkovým salátem."] } },

  { name: "Smažený sýr s hranolky", course: "main", minutes: 25, cuisine: "cz", tags: ["vegetarian", "kids"], allergens: ["gluten", "egg", "dairy"],
    emoji: "🧀", image: "", wiki: "en:Smažený sýr", nutrition: { kcal: 900, protein: 32, carbs: 75, fat: 52 },
    recipe: {
      ingredients: ["4 plátky eidamu (1,5 cm silné)", "mouka, 2 vejce, strouhanka", "800 g mražených hranolků", "olej na smažení", "tatarská omáčka"],
      steps: ["Sýr obal v mouce, vejci a strouhance. Pro jistotu obal ještě jednou ve vejci a strouhance.", "Hranolky upeč v troubě podle návodu.", "Sýr smaž v rozpáleném oleji krátce z obou stran dozlatova.", "Podávej s hranolky a tatarskou omáčkou."] } },

  { name: "Rajská omáčka s těstovinami", course: "main", minutes: 45, cuisine: "cz", tags: ["kids"], allergens: ["gluten", "dairy"],
    emoji: "🍝", image: "", wiki: "en:Tomato sauce", photoQuery: "pasta bolognese tomato sauce", nutrition: { kcal: 680, protein: 35, carbs: 85, fat: 20 },
    recipe: {
      ingredients: ["500 g mletého hovězího masa", "1 cibule", "400 g rajčatového protlaku", "2 lžíce mouky", "cukr, sůl, nové koření, bobkový list", "500 g těstovin"],
      steps: ["Na oleji osmahni cibuli a mleté maso.", "Přidej protlak, koření a 800 ml vody, vař 20 minut.", "Mouku rozmíchej ve studené vodě a vlij do omáčky, povař 5 minut.", "Dochuť cukrem a solí. Podávej s uvařenými těstovinami."] } },

  { name: "Koprovka s vejcem a bramborem", course: "main", minutes: 35, cuisine: "cz", tags: ["vegetarian"], allergens: ["dairy", "egg", "gluten"],
    emoji: "🌿", image: "", wiki: "en:Dill sauce", nutrition: { kcal: 480, protein: 18, carbs: 52, fat: 22 },
    recipe: {
      ingredients: ["500 ml mléka", "200 ml smetany", "2 lžíce hladké mouky", "velký svazek kopru", "8 vajec", "1 kg brambor, ocet, cukr, sůl"],
      steps: ["Brambory a vejce (natvrdo, 9 minut) uvař.", "Mouku rozmíchej ve studeném mléce, přiveď k varu a vař 5 minut.", "Přidej smetanu a nasekaný kopr, dochuť octem, cukrem a solí.", "Podávej s rozpůlenými vejci a brambory."] } },

  { name: "Čočka na kyselo s vejcem", course: "main", minutes: 40, cuisine: "cz", tags: ["vegetarian"], allergens: ["egg"],
    emoji: "🫘", image: "", wiki: "en:Lentil", photoQuery: "lentil stew egg", nutrition: { kcal: 520, protein: 28, carbs: 62, fat: 16 },
    recipe: {
      ingredients: ["400 g hnědé čočky", "1 cibule", "2 lžíce mouky", "ocet, cukr, sůl, bobkový list", "4 vejce", "sterilované okurky, chléb"],
      steps: ["Čočku propláchni a vař s bobkovým listem 25–30 minut doměkka.", "Na oleji osmahni cibuli, přidej mouku a udělej jíšku.", "Jíšku vmíchej do čočky a povař 5 minut.", "Dochuť octem, cukrem a solí. Podávej s volským okem a okurkou."] } },

  { name: "Bramboráky", course: "main", minutes: 35, cuisine: "cz", tags: ["vegetarian", "kids"], allergens: ["gluten", "egg"],
    emoji: "🥔", image: "", wiki: "en:Potato pancake", photoQuery: "potato pancakes", nutrition: { kcal: 560, protein: 12, carbs: 60, fat: 30 },
    recipe: {
      ingredients: ["1 kg brambor", "2 vejce", "4 lžíce hladké mouky", "4 stroužky česneku", "majoránka, kmín, sůl, pepř", "sádlo nebo olej na smažení"],
      steps: ["Brambory nastrouhej najemno a vymačkej z nich vodu.", "Přidej vejce, mouku, česnek a koření, promíchej.", "Na rozpáleném tuku tvoř tenké placky a smaž z obou stran dozlatova.", "Podávej teplé, třeba s kysaným zelím."] } },

  { name: "Ovocné knedlíky", course: "main", minutes: 50, cuisine: "cz", tags: ["vegetarian", "kids"], allergens: ["gluten", "dairy", "egg"],
    emoji: "🍑", image: "", wiki: "en:Fruit dumpling", nutrition: { kcal: 650, protein: 18, carbs: 105, fat: 18 },
    recipe: {
      ingredients: ["250 g tvarohu", "250 g polohrubé mouky", "1 vejce", "špetka soli", "ovoce (meruňky, jahody, švestky)", "rozpuštěné máslo, cukr, strouhaný tvaroh"],
      steps: ["Z tvarohu, mouky, vejce a soli vypracuj vláčné těsto.", "Těsto rozděl na kousky, do každého zabal ovoce a vytvaruj kuličku.", "Vař v osolené vroucí vodě asi 8 minut.", "Podávej s rozpuštěným máslem, cukrem a tvarohem."] } },

  { name: "Kuře na paprice s těstovinami", course: "main", minutes: 50, cuisine: "cz", tags: ["kids"], allergens: ["gluten", "dairy"],
    emoji: "🍗", image: "", wiki: "en:Chicken paprikash", photoQuery: "chicken paprikash", nutrition: { kcal: 690, protein: 42, carbs: 75, fat: 22 },
    recipe: {
      ingredients: ["800 g kuřecích stehen bez kosti", "2 cibule", "2 lžíce sladké papriky", "250 ml zakysané smetany", "1 lžíce mouky", "500 g těstovin nebo halušek"],
      steps: ["Na oleji osmahni cibuli, přidej kuře a opeč.", "Zasyp paprikou, podlij 300 ml vody a duš 30 minut.", "Smetanu rozmíchej s moukou a vmíchej do omáčky, povař 3 minuty.", "Podávej s uvařenými těstovinami."] } },

  { name: "Pečené kuře s rýží", course: "main", minutes: 90, cuisine: "cz", tags: ["kids"], allergens: [],
    emoji: "🐔", image: "", wiki: "en:Roast chicken", photoQuery: "roast chicken rice", nutrition: { kcal: 640, protein: 45, carbs: 60, fat: 22 },
    recipe: {
      ingredients: ["1 celé kuře (asi 1,4 kg)", "50 g másla", "kmín, sůl, sladká paprika", "300 g rýže", "kompot nebo okurkový salát"],
      steps: ["Kuře omyj, osuš a potři solí, kmínem, paprikou a máslem.", "Peč v pekáči na 200 °C asi 75 minut, občas přelij výpekem.", "Rýži uvař podle návodu.", "Kuře naporcuj a podávej s rýží a výpekem."] } },

  { name: "Segedínský guláš s knedlíkem", course: "main", minutes: 120, cuisine: "cz", tags: [], allergens: ["gluten", "dairy", "egg"],
    emoji: "🥘", image: "", wiki: "en:Székely goulash", nutrition: { kcal: 700, protein: 35, carbs: 60, fat: 35 },
    recipe: {
      ingredients: ["700 g vepřové plece", "2 cibule", "500 g kysaného zelí", "2 lžíce sladké papriky", "250 ml smetany, 2 lžíce mouky", "kmín, sůl, houskový knedlík"],
      steps: ["Osmahni cibuli, přidej maso na kostky a opeč.", "Zasyp paprikou a kmínem, podlij vodou a duš 1 hodinu.", "Přidej propláchnuté zelí a duš dalších 30 minut.", "Smetanu s moukou vmíchej do guláše a povař. Podávej s knedlíkem."] } },

  { name: "Šunkofleky", course: "main", minutes: 45, cuisine: "cz", tags: ["kids"], allergens: ["gluten", "egg", "dairy"],
    emoji: "🧆", image: "", wiki: "cs:Šunkofleky", nutrition: { kcal: 650, protein: 30, carbs: 70, fat: 26 },
    recipe: {
      ingredients: ["400 g fleků (čtverečkových těstovin)", "300 g šunky", "1 cibule", "3 vejce", "200 ml mléka", "máslo, sůl, pepř, sterilované okurky"],
      steps: ["Těstoviny uvař a sceď.", "Na másle osmahni cibuli, smíchej s těstovinami a nakrájenou šunkou.", "Dej do vymazaného pekáčku a zalij vejci rozšlehanými s mlékem a solí.", "Peč na 180 °C asi 25 minut dozlatova. Podávej s okurkou."] } },

  { name: "Špagety carbonara", course: "main", minutes: 20, cuisine: "it", tags: ["kids"], allergens: ["gluten", "egg", "dairy"],
    emoji: "🍝", image: "", wiki: "en:Carbonara", photoQuery: "spaghetti carbonara", nutrition: { kcal: 700, protein: 28, carbs: 80, fat: 28 },
    recipe: {
      ingredients: ["400 g špaget", "150 g slaniny nebo guanciale", "3 vejce + 1 žloutek", "80 g parmazánu nebo pecorina", "černý pepř, sůl"],
      steps: ["Špagety uvař v osolené vodě al dente, schovej hrnek vody z těstovin.", "Slaninu nakrájej a opeč dokřupava.", "Vejce rozšlehej se sýrem a pepřem.", "Stáhni pánev z ohně, přidej špagety, vejce a trochu vody z těstovin a rychle míchej do krémova. Vejce nesmí srazit."] } },

  { name: "Rizoto s houbami", course: "main", minutes: 35, cuisine: "it", tags: ["vegetarian"], allergens: ["dairy"],
    emoji: "🍚", image: "", wiki: "en:Risotto", photoQuery: "mushroom risotto", nutrition: { kcal: 550, protein: 14, carbs: 80, fat: 18 },
    recipe: {
      ingredients: ["300 g rýže arborio", "300 g žampionů", "1 cibule", "1,2 l horkého zeleninového vývaru", "50 g másla, 60 g parmazánu", "sůl, pepř, petrželka"],
      steps: ["Na másle osmahni cibuli a nakrájené houby.", "Přidej rýži a krátce ji orestuj.", "Postupně přilévej horký vývar po naběračkách a míchej asi 18 minut.", "Vmíchej máslo a parmazán, dochuť a posyp petrželkou."] } },

  { name: "Losos s bramborem a brokolicí", course: "main", minutes: 30, cuisine: "eu", tags: [], allergens: ["fish"],
    emoji: "🐟", image: "", wiki: "en:Salmon as food", photoQuery: "salmon potatoes broccoli", nutrition: { kcal: 560, protein: 36, carbs: 45, fat: 24 },
    recipe: {
      ingredients: ["4 filety lososa", "800 g brambor", "1 brokolice", "citron, olivový olej", "sůl, pepř, kopr"],
      steps: ["Brambory uvař v osolené vodě.", "Lososa osol, opepři a peč kůží dolů na pánvi 4 minuty, otoč a dopeč 2 minuty.", "Brokolici uvař v páře nebo vodě 4 minuty.", "Podávej s citronem a koprem."] } },

  { name: "Lasagne", course: "main", minutes: 75, cuisine: "it", tags: ["kids"], allergens: ["gluten", "dairy", "egg"],
    emoji: "🍝", image: "", wiki: "en:Lasagne", photoQuery: "lasagna", nutrition: { kcal: 680, protein: 34, carbs: 55, fat: 34 },
    recipe: {
      ingredients: ["250 g lasagní", "500 g mletého masa", "700 g rajčatové passaty", "1 cibule, 2 stroužky česneku", "bešamel: 50 g másla, 50 g mouky, 600 ml mléka", "150 g mozzarelly nebo parmazánu"],
      steps: ["Osmahni cibuli, česnek a maso, přidej passatu a vař 20 minut.", "Bešamel: na másle osmahni mouku, zalij mlékem a za stálého míchání vař do zhoustnutí.", "Do pekáčku vrstvi omáčku, pláty, bešamel. Navrch dej sýr.", "Peč na 180 °C asi 40 minut."] } },

  { name: "Španělská tortilla (bramborová omeleta)", course: "main", minutes: 30, cuisine: "es", tags: ["vegetarian", "kids"], allergens: ["egg"],
    emoji: "🍳", image: "", wiki: "en:Spanish omelette", photoQuery: "spanish tortilla", nutrition: { kcal: 450, protein: 18, carbs: 35, fat: 26 },
    recipe: {
      ingredients: ["600 g brambor", "1 cibule", "6 vajec", "olivový olej", "sůl", "zeleninový salát"],
      steps: ["Brambory a cibuli nakrájej na tenké plátky a pomalu je duš na oleji 15 minut doměkka.", "Vejce rozšlehej se solí a smíchej s brambory.", "Vlij na pánev a peč na mírném ohni 6 minut.", "Pomocí talíře obrať a dopeč z druhé strany. Podávej se salátem."] } },

  { name: "Francouzská quiche se špenátem", course: "main", minutes: 50, cuisine: "fr", tags: ["vegetarian"], allergens: ["gluten", "egg", "dairy"],
    emoji: "🥧", image: "", wiki: "en:Quiche", photoQuery: "spinach quiche", nutrition: { kcal: 520, protein: 18, carbs: 32, fat: 36 },
    recipe: {
      ingredients: ["1 balení listového nebo křehkého těsta", "300 g špenátu", "3 vejce", "200 ml smetany", "100 g sýra (gouda nebo feta)", "česnek, sůl, muškátový oříšek"],
      steps: ["Těstem vylož koláčovou formu.", "Špenát krátce podus s česnekem.", "Vejce rozšlehej se smetanou, sýrem a kořením, přidej špenát.", "Nalij na těsto a peč na 180 °C asi 35 minut."] } },

  { name: "Palačinky s tvarohem", course: "main", minutes: 25, cuisine: "cz", tags: ["vegetarian", "kids"], allergens: ["gluten", "egg", "dairy"],
    emoji: "🥞", image: "", wiki: "en:Palačinka", photoQuery: "crepes", nutrition: { kcal: 560, protein: 24, carbs: 70, fat: 20 },
    recipe: {
      ingredients: ["200 g hladké mouky", "500 ml mléka", "2 vejce", "špetka soli", "250 g tvarohu, 2 lžíce cukru, vanilkový cukr", "ovoce, olej"],
      steps: ["Z mouky, mléka, vajec a soli vyšlehej řídké těsto. Nech 10 minut odpočinout.", "Na rozpálené pánvi s kapkou oleje peč tenké palačinky z obou stran.", "Tvaroh smíchej s cukrem a vanilkou.", "Palačinky naplň tvarohem, zaroluj a ozdob ovocem."] } },

  // ===================== SVAČINY (cold snacks) =====================

  { name: "Chlebíčky se šunkou a vajíčkem", course: "snack", minutes: 15, cuisine: "cz", tags: ["kids"], allergens: ["gluten", "egg"],
    emoji: "🥪", image: "", wiki: "en:Chlebíček", nutrition: { kcal: 320, protein: 14, carbs: 28, fat: 17 },
    recipe: {
      ingredients: ["1 veka", "200 g bramborového salátu nebo pomazánkového másla", "150 g šunky", "4 vejce natvrdo", "okurka, rajče, paprika"],
      steps: ["Veku nakrájej šikmo na plátky.", "Namaž salátem nebo pomazánkovým máslem.", "Oblož šunkou, vejcem a zeleninou.", "Nech chvilku vychladit v lednici."] } },

  { name: "Rohlík s pomazánkou a zeleninou", course: "snack", minutes: 5, cuisine: "cz", tags: ["vegetarian", "kids"], allergens: ["gluten", "dairy"],
    emoji: "🥖", image: "", wiki: "en:Rohlík", photoQuery: "bread roll spread vegetables", nutrition: { kcal: 280, protein: 10, carbs: 36, fat: 10 },
    recipe: {
      ingredients: ["4 rohlíky", "150 g žervé nebo pomazánkového másla", "pažitka", "okurka, ředkvičky, paprika"],
      steps: ["Rohlíky podélně rozkroj.", "Pomazánku smíchej s nasekanou pažitkou.", "Namaž rohlíky.", "Přidej nakrájenou zeleninu."] } },

  { name: "Hummus se zeleninou a krekry", course: "snack", minutes: 10, cuisine: "eu", tags: ["vegetarian", "kids"], allergens: ["gluten", "sesame"],
    emoji: "🫓", image: "", wiki: "en:Hummus", photoQuery: "hummus vegetables", nutrition: { kcal: 260, protein: 9, carbs: 28, fat: 13 },
    recipe: {
      ingredients: ["1 konzerva cizrny", "2 lžíce tahini", "1 stroužek česneku", "šťáva z 1/2 citronu", "olivový olej, sůl, kmín", "mrkev, okurka, paprika, krekry"],
      steps: ["Cizrnu sceď (trochu vody schovej).", "Rozmixuj cizrnu s tahini, česnekem, citronem, solí a kmínem.", "Podle potřeby přidej vodu z cizrny, ať je krém hladký.", "Zakápni olejem a podávej se zeleninou na proužky a krekry."] } },

  { name: "Tvaroh s ovocem", course: "snack", minutes: 5, cuisine: "cz", tags: ["vegetarian", "kids"], allergens: ["dairy"],
    emoji: "🍓", image: "", wiki: "en:Quark (dairy product)", photoQuery: "quark cheese fruit bowl", nutrition: { kcal: 220, protein: 18, carbs: 24, fat: 5 },
    recipe: {
      ingredients: ["500 g měkkého tvarohu", "4 lžíce bílého jogurtu", "2 lžíce medu", "2 hrnky ovoce"],
      steps: ["Tvaroh vyšlehej s jogurtem a medem do krému.", "Ovoce omyj a nakrájej.", "Nandej do misek a navrch dej ovoce."] } },

  { name: "Jablko s arašídovým máslem", course: "snack", minutes: 5, cuisine: "us", tags: ["vegetarian", "kids"], allergens: ["nuts"],
    emoji: "🍎", image: "", wiki: "en:Peanut butter", photoQuery: "apple slices peanut butter", nutrition: { kcal: 250, protein: 7, carbs: 25, fat: 15 },
    recipe: {
      ingredients: ["4 jablka", "4 lžíce arašídového másla", "hrst ovesných vloček nebo rozinek"],
      steps: ["Jablka omyj, zbav jádřinců a nakrájej na měsíčky.", "Arašídové máslo dej do misky na namáčení.", "Posyp vločkami nebo rozinkami."] } },

  { name: "Sýr, krekry a hroznové víno", course: "snack", minutes: 5, cuisine: "eu", tags: ["vegetarian", "kids"], allergens: ["dairy", "gluten"],
    emoji: "🍇", image: "", wiki: "en:Cheese and crackers", photoQuery: "cheese crackers grapes", nutrition: { kcal: 300, protein: 12, carbs: 26, fat: 17 },
    recipe: {
      ingredients: ["200 g sýra (eidam, gouda)", "krekry", "hroznové víno"],
      steps: ["Sýr nakrájej na kostičky.", "Víno omyj a otrhej.", "Naservíruj na prkénko s krekry."] } },

  { name: "Ořechy a sušené ovoce", course: "snack", minutes: 2, cuisine: "eu", tags: ["vegetarian"], allergens: ["nuts"],
    emoji: "🥜", image: "", wiki: "en:Trail mix", photoQuery: "nuts dried fruit", nutrition: { kcal: 230, protein: 6, carbs: 20, fat: 15 },
    recipe: {
      ingredients: ["100 g vlašských ořechů nebo mandlí", "100 g sušených meruněk, brusinek nebo rozinek"],
      steps: ["Smíchej ořechy se sušeným ovocem.", "Rozděl do malých misek nebo sáčků, porce je asi hrst."] } },

  // ===================== VEČEŘE (cold dinners) =====================

  { name: "Bramborový salát s řízkem", course: "dinner", minutes: 40, cuisine: "cz", tags: ["kids"], allergens: ["gluten", "egg"],
    emoji: "🥗", image: "", wiki: "en:Potato salad", photoQuery: "potato salad schnitzel", nutrition: { kcal: 750, protein: 35, carbs: 55, fat: 42 },
    recipe: {
      ingredients: ["1 kg brambor uvařených ve slupce (den předem)", "3 sterilované okurky, 1 cibule, 1 mrkev", "3 vejce natvrdo", "4 lžíce majonézy, 2 lžíce hořčice", "4 řízky (už usmažené, vychladlé)", "sůl, pepř, nálev z okurek"],
      steps: ["Brambory oloupej a nakrájej na kostičky.", "Přidej nakrájené okurky, cibuli, uvařenou mrkev a vejce.", "Vmíchej majonézu, hořčici, trochu nálevu, sůl a pepř.", "Nech v lednici odležet. Podávej se studeným řízkem."] } },

  { name: "Řecký salát s pitou", course: "dinner", minutes: 10, cuisine: "gr", tags: ["vegetarian"], allergens: ["gluten", "dairy"],
    emoji: "🥗", image: "", wiki: "en:Greek salad", photoQuery: "greek salad", nutrition: { kcal: 420, protein: 13, carbs: 35, fat: 26 },
    recipe: {
      ingredients: ["4 rajčata", "1 okurka", "1 červená cibule, 1 paprika", "200 g fety", "olivy, olivový olej, oregano", "4 pity"],
      steps: ["Zeleninu nakrájej na větší kousky.", "Přidej olivy a fetu.", "Zakápni olivovým olejem a posyp oregánem.", "Podávej s pitou."] } },

  { name: "Těstovinový salát s tuňákem", course: "dinner", minutes: 15, cuisine: "it", tags: [], allergens: ["gluten", "fish"],
    emoji: "🐟", image: "", wiki: "en:Pasta salad", photoQuery: "tuna pasta salad", nutrition: { kcal: 520, protein: 28, carbs: 60, fat: 18 },
    recipe: {
      ingredients: ["300 g těstovin (vřetena)", "2 konzervy tuňáka", "1 kukuřice z konzervy", "cherry rajčata, okurka", "3 lžíce jogurtu, 1 lžíce majonézy", "citron, sůl, pepř"],
      steps: ["Těstoviny uvař a nech vychladnout.", "Smíchej s tuňákem, kukuřicí a nakrájenou zeleninou.", "Jogurt s majonézou a citronem použij jako dresink.", "Dochuť a podávej vychlazené."] } },

  { name: "Wrap s kuřetem a zeleninou", course: "dinner", minutes: 15, cuisine: "eu", tags: ["kids"], allergens: ["gluten", "dairy"],
    emoji: "🌯", image: "", wiki: "en:Wrap (food)", photoQuery: "chicken wrap", nutrition: { kcal: 480, protein: 30, carbs: 45, fat: 18 },
    recipe: {
      ingredients: ["4 tortilly", "2 pečená kuřecí prsa (třeba ze včerejška)", "ledový salát, rajče, okurka", "4 lžíce jogurtového dresinku", "strouhaný sýr"],
      steps: ["Kuře nakrájej na proužky.", "Tortillu potři dresinkem.", "Přidej salát, zeleninu, kuře a sýr.", "Pevně zaroluj a rozkroj napůl."] } },

  { name: "Utopenci s chlebem", course: "dinner", minutes: 10, cuisine: "cz", tags: [], allergens: ["gluten"],
    emoji: "🌭", image: "", wiki: "en:Utopenec", nutrition: { kcal: 520, protein: 20, carbs: 35, fat: 34 },
    recipe: {
      ingredients: ["4 utopence (koupené nebo domácí)", "1 cibule", "feferonky", "tmavý chléb"],
      steps: ["Utopence vyndej z nálevu a rozkroj.", "Přidej kroužky cibule a feferonky.", "Podávej s chlebem."] } },

  { name: "Obložený talíř", course: "dinner", minutes: 10, cuisine: "cz", tags: ["kids"], allergens: ["gluten", "dairy"],
    emoji: "🧀", image: "", wiki: "en:Cold cut", photoQuery: "cold cuts cheese platter", nutrition: { kcal: 520, protein: 28, carbs: 30, fat: 32 },
    recipe: {
      ingredients: ["200 g šunky nebo salámu", "200 g sýrů (eidam, hermelín)", "rajčata, okurka, paprika, ředkvičky", "chléb nebo pečivo", "máslo"],
      steps: ["Šunku a sýry nakrájej a srolkuj.", "Zeleninu nakrájej na plátky a proužky.", "Vše hezky rozlož na velký talíř.", "Podávej s chlebem a máslem."] } },

  { name: "Tvarohová pomazánka s pažitkou a chlebem", course: "dinner", minutes: 10, cuisine: "cz", tags: ["vegetarian", "kids"], allergens: ["dairy", "gluten"],
    emoji: "🍞", image: "", wiki: "en:Quark (dairy product)", photoQuery: "cream cheese bread chives", nutrition: { kcal: 380, protein: 20, carbs: 40, fat: 15 },
    recipe: {
      ingredients: ["250 g tvarohu", "50 g změklého másla", "1 malá cibule nebo pažitka", "sůl, pepř, sladká paprika", "chléb", "ředkvičky"],
      steps: ["Tvaroh utři s máslem.", "Přidej nasekanou cibuli nebo pažitku, sůl a pepř.", "Namaž na chléb a posyp paprikou.", "Podávej s ředkvičkami."] } },

  { name: "Caprese s bagetou", course: "dinner", minutes: 10, cuisine: "it", tags: ["vegetarian"], allergens: ["dairy", "gluten"],
    emoji: "🍅", image: "", wiki: "en:Caprese salad", photoQuery: "caprese salad", nutrition: { kcal: 450, protein: 18, carbs: 35, fat: 26 },
    recipe: {
      ingredients: ["4 velká rajčata", "250 g mozzarelly", "čerstvá bazalka", "olivový olej, balzamico", "sůl, pepř", "bageta"],
      steps: ["Rajčata a mozzarellu nakrájej na plátky.", "Střídavě je rozlož na talíř a proklád bazalkou.", "Zakápni olejem a balzamikem, osol a opepři.", "Podávej s bagetou."] } },

  // ===================== SVĚTOVÉ KUCHYNĚ (world cuisines) =====================

  { name: "Americké palačinky s javorovým sirupem", course: "breakfast", minutes: 25, cuisine: "us", tags: ["vegetarian", "kids"], allergens: ["gluten", "dairy", "egg"],
    emoji: "🥞", image: "", wiki: "en:Pancake", photoQuery: "american pancakes maple syrup", nutrition: { kcal: 480, protein: 12, carbs: 70, fat: 16 },
    recipe: {
      ingredients: ["250 g hladké mouky", "2 lžičky prášku do pečiva", "2 lžíce cukru", "2 vejce", "300 ml mléka", "40 g rozpuštěného másla", "javorový sirup, borůvky"],
      steps: ["Smíchej mouku, prášek do pečiva a cukr.", "Přidej vejce, mléko a máslo a krátce promíchej.", "Na pánvi peč malé silnější palačinky z obou stran.", "Podávej se sirupem a ovocem."] } },

  { name: "Hovězí burger s hranolky", course: "main", minutes: 35, cuisine: "us", tags: ["kids"], allergens: ["gluten", "dairy"],
    emoji: "🍔", image: "", wiki: "en:Hamburger", photoQuery: "beef burger fries", nutrition: { kcal: 850, protein: 40, carbs: 75, fat: 42 },
    recipe: {
      ingredients: ["600 g mletého hovězího", "4 burgerové housky", "4 plátky čedaru", "rajče, salát, cibule", "kečup, hořčice", "600 g hranolek"],
      steps: ["Z masa vytvaruj 4 placky, osol a opepři.", "Peč na rozpálené pánvi 3–4 minuty z každé strany, nakonec přilož sýr.", "Hranolky upeč v troubě dozlatova.", "Housky opeč, naplň masem, zeleninou a omáčkami."] } },

  { name: "Mac and cheese", course: "main", minutes: 30, cuisine: "us", tags: ["vegetarian", "kids"], allergens: ["gluten", "dairy"],
    emoji: "🧀", image: "", wiki: "en:Macaroni and cheese", photoQuery: "mac and cheese", nutrition: { kcal: 680, protein: 26, carbs: 72, fat: 32 },
    recipe: {
      ingredients: ["400 g kolínek", "50 g másla", "3 lžíce hladké mouky", "500 ml mléka", "250 g čedaru", "sůl, pepř, muškátový oříšek"],
      steps: ["Těstoviny uvař podle návodu.", "Z másla a mouky udělej jíšku, zalij mlékem a povař do zhoustnutí.", "Vmíchej nastrouhaný sýr a dochuť.", "Smíchej s těstovinami, případně krátce zapeč."] } },

  { name: "Caesar salát s kuřetem", course: "dinner", minutes: 20, cuisine: "us", tags: [], allergens: ["gluten", "dairy", "egg", "fish"],
    emoji: "🥗", image: "", wiki: "en:Caesar salad", photoQuery: "chicken caesar salad", nutrition: { kcal: 480, protein: 34, carbs: 22, fat: 28 },
    recipe: {
      ingredients: ["2 římské saláty", "400 g kuřecích prsou", "80 g parmazánu", "krutony", "Caesar dresink (majonéza, ančovičky, česnek, citron)"],
      steps: ["Kuře osol, opepři a opeč, pak nakrájej na plátky.", "Salát natrhej a promíchej s dresinkem.", "Přidej kuře, krutony a hoblinky parmazánu."] } },

  { name: "Gazpacho", course: "soup", minutes: 15, cuisine: "es", tags: ["vegetarian"], allergens: ["gluten"],
    emoji: "🍅", image: "", wiki: "en:Gazpacho", photoQuery: "gazpacho soup", nutrition: { kcal: 180, protein: 4, carbs: 18, fat: 10 },
    recipe: {
      ingredients: ["1 kg zralých rajčat", "1 salátová okurka", "1 červená paprika", "1 stroužek česneku", "4 lžíce olivového oleje", "2 lžíce vinného octa", "krajíc bílého chleba, sůl"],
      steps: ["Zeleninu nakrájej nahrubo.", "Rozmixuj s chlebem, česnekem, olejem a octem dohladka.", "Osol a nech aspoň hodinu vychladit.", "Podávej studené, zakápnuté olejem."] } },

  { name: "Paella s kuřetem a mořskými plody", course: "main", minutes: 60, cuisine: "es", tags: [], allergens: ["fish"],
    emoji: "🥘", image: "", wiki: "en:Paella", photoQuery: "paella", nutrition: { kcal: 650, protein: 36, carbs: 70, fat: 22 },
    recipe: {
      ingredients: ["350 g rýže na paellu", "300 g kuřecích stehen", "300 g mořských plodů", "1 paprika, 1 cibule, 2 rajčata", "1 l vývaru", "šafrán, uzená paprika", "olivový olej, citron"],
      steps: ["Na oleji opeč kuře, přidej cibuli, papriku a rajčata.", "Vsyp rýži a koření, krátce orestuj.", "Zalij vývarem a bez míchání vař 15 minut.", "Přidej mořské plody a duš dalších 5–8 minut. Podávej s citronem."] } },

  { name: "Chléb s rajčaty a šunkou serrano", course: "dinner", minutes: 10, cuisine: "es", tags: [], allergens: ["gluten"],
    emoji: "🥖", image: "", wiki: "en:Pa amb tomàquet", photoQuery: "pan con tomate jamon", nutrition: { kcal: 420, protein: 20, carbs: 40, fat: 19 },
    recipe: {
      ingredients: ["8 krajíců bílého chleba nebo bagety", "4 zralá rajčata", "2 stroužky česneku", "olivový olej, sůl", "150 g šunky serrano"],
      steps: ["Chléb opeč dozlatova.", "Potři ho česnekem a rozpůleným rajčetem.", "Zakápni olejem, osol a polož šunku."] } },

  { name: "Francouzská cibulačka", course: "soup", minutes: 60, cuisine: "fr", tags: ["vegetarian"], allergens: ["gluten", "dairy"],
    emoji: "🧅", image: "", wiki: "en:French onion soup", photoQuery: "french onion soup", nutrition: { kcal: 320, protein: 13, carbs: 30, fat: 16 },
    recipe: {
      ingredients: ["1 kg cibule", "50 g másla", "1 lžíce hladké mouky", "1 l zeleninového vývaru", "100 ml bílého vína", "bageta", "150 g sýra gruyère nebo ementálu"],
      steps: ["Cibuli nakrájej na proužky a na másle pomalu karamelizuj 30 minut.", "Zapraš moukou, zalij vínem a vývarem, vař 20 minut.", "Nalij do misek, navrch dej bagetu se sýrem.", "Krátce zapeč pod grilem."] } },

  { name: "Ratatouille s bagetou", course: "main", minutes: 60, cuisine: "fr", tags: ["vegetarian"], allergens: ["gluten"],
    emoji: "🍆", image: "", wiki: "en:Ratatouille", photoQuery: "ratatouille", nutrition: { kcal: 430, protein: 11, carbs: 55, fat: 18 },
    recipe: {
      ingredients: ["2 lilky", "2 cukety", "2 papriky", "4 rajčata", "1 cibule, 3 stroužky česneku", "olivový olej, tymián, bazalka", "bageta"],
      steps: ["Zeleninu nakrájej na kostky.", "Na oleji osmahni cibuli a česnek, postupně přidávej zeleninu.", "Dus pod pokličkou 30–40 minut, dochuť bylinkami.", "Podávej s bagetou."] } },

  { name: "Croissant s máslem a džemem", course: "breakfast", minutes: 5, cuisine: "fr", tags: ["vegetarian", "kids"], allergens: ["gluten", "dairy"],
    emoji: "🥐", image: "", wiki: "en:Croissant", photoQuery: "croissant jam breakfast", nutrition: { kcal: 420, protein: 8, carbs: 48, fat: 22 },
    recipe: {
      ingredients: ["8 croissantů", "máslo", "džem", "káva nebo kakao"],
      steps: ["Croissanty krátce nahřej v troubě.", "Podávej s máslem a džemem."] } },

  { name: "Salát Niçoise", course: "dinner", minutes: 25, cuisine: "fr", tags: [], allergens: ["egg", "fish"],
    emoji: "🐟", image: "", wiki: "en:Salade niçoise", photoQuery: "nicoise salad", nutrition: { kcal: 460, protein: 30, carbs: 24, fat: 27 },
    recipe: {
      ingredients: ["2 konzervy tuňáka", "4 vejce", "300 g zelených fazolek", "400 g malých brambor", "rajčata, olivy, salát", "olivový olej, dijonská hořčice, citron"],
      steps: ["Brambory, fazolky a vejce uvař.", "Na talíř rozlož salát, brambory, fazolky, rajčata a olivy.", "Přidej tuňáka a čtvrtky vajec.", "Zalij zálivkou z oleje, hořčice a citronu."] } },

  { name: "Kuřecí tikka masala s rýží", course: "main", minutes: 45, cuisine: "in", tags: [], allergens: ["dairy"],
    emoji: "🍛", image: "", wiki: "en:Chicken tikka masala", photoQuery: "chicken tikka masala", nutrition: { kcal: 720, protein: 42, carbs: 78, fat: 24 },
    recipe: {
      ingredients: ["600 g kuřecích prsou", "200 g bílého jogurtu", "400 g rajčatové passaty", "150 ml smetany", "cibule, česnek, zázvor", "koření garam masala, kurkuma, paprika", "300 g rýže basmati"],
      steps: ["Kuře nakrájej a nalož do jogurtu s kořením.", "Opeč maso, přidej cibuli, česnek a zázvor.", "Zalij passatou a smetanou, vař 15 minut.", "Podávej s rýží."] } },

  { name: "Dál z červené čočky", course: "soup", minutes: 35, cuisine: "in", tags: ["vegetarian"], allergens: [],
    emoji: "🍲", image: "", wiki: "en:Dal", photoQuery: "red lentil dal", nutrition: { kcal: 310, protein: 17, carbs: 42, fat: 8 },
    recipe: {
      ingredients: ["300 g červené čočky", "1 cibule, 2 stroužky česneku, zázvor", "400 g krájených rajčat", "1 l vody nebo vývaru", "kurkuma, římský kmín, koriandr", "olej, citron, čerstvý koriandr"],
      steps: ["Na oleji osmahni cibuli, česnek, zázvor a koření.", "Přidej čočku, rajčata a vodu.", "Vař 20–25 minut doměkka.", "Dochuť solí a citronem."] } },

  { name: "Zeleninové kari s cizrnou a rýží", course: "main", minutes: 35, cuisine: "in", tags: ["vegetarian"], allergens: [],
    emoji: "🍛", image: "", wiki: "en:Chana masala", photoQuery: "chickpea curry rice", nutrition: { kcal: 620, protein: 20, carbs: 95, fat: 16 },
    recipe: {
      ingredients: ["2 konzervy cizrny", "400 ml kokosového mléka", "400 g krájených rajčat", "1 cibule, česnek, zázvor", "špenát nebo květák", "kari koření", "300 g rýže"],
      steps: ["Osmahni cibuli, česnek, zázvor a kari.", "Přidej rajčata, kokosové mléko a cizrnu, vař 15 minut.", "Vmíchej zeleninu a krátce prohřej.", "Podávej s rýží."] } },

  { name: "Kuřecí pad thai", course: "main", minutes: 30, cuisine: "as", tags: [], allergens: ["egg", "nuts", "fish"],
    emoji: "🍜", image: "", wiki: "en:Pad thai", photoQuery: "chicken pad thai", nutrition: { kcal: 680, protein: 36, carbs: 82, fat: 22 },
    recipe: {
      ingredients: ["300 g rýžových nudlí", "400 g kuřecích prsou", "2 vejce", "mungo klíčky, jarní cibulka", "3 lžíce rybí omáčky, 2 lžíce cukru, limeta", "arašídy, olej"],
      steps: ["Nudle namoč podle návodu.", "Opeč kuře, odsuň ho a na pánvi umíchej vejce.", "Přidej nudle a omáčku, promíchej s klíčky.", "Posyp arašídy a zakápni limetou."] } },

  { name: "Smažená rýže se zeleninou a vejcem", course: "main", minutes: 20, cuisine: "as", tags: ["vegetarian"], allergens: ["egg"],
    emoji: "🍚", image: "", wiki: "en:Fried rice", photoQuery: "egg fried rice vegetables", nutrition: { kcal: 560, protein: 17, carbs: 84, fat: 16 },
    recipe: {
      ingredients: ["600 g uvařené vychladlé rýže", "3 vejce", "mrkev, hrášek, jarní cibulka", "3 lžíce sójové omáčky", "česnek, zázvor, sezamový olej"],
      steps: ["Na oleji orestuj zeleninu s česnekem a zázvorem.", "Přidej rýži a prudce opékej.", "Udělej místo, rozmíchej vejce a spoj s rýží.", "Dochuť sójovou omáčkou."] } },

  { name: "Miso polévka s tofu", course: "soup", minutes: 15, cuisine: "as", tags: ["vegetarian"], allergens: [],
    emoji: "🍵", image: "", wiki: "en:Miso soup", photoQuery: "miso soup tofu", nutrition: { kcal: 120, protein: 9, carbs: 9, fat: 5 },
    recipe: {
      ingredients: ["1 l vody nebo vývaru dashi", "4 lžíce miso pasty", "200 g tofu", "řasa wakame", "jarní cibulka"],
      steps: ["Vodu přiveď těsně pod bod varu.", "Přidej namočenou řasu a tofu na kostičky.", "Miso rozmíchej v trošce vývaru a vlij zpět, už nevař.", "Posyp jarní cibulkou."] } },

  { name: "Letní závitky s krevetami", course: "dinner", minutes: 30, cuisine: "as", tags: [], allergens: ["fish", "nuts"],
    emoji: "🥬", image: "", wiki: "en:Gỏi cuốn", photoQuery: "vietnamese summer rolls shrimp", nutrition: { kcal: 340, protein: 20, carbs: 48, fat: 7 },
    recipe: {
      ingredients: ["12 rýžových papírů", "250 g vařených krevet", "100 g rýžových nudlí", "salát, mrkev, okurka, máta", "arašídová nebo sladká chilli omáčka"],
      steps: ["Nudle uvař a zeleninu nakrájej na nudličky.", "Rýžový papír krátce namoč ve vlažné vodě.", "Naplň zeleninou, nudlemi a krevetami a zabal.", "Podávej s omáčkou."] } },

  { name: "Musaka", course: "main", minutes: 90, cuisine: "gr", tags: [], allergens: ["dairy", "gluten", "egg"],
    emoji: "🍆", image: "", wiki: "en:Moussaka", photoQuery: "moussaka", nutrition: { kcal: 690, protein: 34, carbs: 36, fat: 44 },
    recipe: {
      ingredients: ["3 lilky", "500 g mletého masa", "400 g krájených rajčat", "cibule, česnek, skořice, oregano", "500 ml bešamelu", "100 g strouhaného sýra"],
      steps: ["Lilky nakrájej na plátky a opeč.", "Maso osmahni s cibulí, přidej rajčata a koření.", "Vrstvi lilek a maso, zalij bešamelem a posyp sýrem.", "Peč 40 minut při 180 °C."] } },

  { name: "Kuřecí souvlaki s tzatziki", course: "main", minutes: 35, cuisine: "gr", tags: [], allergens: ["dairy", "gluten"],
    emoji: "🍢", image: "", wiki: "en:Souvlaki", photoQuery: "chicken souvlaki tzatziki", nutrition: { kcal: 610, protein: 44, carbs: 48, fat: 26 },
    recipe: {
      ingredients: ["700 g kuřecích stehenních řízků", "olivový olej, citron, oregano, česnek", "300 g řeckého jogurtu, 1 okurka", "4 pity", "rajčata, červená cibule"],
      steps: ["Maso nakrájej, nalož do oleje, citronu a oregana.", "Napíchej na špejle a ogriluj nebo opeč.", "Jogurt smíchej s nastrouhanou okurkou a česnekem.", "Podávej v pitě se zeleninou a tzatziki."] } },

  { name: "Řecký jogurt s medem a ořechy", course: "snack", minutes: 5, cuisine: "gr", tags: ["vegetarian"], allergens: ["dairy", "nuts"],
    emoji: "🍯", image: "", wiki: "en:Greek yogurt", photoQuery: "greek yogurt honey walnuts", nutrition: { kcal: 280, protein: 14, carbs: 22, fat: 15 },
    recipe: {
      ingredients: ["600 g řeckého jogurtu", "4 lžíce medu", "80 g vlašských ořechů"],
      steps: ["Jogurt rozděl do misek.", "Zalij medem a posyp ořechy."] } },

  { name: "Pizza Margherita", course: "main", minutes: 40, cuisine: "it", tags: ["vegetarian", "kids"], allergens: ["gluten", "dairy"],
    emoji: "🍕", image: "", wiki: "en:Pizza Margherita", photoQuery: "pizza margherita", nutrition: { kcal: 720, protein: 28, carbs: 92, fat: 26 },
    recipe: {
      ingredients: ["500 g těsta na pizzu", "300 g rajčatové passaty", "250 g mozzarelly", "čerstvá bazalka", "olivový olej, sůl, oregano"],
      steps: ["Těsto rozválej na dva tenké pláty.", "Potři passatou, osol a přidej oregano.", "Poklaď mozzarellou a peč 8–10 minut na nejvyšší teplotu.", "Ozdob bazalkou a zakápni olejem."] } },

  { name: "Bruschetta s rajčaty", course: "snack", minutes: 10, cuisine: "it", tags: ["vegetarian"], allergens: ["gluten"],
    emoji: "🍅", image: "", wiki: "en:Bruschetta", photoQuery: "bruschetta tomato basil", nutrition: { kcal: 220, protein: 6, carbs: 30, fat: 8 },
    recipe: {
      ingredients: ["8 plátků ciabatty nebo bagety", "4 rajčata", "1 stroužek česneku", "bazalka", "olivový olej, sůl"],
      steps: ["Chléb opeč a potři česnekem.", "Rajčata nakrájej na kostičky, smíchej s bazalkou, olejem a solí.", "Navrš na chléb a hned podávej."] } },

  // ===================== DOPLNĚNÍ: aby každá kuchyně měla něco na každou část dne =====================

  { name: "Italská frittata se zeleninou", course: "breakfast", minutes: 20, cuisine: "it", tags: ["vegetarian"], allergens: ["egg", "dairy"],
    emoji: "🍳", image: "", wiki: "en:Frittata", photoQuery: "vegetable frittata", nutrition: { kcal: 340, protein: 22, carbs: 8, fat: 24 },
    recipe: {
      ingredients: ["8 vajec", "1 cuketa", "1 paprika", "hrst cherry rajčat", "50 g parmazánu", "olivový olej, sůl, pepř, bazalka"],
      steps: ["Zeleninu nakrájej a krátce opeč na olivovém oleji.", "Vejce rozšlehej s parmazánem, solí a pepřem a nalij na zeleninu.", "Peč na mírném ohni pod pokličkou asi 8 minut, dokud vejce neztuhnou.", "Posyp bazalkou a nakrájej na dílky."] } },

  { name: "Churros s horkou čokoládou", course: "breakfast", minutes: 30, cuisine: "es", tags: ["vegetarian", "kids"], allergens: ["gluten", "egg", "dairy"],
    emoji: "🍩", image: "", wiki: "en:Churro", photoQuery: "churros chocolate", nutrition: { kcal: 430, protein: 8, carbs: 55, fat: 20 },
    recipe: {
      ingredients: ["250 ml vody", "50 g másla", "150 g hladké mouky", "2 vejce", "olej na smažení, cukr se skořicí", "150 g hořké čokolády, 200 ml mléka"],
      steps: ["Vodu s máslem přiveď k varu, vsyp mouku a míchej, dokud se těsto neodlepuje od hrnce.", "Nech trochu vychladnout a zapracuj vejce.", "Těsto stříkej zdobicím sáčkem do rozpáleného oleje a smaž dozlatova.", "Obal ve skořicovém cukru. Čokoládu rozpusť v horkém mléce a podávej k namáčení."] } },

  { name: "Talířek tapas: olivy, sýr manchego a mandle", course: "snack", minutes: 5, cuisine: "es", tags: ["vegetarian"], allergens: ["dairy", "nuts"],
    emoji: "🫒", image: "", wiki: "en:Tapas", photoQuery: "tapas olives manchego", nutrition: { kcal: 210, protein: 9, carbs: 4, fat: 18 },
    recipe: {
      ingredients: ["150 g oliv", "120 g sýra manchego", "60 g pražených mandlí"],
      steps: ["Sýr nakrájej na trojúhelníčky.", "Naservíruj na talířek s olivami a mandlemi."] } },

  { name: "Bageta se sýrem brie a hruškou", course: "snack", minutes: 5, cuisine: "fr", tags: ["vegetarian"], allergens: ["gluten", "dairy"],
    emoji: "🥖", image: "", wiki: "en:Brie", photoQuery: "brie baguette pear", nutrition: { kcal: 230, protein: 9, carbs: 26, fat: 10 },
    recipe: {
      ingredients: ["1 bageta", "150 g sýra brie", "2 hrušky", "lžička medu"],
      steps: ["Bagetu nakrájej na plátky.", "Na každý polož plátek brie a plátek hrušky.", "Zakápni trochou medu."] } },

  { name: "Chléb s fetou, rajčaty a olivami", course: "breakfast", minutes: 10, cuisine: "gr", tags: ["vegetarian"], allergens: ["gluten", "dairy"],
    emoji: "🧀", image: "", wiki: "en:Feta", photoQuery: "feta tomato olives bread", nutrition: { kcal: 360, protein: 14, carbs: 38, fat: 17 },
    recipe: {
      ingredients: ["8 krajíců chleba", "200 g fety", "4 rajčata", "hrst oliv", "olivový olej, oregano"],
      steps: ["Chléb opeč.", "Polož na něj plátky rajčat a rozdrobenou fetu.", "Přidej olivy, zakápni olejem a posyp oregánem."] } },

  { name: "Avgolemono (kuřecí polévka s citronem)", course: "soup", minutes: 40, cuisine: "gr", tags: [], allergens: ["egg"],
    emoji: "🍋", image: "", wiki: "en:Avgolemono", photoQuery: "avgolemono soup", nutrition: { kcal: 240, protein: 20, carbs: 22, fat: 8 },
    recipe: {
      ingredients: ["400 g kuřecích prsou", "1,5 l kuřecího vývaru", "100 g rýže", "2 vejce", "šťáva ze 2 citronů", "sůl, pepř, kopr"],
      steps: ["Kuře uvař ve vývaru (20 minut), vyndej a natrhej na kousky.", "Ve vývaru uvař rýži doměkka.", "Vejce rozšlehej s citronovou šťávou a po troškách přilévej naběračku horkého vývaru.", "Směs vlij zpět do polévky, vrať maso a už nevař. Dochuť solí, pepřem a koprem."] } },

  { name: "Krémová kukuřičná polévka", course: "soup", minutes: 30, cuisine: "us", tags: ["vegetarian", "kids"], allergens: ["dairy"],
    emoji: "🌽", image: "", wiki: "en:Corn chowder", photoQuery: "corn chowder", nutrition: { kcal: 250, protein: 7, carbs: 34, fat: 10 },
    recipe: {
      ingredients: ["400 g kukuřice (mražené nebo z konzervy)", "3 brambory", "1 cibule", "800 ml zeleninového vývaru", "150 ml smetany", "máslo, sůl, pepř, pažitka"],
      steps: ["Na másle osmahni cibuli, přidej brambory na kostičky a vývar.", "Vař 15 minut, pak přidej kukuřici a vař dalších 5 minut.", "Polovinu polévky rozmixuj a vrať zpět.", "Vmíchej smetanu, dochuť a posyp pažitkou."] } },

  { name: "Masala omeleta s chlebem", course: "breakfast", minutes: 15, cuisine: "in", tags: ["vegetarian"], allergens: ["egg", "gluten"],
    emoji: "🍳", image: "", wiki: "en:Indian omelette", photoQuery: "masala omelette", nutrition: { kcal: 380, protein: 21, carbs: 30, fat: 19 },
    recipe: {
      ingredients: ["8 vajec", "1 cibule", "1 rajče", "1 zelená chilli paprička (nemusí být)", "čerstvý koriandr, kurkuma, sůl", "olej, 8 krajíců chleba"],
      steps: ["Cibuli, rajče, chilli a koriandr nakrájej nadrobno.", "Vejce rozšlehej se solí a špetkou kurkumy a vmíchej zeleninu.", "Na oleji usmaž z obou stran čtyři omelety.", "Podávej s opečeným chlebem."] } },

  { name: "Mango lassi", course: "snack", minutes: 5, cuisine: "in", tags: ["vegetarian", "kids"], allergens: ["dairy"],
    emoji: "🥭", image: "", wiki: "en:Lassi", photoQuery: "mango lassi", nutrition: { kcal: 190, protein: 7, carbs: 32, fat: 4 },
    recipe: {
      ingredients: ["2 zralá manga (nebo 400 g mangového pyré)", "500 g bílého jogurtu", "200 ml mléka", "1 lžíce medu", "špetka kardamomu"],
      steps: ["Mango oloupej a nakrájej.", "Rozmixuj s jogurtem, mlékem a medem dohladka.", "Nalij do sklenic a posyp kardamomem."] } },

  { name: "Cizrnový salát chana chaat s naanem", course: "dinner", minutes: 15, cuisine: "in", tags: ["vegetarian"], allergens: ["gluten", "dairy"],
    emoji: "🥗", image: "", wiki: "en:Chana chaat", photoQuery: "chana chaat chickpea salad", nutrition: { kcal: 460, protein: 18, carbs: 68, fat: 12 },
    recipe: {
      ingredients: ["2 konzervy cizrny", "1 okurka", "2 rajčata", "1 červená cibule", "šťáva z 1 citronu, římský kmín, chilli, čerstvý koriandr", "4 naany, bílý jogurt"],
      steps: ["Cizrnu sceď a propláchni.", "Zeleninu nakrájej na malé kostičky a smíchej s cizrnou.", "Dochuť citronem, kmínem, chilli, solí a koriandrem.", "Podávej s nahřátým naanem a lžící jogurtu."] } },

  { name: "Rýžová kaše congee s vejcem", course: "breakfast", minutes: 45, cuisine: "as", tags: ["vegetarian"], allergens: ["egg"],
    emoji: "🍚", image: "", wiki: "en:Congee", photoQuery: "congee rice porridge egg", nutrition: { kcal: 310, protein: 13, carbs: 48, fat: 7 },
    recipe: {
      ingredients: ["200 g jasmínové rýže", "1,8 l vody nebo vývaru", "kousek zázvoru", "4 vejce", "jarní cibulka", "sójová omáčka, sezamový olej"],
      steps: ["Rýži propláchni a vař s vodou a zázvorem na mírném ohni asi 40 minut, občas zamíchej.", "Kaše má být hustá a krémová. Osol.", "Vejce uvař naměkko (6 minut).", "Do misek dej kaši, vejce, jarní cibulku a zakápni sójovou omáčkou a sezamovým olejem."] } },

  { name: "Edamame s mořskou solí", course: "snack", minutes: 5, cuisine: "as", tags: ["vegetarian"], allergens: [],
    emoji: "🫛", image: "", wiki: "en:Edamame", photoQuery: "edamame", nutrition: { kcal: 150, protein: 13, carbs: 10, fat: 6 },
    recipe: {
      ingredients: ["500 g mražených edamame v luscích", "hrubá mořská sůl"],
      steps: ["Edamame vař 4–5 minut v osolené vodě.", "Sceď, posyp hrubou solí a podávej. Jí se jen fazole, lusky ne."] } },

  { name: "Kuřecí prsa s pečenou zeleninou", course: "main", minutes: 40, cuisine: "eu", tags: [], allergens: [],
    emoji: "🍗", image: "", wiki: "", photoQuery: "roasted chicken breast vegetables", nutrition: { kcal: 480, protein: 45, carbs: 35, fat: 17 },
    recipe: {
      ingredients: ["4 kuřecí prsa", "600 g brambor", "2 papriky", "1 cuketa", "1 červená cibule", "olivový olej, sůl, pepř, tymián, česnek"],
      steps: ["Zeleninu a brambory nakrájej na kousky, promíchej s olejem, solí a tymiánem a rozlož na plech.", "Peč 15 minut na 200 °C.", "Kuře osol, opepři, potři česnekem a polož mezi zeleninu.", "Peč dalších 20–25 minut, dokud není maso propečené."] } },
];
