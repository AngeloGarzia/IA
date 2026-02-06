// app.js - CORRIGÉ
// API Utils
const API_BASE_URL = "http://localhost:3000";
async function apiGet(path) {
  const res = await fetch(API_BASE_URL + path);
  if (!res.ok) throw new Error(`Erreur API GET ${path}`);
  return res.json();
}
async function apiPost(path, body) {
  const res = await fetch(API_BASE_URL + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  const data = await res.json(); // ✅ lire le body AVANT

  if (!res.ok) {
    throw new Error(data.message || "Erreur API");
  }

  return data;
}

async function apiPut(path, body) {
  const res = await fetch(API_BASE_URL + path, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(`Erreur API PUT ${path}`);
  return res.json();
}
async function apiDelete(path) {
  const res = await fetch(API_BASE_URL + path, { method: "DELETE" });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Erreur API DELETE ${path}`);
  }
  return true; // ✅ pas de JSON attendu
}


// Auth locale (token simulé côté client)
const AUTH_KEY = "reservation_app_auth";
function isAuthenticated() { return !!localStorage.getItem(AUTH_KEY); }
function setAuth(token, email) { localStorage.setItem(AUTH_KEY, JSON.stringify({ token, email })); }
function logout() {
  localStorage.removeItem(AUTH_KEY);
  window.location.href = "index.html";
}
function getCurrentUser() {
  const raw = localStorage.getItem(AUTH_KEY);
  return raw ? JSON.parse(raw) : null;
}
function requireAuth() {
  if (!isAuthenticated()) window.location.href = "index.html";
}
function initTopbarUser() {
  const user = getCurrentUser();
  const span = document.getElementById("current-user");
  if (span && user) span.textContent = user.email;
  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) logoutBtn.addEventListener("click", logout);
}

// Utils UI
function showError(el, msg) { el.textContent = msg; el.classList.remove("hidden"); }
function clearFormErrors(form) {
  form.querySelectorAll(".error").forEach(e => { e.textContent = ""; e.classList.add("hidden"); });
}

// Dispatch pages
document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  initTopbarUser();
  if (body.classList.contains("page-login")) initLoginPage();
  if (body.classList.contains("page-dashboard")) { requireAuth(); initDashboardPage(); }
  if (body.classList.contains("page-reservation-form")) { requireAuth(); initReservationFormPage(); }
  if (body.classList.contains("page-salles")) { requireAuth(); initSallesPage(); }
  if (body.classList.contains("page-users")) { requireAuth(); initUsersPage(); }
});

// Page Login
async function initLoginPage() {
  const form = document.getElementById("login-form");
  const errorEl = document.getElementById("login-error");
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearFormErrors(form);
      if (errorEl) errorEl.textContent = "";
      const email = document.getElementById("login-email").value.trim();
      const password = document.getElementById("login-password").value.trim();
      if (!email || !password) return showError(errorEl, "Tous les champs obligatoires");
      try {
        const user = await apiPost("/users/login", { email, password }); // À implémenter backend
        setAuth(user.token, user.email);
        window.location.href = "dashboard.html";
      } catch (err) {
  showError(errorEl, err.message);
}

    });
  }
  document.getElementById("go-create-user")?.addEventListener("click", () => {
    window.location.href = "userCreat.html";
  });
}

// Page Dashboard
let allReservations = [], allSalles = [];
async function initDashboardPage() {
  await loadSallesForFilters();
  await loadReservations();
  document.getElementById("filters-form")?.addEventListener("submit", (e) => {
    e.preventDefault(); renderReservationsTable();
  });
  document.getElementById("new-reservation-btn")?.addEventListener("click", () => {
    window.location.href = "reservation-form.html";
  });
}
async function loadSallesForFilters() {
  try { allSalles = await apiGet("/salles"); } catch { allSalles = []; }
  const select = document.getElementById("filter-salle");
  if (select) {
    select.innerHTML = '<option value="">Toutes</option>';
    allSalles.forEach(s => {
      const opt = document.createElement("option"); opt.value = s.id; opt.textContent = s.nom;
      select.appendChild(opt);
    });
  }
}
async function loadReservations() {
  try { allReservations = await apiGet("/reservations"); } catch { allReservations = []; }
  renderReservationsTable();
}
function renderReservationsTable() {
  const tbody = document.querySelector("#reservations-table tbody");
  const empty = document.getElementById("reservations-empty");
  if (!tbody) return;
  tbody.innerHTML = "";
  const filterSalle = document.getElementById("filter-salle")?.value || "";
  const filterDate = document.getElementById("filter-date")?.value || "";
  const filterStatut = document.getElementById("filter-statut")?.value || "";
  let data = [...allReservations];
  if (filterSalle) data = data.filter(r => String(r.salleId) === filterSalle);
  if (filterDate) data = data.filter(r => r.dateDebut?.startsWith(filterDate));
  if (filterStatut) data = data.filter(r => r.statut === filterStatut);
  if (!data.length) {
    if (empty) empty.classList.remove("hidden");
    return;
  }
  if (empty) empty.classList.add("hidden");
  data.forEach(r => {
    const salle = allSalles.find(s => s.id === r.salleId);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${r.titre}</td>
      <td>${r.demandeur}</td>
      <td>${salle?.nom || 'N/A'}</td>
      <td>${r.dateDebut}</td>
      <td>${r.dateFin}</td>
      <td>${r.statut}</td>
      <td><button onclick="editReservation(${r.id})">Éditer</button> <button onclick="deleteReservation(${r.id})">Suppr</button></td>
    `;
    tbody.appendChild(tr);
  });
}

// Page Réservation Form (CRUD via modal)
async function initReservationFormPage() {
  // Annuler
  document
    .getElementById("cancel-reservation-btn")
    ?.addEventListener("click", () => {
      window.location.href = "dashboard.html";
    });

  const form = document.getElementById("reservation-form");
  const errorEl = document.getElementById("reservation-error");
  const btnSave = document.getElementById("save-reservation");
  const params = new URLSearchParams(window.location.search);
  const reservationId = params.get("id");


  if (!form || !btnSave) {
    console.error("Formulaire ou bouton Enregistrer introuvable");
    return;
  }

  // Charger les salles
  const select = document.getElementById("res-salle");
  if (!select) {
    console.error("Select res-salle introuvable");
    return;
  }
if (reservationId) {
  const res = await apiGet(`/reservations/${reservationId}`);

  document.getElementById("res-title").value = res.titre;
  document.getElementById("res-demandeur").value = res.demandeur;
  document.getElementById("res-date-debut").value = res.dateDebut;
  document.getElementById("res-date-fin").value = res.dateFin;
  document.getElementById("res-salle").value = res.salleId;
}

  const salles = await apiGet("/salles");
  salles.forEach(s => {
    const opt = document.createElement("option");
    opt.value = s.id;
    opt.textContent = s.nom;
    select.appendChild(opt);
  });

  // Enregistrer
  btnSave.addEventListener("click", async (e) => {
    e.preventDefault();

    const data = {
      titre: document.getElementById("res-title").value.trim(),
      demandeur: document.getElementById("res-demandeur").value.trim(),
      salleId: parseInt(select.value),
      dateDebut: document.getElementById("res-date-debut").value,
      dateFin: document.getElementById("res-date-fin").value
    };

   try {
  if (reservationId) {
    // MODE ÉDITION
    await apiPut(`/reservations/${reservationId}`, data);
  } else {
    // MODE CRÉATION
    await apiPost("/reservations", data);
  }

  window.location.href = "dashboard.html";
} catch (err) {
  showError(errorEl, err.message);
}

  });
}



// ============================
// Page Salles : création
// ============================

async function initSallesPage() {
  requireAuth();

  await loadSalles();
  bindSalleForm();
}

async function loadSalles() {
  const tbody = document.querySelector("#salles-table tbody");
  const empty = document.getElementById("salles-empty");

  tbody.innerHTML = "";
  if (!tbody) {
    console.warn("Table salles introuvable");
    return;
  }
  try {
    const salles = await apiGet("/salles");

    if (!salles.length) {
      empty.classList.remove("hidden");
      return;
    }

    empty.classList.add("hidden");

    salles.forEach(s => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${s.nom}</td>
        <td>${s.capacite}</td>
        <td>${s.localisation || "-"}</td>
        <td>${s.type || "-"}</td>
        <td class="table-actions">
          <button class="btn btn-sm btn-secondary" onclick="deleteSalle(${s.id})">
            Supprimer
          </button>
        </td>
      `;
      tbody.appendChild(tr);
    });

  } catch (err) {
    console.error("Erreur chargement salles", err);
  }
}

function bindSalleForm() {
  const form = document.getElementById("salle-form");
   if (!form) {
    console.warn("Formulaire salle introuvable");
    return;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const data = {
      nom: document.getElementById("salle-nom").value.trim(),
      capacite: parseInt(document.getElementById("salle-capacite").value),
      localisation: document.getElementById("salle-localisation").value.trim(),
      type: document.getElementById("salle-type").value.trim()
    };

    if (!data.nom || !data.capacite) {
      alert("Nom et capacité obligatoires");
      return;
    }

    try {
      await apiPost("/salles", data);
      form.reset();
      loadSalles();
    } catch (err) {
      alert(err.message);
    }
  });
}

// Suppression (optionnel mais utile)
async function deleteSalle(id) {
  if (!confirm("Supprimer cette salle ?")) return;

  await apiDelete(`/salles/${id}`);
  loadSalles();
}

function renderSallesTable() { /* Similaire à reservations */ }

// Page Users (CRUD)
async function initUsersPage() {
  const users = await apiGet("/users");
  // Render table + CRUD modals
}

// Helpers CRUD (exemples)

function editReservation(id) {
  window.location.href = `reservation-form.html?id=${id}`;
}

async function deleteReservation(id) {
  if (!confirm("Supprimer cette réservation ?")) return;

  try {
    await apiDelete(`/reservations/${id}`);
    await loadReservations();
  } catch (err) {
    alert(err.message);
  }
}
