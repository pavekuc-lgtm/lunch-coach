// home.js — the screens of the app and moving between them.
//
// Home shows four big areas: Nákupy, Vaření, Skenování and Administrace.
//   Nákupy        the shopping list (shopping.js). It opens as a window over the current screen.
//   Vaření        ideas what to cook: the part of the page that used to be the whole home page.
//   Skenování     everything that uses the camera: barcodes, a photo of a meal, the fridge, the pantry.
//   Administrace  all the settings: the shopping list, the profile, and for the administrator
//                 the meals and the family.
// Inside an area, the bar at the bottom leads to the others with one tap. The logo leads home.
// Which screen is shown is written on <body data-screen="…">; style.css shows that one only.

function showScreen(name) {
  document.body.dataset.screen = name;
  document.querySelectorAll("#tabbar button").forEach(button => {
    button.classList.toggle("active", button.dataset.go === name);
  });
  window.scrollTo(0, 0);
}

// Anything with data-go="…" leads to that area: the tiles, the bottom bar, the logo.
document.addEventListener("click", event => {
  const button = event.target.closest("[data-go]");
  if (!button) return;
  const shop = document.getElementById("shop");
  if (button.dataset.go === "shop") {
    if (!shop.open) openShop();
    return;
  }
  if (shop.open) shop.close();
  showScreen(button.dataset.go);
});

// Skenování
document.getElementById("scan-code").addEventListener("click", openScanner);
document.getElementById("scan-meal").addEventListener("click", addMeal);   // the new-meal form starts with "Vyfotit jídlo a rozpoznat"
document.getElementById("scan-stock").addEventListener("click", () => openShop("photos"));

// Administrace
document.getElementById("menu-shop").addEventListener("click", () => openShop("edit"));
document.getElementById("menu-people").addEventListener("click", () => openShop("notify"));
document.getElementById("menu-profile").addEventListener("click", () => {
  if (user) openProfile();
  else document.getElementById("login").showModal();
});
