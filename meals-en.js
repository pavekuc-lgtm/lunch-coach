// meals-en.js — English versions of the meals in meals.js.
//
// The Czech name is the "key" (it is also what the database remembers),
// so each English text sits under the Czech name of its meal.
// Own meals and recipes changed by the family are shown as they were written.

const MEALS_EN = {

  // ===================== BREAKFAST =====================

  "Ovesná kaše s ovocem": { name: "Oatmeal with fruit",
    ingredients: ["200 g rolled oats", "800 ml milk", "2 bananas", "1 cup blueberries or other fruit", "2 tbsp honey", "pinch of cinnamon"],
    steps: ["Pour the milk over the oats and bring to a boil.", "Cook for 3–5 minutes, stirring, until the porridge thickens.", "Stir in the cinnamon and honey.", "Serve in bowls topped with sliced banana and blueberries."] },

  "Míchaná vejce s chlebem": { name: "Scrambled eggs with bread",
    ingredients: ["8 eggs", "2 tbsp butter", "1 onion or chives", "salt, pepper", "8 slices of bread", "tomatoes to garnish"],
    steps: ["Melt the butter in a pan and briefly fry the chopped onion.", "Crack the eggs into a bowl, season with salt and pepper and whisk.", "Pour the eggs into the pan and stir slowly over low heat until they start to set.", "Take off the heat while still soft, sprinkle with chives and serve with bread and tomatoes."] },

  "Krupicová kaše s kakaem": { name: "Semolina porridge with cocoa",
    ingredients: ["1 l milk", "100 g fine semolina", "2 tbsp sugar", "pinch of salt", "2 tbsp cocoa mixed with sugar", "40 g butter"],
    steps: ["Bring the milk with the sugar and salt to a boil.", "Stirring all the time, slowly sprinkle in the semolina.", "Cook over low heat for about 3 minutes until thick.", "Serve on plates with a knob of butter and a dusting of cocoa."] },

  "Jogurt s granolou a ovocem": { name: "Yogurt with granola and fruit",
    ingredients: ["800 g plain yogurt", "200 g granola", "2 cups fruit (strawberries, blueberries, banana)", "2 tbsp honey"],
    steps: ["Wash the fruit and cut up the bigger pieces.", "Put a layer of yogurt into glasses or bowls.", "Add granola and fruit, repeat the layers.", "Drizzle with honey."] },

  "Lívance s borůvkami": { name: "Czech pancakes with blueberries",
    ingredients: ["250 g plain flour", "400 ml milk", "2 eggs", "2 tbsp sugar", "1 sachet baking powder", "oil for frying", "blueberries, quark or jam"],
    steps: ["Mix the flour, sugar and baking powder.", "Add the milk and eggs and whisk into a thick, smooth batter.", "Fry small pancakes in a pan with a little oil until golden on both sides.", "Serve with blueberries, quark or jam."] },

  "Omeleta se sýrem a zeleninou": { name: "Cheese and vegetable omelette",
    ingredients: ["8 eggs", "100 g grated cheese", "1 bell pepper", "2 tomatoes", "handful of spinach", "butter, salt, pepper"],
    steps: ["Cut the vegetables into small pieces.", "Whisk the eggs with salt and pepper.", "Briefly fry the vegetables in butter, then pour in the eggs.", "When the omelette sets underneath, sprinkle with cheese, fold in half and serve."] },

  "Chléb s avokádem a vejcem": { name: "Avocado toast with egg",
    ingredients: ["8 slices sourdough bread", "2 ripe avocados", "4 eggs", "lemon juice", "salt, pepper, chilli flakes"],
    steps: ["Hard-boil the eggs (9 minutes) or fry them sunny side up.", "Mash the avocado with a fork, lemon juice, salt and pepper.", "Toast the bread.", "Spread with avocado, add the sliced egg and sprinkle with chilli."] },

  "Pečivo s máslem, šunkou a sýrem": { name: "Rolls with butter, ham and cheese",
    ingredients: ["8 bread rolls", "butter", "200 g ham", "200 g Edam cheese", "cucumber, tomato, bell pepper"],
    steps: ["Cut the rolls lengthwise and butter them.", "Top with ham and cheese.", "Add the sliced vegetables.", "Serve with tea or cocoa."] },

  // ===================== SOUPS =====================

  "Kulajda": { name: "Kulajda (creamy dill and mushroom soup)",
    ingredients: ["4 potatoes", "handful of dried mushrooms or 200 g fresh", "250 ml whipping cream", "2 tbsp plain flour", "4 eggs", "dill, vinegar, caraway, salt"],
    steps: ["Dice the potatoes and cook them in 1.2 l salted water with caraway and mushrooms for about 15 minutes.", "Mix the cream with the flour, pour into the soup and simmer for 5 minutes.", "Season with vinegar and salt, add chopped dill.", "Poach the eggs in boiling water with vinegar (3 minutes), put them on plates and pour the soup over."] },

  "Bramborová polévka (bramboračka)": { name: "Czech potato soup",
    ingredients: ["5 potatoes", "1 carrot, 1 parsley root, piece of celeriac", "1 onion", "handful of dried mushrooms", "2 tbsp plain flour and 2 tbsp oil", "marjoram, garlic, caraway, salt"],
    steps: ["Fry the onion in oil, add the flour and make a light roux.", "Pour in 1.5 l water, whisk and add the chopped vegetables, potatoes and mushrooms.", "Cook for about 25 minutes until soft.", "Season with crushed garlic, marjoram, caraway and salt."] },

  "Hovězí vývar s nudlemi": { name: "Beef broth with noodles",
    ingredients: ["500 g beef on the bone", "2 carrots, 1 parsley root, piece of celeriac", "1 onion (halved and charred)", "whole peppercorns, allspice, bay leaf", "150 g soup noodles", "parsley, salt"],
    steps: ["Put the meat and bones into 2.5 l cold water and bring slowly to a boil, skimming the foam.", "Add the charred onion and spices and simmer gently for 2 hours.", "Add the vegetables for the last 20 minutes.", "Cook the noodles separately. Put noodles, sliced meat and vegetables on a plate, pour the broth over and sprinkle with parsley."] },

  "Česnečka": { name: "Czech garlic soup",
    ingredients: ["4 potatoes", "6 cloves of garlic", "1.2 l vegetable stock", "caraway, marjoram, salt", "4 slices of bread for croutons", "100 g grated cheese"],
    steps: ["Dice the potatoes and cook them in the stock with caraway until soft (15 minutes).", "Take off the heat and add the crushed garlic and marjoram. Do not boil again.", "Dice the bread and fry it in a pan until crisp.", "Put croutons and cheese on a plate and pour the soup over."] },

  "Hrachová polévka": { name: "Split pea soup",
    ingredients: ["300 g split peas (soaked overnight)", "1 onion", "1 carrot", "2 cloves of garlic", "marjoram, salt, pepper", "bread croutons"],
    steps: ["Drain the soaked peas and cook in 1.5 l water for about 40 minutes until soft.", "Add the chopped carrot and fried onion, cook for another 10 minutes.", "Blend the soup until smooth.", "Season with garlic, marjoram, salt and pepper. Serve with croutons."] },

  "Rajčatová polévka": { name: "Tomato soup",
    ingredients: ["800 g canned tomatoes", "1 onion", "2 cloves of garlic", "500 ml vegetable stock", "100 ml cream", "basil, sugar, salt, olive oil"],
    steps: ["Fry the onion and garlic in olive oil.", "Add the tomatoes and stock, cook for 15 minutes.", "Blend, season with salt and a pinch of sugar.", "Stir in the cream and serve with basil."] },

  "Gulášová polévka": { name: "Goulash soup",
    ingredients: ["300 g beef shoulder", "3 onions", "4 potatoes", "2 tbsp sweet paprika", "1 tbsp tomato paste", "caraway, marjoram, garlic, salt, oil"],
    steps: ["Fry the finely chopped onion in oil until golden.", "Add the diced meat, brown it, sprinkle with paprika and add the tomato paste.", "Pour in 1.5 l water and cook for 45 minutes.", "Add the diced potatoes and cook for another 20 minutes. Season with garlic, marjoram and salt."] },

  "Minestrone": { name: "Minestrone",
    ingredients: ["1 onion, 2 carrots, 1 courgette, 2 celery sticks", "400 g canned tomatoes", "1 can white beans", "80 g small pasta", "1.2 l vegetable stock", "olive oil, basil, parmesan"],
    steps: ["Fry the onion, carrot and celery in olive oil.", "Add the courgette, tomatoes and stock, cook for 15 minutes.", "Add the beans and pasta and cook until the pasta is soft.", "Serve with basil and parmesan."] },

  // ===================== LUNCH (warm main dishes) =====================

  "Svíčková na smetaně s knedlíkem": { name: "Svíčková (beef in cream sauce with dumplings)",
    ingredients: ["800 g beef sirloin or topside", "100 g bacon", "2 carrots, 1 parsley root, 1/2 celeriac, 1 onion", "250 ml whipping cream", "allspice, pepper, bay leaf, vinegar, sugar, lemon", "bread dumplings, cranberries"],
    steps: ["Lard the meat with bacon, salt it and brown on all sides.", "Chop and brown the vegetables, add the spices and meat and cover with water.", "Braise covered in the oven at 160 °C for about 2.5 hours.", "Take the meat out and blend the vegetables with the cream. Season with vinegar, sugar and lemon.", "Serve with sliced meat, dumplings, lemon and cranberries."] },

  "Vepřo knedlo zelo": { name: "Roast pork with dumplings and sauerkraut",
    ingredients: ["1 kg pork shoulder", "2 onions", "caraway, salt, garlic", "1 kg sauerkraut", "sugar, vinegar", "bread or potato dumplings"],
    steps: ["Rub the meat with salt, garlic and caraway.", "Lay it on sliced onion in a roasting tin, add a little water and roast for 2 hours at 170 °C, basting now and then.", "Braise the sauerkraut with onion and a little water for 30 minutes, season with sugar and vinegar.", "Serve the meat with dumplings, sauerkraut and the roasting juices."] },

  "Guláš s chlebem": { name: "Beef goulash with bread",
    ingredients: ["800 g beef shin", "4 onions", "3 tbsp sweet paprika", "2 tbsp tomato paste", "caraway, marjoram, garlic, salt, lard", "bread or dumplings"],
    steps: ["Slowly fry the chopped onion in lard until golden.", "Add the diced meat and brown on all sides.", "Sprinkle with paprika, add the tomato paste and caraway and a little water.", "Stew for 1.5–2 hours until tender, adding water now and then.", "Season with garlic, marjoram and salt. Serve with bread."] },

  "Kuřecí řízek s bramborovou kaší": { name: "Chicken schnitzel with mashed potatoes",
    ingredients: ["4 chicken breasts", "flour, 2 eggs, breadcrumbs", "1 kg potatoes", "200 ml milk and 50 g butter", "oil for frying", "salt, lemon"],
    steps: ["Slice the breasts, pound them flat and salt them.", "Coat in flour, beaten egg and breadcrumbs.", "Fry in oil until golden on both sides (about 4 minutes per side).", "Boil the potatoes in salted water, drain and mash with warm milk and butter.", "Serve with lemon and cucumber salad."] },

  "Smažený sýr s hranolky": { name: "Fried cheese with fries",
    ingredients: ["4 slices of Edam (1.5 cm thick)", "flour, 2 eggs, breadcrumbs", "800 g frozen fries", "oil for frying", "tartar sauce"],
    steps: ["Coat the cheese in flour, egg and breadcrumbs. To be safe, coat once more in egg and breadcrumbs.", "Bake the fries in the oven as the packet says.", "Fry the cheese briefly in hot oil until golden on both sides.", "Serve with fries and tartar sauce."] },

  "Rajská omáčka s těstovinami": { name: "Czech tomato sauce with pasta",
    ingredients: ["500 g minced beef", "1 onion", "400 g tomato paste", "2 tbsp flour", "sugar, salt, allspice, bay leaf", "500 g pasta"],
    steps: ["Fry the onion and minced meat in oil.", "Add the tomato paste, spices and 800 ml water, cook for 20 minutes.", "Mix the flour with cold water, pour into the sauce and simmer for 5 minutes.", "Season with sugar and salt. Serve with cooked pasta."] },

  "Koprovka s vejcem a bramborem": { name: "Dill sauce with eggs and potatoes",
    ingredients: ["500 ml milk", "200 ml cream", "2 tbsp plain flour", "large bunch of dill", "8 eggs", "1 kg potatoes, vinegar, sugar, salt"],
    steps: ["Boil the potatoes and the eggs (hard, 9 minutes).", "Mix the flour into the cold milk, bring to a boil and cook for 5 minutes.", "Add the cream and chopped dill, season with vinegar, sugar and salt.", "Serve with halved eggs and potatoes."] },

  "Čočka na kyselo s vejcem": { name: "Sour lentils with egg",
    ingredients: ["400 g brown lentils", "1 onion", "2 tbsp flour", "vinegar, sugar, salt, bay leaf", "4 eggs", "pickles, bread"],
    steps: ["Rinse the lentils and cook with the bay leaf for 25–30 minutes until soft.", "Fry the onion in oil, add the flour and make a roux.", "Stir the roux into the lentils and simmer for 5 minutes.", "Season with vinegar, sugar and salt. Serve with a fried egg and a pickle."] },

  "Bramboráky": { name: "Czech potato pancakes",
    ingredients: ["1 kg potatoes", "2 eggs", "4 tbsp plain flour", "4 cloves of garlic", "marjoram, caraway, salt, pepper", "lard or oil for frying"],
    steps: ["Grate the potatoes finely and squeeze out the water.", "Add the eggs, flour, garlic and spices and mix.", "Shape thin pancakes in hot fat and fry until golden on both sides.", "Serve warm, for example with sauerkraut."] },

  "Ovocné knedlíky": { name: "Fruit dumplings",
    ingredients: ["250 g quark", "250 g plain flour", "1 egg", "pinch of salt", "fruit (apricots, strawberries, plums)", "melted butter, sugar, grated quark"],
    steps: ["Work the quark, flour, egg and salt into a soft dough.", "Divide the dough, wrap a piece of fruit in each part and shape into a ball.", "Cook in salted boiling water for about 8 minutes.", "Serve with melted butter, sugar and quark."] },

  "Kuře na paprice s těstovinami": { name: "Chicken paprikash with pasta",
    ingredients: ["800 g boneless chicken thighs", "2 onions", "2 tbsp sweet paprika", "250 ml sour cream", "1 tbsp flour", "500 g pasta or small dumplings"],
    steps: ["Fry the onion in oil, add the chicken and brown it.", "Sprinkle with paprika, add 300 ml water and stew for 30 minutes.", "Mix the sour cream with the flour, stir into the sauce and simmer for 3 minutes.", "Serve with cooked pasta."] },

  "Pečené kuře s rýží": { name: "Roast chicken with rice",
    ingredients: ["1 whole chicken (about 1.4 kg)", "50 g butter", "caraway, salt, sweet paprika", "300 g rice", "fruit compote or cucumber salad"],
    steps: ["Wash and dry the chicken and rub it with salt, caraway, paprika and butter.", "Roast in a tin at 200 °C for about 75 minutes, basting now and then.", "Cook the rice as the packet says.", "Portion the chicken and serve with rice and the roasting juices."] },

  "Segedínský guláš s knedlíkem": { name: "Szeged goulash with dumplings",
    ingredients: ["700 g pork shoulder", "2 onions", "500 g sauerkraut", "2 tbsp sweet paprika", "250 ml cream, 2 tbsp flour", "caraway, salt, bread dumplings"],
    steps: ["Fry the onion, add the diced meat and brown it.", "Sprinkle with paprika and caraway, add water and stew for 1 hour.", "Add the rinsed sauerkraut and stew for another 30 minutes.", "Stir the cream mixed with flour into the goulash and simmer. Serve with dumplings."] },

  "Šunkofleky": { name: "Baked ham and pasta squares",
    ingredients: ["400 g square pasta (fleky)", "300 g ham", "1 onion", "3 eggs", "200 ml milk", "butter, salt, pepper, pickles"],
    steps: ["Cook and drain the pasta.", "Fry the onion in butter, mix with the pasta and chopped ham.", "Put into a greased baking dish and pour over the eggs whisked with milk and salt.", "Bake at 180 °C for about 25 minutes until golden. Serve with a pickle."] },

  "Špagety carbonara": { name: "Spaghetti carbonara",
    ingredients: ["400 g spaghetti", "150 g bacon or guanciale", "3 eggs + 1 yolk", "80 g parmesan or pecorino", "black pepper, salt"],
    steps: ["Cook the spaghetti al dente in salted water, keep a cup of the pasta water.", "Chop the bacon and fry until crisp.", "Whisk the eggs with the cheese and pepper.", "Take the pan off the heat, add the spaghetti, eggs and a little pasta water and stir quickly until creamy. The eggs must not scramble."] },

  "Rizoto s houbami": { name: "Mushroom risotto",
    ingredients: ["300 g arborio rice", "300 g mushrooms", "1 onion", "1.2 l hot vegetable stock", "50 g butter, 60 g parmesan", "salt, pepper, parsley"],
    steps: ["Fry the onion and sliced mushrooms in butter.", "Add the rice and toast it briefly.", "Add the hot stock a ladle at a time, stirring, for about 18 minutes.", "Stir in the butter and parmesan, season and sprinkle with parsley."] },

  "Losos s bramborem a brokolicí": { name: "Salmon with potatoes and broccoli",
    ingredients: ["4 salmon fillets", "800 g potatoes", "1 broccoli", "lemon, olive oil", "salt, pepper, dill"],
    steps: ["Boil the potatoes in salted water.", "Season the salmon and fry skin side down for 4 minutes, turn and cook for 2 more minutes.", "Steam or boil the broccoli for 4 minutes.", "Serve with lemon and dill."] },

  "Lasagne": { name: "Lasagne",
    ingredients: ["250 g lasagne sheets", "500 g minced meat", "700 g tomato passata", "1 onion, 2 cloves of garlic", "béchamel: 50 g butter, 50 g flour, 600 ml milk", "150 g mozzarella or parmesan"],
    steps: ["Fry the onion, garlic and meat, add the passata and cook for 20 minutes.", "Béchamel: fry the flour in butter, pour in the milk and cook, stirring, until thick.", "Layer sauce, sheets and béchamel in a baking dish. Top with cheese.", "Bake at 180 °C for about 40 minutes."] },

  "Španělská tortilla (bramborová omeleta)": { name: "Spanish tortilla (potato omelette)",
    ingredients: ["600 g potatoes", "1 onion", "6 eggs", "olive oil", "salt", "vegetable salad"],
    steps: ["Slice the potatoes and onion thinly and cook them slowly in oil for 15 minutes until soft.", "Whisk the eggs with salt and mix with the potatoes.", "Pour into the pan and cook over low heat for 6 minutes.", "Flip with the help of a plate and cook the other side. Serve with salad."] },

  "Francouzská quiche se špenátem": { name: "French spinach quiche",
    ingredients: ["1 pack puff or shortcrust pastry", "300 g spinach", "3 eggs", "200 ml cream", "100 g cheese (gouda or feta)", "garlic, salt, nutmeg"],
    steps: ["Line a tart tin with the pastry.", "Briefly wilt the spinach with garlic.", "Whisk the eggs with the cream, cheese and seasoning, add the spinach.", "Pour onto the pastry and bake at 180 °C for about 35 minutes."] },

  "Palačinky s tvarohem": { name: "Crêpes with quark",
    ingredients: ["200 g plain flour", "500 ml milk", "2 eggs", "pinch of salt", "250 g quark, 2 tbsp sugar, vanilla sugar", "fruit, oil"],
    steps: ["Whisk the flour, milk, eggs and salt into a thin batter. Let it rest for 10 minutes.", "Fry thin crêpes on both sides in a hot pan with a drop of oil.", "Mix the quark with the sugar and vanilla.", "Fill the crêpes with quark, roll up and garnish with fruit."] },

  // ===================== SNACKS =====================

  "Chlebíčky se šunkou a vajíčkem": { name: "Open sandwiches with ham and egg",
    ingredients: ["1 white baguette-style loaf", "200 g potato salad or cream cheese spread", "150 g ham", "4 hard-boiled eggs", "cucumber, tomato, bell pepper"],
    steps: ["Cut the loaf into diagonal slices.", "Spread with potato salad or cream cheese.", "Top with ham, egg and vegetables.", "Chill in the fridge for a while."] },

  "Rohlík s pomazánkou a zeleninou": { name: "Bread roll with spread and vegetables",
    ingredients: ["4 bread rolls", "150 g cream cheese", "chives", "cucumber, radishes, bell pepper"],
    steps: ["Cut the rolls lengthwise.", "Mix the cream cheese with chopped chives.", "Spread on the rolls.", "Add the sliced vegetables."] },

  "Hummus se zeleninou a krekry": { name: "Hummus with vegetables and crackers",
    ingredients: ["1 can chickpeas", "2 tbsp tahini", "1 clove of garlic", "juice of 1/2 lemon", "olive oil, salt, cumin", "carrot, cucumber, bell pepper, crackers"],
    steps: ["Drain the chickpeas (keep a little of the water).", "Blend the chickpeas with tahini, garlic, lemon, salt and cumin.", "Add chickpea water as needed to make it smooth.", "Drizzle with oil and serve with vegetable sticks and crackers."] },

  "Tvaroh s ovocem": { name: "Quark with fruit",
    ingredients: ["500 g soft quark", "4 tbsp plain yogurt", "2 tbsp honey", "2 cups fruit"],
    steps: ["Whip the quark with the yogurt and honey into a cream.", "Wash and cut the fruit.", "Serve in bowls with the fruit on top."] },

  "Jablko s arašídovým máslem": { name: "Apple with peanut butter",
    ingredients: ["4 apples", "4 tbsp peanut butter", "handful of rolled oats or raisins"],
    steps: ["Wash and core the apples and cut into wedges.", "Put the peanut butter into a bowl for dipping.", "Sprinkle with oats or raisins."] },

  "Sýr, krekry a hroznové víno": { name: "Cheese, crackers and grapes",
    ingredients: ["200 g cheese (Edam, gouda)", "crackers", "grapes"],
    steps: ["Cut the cheese into cubes.", "Wash the grapes and pick them off the stalks.", "Serve on a board with the crackers."] },

  "Ořechy a sušené ovoce": { name: "Nuts and dried fruit",
    ingredients: ["100 g walnuts or almonds", "100 g dried apricots, cranberries or raisins"],
    steps: ["Mix the nuts with the dried fruit.", "Divide into small bowls or bags; a portion is about a handful."] },

  // ===================== DINNER =====================

  "Bramborový salát s řízkem": { name: "Potato salad with schnitzel",
    ingredients: ["1 kg potatoes boiled in their skins (the day before)", "3 pickles, 1 onion, 1 carrot", "3 hard-boiled eggs", "4 tbsp mayonnaise, 2 tbsp mustard", "4 schnitzels (already fried, cold)", "salt, pepper, pickle brine"],
    steps: ["Peel and dice the potatoes.", "Add the chopped pickles, onion, cooked carrot and eggs.", "Stir in the mayonnaise, mustard, a little brine, salt and pepper.", "Let it rest in the fridge. Serve with cold schnitzel."] },

  "Řecký salát s pitou": { name: "Greek salad with pita",
    ingredients: ["4 tomatoes", "1 cucumber", "1 red onion, 1 bell pepper", "200 g feta", "olives, olive oil, oregano", "4 pita breads"],
    steps: ["Cut the vegetables into chunks.", "Add the olives and feta.", "Drizzle with olive oil and sprinkle with oregano.", "Serve with pita."] },

  "Těstovinový salát s tuňákem": { name: "Tuna pasta salad",
    ingredients: ["300 g pasta (fusilli)", "2 cans tuna", "1 can sweetcorn", "cherry tomatoes, cucumber", "3 tbsp yogurt, 1 tbsp mayonnaise", "lemon, salt, pepper"],
    steps: ["Cook the pasta and let it cool.", "Mix with the tuna, sweetcorn and chopped vegetables.", "Use the yogurt with mayonnaise and lemon as a dressing.", "Season and serve chilled."] },

  "Wrap s kuřetem a zeleninou": { name: "Chicken and vegetable wrap",
    ingredients: ["4 tortillas", "2 roast chicken breasts (leftovers are fine)", "iceberg lettuce, tomato, cucumber", "4 tbsp yogurt dressing", "grated cheese"],
    steps: ["Cut the chicken into strips.", "Spread the tortilla with dressing.", "Add lettuce, vegetables, chicken and cheese.", "Roll up tightly and cut in half."] },

  "Utopenci s chlebem": { name: "Pickled sausages with bread",
    ingredients: ["4 pickled sausages (bought or homemade)", "1 onion", "pickled chilli peppers", "dark bread"],
    steps: ["Take the sausages out of the brine and cut them open.", "Add onion rings and chilli peppers.", "Serve with bread."] },

  "Obložený talíř": { name: "Cold cuts platter",
    ingredients: ["200 g ham or salami", "200 g cheese (Edam, camembert)", "tomatoes, cucumber, bell pepper, radishes", "bread or rolls", "butter"],
    steps: ["Slice and roll up the ham and cheese.", "Cut the vegetables into slices and strips.", "Arrange everything nicely on a large plate.", "Serve with bread and butter."] },

  "Tvarohová pomazánka s pažitkou a chlebem": { name: "Quark spread with chives and bread",
    ingredients: ["250 g quark", "50 g soft butter", "1 small onion or chives", "salt, pepper, sweet paprika", "bread", "radishes"],
    steps: ["Cream the quark with the butter.", "Add chopped onion or chives, salt and pepper.", "Spread on bread and sprinkle with paprika.", "Serve with radishes."] },

  "Caprese s bagetou": { name: "Caprese with baguette",
    ingredients: ["4 large tomatoes", "250 g mozzarella", "fresh basil", "olive oil, balsamic vinegar", "salt, pepper", "baguette"],
    steps: ["Slice the tomatoes and mozzarella.", "Arrange them alternately on a plate with basil in between.", "Drizzle with oil and balsamic vinegar, season with salt and pepper.", "Serve with baguette."] },

  // ===================== WORLD CUISINES =====================

  "Americké palačinky s javorovým sirupem": { name: "American pancakes with maple syrup",
    ingredients: ["250 g plain flour", "2 tsp baking powder", "2 tbsp sugar", "2 eggs", "300 ml milk", "40 g melted butter", "maple syrup, blueberries"],
    steps: ["Mix the flour, baking powder and sugar.", "Add the eggs, milk and butter and stir briefly.", "Fry small thick pancakes on both sides in a pan.", "Serve with syrup and fruit."] },

  "Hovězí burger s hranolky": { name: "Beef burger with fries",
    ingredients: ["600 g minced beef", "4 burger buns", "4 slices cheddar", "tomato, lettuce, onion", "ketchup, mustard", "600 g fries"],
    steps: ["Shape the meat into 4 patties, season with salt and pepper.", "Fry in a hot pan for 3–4 minutes per side, adding the cheese at the end.", "Bake the fries in the oven until golden.", "Toast the buns and fill with meat, vegetables and sauces."] },

  "Mac and cheese": { name: "Mac and cheese",
    ingredients: ["400 g elbow macaroni", "50 g butter", "3 tbsp plain flour", "500 ml milk", "250 g cheddar", "salt, pepper, nutmeg"],
    steps: ["Cook the pasta as the packet says.", "Make a roux from the butter and flour, pour in the milk and cook until thick.", "Stir in the grated cheese and season.", "Mix with the pasta; bake briefly if you like."] },

  "Caesar salát s kuřetem": { name: "Chicken Caesar salad",
    ingredients: ["2 romaine lettuces", "400 g chicken breast", "80 g parmesan", "croutons", "Caesar dressing (mayonnaise, anchovies, garlic, lemon)"],
    steps: ["Season the chicken, fry it and slice.", "Tear the lettuce and toss with the dressing.", "Add the chicken, croutons and parmesan shavings."] },

  "Gazpacho": { name: "Gazpacho",
    ingredients: ["1 kg ripe tomatoes", "1 cucumber", "1 red bell pepper", "1 clove of garlic", "4 tbsp olive oil", "2 tbsp wine vinegar", "slice of white bread, salt"],
    steps: ["Roughly chop the vegetables.", "Blend with the bread, garlic, oil and vinegar until smooth.", "Salt and chill for at least an hour.", "Serve cold, drizzled with oil."] },

  "Paella s kuřetem a mořskými plody": { name: "Chicken and seafood paella",
    ingredients: ["350 g paella rice", "300 g chicken thighs", "300 g seafood", "1 bell pepper, 1 onion, 2 tomatoes", "1 l stock", "saffron, smoked paprika", "olive oil, lemon"],
    steps: ["Brown the chicken in oil, add the onion, pepper and tomatoes.", "Add the rice and spices and toast briefly.", "Pour in the stock and cook for 15 minutes without stirring.", "Add the seafood and cook for another 5–8 minutes. Serve with lemon."] },

  "Chléb s rajčaty a šunkou serrano": { name: "Tomato bread with serrano ham",
    ingredients: ["8 slices white bread or baguette", "4 ripe tomatoes", "2 cloves of garlic", "olive oil, salt", "150 g serrano ham"],
    steps: ["Toast the bread until golden.", "Rub it with garlic and a halved tomato.", "Drizzle with oil, salt and top with ham."] },

  "Francouzská cibulačka": { name: "French onion soup",
    ingredients: ["1 kg onions", "50 g butter", "1 tbsp plain flour", "1 l vegetable stock", "100 ml white wine", "baguette", "150 g gruyère or Emmental"],
    steps: ["Slice the onions and caramelise them slowly in butter for 30 minutes.", "Dust with flour, pour in the wine and stock, cook for 20 minutes.", "Pour into bowls and top with baguette and cheese.", "Grill briefly until the cheese melts."] },

  "Ratatouille s bagetou": { name: "Ratatouille with baguette",
    ingredients: ["2 aubergines", "2 courgettes", "2 bell peppers", "4 tomatoes", "1 onion, 3 cloves of garlic", "olive oil, thyme, basil", "baguette"],
    steps: ["Dice the vegetables.", "Fry the onion and garlic in oil, adding the vegetables bit by bit.", "Stew covered for 30–40 minutes, season with herbs.", "Serve with baguette."] },

  "Croissant s máslem a džemem": { name: "Croissant with butter and jam",
    ingredients: ["8 croissants", "butter", "jam", "coffee or cocoa"],
    steps: ["Warm the croissants briefly in the oven.", "Serve with butter and jam."] },

  "Salát Niçoise": { name: "Niçoise salad",
    ingredients: ["2 cans tuna", "4 eggs", "300 g green beans", "400 g small potatoes", "tomatoes, olives, lettuce", "olive oil, Dijon mustard, lemon"],
    steps: ["Boil the potatoes, beans and eggs.", "Arrange the lettuce, potatoes, beans, tomatoes and olives on a plate.", "Add the tuna and quartered eggs.", "Pour over a dressing of oil, mustard and lemon."] },

  "Kuřecí tikka masala s rýží": { name: "Chicken tikka masala with rice",
    ingredients: ["600 g chicken breast", "200 g plain yogurt", "400 g tomato passata", "150 ml cream", "onion, garlic, ginger", "garam masala, turmeric, paprika", "300 g basmati rice"],
    steps: ["Cut up the chicken and marinate it in yogurt with the spices.", "Fry the meat, add the onion, garlic and ginger.", "Pour in the passata and cream, cook for 15 minutes.", "Serve with rice."] },

  "Dál z červené čočky": { name: "Red lentil dal",
    ingredients: ["300 g red lentils", "1 onion, 2 cloves of garlic, ginger", "400 g chopped tomatoes", "1 l water or stock", "turmeric, cumin, coriander", "oil, lemon, fresh coriander"],
    steps: ["Fry the onion, garlic, ginger and spices in oil.", "Add the lentils, tomatoes and water.", "Cook for 20–25 minutes until soft.", "Season with salt and lemon."] },

  "Zeleninové kari s cizrnou a rýží": { name: "Vegetable chickpea curry with rice",
    ingredients: ["2 cans chickpeas", "400 ml coconut milk", "400 g chopped tomatoes", "1 onion, garlic, ginger", "spinach or cauliflower", "curry powder", "300 g rice"],
    steps: ["Fry the onion, garlic, ginger and curry powder.", "Add the tomatoes, coconut milk and chickpeas, cook for 15 minutes.", "Stir in the vegetables and heat through.", "Serve with rice."] },

  "Kuřecí pad thai": { name: "Chicken pad thai",
    ingredients: ["300 g rice noodles", "400 g chicken breast", "2 eggs", "bean sprouts, spring onions", "3 tbsp fish sauce, 2 tbsp sugar, lime", "peanuts, oil"],
    steps: ["Soak the noodles as the packet says.", "Fry the chicken, push it aside and scramble the eggs in the pan.", "Add the noodles and sauce, toss with the sprouts.", "Sprinkle with peanuts and squeeze lime over."] },

  "Smažená rýže se zeleninou a vejcem": { name: "Egg fried rice with vegetables",
    ingredients: ["600 g cooked, cooled rice", "3 eggs", "carrot, peas, spring onions", "3 tbsp soy sauce", "garlic, ginger, sesame oil"],
    steps: ["Stir-fry the vegetables with garlic and ginger in oil.", "Add the rice and fry over high heat.", "Make room, scramble the eggs and mix them into the rice.", "Season with soy sauce."] },

  "Miso polévka s tofu": { name: "Miso soup with tofu",
    ingredients: ["1 l water or dashi stock", "4 tbsp miso paste", "200 g tofu", "wakame seaweed", "spring onions"],
    steps: ["Bring the water to just below boiling.", "Add the soaked seaweed and diced tofu.", "Dissolve the miso in a little stock and pour it back; do not boil again.", "Sprinkle with spring onions."] },

  "Letní závitky s krevetami": { name: "Summer rolls with prawns",
    ingredients: ["12 rice paper sheets", "250 g cooked prawns", "100 g rice noodles", "lettuce, carrot, cucumber, mint", "peanut or sweet chilli sauce"],
    steps: ["Cook the noodles and cut the vegetables into thin strips.", "Briefly soak the rice paper in lukewarm water.", "Fill with vegetables, noodles and prawns and roll up.", "Serve with the sauce."] },

  "Musaka": { name: "Moussaka",
    ingredients: ["3 aubergines", "500 g minced meat", "400 g chopped tomatoes", "onion, garlic, cinnamon, oregano", "500 ml béchamel", "100 g grated cheese"],
    steps: ["Slice and fry the aubergines.", "Fry the meat with the onion, add the tomatoes and spices.", "Layer the aubergine and meat, pour over the béchamel and sprinkle with cheese.", "Bake for 40 minutes at 180 °C."] },

  "Kuřecí souvlaki s tzatziki": { name: "Chicken souvlaki with tzatziki",
    ingredients: ["700 g boneless chicken thighs", "olive oil, lemon, oregano, garlic", "300 g Greek yogurt, 1 cucumber", "4 pita breads", "tomatoes, red onion"],
    steps: ["Cut up the meat and marinate it in oil, lemon and oregano.", "Thread onto skewers and grill or fry.", "Mix the yogurt with grated cucumber and garlic.", "Serve in pita with vegetables and tzatziki."] },

  "Řecký jogurt s medem a ořechy": { name: "Greek yogurt with honey and nuts",
    ingredients: ["600 g Greek yogurt", "4 tbsp honey", "80 g walnuts"],
    steps: ["Divide the yogurt into bowls.", "Drizzle with honey and sprinkle with nuts."] },

  "Pizza Margherita": { name: "Pizza Margherita",
    ingredients: ["500 g pizza dough", "300 g tomato passata", "250 g mozzarella", "fresh basil", "olive oil, salt, oregano"],
    steps: ["Roll the dough into two thin bases.", "Spread with passata, salt and add oregano.", "Top with mozzarella and bake for 8–10 minutes at the highest temperature.", "Garnish with basil and drizzle with oil."] },

  "Bruschetta s rajčaty": { name: "Tomato bruschetta",
    ingredients: ["8 slices ciabatta or baguette", "4 tomatoes", "1 clove of garlic", "basil", "olive oil, salt"],
    steps: ["Toast the bread and rub with garlic.", "Dice the tomatoes and mix with basil, oil and salt.", "Pile onto the bread and serve at once."] },

  // ===================== ADDED: so every cuisine has something for every part of the day =====================

  "Italská frittata se zeleninou": { name: "Italian vegetable frittata",
    ingredients: ["8 eggs", "1 courgette", "1 bell pepper", "handful of cherry tomatoes", "50 g parmesan", "olive oil, salt, pepper, basil"],
    steps: ["Chop the vegetables and fry them briefly in olive oil.", "Whisk the eggs with the parmesan, salt and pepper and pour over the vegetables.", "Cook covered over low heat for about 8 minutes until the eggs set.", "Sprinkle with basil and cut into wedges."] },

  "Churros s horkou čokoládou": { name: "Churros with hot chocolate",
    ingredients: ["250 ml water", "50 g butter", "150 g plain flour", "2 eggs", "oil for frying, cinnamon sugar", "150 g dark chocolate, 200 ml milk"],
    steps: ["Bring the water and butter to a boil, tip in the flour and stir until the dough comes away from the pan.", "Let it cool a little and work in the eggs.", "Pipe the dough into hot oil and fry until golden.", "Roll in cinnamon sugar. Melt the chocolate in hot milk and serve for dipping."] },

  "Talířek tapas: olivy, sýr manchego a mandle": { name: "Tapas plate: olives, manchego and almonds",
    ingredients: ["150 g olives", "120 g manchego cheese", "60 g roasted almonds"],
    steps: ["Cut the cheese into small triangles.", "Serve on a plate with the olives and almonds."] },

  "Bageta se sýrem brie a hruškou": { name: "Baguette with brie and pear",
    ingredients: ["1 baguette", "150 g brie", "2 pears", "1 tsp honey"],
    steps: ["Slice the baguette.", "Top each slice with a piece of brie and a slice of pear.", "Drizzle with a little honey."] },

  "Chléb s fetou, rajčaty a olivami": { name: "Bread with feta, tomatoes and olives",
    ingredients: ["8 slices of bread", "200 g feta", "4 tomatoes", "handful of olives", "olive oil, oregano"],
    steps: ["Toast the bread.", "Top with tomato slices and crumbled feta.", "Add the olives, drizzle with oil and sprinkle with oregano."] },

  "Avgolemono (kuřecí polévka s citronem)": { name: "Avgolemono (chicken and lemon soup)",
    ingredients: ["400 g chicken breast", "1.5 l chicken stock", "100 g rice", "2 eggs", "juice of 2 lemons", "salt, pepper, dill"],
    steps: ["Cook the chicken in the stock (20 minutes), take it out and shred it.", "Cook the rice in the stock until soft.", "Whisk the eggs with the lemon juice and slowly add a ladle of hot stock.", "Pour the mixture back into the soup, return the meat and do not boil again. Season with salt, pepper and dill."] },

  "Krémová kukuřičná polévka": { name: "Creamy corn chowder",
    ingredients: ["400 g sweetcorn (frozen or canned)", "3 potatoes", "1 onion", "800 ml vegetable stock", "150 ml cream", "butter, salt, pepper, chives"],
    steps: ["Fry the onion in butter, add the diced potatoes and the stock.", "Cook for 15 minutes, then add the sweetcorn and cook for 5 more minutes.", "Blend half of the soup and pour it back.", "Stir in the cream, season and sprinkle with chives."] },

  "Masala omeleta s chlebem": { name: "Masala omelette with bread",
    ingredients: ["8 eggs", "1 onion", "1 tomato", "1 green chilli (optional)", "fresh coriander, turmeric, salt", "oil, 8 slices of bread"],
    steps: ["Finely chop the onion, tomato, chilli and coriander.", "Whisk the eggs with salt and a pinch of turmeric and stir in the vegetables.", "Fry four omelettes in oil on both sides.", "Serve with toasted bread."] },

  "Mango lassi": { name: "Mango lassi",
    ingredients: ["2 ripe mangoes (or 400 g mango purée)", "500 g plain yogurt", "200 ml milk", "1 tbsp honey", "pinch of cardamom"],
    steps: ["Peel and chop the mango.", "Blend with the yogurt, milk and honey until smooth.", "Pour into glasses and dust with cardamom."] },

  "Cizrnový salát chana chaat s naanem": { name: "Chana chaat chickpea salad with naan",
    ingredients: ["2 cans chickpeas", "1 cucumber", "2 tomatoes", "1 red onion", "juice of 1 lemon, cumin, chilli, fresh coriander", "4 naan breads, plain yogurt"],
    steps: ["Drain and rinse the chickpeas.", "Dice the vegetables finely and mix with the chickpeas.", "Season with lemon, cumin, chilli, salt and coriander.", "Serve with warm naan and a spoonful of yogurt."] },

  "Rýžová kaše congee s vejcem": { name: "Congee rice porridge with egg",
    ingredients: ["200 g jasmine rice", "1.8 l water or stock", "piece of ginger", "4 eggs", "spring onions", "soy sauce, sesame oil"],
    steps: ["Rinse the rice and simmer it with the water and ginger for about 40 minutes, stirring now and then.", "The porridge should be thick and creamy. Salt it.", "Soft-boil the eggs (6 minutes).", "Serve the porridge in bowls with an egg and spring onions, drizzled with soy sauce and sesame oil."] },

  "Edamame s mořskou solí": { name: "Edamame with sea salt",
    ingredients: ["500 g frozen edamame in pods", "coarse sea salt"],
    steps: ["Boil the edamame for 4–5 minutes in salted water.", "Drain, sprinkle with coarse salt and serve. Eat only the beans, not the pods."] },

  "Kuřecí prsa s pečenou zeleninou": { name: "Chicken breast with roasted vegetables",
    ingredients: ["4 chicken breasts", "600 g potatoes", "2 bell peppers", "1 courgette", "1 red onion", "olive oil, salt, pepper, thyme, garlic"],
    steps: ["Cut the vegetables and potatoes into pieces, toss with oil, salt and thyme and spread on a baking tray.", "Roast for 15 minutes at 200 °C.", "Season the chicken with salt, pepper and garlic and lay it among the vegetables.", "Roast for another 20–25 minutes until the meat is cooked through."] },
};
