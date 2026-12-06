import { adminDb as db, adminAuth as auth } from "./firebase-config.js";

import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
  ref,
  onValue,
  update
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

const ADMIN_EMAIL = "begoyimxoljigitova424@gmail.com";


const ordersList = document.getElementById("ordersList");

// Admin kirish oynasi
const loginBox = document.createElement("section");
loginBox.className = "order-card";

loginBox.innerHTML = `
  <h2>Oshxona paneliga kirish</h2>
  <input id="kitchenEmail" type="email" placeholder="Admin email">
  <input id="kitchenPassword" type="password" placeholder="Parol">
  <button id="kitchenLogin">Kirish</button>
  <p id="kitchenMessage"></p>
`;

ordersList.parentNode.insertBefore(loginBox, ordersList);
ordersList.hidden = true;

// Kirish
document.getElementById("kitchenLogin").addEventListener("click", async () => {
  const email = document.getElementById("kitchenEmail").value.trim();
  const password = document.getElementById("kitchenPassword").value;
  const message = document.getElementById("kitchenMessage");

  if (email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    message.textContent = "Admin emailini kiriting!";
    return;
  }

  try {
    await signInWithEmailAndPassword(auth, email, password);
    message.textContent = "Muvaffaqiyatli kirildi!";
  } catch (error) {
    message.textContent = "Email yoki parol noto‘g‘ri!";
  }
});

// Buyurtmalarni chiqarish
function loadOrders() {
  onValue(ref(db, "orders"), snapshot => {
    ordersList.innerHTML = "";

    if (!snapshot.exists()) {
      ordersList.innerHTML = "<p>Hozircha buyurtmalar yo‘q.</p>";
      return;
    }

    const orders = Object.entries(snapshot.val()).reverse();

    orders.forEach(([id, order]) => {
      const card = document.createElement("section");
      card.className = "order-card";

      const title = document.createElement("h2");
      title.textContent = `${order.table || "?"}-stol`;
      card.appendChild(title);

      const list = document.createElement("ul");

      (order.items || []).forEach(item => {
        const li = document.createElement("li");
        li.textContent = `${item.name} — ${item.quantity} ta`;
        list.appendChild(li);
      });

      card.appendChild(list);

      const total = document.createElement("p");
      total.textContent =
        "Jami: " + Number(order.total).toLocaleString("uz-UZ") + " so‘m";
      card.appendChild(total);

      const status = document.createElement("p");
      status.textContent = "Holati: " + (order.status || "Yangi");
      card.appendChild(status);

      const button = document.createElement("button");
      button.textContent =
        order.status === "Tayyor" ? "Tayyor" : "Tayyor deb belgilash";

      button.disabled = order.status === "Tayyor";

      button.addEventListener("click", async () => {
        try {
          await update(ref(db), {
            [`orders/${id}/status`]: "Tayyor",
            [`customerOrders/${order.customerId}/${id}/status`]: "Tayyor"
          });
        } catch (error) {
          alert("Xatolik: " + error.message);
        }
      });

      card.appendChild(button);
      ordersList.appendChild(card);
    });
  }, error => {
    ordersList.textContent = "Buyurtmalarni yuklashda xatolik: " + error.message;
  });
}

// Admin holatini tekshirish
onAuthStateChanged(auth, user => {
  if (user && user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
    loginBox.hidden = true;
    ordersList.hidden = false;

    loadOrders();
  } else {
    ordersList.hidden = true;
    loginBox.hidden = false;

    if (user) signOut(auth);
  }
});