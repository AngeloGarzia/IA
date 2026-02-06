// server.js - CORRIGÉ
const express = require("express");
const cors = require("cors");
const salleRoutes = require("./routes/salleRoutes");
const reservationRoutes = require("./routes/reservationRoutes");
const userRoutes = require("./routes/userRoutes");
const db = require("./config/db"); // Ajouté

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
app.use("/salles", salleRoutes);
app.use("/reservations", reservationRoutes);
app.use("/users", userRoutes);

// Login simple (à sécuriser avec bcrypt/jwt)
app.post("/users/login", (req, res) => {
  const { email, password } = req.body;
  db.get("SELECT * FROM users WHERE email = ?", [email], (err, user) => {
    if (err || !user || user.password !== password) { // À remplacer par bcrypt.compare
      return res.status(401).json({ message: "Invalid credentials" });
    }
    res.json({ token: "fake-jwt-token", email: user.email }); // JWT réel recommandé
  });
});

// 404
app.use((req, res) => res.status(404).json({ message: "Route non trouvée" }));

// 500
app.use((err, req, res) => {
  console.error("Erreur:", err);
  res.status(500).json({ message: "Erreur serveur" });
});

app.listen(PORT, () => console.log(`Serveur sur http://localhost:${PORT}`));
