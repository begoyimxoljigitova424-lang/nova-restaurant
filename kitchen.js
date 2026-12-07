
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

function loadOrders() {
  onValue(ref(db, "orders"), snapshot => {
    ordersList.innerHTML = "";

    if (!snapshot.exists()) {
      ordersList.textContent = "Hozircha buyurtmalar yo‘q.";
      return;
    }

    const orders = Object.entries(snapshot.val())
      .sort((a, b) => (b[1].createdAt || 0) - (a[1].createdAt || 0));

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
        "Jami: " + Number(order.total || 0).toLocaleString("uz-UZ") + " so‘m";
      card.appendChild(total);

      const currentStatus = order.status || "Yangi";

      const status = document.createElement("p");
      status.textContent = "Holati: " + currentStatus;
      card.appendChild(status);

      const button = document.createElement("button");

      if (currentStatus === "Yangi") {
        button.textContent = "Tayyorlanmoqda";
      } else if (currentStatus === "Tayyorlanmoqda") {
        button.textContent = "Tayyor deb belgilash";
      } else {
        button.textContent = "Tayyor";
        button.disabled = true;
      }

      button.addEventListener("click", async () => {
        const nextStatus =
          currentStatus === "Yangi"
            ? "Tayyorlanmoqda"
            : "Tayyor";

        button.disabled = true;

        try {
          const updates = {};

          updates[`orders/${id}/status`] = nextStatus;
          updates[`customerOrders/${order.customerId}/${id}/status`] = nextStatus;

          await update(ref(db), updates);
        } catch (error) {
          alert("Xatolik: " + error.message);
          button.disabled = false;
        }
      });

      card.appendChild(button);
      ordersList.appendChild(card);
    });
  }, error => {
    ordersList.textContent =
      "Buyurtmalarni yuklashda xatolik: " + error.message;
  });
}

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
