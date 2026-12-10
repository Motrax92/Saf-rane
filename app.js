const STORAGE = {
  products: "safrane_products_v1",
  cart: "safrane_cart_v1",
  users: "safrane_users_v1",
  session: "safrane_session_v1"
};
const PASSWORD_HASH_ALGORITHM = "PBKDF2-SHA256";
const PASSWORD_HASH_ITERATIONS = 210000;
const productPhotos = [
  "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=720&q=82",
  "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=720&q=82",
  "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=720&q=82",
  "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=720&q=82",
  "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=720&q=82",
  "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=720&q=82"
];
const starterProducts = [
  { id: "p1", name: "Lait douceur", category: "Lait pour le corps", price: 6500, description: "Hydratation & confort", image: productPhotos[0], inStock: true, tag: "Le favori" },
  { id: "p2", name: "Savon aux plantes", category: "Savon", price: 2500, description: "Nettoie tout en douceur", image: productPhotos[1], inStock: true, tag: "Naturel" },
  { id: "p3", name: "Masque éclat", category: "Masque", price: 5000, description: "Un teint frais & lumineux", image: productPhotos[2], inStock: true, tag: "Rituel éclat" },
  { id: "p4", name: "Lait velours", category: "Lait pour le corps", price: 7500, description: "Le geste douceur du quotidien", image: productPhotos[3], inStock: true, tag: "Nouveau" },
  { id: "p5", name: "Savon douceur", category: "Savon", price: 2000, description: "Un moment de soin délicat", image: productPhotos[4], inStock: false, tag: "Bientôt de retour" },
  { id: "p6", name: "Masque purifiant", category: "Masque", price: 4500, description: "Une pause beauté pour la peau", image: productPhotos[5], inStock: true, tag: "Soin visage" }
];
let countries = [
  ["ML", "Mali", "223", 8], ["SN", "Sénégal", "221", 9], ["CI", "Côte d’Ivoire", "225", 10],
  ["BF", "Burkina Faso", "226", 8], ["NE", "Niger", "227", 8], ["GN", "Guinée", "224", 9],
  ["GM", "Gambie", "220", 7], ["MR", "Mauritanie", "222", 8], ["GH", "Ghana", "233", 9],
  ["TG", "Togo", "228", 8], ["BJ", "Bénin", "229", 8], ["NG", "Nigeria", "234", 10],
  ["CM", "Cameroun", "237", 9], ["TD", "Tchad", "235", 8], ["CF", "Centrafrique", "236", 8],
  ["GA", "Gabon", "241", 8], ["CG", "Congo", "242", 9],   ["CD", "RD Congo", "243", 9], ["GW", "Guinée-Bissau", "245", 9], ["LR", "Liberia", "231", 8],
  ["SL", "Sierra Leone", "232", 8], ["ZA", "Afrique du Sud", "27", 9], ["MA", "Maroc", "212", 9],
  ["DZ", "Algérie", "213", 9], ["TN", "Tunisie", "216", 8], ["EG", "Égypte", "20", 10],
  ["ET", "Éthiopie", "251", 9], ["KE", "Kenya", "254", 9], ["TZ", "Tanzanie", "255", 9],
  ["UG", "Ouganda", "256", 9], ["RW", "Rwanda", "250", 9], ["BI", "Burundi", "257", 8],
  ["ZM", "Zambie", "260", 9], ["ZW", "Zimbabwe", "263", 9], ["MZ", "Mozambique", "258", 9],
  ["AO", "Angola", "244", 9], ["MG", "Madagascar", "261", 9], ["MU", "Maurice", "230", 8],
  ["FR", "France", "33", 9], ["BE", "Belgique", "32", 9], ["CH", "Suisse", "41", 9],
  ["ES", "Espagne", "34", 9], ["IT", "Italie", "39", 10], ["DE", "Allemagne", "49", 10],
  ["GB", "Royaume-Uni", "44", 10], ["PT", "Portugal", "351", 9], ["NL", "Pays-Bas", "31", 9],
  ["US", "États-Unis", "1", 10], ["CA", "Canada", "1", 10], ["BR", "Brésil", "55", 11],
  ["MX", "Mexique", "52", 10], ["CN", "Chine", "86", 11], ["IN", "Inde", "91", 10],
  ["JP", "Japon", "81", 10], ["AE", "Émirats arabes unis", "971", 9], ["SA", "Arabie saoudite", "966", 9],
  ["TR", "Turquie", "90", 10], ["RU", "Russie", "7", 10], ["AU", "Australie", "61", 9],
  ["NZ", "Nouvelle-Zélande", "64", 9], ["IS", "Islande", "354", 7], ["SE", "Suède", "46", 9],
  ["NO", "Norvège", "47", 8], ["DK", "Danemark", "45", 8], ["FI", "Finlande", "358", 9],
  ["IE", "Irlande", "353", 9], ["LU", "Luxembourg", "352", 9], ["PL", "Pologne", "48", 9],
  ["RO", "Roumanie", "40", 9], ["GR", "Grèce", "30", 10], ["UA", "Ukraine", "380", 9],
  ["IL", "Israël", "972", 9], ["PK", "Pakistan", "92", 10], ["KR", "Corée du Sud", "82", 10],
  ["ID", "Indonésie", "62", 10], ["TH", "Thaïlande", "66", 9], ["PH", "Philippines", "63", 10],
  ["SG", "Singapour", "65", 8], ["HK", "Hong Kong", "852", 8], ["AR", "Argentine", "54", 10],
  ["CL", "Chili", "56", 9], ["CO", "Colombie", "57", 10]
];
const countrySelect = document.querySelector('[name="countryCode"]');
const authCountrySelect = document.querySelector('[name="authCountryCode"]');
const productGrid = document.getElementById("productGrid");
const cartDialog = document.getElementById("cartDialog");
let products = readStored(STORAGE.products, starterProducts);
let cart = readStored(STORAGE.cart, []);
let users = readStored(STORAGE.users, []);
let currentCategory = "Tout";
let registerMode = false;
let toastTimer;

function readStored(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : structuredClone(fallback);
  } catch (error) {
    console.error(`Impossible de lire les données Saf’rane (${key}).`, error);
    return structuredClone(fallback);
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Impossible d’enregistrer les données Saf’rane (${key}).`, error);
    showToast("Enregistrement impossible. Libérez de l’espace ou réduisez la taille de l’image.");
    throw error;
  }
}
function bytesToHex(bytes) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
}
function hexToBytes(hex) {
  if (typeof hex !== "string" || !/^(?:[0-9a-f]{2})+$/i.test(hex)) return null;
  return new Uint8Array(hex.match(/.{2}/g).map(byte => parseInt(byte, 16)));
}
async function derivePasswordHash(password, saltHex, iterations) {
  const salt = hexToBytes(saltHex);
  if (!salt) return null;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const result = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    key,
    256
  );
  return bytesToHex(new Uint8Array(result));
}
async function createPasswordHash(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const saltHex = bytesToHex(salt);
  return {
    algorithm: PASSWORD_HASH_ALGORITHM,
    iterations: PASSWORD_HASH_ITERATIONS,
    salt: saltHex,
    hash: await derivePasswordHash(password, saltHex, PASSWORD_HASH_ITERATIONS)
  };
}
function hashesMatch(first, second) {
  if (typeof first !== "string" || typeof second !== "string" || first.length !== second.length) return false;
  let difference = 0;
  for (let index = 0; index < first.length; index += 1) {
    difference |= first.charCodeAt(index) ^ second.charCodeAt(index);
  }
  return difference === 0;
}
async function verifyClientPassword(user, password) {
  const credential = user.passwordHash;
  if (credential) {
    if (credential.algorithm !== PASSWORD_HASH_ALGORITHM ||
        !Number.isInteger(credential.iterations) ||
        credential.iterations < 10000 ||
        credential.iterations > 1000000 ||
        !/^[0-9a-f]{32}$/i.test(credential.salt || "") ||
        !/^[0-9a-f]{64}$/i.test(credential.hash || "")) {
      return { valid: false };
    }
    const hash = await derivePasswordHash(password, credential.salt, credential.iterations);
    return { valid: hashesMatch(hash, credential.hash) };
  }
  if (typeof user.password !== "string" || user.password !== password) return { valid: false };
  return { valid: true, upgradedHash: await createPasswordHash(password) };
}
function money(value) {
  return `${Number(value).toLocaleString("fr-FR")} FCFA`;
}
function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}
function persistProducts() { save(STORAGE.products, products); }
function persistCart() { save(STORAGE.cart, cart); updateCartCount(); }
function getProduct(id) { return products.find(product => product.id === id); }
function cartQuantity(id) { return cart.find(item => item.id === id)?.quantity || 0; }
function populateCountryOptions() {
  if (window.libphonenumber?.getCountries && window.libphonenumber?.getCountryCallingCode) {
    const regionNames = new Intl.DisplayNames(["fr"], { type: "region" });
    countries = window.libphonenumber.getCountries().map(code => [
      code,
      regionNames.of(code) || code,
      window.libphonenumber.getCountryCallingCode(code),
      null
    ]).sort((a, b) => a[0] === "ML" ? -1 : b[0] === "ML" ? 1 : a[1].localeCompare(b[1], "fr"));
  }
  const options = countries.map(([code, name, dial]) =>
    `<option value="${code}">${escapeHtml(name)} (+${dial})</option>`
  ).join("");
  countrySelect.innerHTML = options;
  authCountrySelect.innerHTML = options;
  countrySelect.value = "ML";
  authCountrySelect.value = "ML";
}
function renderCategories() {
  const names = ["Tout", ...new Set(products.map(product => product.category))];
  if (!names.includes(currentCategory)) currentCategory = "Tout";
  document.getElementById("categoryTabs").innerHTML = names.map(name =>
    `<button class="category-tab${name === currentCategory ? " active" : ""}" data-category="${escapeHtml(name)}">${escapeHtml(name)}</button>`
  ).join("");
}
function renderProducts() {
  renderCategories();
  const search = document.getElementById("searchInput").value.trim().toLocaleLowerCase("fr");
  const filtered = products.filter(product =>
    (currentCategory === "Tout" || product.category === currentCategory) &&
    `${product.name} ${product.description} ${product.category}`.toLocaleLowerCase("fr").includes(search)
  );
  document.getElementById("emptyState").hidden = filtered.length !== 0;
  productGrid.innerHTML = filtered.map(product => `
    <article class="product-card">
      <div class="product-image-wrap">
        <img class="product-image" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy">
        <span class="product-tag${product.inStock ? "" : " out-of-stock"}">${escapeHtml(product.inStock ? (product.tag || product.category) : "Épuisé")}</span>
        <button class="quick-add" data-add="${escapeHtml(product.id)}" aria-label="Ajouter ${escapeHtml(product.name)} au panier" ${product.inStock ? "" : "disabled"}>+</button>
      </div>
      <div class="product-info"><div><h3>${escapeHtml(product.name)}</h3><p>${escapeHtml(product.description)}</p></div><strong class="product-price">${money(product.price)}</strong></div>
    </article>`).join("");
}
function updateCartCount() {
  document.getElementById("cartCount").textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
}
function cartTotal() {
  return cart.reduce((sum, item) => sum + (getProduct(item.id)?.price || 0) * item.quantity, 0);
}
function renderCart() {
  const items = document.getElementById("cartItems");
  if (!cart.length) {
    items.innerHTML = '<div class="cart-empty">Votre panier attend ses premiers soins. 🌿</div>';
  } else {
    items.innerHTML = cart.map(item => {
      const product = getProduct(item.id);
      if (!product) return "";
      return `<div class="cart-row"><img src="${escapeHtml(product.image)}" alt=""><div class="cart-item-info"><div class="cart-item-heading"><h3>${escapeHtml(product.name)}</h3><button class="remove-item" data-remove="${escapeHtml(product.id)}" aria-label="Supprimer ${escapeHtml(product.name)} du panier" title="Supprimer du panier">×</button></div><small>${money(product.price)}</small><div class="quantity-control"><button data-quantity="${escapeHtml(product.id)}" data-change="-1" aria-label="Retirer un article">−</button><span>${item.quantity}</span><button data-quantity="${escapeHtml(product.id)}" data-change="1" aria-label="Ajouter un article">+</button></div></div><strong>${money(product.price * item.quantity)}</strong></div>`;
    }).join("");
  }
  document.getElementById("cartTotal").textContent = money(cartTotal());
  document.getElementById("checkoutTotal").textContent = money(cartTotal());
}
function addToCart(id) {
  const product = getProduct(id);
  if (!product || !product.inStock) return;
  const existing = cart.find(item => item.id === id);
  if (existing) existing.quantity += 1;
  else cart.push({ id, quantity: 1 });
  persistCart();
  showToast(`${product.name} ajouté à votre panier.`);
}
function changeQuantity(id, amount) {
  const item = cart.find(entry => entry.id === id);
  const product = getProduct(id);
  if (!item || !product) return;
  const next = item.quantity + amount;
  if (next > 0 && !product.inStock) return showToast("Ce produit n’est plus en stock.");
  if (next > 0) item.quantity = next;
  else cart = cart.filter(entry => entry.id !== id);
  persistCart();
  renderCart();
}
function removeFromCart(id) {
  const product = getProduct(id);
  if (!cart.some(item => item.id === id)) return;
  cart = cart.filter(item => item.id !== id);
  persistCart();
  renderCart();
  if (product) showToast(`${product.name} retiré du panier.`);
}
function openDialog(dialog) {
  if (!dialog.open) dialog.showModal();
}
function setRegisterMode(value) {
  registerMode = value;
  document.getElementById("authProfileFields").hidden = !value;
  document.querySelector('#authProfileFields [name="firstName"]').required = value;
  document.querySelector('#authProfileFields [name="lastName"]').required = value;
  document.getElementById("passwordHint").hidden = !value;
  const passwordInput = document.querySelector('#authForm [name="password"]');
  passwordInput.minLength = value ? 8 : 0;
  passwordInput.autocomplete = value ? "new-password" : "current-password";
  document.getElementById("authTitle").textContent = value ? "Créer mon compte" : "Mon compte";
  document.getElementById("authSubmit").innerHTML = `${value ? "Créer mon compte" : "Se connecter"} <span>→</span>`;
  document.getElementById("authHint").innerHTML = value
    ? 'Déjà un compte ? <button type="button" class="inline-link" id="registerToggle">Me connecter</button>'
    : 'Pas encore de compte ? <button type="button" class="inline-link" id="registerToggle">Créer mon compte</button>';
}
function getPhoneCountry(code) { return countries.find(country => country[0] === code); }
function getSignedInUser() {
  const session = readStored(STORAGE.session, null);
  return session?.identity
    ? users.find(user => user.identity.toLocaleLowerCase() === session.identity.toLocaleLowerCase())
    : null;
}
function prefillCheckout() {
  const user = getSignedInUser();
  if (!user) return;
  const form = document.getElementById("checkoutForm");
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ");
  if (fullName) form.elements.name.value = fullName;
  if (user.identity.includes("@")) form.elements.email.value = user.identity;
}

document.getElementById("year").textContent = new Date().getFullYear();
populateCountryOptions();
document.getElementById("categoryTabs").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  currentCategory = button.dataset.category;
  renderProducts();
});
const mobileMenuButton = document.getElementById("mobileMenuButton");
const mainNav = document.getElementById("mainNav");
function setMobileMenu(open) {
  mainNav.classList.toggle("open", open);
  mobileMenuButton.setAttribute("aria-expanded", String(open));
  mobileMenuButton.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
}
mobileMenuButton.addEventListener("click", () => setMobileMenu(mobileMenuButton.getAttribute("aria-expanded") !== "true"));
mainNav.addEventListener("click", event => {
  if (event.target.closest("a")) setMobileMenu(false);
});
window.addEventListener("resize", () => {
  if (window.innerWidth > 760) setMobileMenu(false);
});
document.getElementById("searchInput").addEventListener("input", renderProducts);
productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(button.dataset.add);
});
document.getElementById("cartButton").addEventListener("click", () => {
  renderCart();
  openDialog(cartDialog);
});
document.getElementById("cartItems").addEventListener("click", event => {
  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) {
    removeFromCart(removeButton.dataset.remove);
    return;
  }
  const button = event.target.closest("[data-quantity]");
  if (button) changeQuantity(button.dataset.quantity, Number(button.dataset.change));
});
document.getElementById("checkoutButton").addEventListener("click", () => {
  if (!cart.length) return showToast("Votre panier est vide.");
  renderCart();
  prefillCheckout();
  cartDialog.close();
  openDialog(document.getElementById("checkoutDialog"));
});
document.getElementById("checkoutForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const country = getPhoneCountry(data.get("countryCode"));
  const phoneDigits = String(data.get("phone") || "").replace(/\D/g, "");
  const phoneIsValid = country && (window.libphonenumber?.isValidPhoneNumber
    ? window.libphonenumber.isValidPhoneNumber(phoneDigits, country[0])
    : country[3] ? phoneDigits.length === country[3] : phoneDigits.length >= 7 && phoneDigits.length <= 12);
  if (!phoneIsValid) {
    showToast(`Vérifiez le numéro : ${country ? (country[3] ? `${country[3]} chiffres sont attendus pour ${country[1]}.` : `le numéro ne semble pas valide pour ${country[1]}.`) : "choisissez un pays valide."}`);
    return;
  }
  if (!cart.length) return showToast("Votre panier est vide.");
  const unavailable = cart.find(item => !getProduct(item.id)?.inStock || item.quantity > (getProduct(item.id)?.stock ?? Infinity));
  if (unavailable) return showToast("Un produit de votre panier n’est plus disponible. Vérifiez le stock.");
  const total = cartTotal();
  const parsedPhone = window.libphonenumber?.parsePhoneNumber
    ? window.libphonenumber.parsePhoneNumber(phoneDigits, country[0])
    : null;
  const order = {
    id: `SF-${Date.now().toString().slice(-7)}`,
    date: new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(new Date()),
    customer: {
      name: String(data.get("name")).trim(),
      phone: parsedPhone ? parsedPhone.formatInternational() : `+${country[2]} ${phoneDigits}`,
      email: String(data.get("email") || "").trim(),
      address: String(data.get("address") || "").trim()
    },
    items: cart.map(item => ({ ...item, name: getProduct(item.id).name, price: getProduct(item.id).price })),
    total,
  };
  cart.forEach(item => {
    const product = getProduct(item.id);
    if (product && Number.isFinite(product.stock)) product.stock = Math.max(0, product.stock - item.quantity);
  });
  persistProducts();
  cart = [];
  persistCart();
  form.reset();
  countrySelect.value = "ML";
  document.getElementById("checkoutDialog").close();
  document.getElementById("successOrderId").textContent = order.id;
  document.getElementById("successPhone").textContent = order.customer.phone;
  const whatsappText = [
    `Commande ${order.id}`,
    `Client : ${order.customer.name}`,
    `Téléphone : ${order.customer.phone}`,
    order.customer.email ? `Email : ${order.customer.email}` : "",
    order.customer.address ? `Adresse : ${order.customer.address}` : "",
    "Produits :",
    ...order.items.map(item => `- ${item.name} × ${item.quantity} : ${money(item.price * item.quantity)}`),
    `Total : ${money(order.total)}`
  ].filter(Boolean).join("\n");
  document.getElementById("whatsappOrderLink").href = `https://wa.me/22368006666?text=${encodeURIComponent(whatsappText)}`;
  openDialog(document.getElementById("successDialog"));
});
document.getElementById("accountButton").addEventListener("click", () => {
  document.getElementById("authForm").reset();
  setRegisterMode(false);
  authCountrySelect.value = "ML";
  if (!users.length) setRegisterMode(true);
  openDialog(document.getElementById("authDialog"));
});
document.getElementById("authHint").addEventListener("click", event => {
  if (event.target.id === "registerToggle") setRegisterMode(!registerMode);
});
document.getElementById("authForm").addEventListener("submit", async event => {
  event.preventDefault();
  const submitButton = document.getElementById("authSubmit");
  if (submitButton.disabled) return;
  submitButton.disabled = true;
  try {
    const form = new FormData(event.currentTarget);
    const identity = String(form.get("identity") || "").trim();
    const password = String(form.get("password") || "");
    if (!window.crypto?.subtle || typeof TextEncoder !== "function") {
      showToast("Le stockage sécurisé des mots de passe n’est pas disponible dans ce navigateur.");
      return;
    }
    const isEmail = identity.includes("@");
    let normalizedIdentity = identity.toLocaleLowerCase();
    if (isEmail) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identity)) return showToast("Saisissez une adresse email valide.");
    } else {
      const country = getPhoneCountry(form.get("authCountryCode"));
      const phoneIsValid = country && (window.libphonenumber?.isValidPhoneNumber
        ? window.libphonenumber.isValidPhoneNumber(identity, country[0])
        : country[3] ? identity.replace(/\D/g, "").length === country[3] : identity.replace(/\D/g, "").length >= 7 && identity.replace(/\D/g, "").length <= 12);
      if (!phoneIsValid) return showToast("Vérifiez votre numéro et l’indicatif du pays sélectionné.");
      const parsedPhone = window.libphonenumber?.parsePhoneNumber
        ? window.libphonenumber.parsePhoneNumber(identity, country[0])
        : null;
      normalizedIdentity = parsedPhone ? parsedPhone.number : `+${country[2]}${identity.replace(/\D/g, "")}`;
    }
    if (registerMode) {
      if (password.length < 8) return showToast("Choisissez un mot de passe d’au moins 8 caractères.");
      const firstName = String(form.get("firstName") || "").trim();
      const lastName = String(form.get("lastName") || "").trim();
      if (!firstName || !lastName) return showToast("Renseignez votre prénom et votre nom.");
      if (users.some(user => user.identity.toLocaleLowerCase() === normalizedIdentity.toLocaleLowerCase())) return showToast("Un compte existe déjà avec cet identifiant.");
      let passwordHash;
      try {
        passwordHash = await createPasswordHash(password);
      } catch (error) {
        console.error("Impossible de hacher le mot de passe du compte client.", error);
        showToast("Le mot de passe n’a pas pu être stocké de façon sécurisée. Réessayez.");
        return;
      }
      users.push({ identity: normalizedIdentity, passwordHash, firstName, lastName, gender: String(form.get("gender") || "") });
      save(STORAGE.users, users);
      save(STORAGE.session, { identity: normalizedIdentity });
      document.getElementById("authDialog").close();
      showToast(`Bienvenue chez Saf’rane, ${firstName} !`);
      return;
    }
    const user = users.find(entry => entry.identity.toLocaleLowerCase() === normalizedIdentity.toLocaleLowerCase());
    if (!user) return showToast("Identifiant ou mot de passe incorrect.");
    let verification;
    try {
      verification = await verifyClientPassword(user, password);
    } catch (error) {
      console.error("Impossible de vérifier le mot de passe du compte client.", error);
      showToast("La vérification sécurisée a échoué. Réessayez.");
      return;
    }
    if (!verification.valid) return showToast("Identifiant ou mot de passe incorrect.");
    if (verification.upgradedHash) {
      user.passwordHash = verification.upgradedHash;
      delete user.password;
      save(STORAGE.users, users);
    }
    save(STORAGE.session, { identity: user.identity });
    document.getElementById("authDialog").close();
    showToast(`Ravie de vous retrouver, ${user.firstName || user.identity} !`);
  } finally {
    submitButton.disabled = false;
  }
});
document.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", () => {
  document.getElementById(button.dataset.close).close();
}));
document.querySelectorAll("dialog").forEach(dialog => dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
}));
renderProducts();
renderCart();
updateCartCount();
if (!users.length) {
  setRegisterMode(true);
  openDialog(document.getElementById("authDialog"));
}
