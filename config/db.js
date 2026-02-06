// config/db.js - VERSION CORRIGÉE ET OPTIMISÉE
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs"); // Ajouté pour créer dossier

const dbDir = path.join(__dirname, "..", "db");
const dbPath = path.join(dbDir, "reservation.db");

// Créer dossier db/ si absent
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
  console.log("Dossier 'db/' créé");
}

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("❌ Erreur connexion SQLite:", err.message);
    process.exit(1); // Arrêt serveur si DB KO
  } else {
    console.log("✅ Connexion SQLite OK:", dbPath);
  }
});

db.serialize(() => {
  // Table salles
  db.run(`
    CREATE TABLE IF NOT EXISTS salles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nom TEXT NOT NULL,
      capacite INTEGER NOT NULL CHECK(capacite > 0),
      localisation TEXT,
      type TEXT,
      createdAt TEXT DEFAULT (datetime('now'))
    )
  `, (err) => { if (err) console.error("Erreur table salles:", err); });

  // Table reservations  
  db.run(`
    CREATE TABLE IF NOT EXISTS reservations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titre TEXT NOT NULL,
      demandeur TEXT NOT NULL,
      salleId INTEGER NOT NULL,
      dateDebut TEXT NOT NULL,
      dateFin TEXT NOT NULL,
      statut TEXT NOT NULL DEFAULT 'EN_ATTENTE' CHECK(statut IN ('EN_ATTENTE', 'VALIDEE', 'ANNULEE')),
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (salleId) REFERENCES salles(id) ON DELETE RESTRICT
    )
  `, (err) => { if (err) console.error("Erreur table reservations:", err); });

  // Table users améliorée
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'USER' CHECK(role IN ('USER', 'ADMIN')),
      createdAt TEXT DEFAULT (datetime('now'))
    )
  `, (err) => { if (err) console.error("Erreur table users:", err); });

  // INDEXES pour performances (CRUD rapides)
  db.run("CREATE INDEX IF NOT EXISTS idx_res_salle_date ON reservations(salleId, dateDebut, dateFin)", (err) => { if (err) console.error("Index res:", err); });
  db.run("CREATE INDEX IF NOT EXISTS idx_user_email ON users(email)", (err) => { if (err) console.error("Index user:", err); });
  db.run("CREATE INDEX IF NOT EXISTS idx_salle_nom ON salles(nom)", (err) => { if (err) console.error("Index salle:", err); });
});

// Fermeture propre au signal SIGINT
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) console.error("Erreur fermeture DB:", err);
    console.log("DB fermée proprement");
    process.exit(0);
  });
});

module.exports = db;
