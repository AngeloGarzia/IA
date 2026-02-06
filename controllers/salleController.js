// controllers/salleController.js
const Salle = require("../models/salleModel");

exports.getAll = (req, res) => {
  Salle.getAll((err, rows) => {
    if (err) return res.status(500).json({ message: "Erreur serveur" });
    res.json(rows);
  });
};

exports.getById = (req, res) => {
  const { id } = req.params;
  Salle.getById(id, (err, row) => {
    if (err) return res.status(500).json({ message: "Erreur serveur" });
    if (!row) return res.status(404).json({ message: "Salle non trouvée" });
    res.json(row);
  });
};

exports.create = (req, res) => {
  const { nom, capacite, localisation, type } = req.body;

  if (!nom || !capacite || capacite <= 0) {
    return res.status(400).json({ message: "Nom et capacité > 0 sont obligatoires" });
  }

  Salle.create({ nom, capacite, localisation, type }, (err, salle) => {
    if (err) return res.status(500).json({ message: "Erreur lors de la création" });
    res.status(201).json(salle);
  });
};

exports.update = (req, res) => {
  const { id } = req.params;
  const { nom, capacite, localisation, type } = req.body;

  if (!nom || !capacite || capacite <= 0) {
    return res.status(400).json({ message: "Nom et capacité > 0 sont obligatoires" });
  }

  Salle.update(id, { nom, capacite, localisation, type }, (err, salle) => {
    if (err) return res.status(500).json({ message: "Erreur lors de la mise à jour" });
    res.json(salle);
  });
};

exports.remove = (req, res) => {
  const { id } = req.params;

  Salle.remove(id, (err) => {
    if (err) return res.status(500).json({ message: "Erreur lors de la suppression" });
    res.status(204).send();
  });
};
