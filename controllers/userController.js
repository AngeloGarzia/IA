// controllers/userController.js
const User = require("../models/userModel");

function validateUserBody(body, { isUpdate = false } = {}) {
  const { email, password, role } = body;

  if (!email || !email.includes("@")) {
    return "Email invalide.";
  }

  if (!isUpdate || (isUpdate && password)) {
    if (!password || password.length < 4) {
      return "Le mot de passe doit contenir au moins 4 caractères.";
    }
  }

  if (role && !["USER", "ADMIN"].includes(role)) {
    return "Rôle invalide (USER ou ADMIN attendu).";
  }

  return null;
}

exports.getAll = (req, res) => {
  User.getAll((err, rows) => {
    if (err) return res.status(500).json({ message: "Erreur serveur" });
    res.json(rows);
  });
};

exports.getById = (req, res) => {
  const { id } = req.params;
  User.getById(id, (err, row) => {
    if (err) return res.status(500).json({ message: "Erreur serveur" });
    if (!row) return res.status(404).json({ message: "Utilisateur non trouvé" });
    res.json(row);
  });
};

exports.create = (req, res) => {
  const error = validateUserBody(req.body, { isUpdate: false });
  if (error) return res.status(400).json({ message: error });

  const { email, password, role } = req.body;

  // vérifier l'unicité de l'email
  User.getByEmail(email, (err, existing) => {
    if (err) return res.status(500).json({ message: "Erreur serveur" });
    if (existing) {
      return res.status(400).json({ message: "Email déjà utilisé." });
    }

    User.create({ email, password, role: role || "USER" }, (err2, user) => {
      if (err2) return res.status(500).json({ message: "Erreur lors de la création" });
      res.status(201).json(user);
    });
  });
};

exports.update = (req, res) => {
  const { id } = req.params;
  const error = validateUserBody(req.body, { isUpdate: true });
  if (error) return res.status(400).json({ message: error });

  const { email, password, role } = req.body;

  User.getById(id, (err, existing) => {
    if (err) return res.status(500).json({ message: "Erreur serveur" });
    if (!existing) return res.status(404).json({ message: "Utilisateur non trouvé" });

    // si email changé, vérifier unicité
    User.getByEmail(email, (err2, emailUser) => {
      if (err2) return res.status(500).json({ message: "Erreur serveur" });
      if (emailUser && emailUser.id !== Number(id)) {
        return res.status(400).json({ message: "Email déjà utilisé par un autre utilisateur." });
      }

      User.update(id, { email, password, role: role || existing.role }, (err3, user) => {
        if (err3) return res.status(500).json({ message: "Erreur lors de la mise à jour" });
        res.json(user);
      });
    });
  });
};

exports.remove = (req, res) => {
  const { id } = req.params;
  User.getById(id, (err, existing) => {
    if (err) return res.status(500).json({ message: "Erreur serveur" });
    if (!existing) return res.status(404).json({ message: "Utilisateur non trouvé" });

    User.remove(id, (err2) => {
      if (err2) return res.status(500).json({ message: "Erreur lors de la suppression" });
      res.status(204).send();
    });
  });
};
