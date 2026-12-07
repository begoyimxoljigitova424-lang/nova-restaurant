
import { db, customerAuth as auth } from "./firebase-config.js";

import {
  signInAnonymously
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
  ref,
  onValue,
  push,
  update
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

// =====================================
// FIREBASE MIJOZ
// =====================================

await auth.authStateReady();

if (!auth.currentUser) {
  await signInAnonymously(auth);
}

const customerId = auth.currentUser.uid;

// =====================================
// HTML ELEMENTLAR
// =====================================

const tableNumber = document.getElementById("tableNumber");
const categoriesBox = document.getElementById("categories");
const foodList = document.getElementById("foodList");
const searchInput = document.getElementById("searchInput");

const cartButton = document.getElementById("cartButton");
const cartModal = document.getElementById("cartModal");
const closeCart = document.getElementById("closeCart");
const cartItemsBox = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const cartCount = document.getElementById("cartCount");
const orderButton = document.getElementById("orderButton");

const message = document.getElementById("message");
const myOrders = document.getElementById("myOrders");

const requiredElements = [
  tableNumber, categoriesBox, foodList, searchInput,
  cartButton, cartModal, closeCart, cartItemsBox,
  cartTotal, cartCount, orderButton, message, myOrders
];

if (requiredElements.some(element => !element)) {
  throw new Error("HTML elementlaridan biri topilmadi. index.html faylini tekshiring.");
}

// =====================================
// STOL RAQAMI
// =====================================

const urlParams = new URLSearchParams(window.location.search);
const table = urlParams.get("table") || "1";

tableNumber.textContent = table;

// =====================================
// TAOM NOMLARINI BIR XIL QILISH
// =====================================

function normalizeName(name) {
  return (name || "")
    .toLowerCase()
    .replace(/['’‘ʻ`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// =====================================
// TAOM RASMLARI
// =====================================

const foodImages = {
  "ozbek palovi": "https://static.wixstatic.com/media/b797dc_afff9846aa684ea887eec0171d45b9d3~mv2.png/v1/fill/w_834%2Ch_834%2Cal_c%2Cq_90%2Cenc_avif%2Cquality_auto/image-2.png",

  "manti": "https://www.lot.com/content/dam/lot/lot-com/destination-photos/foodie-travel/uzbekistan-cuisine-manti-1343353461.coreimg.jpg/1750145469567/uzbekistan-cuisine-manti-1343353461.jpg",

 "lagmon": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=80",

  "shashlik": "photo-1544025162-d76694265947",

  "somsa": "photo-1601050690597-df0568f70950",

  "norin": "https://cdn.prod.website-files.com/60423ce08bd7d3ce169059e4/61deb467bacb19ce5ac361f6_4-Uzbek-Norin.jpeg",

  "mastava": "https://cdn.nur.kz/images/1200x675/450781f75caef4d4.jpeg?version=1",
"shorva": "https://fissman.ru/upload/dev2fun.imagecompress/webp/medialibrary/385/shurpashurpa-retsept.webp",

  "lavash": "photo-1529006557810-274b9b2fc783",
  "gamburger": "photo-1568901346375-23c9450c58cd",
  "cheeseburger": "photo-1571091718767-18b5b1457add",
  "pizza": "photo-1565299624946-b28f40a0ae38",

  "hot-dog": "https://snapcalorie-webflow-website.s3.us-east-2.amazonaws.com/media/food_pics_v2/medium/plain_hot_dog.jpg",

  "doner": "https://www.yurtalanrestorant.com/uploads/1776164623-61fe64.png",
  "kartoshka fri": "photo-1573080496219-bb080dd4f877",

  "achichuk": "photo-1547592180-85f173990554",
  "sezar salati": "photo-1512621776951-a57141f2eefd",
  "grek salati": "photo-1540420773420-3366772f4999",
  "bahor salati": "photo-1546069901-ba9599a7e63c",

  "coca-cola": "photo-1554866585-cd94860890b7",
  "fanta": "photo-1624517452488-04869289c4ca",
  "sprite": "photo-1581636625402-29b2a704ef13",
  "tabiiy sharbat": "photo-1600271886742-f049cd451bba",
  "mineral suv": "photo-1602143407151-7111542de6e8",

  "kok choy": "https://zirafest.uz/static/img/food/tea.webp",

  "medovik": "photo-1578985545062-69928b1d9587",
  "cheesecake": "photo-1533134242443-d4fd215305ad",
  "muzqaymoq": "photo-1563805042-7684c019e1cb",

  "omlet": "photo-1525351484163-7529414344d8",
  "blinchik": "photo-1528207776546-365bb710ee93"
};

const fallbackImage =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80";

// Rasmlarni nomlar bilan bog'lash
const normalizedFoodImages = Object.fromEntries(
  Object.entries(foodImages).map(([name, image]) => [
    normalizeName(name),
    image
  ])
);

// Taom rasmini olish
function getFoodImage(food) {
  const name = normalizeName(food.name);
  const photo = normalizedFoodImages[name];

  // Belgilangan rasm Firebase'dagi eskisidan ustun
  if (photo) {
    if (photo.startsWith("http")) {
      return photo;
    }

    return `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=900&q=80`;
  }

  // Xarita ichida rasm bo'lmasa Firebase rasmini ishlatish
  if (typeof food.image === "string" && food.image.trim()) {
    return food.image.trim();
  }

  return fallbackImage;
}

// =====================================
// BOSHLANG'ICH MENYU — 30 TA TAOM
// =====================================

const defaultFoods = [
  { id: "food1", name: "O'zbek palovi", price: 35000, category: "Milliy taomlar", description: "An'anaviy o'zbek palovi" },
  { id: "food2", name: "Manti", price: 30000, category: "Milliy taomlar", description: "Mazali uy mantisi" },
  { id: "food3", name: "Lag'mon", price: 32000, category: "Milliy taomlar", description: "An'anaviy lag'mon" },
  { id: "food4", name: "Shashlik", price: 18000, category: "Milliy taomlar", description: "Ko'mirda pishirilgan shashlik" },
  { id: "food5", name: "Somsa", price: 12000, category: "Milliy taomlar", description: "Go'shtli tandir somsa" },
  { id: "food6", name: "Norin", price: 35000, category: "Milliy taomlar", description: "Milliy norin taomi" },
  { id: "food7", name: "Mastava", price: 25000, category: "Milliy taomlar", description: "Mazali guruchli sho'rva" },
  { id: "food8", name: "Sho'rva", price: 28000, category: "Milliy taomlar", description: "Go'shtli sabzavotli sho'rva" },

  { id: "food9", name: "Lavash", price: 28000, category: "Fast food", description: "Go'shtli mazali lavash" },
  { id: "food10", name: "Gamburger", price: 30000, category: "Fast food", description: "Mol go'shtli gamburger" },
  { id: "food11", name: "Cheeseburger", price: 35000, category: "Fast food", description: "Pishloqli burger" },
  { id: "food12", name: "Pizza", price: 55000, category: "Fast food", description: "Pishloqli italyancha pizza" },
  { id: "food13", name: "Hot-dog", price: 18000, category: "Fast food", description: "Mazali hot-dog" },
  { id: "food14", name: "Doner", price: 32000, category: "Fast food", description: "Go'shtli doner" },
  { id: "food15", name: "Kartoshka fri", price: 15000, category: "Fast food", description: "Qarsildoq kartoshka" },

  { id: "food16", name: "Achichuk", price: 12000, category: "Salatlar", description: "Yangi pomidor va piyoz" },
  { id: "food17", name: "Sezar salati", price: 32000, category: "Salatlar", description: "Tovuqli Sezar salati" },
  { id: "food18", name: "Grek salati", price: 28000, category: "Salatlar", description: "Sabzavotli yangi salat" },
  { id: "food19", name: "Bahor salati", price: 18000, category: "Salatlar", description: "Yengil sabzavotli salat" },

  { id: "food20", name: "Coca-Cola", price: 10000, category: "Ichimliklar", description: "Sovuq Coca-Cola" },
  { id: "food21", name: "Fanta", price: 10000, category: "Ichimliklar", description: "Apelsinli ichimlik" },
  { id: "food22", name: "Sprite", price: 10000, category: "Ichimliklar", description: "Limonli ichimlik" },
  { id: "food23", name: "Tabiiy sharbat", price: 15000, category: "Ichimliklar", description: "Mevali sharbat" },
  { id: "food24", name: "Mineral suv", price: 6000, category: "Ichimliklar", description: "Toza ichimlik suvi" },
  { id: "food25", name: "Ko'k choy", price: 5000, category: "Ichimliklar", description: "Issiq ko'k choy" },

  { id: "food26", name: "Medovik", price: 22000, category: "Desertlar", description: "Asalli yumshoq tort" },
  { id: "food27", name: "Cheesecake", price: 28000, category: "Desertlar", description: "Pishloqli desert" },
  { id: "food28", name: "Muzqaymoq", price: 15000, category: "Desertlar", description: "Mazali muzqaymoq" },

  { id: "food29", name: "Omlet", price: 18000, category: "Nonushta", description: "Yumshoq tuxumli omlet" },
  { id: "food30", name: "Blinchik", price: 20000, category: "Nonushta", description: "Shirin blinchik" }
];

let foods = [...defaultFoods];
let cart = [];
let selectedCategory = "Barchasi";

// =====================================
// NARX FORMATI
// =====================================

function formatPrice(price) {
  return Number(price || 0).toLocaleString("uz-UZ") + " so'm";
}

// =====================================
// KATEGORIYALAR
// =====================================

function renderCategories() {
  const categories = [
    "Barchasi",
    ...new Set(foods.map(food => food.category).filter(Boolean))
  ];

  categoriesBox.innerHTML = "";

  categories.forEach(category => {
    const button = document.createElement("button");
    button.textContent = category;

    if (selectedCategory === category) {
      button.classList.add("active");
    }

    button.addEventListener("click", () => {
      selectedCategory = category;
      renderCategories();
      renderFoods();
    });

    categoriesBox.appendChild(button);
  });
}

// =====================================
// TAOMLARNI EKRANGA CHIQARISH
// =====================================

function renderFoods() {
  foodList.innerHTML = "";

  const search = searchInput.value.trim().toLowerCase();

  const filteredFoods = foods.filter(food => {
    const categoryMatch =
      selectedCategory === "Barchasi" ||
      food.category === selectedCategory;

    const searchMatch =
      (food.name || "").toLowerCase().includes(search);

    return categoryMatch &&
      searchMatch &&
      food.available !== false;
  });

  if (!filteredFoods.length) {
    foodList.textContent = "Taom topilmadi.";
    return;
  }

  filteredFoods.forEach(food => {
    const card = document.createElement("article");
    card.className = "food-card";

    const image = document.createElement("img");
    image.src = getFoodImage(food);
    image.alt = food.name || "Taom rasmi";
    image.loading = "lazy";

    image.onerror = () => {
      image.onerror = null;
      image.src = fallbackImage;
    };

    card.appendChild(image);

    const content = document.createElement("div");
    content.className = "food-content";

    const title = document.createElement("h3");
    title.textContent = food.name || "Nomsiz taom";

    const description = document.createElement("p");
    description.textContent = food.description || "";

    const category = document.createElement("p");
    category.textContent = food.category || "";

    const price = document.createElement("strong");
    price.textContent = formatPrice(food.price);

    const button = document.createElement("button");
    button.textContent = "Savatchaga qo'shish";

    button.addEventListener("click", () => {
      addToCart(food);
    });

    content.append(title, description, category, price, button);
    card.appendChild(content);
    foodList.appendChild(card);
  });
}

// =====================================
// SAVATCHAGA QO'SHISH
// =====================================

function addToCart(food) {
  const existing = cart.find(item => item.id === food.id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      id: food.id,
      name: food.name,
      price: Number(food.price),
      quantity: 1
    });
  }

  renderCart();
}

// =====================================
// SAVATCHANI CHIQARISH
// =====================================

function renderCart() {
  cartItemsBox.innerHTML = "";

  let total = 0;
  let count = 0;

  cart.forEach(item => {
    total += item.price * item.quantity;
    count += item.quantity;

    const row = document.createElement("div");
    row.className = "cart-item";

    const name = document.createElement("strong");
    name.textContent = item.name;

    const price = document.createElement("p");
    price.textContent = formatPrice(item.price * item.quantity);

    const controls = document.createElement("div");
    controls.className = "cart-controls";

    const minus = document.createElement("button");
    minus.textContent = "−";

    minus.addEventListener("click", () => {
      item.quantity--;

      if (item.quantity <= 0) {
        cart = cart.filter(food => food.id !== item.id);
      }

      renderCart();
    });

    const quantity = document.createElement("span");
    quantity.textContent = item.quantity;

    const plus = document.createElement("button");
    plus.textContent = "+";

    plus.addEventListener("click", () => {
      item.quantity++;
      renderCart();
    });

    controls.append(minus, quantity, plus);
    row.append(name, price, controls);
    cartItemsBox.appendChild(row);
  });

  cartTotal.textContent = formatPrice(total);
  cartCount.textContent = count;

  if (!cart.length) {
    cartItemsBox.textContent = "Savatchangiz hozircha bo'sh.";
  }
}

// =====================================
// SAVATCHA OYNASI
// =====================================

cartButton.addEventListener("click", () => {
  cartModal.classList.add("active");
});

closeCart.addEventListener("click", () => {
  cartModal.classList.remove("active");
});

cartModal.addEventListener("click", event => {
  if (event.target === cartModal) {
    cartModal.classList.remove("active");
  }
});

// =====================================
// BUYURTMA BERISH
// =====================================

orderButton.addEventListener("click", async () => {
  if (!cart.length) {
    message.textContent = "Avval savatchaga taom qo'shing!";
    return;
  }

  orderButton.disabled = true;
  message.textContent = "Buyurtma yuborilmoqda...";

  try {
    const orderRef = push(ref(db, "orders"));
    const orderId = orderRef.key;

    const total = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const order = {
      customerId,
      table,
      items: cart.map(item => ({ ...item })),
      total,
      status: "Yangi",
      createdAt: Date.now()
    };

    const updates = {};

    updates[`orders/${orderId}`] = order;
    updates[`customerOrders/${customerId}/${orderId}`] = order;

    await update(ref(db), updates);

    cart = [];
    renderCart();

    message.textContent =
      "Buyurtmangiz muvaffaqiyatli yuborildi!";

    setTimeout(() => {
      cartModal.classList.remove("active");
      message.textContent = "";
    }, 1500);

  } catch (error) {
    console.error(error);
    message.textContent =
      "Xatolik yuz berdi. Qayta urinib ko'ring.";
  } finally {
    orderButton.disabled = false;
  }
});

// =====================================
// FIREBASE MENYUSI
// =====================================

onValue(ref(db, "menu"), snapshot => {
  const menuMap = new Map();

  defaultFoods.forEach(food => {
    menuMap.set(normalizeName(food.name), food);
  });

  if (snapshot.exists()) {
    const data = snapshot.val();

    Object.entries(data).forEach(([id, food]) => {
      const key = normalizeName(food.name);

      if (!key) return;

      const oldFood = menuMap.get(key) || {};

      menuMap.set(key, {
        ...oldFood,
        ...food,
        id
      });
    });
  }

  foods = Array.from(menuMap.values());

  renderCategories();
  renderFoods();

}, error => {
  console.error("Menyu xatosi:", error);
  message.textContent = "Menyuni yuklashda xatolik yuz berdi.";
});

// =====================================
// MIJOZ BUYURTMALARINI KUZATISH
// =====================================

onValue(ref(db, `customerOrders/${customerId}`), snapshot => {
  myOrders.innerHTML = "";

  if (!snapshot.exists()) {
    myOrders.textContent = "Hozircha buyurtmalar mavjud emas.";
    return;
  }

  const orders = Object.entries(snapshot.val())
    .map(([id, order]) => ({ id, ...order }))
    .sort((a, b) => b.createdAt - a.createdAt);

  orders.forEach(order => {
    const card = document.createElement("div");
    card.className = "order-card";

    const title = document.createElement("h3");
    title.textContent = `${order.table}-stol buyurtmasi`;

    const status = document.createElement("p");
    status.textContent = "Holati: " + (order.status || "Yangi");

    const total = document.createElement("strong");
    total.textContent = "Jami: " + formatPrice(order.total);

    card.append(title, status, total);
    myOrders.appendChild(card);
  });

}, error => {
  console.error("Buyurtmalar xatosi:", error);
  myOrders.textContent = "Buyurtmalarni yuklashda xatolik.";
});

// =====================================
// QIDIRUV
// =====================================

searchInput.addEventListener("input", renderFoods);

// =====================================
// BOSHLANG'ICH HOLAT
// =====================================

renderCategories();
renderFoods();
renderCart();
