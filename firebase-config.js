
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyC3fGTA2l5_nN1PX7mQKJgEmXBMl1dz1uU",
  authDomain: "qr-restaurant-12c66.firebaseapp.com",
  databaseURL: "https://qr-restaurant-12c66-default-rtdb.firebaseio.com",
  projectId: "qr-restaurant-12c66",
  storageBucket: "qr-restaurant-12c66.firebasestorage.app",
  messagingSenderId: "367986486611",
  appId: "1:367986486611:web:1a8055069719ed278945a6",
  measurementId: "G-VRFJ5GV7KB"
};

// Mijoz uchun
const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
export const customerAuth = getAuth(app);

// Admin va oshxona uchun alohida sessiya
const adminApp = initializeApp(firebaseConfig, "adminApp");
export const adminDb = getDatabase(adminApp);
export const adminAuth = getAuth(adminApp);
