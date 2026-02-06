// controllers/reservationController.js
const Reservation = require("../models/reservationModel");
const Salle = require("../models/salleModel");

function validateReservationBody(body) {
  const { titre, demandeur, salleId, dateDebut, dateFin } = body;
  if (!titre || !demandeur || !salleId || !dateDebut || !dateFin) {
    return "Tous les champs sont obligatoires.";
  }
  if (new Date(dateFin) <= new Date(dateDebut)) {
    return "La date de fin doit être supérieure à la date de début.";
  }
  return null;
}

exports.getAll = (req, res) => {
  Reservation.getAll((err, rows) => {
    if (err) return res.status(500).json({ message: "Erreur serveur" });
    res.json(rows);
  });
};

exports.getById = (req, res) => {
  const { id } = req.params;
  Reservation.getById(id, (err, row) => {
    if (err) return res.status(500).json({ message: "Erreur serveur" });
    if (!row) return res.status(404).json({ message: "Réservation non trouvée" });
    res.json(row);
  });
};

exports.create = (req, res) => {
  const error = validateReservationBody(req.body);
  if (error) return res.status(400).json({ message: error });

  const { titre, demandeur, salleId, dateDebut, dateFin } = req.body;

  // Vérifier chevauchement
  Reservation.hasOverlap({ salleId, dateDebut, dateFin }, (err, overlap) => {
    if (err) return res.status(500).json({ message: "Erreur serveur" });
    if (overlap) {
      return res.status(400).json({ message: "Créneau déjà réservé pour cette salle." });
    }

    Reservation.create({ titre, demandeur, salleId, dateDebut, dateFin }, (err2, reservation) => {
      if (err2) return res.status(500).json({ message: "Erreur lors de la création" });
      res.status(201).json(reservation);
    });
  });
};

exports.update = (req, res) => {
  const { id } = req.params;
  const error = validateReservationBody(req.body);
  if (error) return res.status(400).json({ message: error });

  const { titre, demandeur, salleId, dateDebut, dateFin, statut } = req.body;

  Reservation.hasOverlap({ salleId, dateDebut, dateFin, excludeId: id }, (err, overlap) => {
    if (err) return res.status(500).json({ message: "Erreur serveur" });
    if (overlap) {
      return res.status(400).json({ message: "Créneau déjà réservé pour cette salle." });
    }

    Reservation.update(id, { titre, demandeur, salleId, dateDebut, dateFin, statut }, (err2, reservation) => {
      if (err2) return res.status(500).json({ message: "Erreur lors de la mise à jour" });
      res.json(reservation);
    });
  });
};

exports.annuler = (req, res) => {
  const { id } = req.params;
  Reservation.setStatut(id, "ANNULEE", (err) => {
    if (err) return res.status(500).json({ message: "Erreur lors de l'annulation" });
    res.json({ message: "Réservation annulée" });
  });
};

exports.remove = (req, res) => {
  const { id } = req.params;
  Reservation.remove(id, (err) => {
    if (err) return res.status(500).json({ message: "Erreur lors de la suppression" });
    res.status(204).send();
  });
};
