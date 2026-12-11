const STORAGE = {
  cart: "safrane_cart_v1",
  users: "safrane_users_v1",
  session: "safrane_session_v1"
};
const PASSWORD_HASH_ALGORITHM = "PBKDF2-SHA256";
const PASSWORD_HASH_ITERATIONS = 210000;
const SUPABASE_URL = "https://hnfyzvascehupvkjjiwb.supabase.co";
const SUPABASE_PUBLIC_KEY = "sb_publishable_Sz1xZLi07pSlckRssciHug__DHIAgIJ";
const supabaseClient = window.supabase?.createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY) || null;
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
let products = [];
let cart = readStored(STORAGE.cart, []);
let users = readStored(STORAGE.users, []);
let currentCategory = "Tout";
let registerMode = false;
let toastTimer;
let adminUser = null;
let adminOrders = [];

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
function persistCart() { save(STORAGE.cart, cart); updateCartCount(); }
function getProduct(id) { return products.find(product => product.id === id); }
function cartQuantity(id) { return cart.find(item => item.id === id)?.quantity || 0; }
function mapProduct(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    price: row.price,
    description: row.description,
    image: row.image,
    tag: row.tag,
    stock: row.stock,
    inStock: row.stock === null || row.stock > 0
  };
}
async function loadProductsFromSupabase() {
  if (!supabaseClient) throw new Error("La bibliothèque Supabase n’a pas pu être chargée.");
  const { data, error } = await supabaseClient
    .from("products")
    .select("id,name,category,price,description,image,tag,stock")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw error;
  if (!Array.isArray(data)) throw new Error("Les produits Supabase sont dans un format inattendu.");
  products = data.map(mapProduct);
  document.getElementById("productLoadError").hidden = true;
  renderProducts();
  renderCart();
}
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
  document.getElementById("emptyState").hidden = filtered.length !== 0 || !products.length;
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
function updateAccountButton() {
  const user = getSignedInUser();
  const label = document.getElementById("accountButtonLabel");
  const name = user ? [user.firstName, user.lastName].filter(Boolean).join(" ") : "";
  label.textContent = name || "Mon compte";
  document.getElementById("accountButton").setAttribute("aria-label", name ? `Compte de ${name}` : "Mon compte");
}
function ensureOrderAccessToken(user) {
  if (!user.orderAccessToken) {
    user.orderAccessToken = bytesToHex(crypto.getRandomValues(new Uint8Array(32)));
    save(STORAGE.users, users);
  }
  return user.orderAccessToken;
}
function renderCustomerOrders(orders) {
  const target = document.getElementById("customerOrdersList");
  const statusNames = {
    pending: "À traiter",
    confirmed: "Confirmée",
    preparing: "En préparation",
    shipped: "Expédiée",
    completed: "Terminée",
    cancelled: "Annulée"
  };
  if (!orders.length) {
    target.innerHTML = '<p class="customer-orders-empty">Aucune commande liée à votre compte pour le moment.</p>';
    return;
  }
  target.innerHTML = orders.map(order => {
    const formattedDate = new Intl.DateTimeFormat("fr-FR", {
      dateStyle: "medium",
      timeStyle: "short"
    }).format(new Date(order.created_at));
    const items = Array.isArray(order.items) ? order.items : [];
    return `<article class="customer-order-card">
      <div class="customer-order-heading">
        <div><h4>${escapeHtml(order.order_code)}</h4><p>${escapeHtml(formattedDate)}</p></div>
        <span class="customer-order-status">${escapeHtml(statusNames[order.status] || "Statut indisponible")}</span>
      </div>
      <ul>${items.map(item =>
        `<li>${escapeHtml(item.name)} × ${Number(item.quantity)}</li>`
      ).join("")}</ul>
      <strong>${money(order.total)}</strong>
    </article>`;
  }).join("");
}
async function loadCustomerOrders() {
  const user = getSignedInUser();
  const target = document.getElementById("customerOrdersList");
  if (!user) throw new Error("Connectez-vous pour consulter vos commandes.");
  if (!supabaseClient) throw new Error("La connexion aux commandes est indisponible.");
  target.innerHTML = '<p class="customer-orders-empty">Chargement de vos commandes…</p>';
  const { data, error } = await supabaseClient.rpc("get_safrane_customer_orders", {
    p_access_token: ensureOrderAccessToken(user)
  });
  if (error) throw error;
  if (!Array.isArray(data)) throw new Error("La réponse de l’historique des commandes est invalide.");
  renderCustomerOrders(data);
}
function openCustomerDashboard(user) {
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.identity;
  document.getElementById("authTitle").textContent = "Mon compte";
  document.getElementById("authForm").hidden = true;
  document.getElementById("customerDashboard").hidden = false;
  document.getElementById("customerName").textContent = fullName;
  openDialog(document.getElementById("authDialog"));
  loadCustomerOrders().catch(error => {
    console.error("Impossible de charger l’historique des commandes.", error);
    document.getElementById("customerOrdersList").innerHTML =
      '<p class="customer-orders-empty" role="alert">Impossible de charger vos commandes. Réessayez dans un instant.</p>';
  });
}
function prefillCheckout() {
  const user = getSignedInUser();
  if (!user) return;
  const form = document.getElementById("checkoutForm");
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ");
  if (fullName) form.elements.name.value = fullName;
  if (user.identity.includes("@")) form.elements.email.value = user.identity;
}
function setAdminMessage(message = "") {
  const status = document.getElementById("adminStatus");
  status.textContent = message;
  status.hidden = !message;
}
function setAdminLoginMessage(message) {
  document.getElementById("adminLoginMessage").textContent = message;
}
function renderAdminProducts() {
  document.getElementById("adminProductsList").innerHTML = products.map(product => `
    <tr>
      <td>${escapeHtml(product.name)}<small class="admin-product-category">${escapeHtml(product.category)}</small></td>
      <td>${money(product.price)}</td>
      <td>${product.stock === null ? "Non suivi" : product.stock}</td>
      <td><div class="admin-row-actions">
        <button type="button" data-edit-product="${escapeHtml(product.id)}">Modifier</button>
        <button type="button" data-delete-product="${escapeHtml(product.id)}">Supprimer</button>
      </div></td>
    </tr>`).join("");
}
function resetAdminProductForm() {
  const form = document.getElementById("adminProductForm");
  form.reset();
  form.elements.id.value = "";
  form.elements.stock.value = "0";
  form.elements.stock.disabled = false;
  document.getElementById("adminProductFormTitle").textContent = "Ajouter un produit";
  document.getElementById("adminProductCancel").hidden = true;
}
function editAdminProduct(product) {
  const form = document.getElementById("adminProductForm");
  form.elements.id.value = product.id;
  form.elements.name.value = product.name;
  form.elements.category.value = product.category;
  form.elements.price.value = String(product.price);
  form.elements.description.value = product.description;
  form.elements.image.value = product.image;
  form.elements.tag.value = product.tag;
  form.elements.stockUntracked.checked = product.stock === null;
  form.elements.stock.value = product.stock === null ? "0" : String(product.stock);
  form.elements.stock.disabled = product.stock === null;
  document.getElementById("adminProductFormTitle").textContent = "Modifier le produit";
  document.getElementById("adminProductCancel").hidden = false;
  form.scrollIntoView({ behavior: "smooth", block: "start" });
}
function renderAdminOrders() {
  const statusNames = {
    pending: "À traiter",
    confirmed: "Confirmée",
    preparing: "En préparation",
    shipped: "Expédiée",
    completed: "Terminée",
    cancelled: "Annulée"
  };
  const statusOptions = Object.entries(statusNames).map(([value, name]) =>
    `<option value="${value}">${name}</option>`
  ).join("");
  const target = document.getElementById("adminOrdersList");
  if (!adminOrders.length) {
    target.innerHTML = '<p class="admin-message">Aucune commande enregistrée.</p>';
    return;
  }
  target.innerHTML = adminOrders.map(order => {
    const customer = order.customer || {};
    const items = Array.isArray(order.items) ? order.items : [];
    const formattedDate = new Intl.DateTimeFormat("fr-FR", {
      dateStyle: "medium",
      timeStyle: "short"
    }).format(new Date(order.created_at));
    return `<article class="admin-order-card">
      <div class="admin-order-head">
        <div><h3>${escapeHtml(order.order_code)}</h3><p>${escapeHtml(formattedDate)} · ${escapeHtml(customer.name || "")}</p></div>
        <strong>${money(order.total)}</strong>
      </div>
      <p>Téléphone : ${escapeHtml(customer.phone || "—")} · Email : ${escapeHtml(customer.email || "—")}</p>
      <p>Adresse : ${escapeHtml(customer.address || "—")}</p>
      <ul class="admin-order-items">${items.map(item =>
        `<li>${escapeHtml(item.name)} × ${Number(item.quantity)} — ${money(Number(item.price) * Number(item.quantity))}</li>`
      ).join("")}</ul>
      <div class="admin-order-meta">
        <label>Statut <select data-order-status="${escapeHtml(order.id)}">${statusOptions.replace(
          `value="${escapeHtml(order.status)}"`,
          `value="${escapeHtml(order.status)}" selected`
        )}</select></label>
      </div>
    </article>`;
  }).join("");
}
async function loadAdminOrders() {
  const { data, error } = await supabaseClient
    .from("orders")
    .select("id,order_code,customer,items,total,status,created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  adminOrders = data;
  renderAdminOrders();
}
async function showAdminDashboard(user) {
  adminUser = user;
  document.getElementById("adminLoginForm").hidden = true;
  document.getElementById("adminDashboard").hidden = false;
  document.getElementById("adminSignedInAs").textContent = `Connecté : ${user.email}`;
  setAdminMessage("");
  try {
    await loadProductsFromSupabase();
    renderAdminProducts();
  } catch (error) {
    console.error("Impossible de charger les produits dans l’espace admin.", error);
    setAdminMessage(`Impossible de charger les produits : ${error.message}`);
  }
  try {
    await loadAdminOrders();
  } catch (error) {
    console.error("Impossible de charger les commandes dans l’espace admin.", error);
    setAdminMessage(`Impossible de charger les commandes : ${error.message}`);
  }
}
async function verifyAdminAndShow(user) {
  const { data: profile, error } = await supabaseClient
    .from("profiles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw error;
  if (profile?.role !== "admin") {
    await supabaseClient.auth.signOut();
    throw new Error("Ce compte n’a pas le rôle administrateur.");
  }
  await showAdminDashboard(user);
}
async function openAdminDialog() {
  const dialog = document.getElementById("adminDialog");
  document.getElementById("adminLoginForm").hidden = false;
  document.getElementById("adminDashboard").hidden = true;
  setAdminLoginMessage("Connectez-vous avec votre compte administrateur Saf’rane.");
  if (!supabaseClient) {
    setAdminLoginMessage("La connexion Supabase n’est pas disponible. Vérifiez le chargement de la bibliothèque.");
    openDialog(dialog);
    return;
  }
  openDialog(dialog);
  const { data, error } = await supabaseClient.auth.getSession();
  if (error) {
    console.error("Impossible de récupérer la session administrateur.", error);
    setAdminLoginMessage("Impossible de vérifier la session. Réessayez.");
    return;
  }
  if (data.session?.user) {
    try {
      await verifyAdminAndShow(data.session.user);
    } catch (sessionError) {
      console.error("Le compte connecté n’est pas administrateur ou le profil est indisponible.", sessionError);
      setAdminLoginMessage(sessionError.message);
    }
  }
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
document.getElementById("checkoutForm").addEventListener("submit", async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const submitButton = form.querySelector('[type="submit"]');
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
  const parsedPhone = window.libphonenumber?.parsePhoneNumber
    ? window.libphonenumber.parsePhoneNumber(phoneDigits, country[0])
    : null;
  const customer = {
    name: String(data.get("name")).trim(),
    phone: parsedPhone ? parsedPhone.formatInternational() : `+${country[2]} ${phoneDigits}`,
    email: String(data.get("email") || "").trim(),
    address: String(data.get("address") || "").trim()
  };
  if (!supabaseClient) return showToast("La connexion aux commandes est indisponible.");
  submitButton.disabled = true;
  try {
    const orderUser = getSignedInUser();
    const { data: order, error } = await supabaseClient.rpc("submit_safrane_order", {
      p_customer: customer,
      p_items: cart.map(item => ({ id: item.id, quantity: item.quantity })),
      p_access_token: orderUser ? ensureOrderAccessToken(orderUser) : null
    });
    if (error) {
      console.error("Impossible d’enregistrer la commande dans Supabase.", error);
      showToast(`Commande non enregistrée : ${error.message || "vérifiez le stock et réessayez."}`);
      return;
    }
    if (!order?.order_code || !Array.isArray(order.items)) {
      console.error("La réponse de création de commande est invalide.", order);
      showToast("La réponse de commande est invalide. Contactez Saf’rane avant de réessayer.");
      return;
    }
    cart = [];
    persistCart();
    form.reset();
    countrySelect.value = "ML";
    document.getElementById("checkoutDialog").close();
    document.getElementById("successOrderId").textContent = order.order_code;
    document.getElementById("successPhone").textContent = customer.phone;
    const orderMessage = [
      `Commande ${order.order_code}`,
      `Client : ${customer.name}`,
      `Téléphone : ${customer.phone}`,
      customer.email ? `Email : ${customer.email}` : "",
      customer.address ? `Adresse : ${customer.address}` : "",
      "Produits :",
      ...order.items.map(item => `- ${item.name} × ${item.quantity} : ${money(item.price * item.quantity)}`),
      `Total : ${money(order.total)}`
    ].filter(Boolean).join("\n");
    document.getElementById("whatsappOrderLink").href =
      `https://wa.me/22368006666?text=${encodeURIComponent(orderMessage)}`;
    const emailSubject = `Commande ${order.order_code} - Saf’rane`;
    document.getElementById("emailOrderLink").href =
      `mailto:safrane.cosmetic@gmail.com?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(orderMessage)}`;
    openDialog(document.getElementById("successDialog"));
    try {
      await loadProductsFromSupabase();
    } catch (refreshError) {
      console.error("La commande est enregistrée, mais le stock affiché n’a pas pu être actualisé.", refreshError);
      showToast("Commande enregistrée ; actualisez la page pour voir le stock à jour.");
    }
  } catch (error) {
    console.error("Erreur lors de l’enregistrement de la commande.", error);
    showToast("La commande n’a pas été enregistrée. Réessayez.");
  } finally {
    submitButton.disabled = false;
  }
});
document.getElementById("accountButton").addEventListener("click", () => {
  const user = getSignedInUser();
  if (user) {
    openCustomerDashboard(user);
    return;
  }
  document.getElementById("authForm").hidden = false;
  document.getElementById("customerDashboard").hidden = true;
  document.getElementById("authForm").reset();
  setRegisterMode(false);
  authCountrySelect.value = "ML";
  if (!users.length) setRegisterMode(true);
  openDialog(document.getElementById("authDialog"));
});
document.getElementById("customerOrdersRefresh").addEventListener("click", async event => {
  const button = event.currentTarget;
  button.disabled = true;
  try {
    await loadCustomerOrders();
  } catch (error) {
    console.error("Impossible d’actualiser l’historique des commandes.", error);
    document.getElementById("customerOrdersList").innerHTML =
      '<p class="customer-orders-empty" role="alert">Impossible d’actualiser vos commandes. Réessayez dans un instant.</p>';
  } finally {
    button.disabled = false;
  }
});
document.getElementById("customerSignOut").addEventListener("click", () => {
  save(STORAGE.session, null);
  updateAccountButton();
  document.getElementById("customerDashboard").hidden = true;
  document.getElementById("authForm").hidden = false;
  document.getElementById("authForm").reset();
  setRegisterMode(false);
  showToast("Vous êtes déconnecté de votre compte.");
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
      updateAccountButton();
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
    updateAccountButton();
    document.getElementById("authDialog").close();
    showToast(`Ravie de vous retrouver, ${user.firstName || user.identity} !`);
  } finally {
    submitButton.disabled = false;
  }
});
document.getElementById("adminButton").addEventListener("click", openAdminDialog);
document.getElementById("adminLoginForm").addEventListener("submit", async event => {
  event.preventDefault();
  if (!supabaseClient) return setAdminLoginMessage("La connexion Supabase n’est pas disponible.");
  const form = event.currentTarget;
  const submitButton = form.querySelector('[type="submit"]');
  const credentials = new FormData(form);
  submitButton.disabled = true;
  try {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email: String(credentials.get("email") || "").trim(),
      password: String(credentials.get("password") || "")
    });
    if (error) {
      console.error("Échec de connexion à Supabase Auth.", error);
      setAdminLoginMessage("Connexion impossible. Vérifiez l’email, le mot de passe et la configuration Supabase.");
      return;
    }
    try {
      await verifyAdminAndShow(data.user);
    } catch (error) {
      console.error("Le compte connecté ne possède pas l’accès admin.", error);
      setAdminLoginMessage(error.message || "Ce compte ne dispose pas de l’accès administrateur.");
    }
  } finally {
    submitButton.disabled = false;
  }
});
document.getElementById("adminSignOut").addEventListener("click", async () => {
  if (!supabaseClient) return;
  try {
    const { error } = await supabaseClient.auth.signOut();
    if (error) throw error;
    adminUser = null;
    document.getElementById("adminDashboard").hidden = true;
    document.getElementById("adminLoginForm").hidden = false;
    document.getElementById("adminLoginForm").reset();
    setAdminLoginMessage("Vous êtes déconnecté.");
  } catch (error) {
    console.error("Impossible de fermer la session admin Supabase.", error);
    setAdminMessage("Déconnexion impossible. Réessayez.");
  }
});
document.getElementById("adminProductForm").addEventListener("submit", async event => {
  event.preventDefault();
  if (!supabaseClient || !adminUser) return setAdminMessage("Connectez-vous avec un compte administrateur.");
  const form = event.currentTarget;
  const submitButton = form.querySelector('[type="submit"]');
  const values = new FormData(form);
  const price = Number(values.get("price"));
  const stockValue = Number(values.get("stock"));
  const image = String(values.get("image") || "").trim();
  let imageUrl;
  try {
    imageUrl = new URL(image);
  } catch {
    return setAdminMessage("Saisissez une URL d’image valide.");
  }
  if (!["http:", "https:"].includes(imageUrl.protocol)) return setAdminMessage("L’image doit utiliser une URL HTTP ou HTTPS.");
  if (!Number.isSafeInteger(price) || price < 0) return setAdminMessage("Le prix doit être un nombre entier positif.");
  if (!values.get("stockUntracked") && (!Number.isSafeInteger(stockValue) || stockValue < 0)) {
    return setAdminMessage("Le stock doit être un nombre entier positif ou nul.");
  }
  const id = String(values.get("id") || "");
  const product = {
    id: id || crypto.randomUUID(),
    name: String(values.get("name") || "").trim(),
    category: String(values.get("category") || "").trim(),
    price,
    description: String(values.get("description") || "").trim(),
    image: imageUrl.href,
    tag: String(values.get("tag") || "").trim(),
    stock: values.get("stockUntracked") ? null : stockValue
  };
  if (!product.name || !product.category) return setAdminMessage("Le nom et la catégorie sont obligatoires.");
  submitButton.disabled = true;
  setAdminMessage("");
  try {
    const query = id
      ? supabaseClient.from("products").update(product).eq("id", id)
      : supabaseClient.from("products").insert({ ...product, sort_order: 100 });
    const { error } = await query;
    if (error) throw error;
    await loadProductsFromSupabase();
    renderAdminProducts();
    resetAdminProductForm();
    showToast(id ? "Produit mis à jour." : "Produit ajouté.");
  } catch (error) {
    console.error("Impossible d’enregistrer le produit dans Supabase.", error);
    setAdminMessage(`Enregistrement impossible : ${error.message}`);
  } finally {
    submitButton.disabled = false;
  }
});
document.getElementById("adminProductForm").elements.stockUntracked.addEventListener("change", event => {
  document.getElementById("adminProductForm").elements.stock.disabled = event.currentTarget.checked;
});
document.getElementById("adminProductCancel").addEventListener("click", resetAdminProductForm);
document.getElementById("adminProductsList").addEventListener("click", async event => {
  const editButton = event.target.closest("[data-edit-product]");
  if (editButton) {
    const product = products.find(item => item.id === editButton.dataset.editProduct);
    if (product) editAdminProduct(product);
    return;
  }
  const deleteButton = event.target.closest("[data-delete-product]");
  if (!deleteButton || !confirm("Supprimer ce produit ? Cette action est définitive.")) return;
  if (!supabaseClient || !adminUser) return setAdminMessage("Connectez-vous avec un compte administrateur.");
  try {
    const { error } = await supabaseClient.from("products").delete().eq("id", deleteButton.dataset.deleteProduct);
    if (error) throw error;
    await loadProductsFromSupabase();
    renderAdminProducts();
    setAdminMessage("");
    showToast("Produit supprimé.");
  } catch (error) {
    console.error("Impossible de supprimer le produit.", error);
    setAdminMessage(`Suppression impossible : ${error.message}`);
  }
});
document.querySelectorAll("[data-admin-tab]").forEach(button => button.addEventListener("click", async () => {
  const showProducts = button.dataset.adminTab === "products";
  document.querySelectorAll("[data-admin-tab]").forEach(tab => tab.classList.toggle("active", tab === button));
  document.getElementById("adminProductsPanel").hidden = !showProducts;
  document.getElementById("adminOrdersPanel").hidden = showProducts;
  setAdminMessage("");
  if (!showProducts && supabaseClient && adminUser) {
    try {
      await loadAdminOrders();
    } catch (error) {
      console.error("Impossible d’actualiser les commandes.", error);
      setAdminMessage(`Impossible de charger les commandes : ${error.message}`);
    }
  }
}));
document.getElementById("adminOrdersRefresh").addEventListener("click", async () => {
  if (!supabaseClient || !adminUser) return;
  try {
    await loadAdminOrders();
    setAdminMessage("");
  } catch (error) {
    console.error("Impossible d’actualiser les commandes.", error);
    setAdminMessage(`Impossible de charger les commandes : ${error.message}`);
  }
});
document.getElementById("adminOrdersList").addEventListener("change", async event => {
  const statusSelect = event.target.closest("[data-order-status]");
  if (!statusSelect || !supabaseClient || !adminUser) return;
  statusSelect.disabled = true;
  try {
    const { error } = await supabaseClient
      .from("orders")
      .update({ status: statusSelect.value })
      .eq("id", statusSelect.dataset.orderStatus);
    if (error) throw error;
    setAdminMessage("");
    showToast("Statut de commande mis à jour.");
  } catch (error) {
    console.error("Impossible de mettre à jour le statut de la commande.", error);
    setAdminMessage(`Mise à jour impossible : ${error.message}`);
    try {
      await loadAdminOrders();
    } catch (refreshError) {
      console.error("Impossible de réactualiser les commandes après l’échec de la mise à jour.", refreshError);
      setAdminMessage(`Mise à jour impossible : ${error.message}. Réactualisation impossible : ${refreshError.message}`);
    }
  } finally {
    statusSelect.disabled = false;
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
updateAccountButton();
updateCartCount();
loadProductsFromSupabase().catch(error => {
  console.error("Impossible de charger les produits depuis Supabase.", error);
  document.getElementById("productLoadError").textContent =
    "Impossible de charger les produits. Vérifiez la configuration Supabase et exécutez supabase/admin-setup.sql.";
  document.getElementById("productLoadError").hidden = false;
});
if (!users.length) {
  setRegisterMode(true);
  openDialog(document.getElementById("authDialog"));
}
