// scan.js — scan a product's barcode (EAN) with the phone camera,
// look up its nutrition, and count what I ate into today.
//
// Two helpers do the hard work:
//  - html5-qrcode (vendor/html5-qrcode.min.js): reads barcodes from the camera picture.
//    It is loaded only when the scanner is opened, because it is a big file.
//  - Open Food Facts (openfoodfacts.org): a free, public database of food products.

const scanDialog = document.getElementById("scan");
let scanner = null;        // the running camera scanner (or null)
let scannedFood = null;    // the product found: { name, per100: {kcal, protein, carbs, fat} }

// Load the barcode library the first time it's needed.
function loadScannerLibrary() {
  if (window.Html5Qrcode) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "vendor/html5-qrcode.min.js";
    script.onload = resolve;
    script.onerror = () => reject(new Error("library"));
    document.head.appendChild(script);
  });
}

async function openScanner() {
  if (!user) {
    toast(t("Pro zapisování jídel se nejdřív přihlas."), true);
    document.getElementById("login").showModal();
    return;
  }
  scannedFood = null;
  document.getElementById("scan-eat").hidden = true;
  document.getElementById("scan-body").innerHTML = `
    <h3>${SCAN_ICON} ${t("Skenovat")}</h3>
    <p class="recipe-note">${t("Namiř foťák na čárový kód (EAN) na obalu. Nebo číslo pod kódem opiš ručně.")}</p>
    <div id="scan-reader"></div>
    <div class="url-row">
      <input id="scan-code" inputmode="numeric" placeholder="${t("např.")} 8594001234567">
      <button class="ghost" id="scan-find">${t("Vyhledat")}</button>
    </div>
    <div id="scan-result"></div>`;
  document.getElementById("scan-find").addEventListener("click", () => {
    lookUpProduct(document.getElementById("scan-code").value.replace(/\D/g, ""));
  });
  scanDialog.showModal();
  startCamera();
}

async function startCamera() {
  const reader = document.getElementById("scan-reader");
  try {
    await loadScannerLibrary();
    const formats = Html5QrcodeSupportedFormats;
    scanner = new Html5Qrcode("scan-reader", {
      formatsToSupport: [formats.EAN_13, formats.EAN_8, formats.UPC_A, formats.UPC_E],
      experimentalFeatures: { useBarCodeDetectorIfSupported: true },   // faster where the phone can do it itself
      verbose: false,
    });
    await scanner.start(
      { facingMode: "environment" },                       // the back camera
      { fps: 10, qrbox: { width: 260, height: 130 } },
      code => {                                            // a barcode was read
        stopCamera();
        reader.hidden = true;                              // done: make room for the product
        document.getElementById("scan-code").value = code;
        lookUpProduct(code);
      },
      () => {}                                             // nothing found in this frame: keep looking
    );
  } catch (error) {
    scanner = null;
    reader.innerHTML = `<p class="recipe-note" style="padding:12px">${t("Foťák se nepodařilo spustit (chybí povolení, nebo ho zařízení nemá). Opiš číslo pod čárovým kódem ručně.")}</p>`;
  }
}

async function stopCamera() {
  const running = scanner;
  scanner = null;
  if (!running) return;
  try {
    await running.stop();
    running.clear();
  } catch (error) { /* it was already stopped */ }
}

// Ask Open Food Facts about the product and show what we found.
async function lookUpProduct(code) {
  const box = document.getElementById("scan-result");
  if (code.length < 8) { toast(t("Čárový kód má 8 až 13 číslic."), true); return; }
  box.innerHTML = `<p class="recipe-note">${t("Hledám výrobek {code}…", { code })}</p>`;
  let product = null;
  try {
    const answer = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json` +
      "?fields=product_name,product_name_cs,product_name_en,brands,nutriments,serving_quantity,image_front_small_url");
    const data = await answer.json();
    if (data.status === 1) product = data.product;
  } catch (error) {
    box.innerHTML = `<p class="recipe-note">${t("Databázi výrobků se nepodařilo načíst. Zkus to znovu.")}</p>`;
    return;
  }
  const n = product ? product.nutriments || {} : {};
  if (!product || n["energy-kcal_100g"] === undefined) {
    box.innerHTML = `<p class="recipe-note">${product
      ? t("Tento výrobek v databázi nemá výživové hodnoty.")
      : t("Výrobek s tímto kódem v databázi Open Food Facts není.")}
      ${t("Můžeš ho přidat přes „＋ Přidat vlastní jídlo“.")}</p>`;
    scannedFood = null;
    document.getElementById("scan-eat").hidden = true;
    return;
  }

  const number = key => Number(n[key]) || 0;
  scannedFood = {
    name: [(LANG === "en" ? product.product_name_en : product.product_name_cs) || product.product_name || t("Výrobek") + " " + code, product.brands?.split(",")[0]]
      .filter(Boolean).join(", "),
    per100: { kcal: number("energy-kcal_100g"), protein: number("proteins_100g"),
              carbs: number("carbohydrates_100g"), fat: number("fat_100g") },
  };
  const grams = Math.round(Number(product.serving_quantity)) || 100;
  box.innerHTML = `
    <div class="scan-product">
      ${product.image_front_small_url ? `<img src="${escapeHtml(product.image_front_small_url)}" alt="">` : ""}
      <div><strong>${escapeHtml(scannedFood.name)}</strong>
        <span>${t("na 100 g")}: ${Math.round(scannedFood.per100.kcal)} kcal · ${t("B")} ${scannedFood.per100.protein} g ·
          ${t("S")} ${scannedFood.per100.carbs} g · ${t("T")} ${scannedFood.per100.fat} g</span></div>
    </div>
    <div class="form-grid"><label class="wide">${byGender(t("Kolik jsem snědl (g nebo ml)"), t("Kolik jsem snědla (g nebo ml)"))}
      <input id="scan-grams" type="number" min="1" value="${grams}"></label></div>
    <p class="recipe-note" id="scan-total"></p>
    <p class="recipe-note">${t("Data")}: <a href="https://world.openfoodfacts.org/product/${code}" target="_blank">Open Food Facts</a></p>`;
  document.getElementById("scan-grams").addEventListener("input", showScanTotal);
  document.getElementById("scan-eat").hidden = false;
  showScanTotal();
}

// The values for the amount I ate.
function scanPortion() {
  const grams = Number(document.getElementById("scan-grams").value) || 0;
  const portion = {};
  for (const key in scannedFood.per100) portion[key] = Math.round(scannedFood.per100[key] * grams / 10) / 10;
  portion.kcal = Math.round(portion.kcal);
  return { grams, portion };
}

function showScanTotal() {
  const { portion } = scanPortion();
  const share = goalShare(portion);
  document.getElementById("scan-total").textContent =
    `${t("Započítá se")}: ${portion.kcal} kcal · ${t("bílkoviny")} ${portion.protein} g · ${t("sacharidy")} ${portion.carbs} g · ${t("tuky")} ${portion.fat} g` +
    (share ? ` (${share.kcal} ${t("% denního cíle")})` : "");
}

// "I ate this": save it like a meal, into the part of the day the app is at.
document.getElementById("scan-eat").addEventListener("click", async () => {
  if (!scannedFood) return;
  const { grams, portion } = scanPortion();
  if (grams <= 0) { toast(t("Zadej, kolik gramů to bylo."), true); return; }
  const course = activeCourse === "lunch" ? "main" : activeCourse;
  const food = { name: `${scannedFood.name} (${grams} g)`, course, nutrition: portion };
  if (await eatMeal(food, false)) scanDialog.close();
});

document.getElementById("scan-close").addEventListener("click", () => scanDialog.close());
// Whenever the window closes (button, Esc, after saving): switch the camera off.
scanDialog.addEventListener("close", stopCamera);
