
import { adminDb as db, adminAuth as auth } from "./firebase-config.js";

import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
  ref,
  push,
  set,
  update,
  onValue,
  remove
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

const ADMIN_EMAIL = "begoyimxoljigitova424@gmail.com";

const container = document.querySelector(".container");

const loginSection = document.createElement("section");
loginSection.className = "admin-section";
loginSection.innerHTML = `
  <h2>Admin tizimiga kirish</h2>
  <p style="margin:12px 0">Email va parolingizni kiriting.</p>
  <input id="loginEmail" type="email" placeholder="Email manzilingiz">
  <input id="loginPassword" type="password" placeholder="Parolingiz">
  <button id="loginButton" style="margin-top:12px">Kirish</button>
  <p id="loginMessage" style="margin-top:12px"></p>
`;

container.parentNode.insertBefore(loginSection, container);
container.hidden = true;

const foodName = document.getElementById("foodName");
const foodPrice = document.getElementById("foodPrice");
const foodCategory = document.getElementById("foodCategory");
const foodImage = document.getElementById("foodImage");
const addButton = document.getElementById("addFoodButton");
const message = document.getElementById("adminMessage");
const foodList = document.getElementById("adminFoodList");

const menuRef = ref(db, "menu");
let stopMenuListener = null;

const loginButton = document.getElementById("loginButton");

loginButton.addEventListener("click", async () => {
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;
  const loginMessage = document.getElementById("loginMessage");

  if (!email || !password) {
    loginMessage.textContent = "Email va parolni kiriting!";
    return;
  }

  if (email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    loginMessage.textContent = "Admin emaili noto‘g‘ri!";
    return;
  }

  try {
    await signInWithEmailAndPassword(auth, email, password);
    loginMessage.textContent = "Kirish muvaffaqiyatli!";
  } catch (error) {
    loginMessage.textContent = "Email yoki parol noto‘g‘ri!";
  }
});

function loadMenu() {
  if (stopMenuListener) stopMenuListener();

  stopMenuListener = onValue(menuRef, snapshot => {
    foodList.innerHTML = "";

    if (!snapshot.exists()) {
      foodList.textContent = "Hozircha taomlar yo‘q.";
      return;
    }

    Object.entries(snapshot.val()).forEach(([id, food]) => {
      const item = document.createElement("article");
      item.className = "admin-food";

      if (food.image) {
        const img = document.createElement("img");
        img.src = food.image;
        img.alt = food.name || "Taom rasmi";
        item.appendChild(img);
      }

      const info = document.createElement("div");
      info.className = "admin-food-info";

      const title = document.createElement("h3");
      title.textContent = food.name || "Nomsiz taom";

      const price = document.createElement("p");
      price.textContent =
        Number(food.price).toLocaleString("uz-UZ") + " so‘m";

      const category = document.createElement("p");
      category.textContent = food.category || "Kategoriya yo‘q";

      info.append(title, price, category);

      const actions = document.createElement("div");
      actions.style.display = "flex";
      actions.style.flexDirection = "column";
      actions.style.gap = "8px";

      const editButton = document.createElement("button");
      editButton.textContent = "Tahrirlash";
      editButton.addEventListener("click", () => editFood(id, food));

      const deleteButton = document.createElement("button");
      deleteButton.textContent = "O‘chirish";
      deleteButton.className = "admin-delete";
      deleteButton.addEventListener("click", () => deleteFood(id));

      actions.append(editButton, deleteButton);
      item.append(info, actions);
      foodList.appendChild(item);
    });
  }, error => {
    foodList.textContent = "Xatolik: " + error.message;
  });
}

async function editFood(id, food) {
  const name = prompt("Taom nomi:", food.name || "");
  if (name === null) return;

  const priceText = prompt("Taom narxi:", food.price || "");
  if (priceText === null) return;

  const price = Number(priceText);

  if (!name.trim() || !Number.isFinite(price) || price <= 0) {
    alert("Taom nomi va narxini to‘g‘ri kiriting!");
    return;
  }

  const category = prompt("Kategoriya:", food.category || "Milliy taomlar");
  if (category === null) return;

  const image = prompt("Rasm havolasi:", food.image || "");
  if (image === null) return;

  try {
    await update(ref(db, `menu/${id}`), {
      name: name.trim(),
      price,
      category: category.trim(),
      image: image.trim()
    });

    message.textContent = "Taom muvaffaqiyatli tahrirlandi!";
  } catch (error) {
    alert("Tahrirlashda xatolik: " + error.message);
  }
}

async function deleteFood(id) {
  if (!confirm("Bu taomni menyudan o‘chirmoqchimisiz?")) return;

  try {
    await remove(ref(db, `menu/${id}`));
    message.textContent = "Taom o‘chirildi!";
  } catch (error) {
    alert("O‘chirishda xatolik: " + error.message);
  }
}

addButton.addEventListener("click", async () => {
  if (!auth.currentUser ||
      auth.currentUser.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    message.textContent = "Avval admin sifatida kiring!";
    return;
  }

  const name = foodName.value.trim();
  const price = Number(foodPrice.value);
  const category = foodCategory.value;
  const image = foodImage.value.trim();

  if (!name || !Number.isFinite(price) || price <= 0) {
    message.textContent = "Taom nomi va narxini to‘g‘ri kiriting!";
    return;
  }

  try {
    const newFood = push(menuRef);

    await set(newFood, {
      name,
      price,
      category,
      image,
      description: "Mazali taom",
      available: true
    });

    foodName.value = "";
    foodPrice.value = "";
    foodImage.value = "";

    message.textContent = "Taom muvaffaqiyatli qo‘shildi!";
  } catch (error) {
    message.textContent = "Xatolik: " + error.message;
  }
});

const logoutButton = document.createElement("button");
logoutButton.textContent = "Tizimdan chiqish";
logoutButton.style.marginTop = "20px";
container.prepend(logoutButton);

logoutButton.addEventListener("click", async () => {
  await signOut(auth);
});

onAuthStateChanged(auth, user => {
  const isAdmin =
    user && user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  if (isAdmin) {
    loginSection.hidden = true;
    container.hidden = false;
    loadMenu();
  } else {
    if (stopMenuListener) {
      stopMenuListener();
      stopMenuListener = null;
    }

    loginSection.hidden = false;
    container.hidden = true;

    if (user) signOut(auth);
  }
});
