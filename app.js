// ===== Contact form thank-you message (contact.html) =====
const form = document.getElementById("contactForm");
if (form) form.addEventListener("submit", e => {
  e.preventDefault();
  document.getElementById("thanks").hidden = false;
  form.reset();
});

// ===== Login form (login.html). Not connected to a server yet. =====
const loginForm = document.getElementById("loginForm");
if (loginForm) loginForm.addEventListener("submit", e => {
  e.preventDefault();
  document.getElementById("loginMsg").hidden = false;
});

// ===== Cart pop-out: works on every page, saved in the browser =====
const CART_KEY = "basefit-cart";
const money = n => "$" + n.toLocaleString("en-US");

// Build the pop-out once and add it to the page
document.body.insertAdjacentHTML("beforeend", `
  <div class="cart-overlay" id="cartOverlay"></div>
  <aside class="cart-drawer" id="cartDrawer" role="dialog" aria-label="Your cart" aria-hidden="true">
    <div class="cart-head"><h2>Your Cart</h2><button type="button" class="cart-close" id="cartClose" aria-label="Close cart">&times;</button></div>
    <div class="cart-items" id="cartItems"></div>
    <p class="cart-empty" id="cartEmpty">Your cart is empty.<br><a href="classes.html">Browse classes</a> or <a href="plans.html">see plans</a>.</p>
    <div class="cart-foot" id="cartFoot">
      <p class="row"><span>Items</span><span id="cartCount">0</span></p>
      <p class="row total"><span>Total</span><span id="cartTotal">$0</span></p>
      <button type="button" class="btn" id="checkoutBtn">Checkout</button>
      <p class="thanks" id="checkoutMsg" hidden>Checkout is not connected to payments yet.</p>
      <button type="button" class="link-btn" id="clearCart">Clear cart</button>
    </div>
  </aside>`);

const drawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("cartOverlay");

function openCart() {
  renderCart();
  drawer.classList.add("open");
  overlay.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("cart-open");
  document.getElementById("cartClose").focus();
}

function closeCart() {
  drawer.classList.remove("open");
  overlay.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("cart-open");
}

function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; }
}

function saveCart(cart) {
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {}
  updateCount();
  renderCart();
}

function updateCount() {
  const n = getCart().reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll(".cart .count").forEach(el => (el.textContent = n));
}

function renderCart() {
  const box = document.getElementById("cartItems");
  const cart = getCart();
  document.getElementById("cartEmpty").hidden = cart.length > 0;
  document.getElementById("cartFoot").hidden = cart.length === 0;
  box.hidden = cart.length === 0;
  document.getElementById("checkoutMsg").hidden = true;
  box.textContent = "";

  cart.forEach((item, i) => {
    const row = document.createElement("div");
    row.className = "cart-item";

    const info = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = item.name;
    const each = document.createElement("p");
    each.className = "meta";
    each.textContent = money(item.price) + " each";
    info.append(title, each);

    const qty = document.createElement("div");
    qty.className = "qty";
    const minus = document.createElement("button");
    minus.type = "button";
    minus.textContent = "\u2212";
    minus.setAttribute("aria-label", "Less");
    const num = document.createElement("span");
    num.textContent = item.qty;
    const plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", "More");
    qty.append(minus, num, plus);

    const price = document.createElement("div");
    price.className = "cart-price";
    price.textContent = money(item.price * item.qty);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove";
    remove.textContent = "Remove";

    minus.addEventListener("click", () => {
      const c = getCart();
      c[i].qty -= 1;
      saveCart(c.filter(x => x.qty > 0));
    });
    plus.addEventListener("click", () => {
      const c = getCart();
      c[i].qty += 1;
      saveCart(c);
    });
    remove.addEventListener("click", () => saveCart(getCart().filter((_, idx) => idx !== i)));

    row.append(info, qty, price, remove);
    box.append(row);
  });

  document.getElementById("cartCount").textContent = cart.reduce((s, x) => s + x.qty, 0);
  document.getElementById("cartTotal").textContent = money(cart.reduce((s, x) => s + x.price * x.qty, 0));
}

// The CART link in the header opens the pop-out
document.querySelectorAll(".cart").forEach(link =>
  link.addEventListener("click", e => {
    e.preventDefault();
    openCart();
  })
);

// "Book Now" / "Choose" buttons with data-add put the item in the cart and open it
document.querySelectorAll("[data-add]").forEach(btn => {
  btn.addEventListener("click", () => {
    const cart = getCart();
    const name = btn.dataset.name;
    const found = cart.find(item => item.name === name);
    if (found) found.qty += 1;
    else cart.push({ name, price: Number(btn.dataset.price), qty: 1 });
    saveCart(cart);
    openCart();
  });
});

document.getElementById("cartClose").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeCart(); });
document.getElementById("clearCart").addEventListener("click", () => saveCart([]));
document.getElementById("checkoutBtn").addEventListener("click", () => (document.getElementById("checkoutMsg").hidden = false));

updateCount();
renderCart();


// ===== Dark mode switch (added to the header on every page) =====
const THEME_KEY = "basefit-theme";
const themeNow = () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem(THEME_KEY, theme); } catch {}
  document.querySelectorAll(".theme-switch input").forEach(box => (box.checked = theme === "dark"));
}

/*
  Switch from Uiverse.io by nihad-abbasov - https://uiverse.io/nihad-abbasov/smooth-fly-9
  MIT License, Copyright (c) Galahhad, Galahhad (Galahad), nihad-abbasov (Nihad Abbasov)
*/
document.querySelectorAll(".orange").forEach(group => {
  const label = document.createElement("label");
  label.className = "theme-switch";
  label.title = "Dark mode";
  label.innerHTML =
    '<input type="checkbox" aria-label="Dark mode">' +
    '<div class="theme-switch__slider"><div class="theme-switch__circle"></div></div>';

  const box = label.querySelector("input");
  box.checked = themeNow() === "dark";
  box.addEventListener("change", () => setTheme(box.checked ? "dark" : "light"));

  group.insertBefore(label, group.querySelector("button"));
});
