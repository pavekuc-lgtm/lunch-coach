// meals.js — all the meals the app can suggest, for the whole day.
//
// Each meal is an "object" with these facts:
//   name       – what the meal is called
//   course     – part of the day: "breakfast", "soup", "main" (warm lunch),
//                "snack" or "dinner" (cold)
//   minutes    – roughly how long it takes to make
//   cuisine    – "cz" (Czech) or "eu" (other European)
//   tags       – extra labels we can filter on: "vegetarian", "kids"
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

  { name: "Minestrone", course: "soup", minutes: 40, cuisine: "eu", tags: ["vegetarian"], allergens: ["gluten"],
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

  { name: "Špagety carbonara", course: "main", minutes: 20, cuisine: "eu", tags: ["kids"], allergens: ["gluten", "egg", "dairy"],
    emoji: "🍝", image: "", wiki: "en:Carbonara", photoQuery: "spaghetti carbonara", nutrition: { kcal: 700, protein: 28, carbs: 80, fat: 28 },
    recipe: {
      ingredients: ["400 g špaget", "150 g slaniny nebo guanciale", "3 vejce + 1 žloutek", "80 g parmazánu nebo pecorina", "černý pepř, sůl"],
      steps: ["Špagety uvař v osolené vodě al dente, schovej hrnek vody z těstovin.", "Slaninu nakrájej a opeč dokřupava.", "Vejce rozšlehej se sýrem a pepřem.", "Stáhni pánev z ohně, přidej špagety, vejce a trochu vody z těstovin a rychle míchej do krémova. Vejce nesmí srazit."] } },

  { name: "Rizoto s houbami", course: "main", minutes: 35, cuisine: "eu", tags: ["vegetarian"], allergens: ["dairy"],
    emoji: "🍚", image: "", wiki: "en:Risotto", photoQuery: "mushroom risotto", nutrition: { kcal: 550, protein: 14, carbs: 80, fat: 18 },
    recipe: {
      ingredients: ["300 g rýže arborio", "300 g žampionů", "1 cibule", "1,2 l horkého zeleninového vývaru", "50 g másla, 60 g parmazánu", "sůl, pepř, petrželka"],
      steps: ["Na másle osmahni cibuli a nakrájené houby.", "Přidej rýži a krátce ji orestuj.", "Postupně přilévej horký vývar po naběračkách a míchej asi 18 minut.", "Vmíchej máslo a parmazán, dochuť a posyp petrželkou."] } },

  { name: "Losos s bramborem a brokolicí", course: "main", minutes: 30, cuisine: "eu", tags: [], allergens: ["fish"],
    emoji: "🐟", image: "", wiki: "en:Salmon as food", photoQuery: "salmon potatoes broccoli", nutrition: { kcal: 560, protein: 36, carbs: 45, fat: 24 },
    recipe: {
      ingredients: ["4 filety lososa", "800 g brambor", "1 brokolice", "citron, olivový olej", "sůl, pepř, kopr"],
      steps: ["Brambory uvař v osolené vodě.", "Lososa osol, opepři a peč kůží dolů na pánvi 4 minuty, otoč a dopeč 2 minuty.", "Brokolici uvař v páře nebo vodě 4 minuty.", "Podávej s citronem a koprem."] } },

  { name: "Lasagne", course: "main", minutes: 75, cuisine: "eu", tags: ["kids"], allergens: ["gluten", "dairy", "egg"],
    emoji: "🍝", image: "", wiki: "en:Lasagne", photoQuery: "lasagna", nutrition: { kcal: 680, protein: 34, carbs: 55, fat: 34 },
    recipe: {
      ingredients: ["250 g lasagní", "500 g mletého masa", "700 g rajčatové passaty", "1 cibule, 2 stroužky česneku", "bešamel: 50 g másla, 50 g mouky, 600 ml mléka", "150 g mozzarelly nebo parmazánu"],
      steps: ["Osmahni cibuli, česnek a maso, přidej passatu a vař 20 minut.", "Bešamel: na másle osmahni mouku, zalij mlékem a za stálého míchání vař do zhoustnutí.", "Do pekáčku vrstvi omáčku, pláty, bešamel. Navrch dej sýr.", "Peč na 180 °C asi 40 minut."] } },

  { name: "Španělská tortilla (bramborová omeleta)", course: "main", minutes: 30, cuisine: "eu", tags: ["vegetarian", "kids"], allergens: ["egg"],
    emoji: "🍳", image: "", wiki: "en:Spanish omelette", photoQuery: "spanish tortilla", nutrition: { kcal: 450, protein: 18, carbs: 35, fat: 26 },
    recipe: {
      ingredients: ["600 g brambor", "1 cibule", "6 vajec", "olivový olej", "sůl", "zeleninový salát"],
      steps: ["Brambory a cibuli nakrájej na tenké plátky a pomalu je duš na oleji 15 minut doměkka.", "Vejce rozšlehej se solí a smíchej s brambory.", "Vlij na pánev a peč na mírném ohni 6 minut.", "Pomocí talíře obrať a dopeč z druhé strany. Podávej se salátem."] } },

  { name: "Francouzská quiche se špenátem", course: "main", minutes: 50, cuisine: "eu", tags: ["vegetarian"], allergens: ["gluten", "egg", "dairy"],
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

  { name: "Jablko s arašídovým máslem", course: "snack", minutes: 5, cuisine: "eu", tags: ["vegetarian", "kids"], allergens: ["nuts"],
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

  { name: "Řecký salát s pitou", course: "dinner", minutes: 10, cuisine: "eu", tags: ["vegetarian"], allergens: ["gluten", "dairy"],
    emoji: "🥗", image: "", wiki: "en:Greek salad", photoQuery: "greek salad", nutrition: { kcal: 420, protein: 13, carbs: 35, fat: 26 },
    recipe: {
      ingredients: ["4 rajčata", "1 okurka", "1 červená cibule, 1 paprika", "200 g fety", "olivy, olivový olej, oregano", "4 pity"],
      steps: ["Zeleninu nakrájej na větší kousky.", "Přidej olivy a fetu.", "Zakápni olivovým olejem a posyp oregánem.", "Podávej s pitou."] } },

  { name: "Těstovinový salát s tuňákem", course: "dinner", minutes: 15, cuisine: "eu", tags: [], allergens: ["gluten", "fish"],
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

  { name: "Caprese s bagetou", course: "dinner", minutes: 10, cuisine: "eu", tags: ["vegetarian"], allergens: ["dairy", "gluten"],
    emoji: "🍅", image: "", wiki: "en:Caprese salad", photoQuery: "caprese salad", nutrition: { kcal: 450, protein: 18, carbs: 35, fat: 26 },
    recipe: {
      ingredients: ["4 velká rajčata", "250 g mozzarelly", "čerstvá bazalka", "olivový olej, balzamico", "sůl, pepř", "bageta"],
      steps: ["Rajčata a mozzarellu nakrájej na plátky.", "Střídavě je rozlož na talíř a proklád bazalkou.", "Zakápni olejem a balzamikem, osol a opepři.", "Podávej s bagetou."] } },
];
