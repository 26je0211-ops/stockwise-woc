import { auth, db } from "./firebase-config.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  collection,
  doc,
  setDoc,
  getDoc,
  addDoc,
  query,
  where,
  getDocs,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const authSection = document.getElementById("auth-section");
const appSection = document.getElementById("app-section");
const workspaceLabel = document.getElementById("workspace-label");
const tbody = document.getElementById("product-tbody");

let currentWorkspaceId = null;

document.getElementById("signup-btn").addEventListener("click", async () => {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const shopName = document.getElementById("shop-name").value.trim() || "My Shop";

  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const uid = cred.user.uid;
  const workspaceId = `ws_${uid.slice(0, 8)}`;

  await setDoc(doc(db, "workspaces", workspaceId), {
    name: shopName,
    ownerUid: uid,
    createdAt: serverTimestamp()
  });

  await setDoc(doc(db, "users", uid), {
    email,
    workspaceId,
    role: "owner"
  });
});

document.getElementById("login-btn").addEventListener("click", async () => {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  await signInWithEmailAndPassword(auth, email, password);
});

document.getElementById("logout-btn").addEventListener("click", () => signOut(auth));

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    authSection.style.display = "block";
    appSection.style.display = "none";
    currentWorkspaceId = null;
    return;
  }

  const userSnap = await getDoc(doc(db, "users", user.uid));
  currentWorkspaceId = userSnap.data()?.workspaceId || null;

  const wsSnap = currentWorkspaceId
    ? await getDoc(doc(db, "workspaces", currentWorkspaceId))
    : null;

  workspaceLabel.textContent = `Workspace: ${wsSnap?.data()?.name || currentWorkspaceId} (${user.email})`;
  authSection.style.display = "none";
  appSection.style.display = "block";
  await loadProducts();
});

document.getElementById("product-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentWorkspaceId) return;

  await addDoc(collection(db, "products"), {
    workspaceId: currentWorkspaceId,
    sku: document.getElementById("sku").value.trim(),
    name: document.getElementById("name").value.trim(),
    price: Number(document.getElementById("price").value),
    quantity: Number(document.getElementById("qty").value),
    minThreshold: Number(document.getElementById("min-threshold").value),
    createdAt: serverTimestamp()
  });

  e.target.reset();
  await loadProducts();
});

async function loadProducts() {
  tbody.innerHTML = "";
  const q = query(collection(db, "products"), where("workspaceId", "==", currentWorkspaceId));
  const snap = await getDocs(q);

  snap.forEach((docSnap) => {
    const p = docSnap.data();
    const tr = document.createElement("tr");
    if (p.quantity <= p.minThreshold) tr.classList.add("low");

    tr.innerHTML = `
      <td>${p.sku}</td>
      <td>${p.name}</td>
      <td>${p.price}</td>
      <td>${p.quantity}</td>
      <td>${p.minThreshold}</td>
      <td><button data-id="${docSnap.id}" data-qty="${p.quantity}">Sell 1</button></td>
    `;

    tr.querySelector("button").addEventListener("click", () => recordSale(docSnap.id, p));
    tbody.appendChild(tr);
  });
}

async function recordSale(productId, product) {
  if (product.quantity <= 0) {
    alert("Out of stock");
    return;
  }

  const nextQty = product.quantity - 1;
  await updateDoc(doc(db, "products", productId), { quantity: nextQty });
  await addDoc(collection(db, "sales"), {
    workspaceId: currentWorkspaceId,
    productId,
    sku: product.sku,
    unitsSold: 1,
    soldBy: auth.currentUser.uid,
    createdAt: serverTimestamp()
  });

  await loadProducts();
}