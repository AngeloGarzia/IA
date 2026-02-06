// routes/reservationRoutes.js - VERSION OPTIMISÉE
const express = require("express");
const router = express.Router();
const reservationController = require("../controllers/reservationController");

// Middleware validation ID
const validateId = (req, res, next) => {
  const id = parseInt(req.params.id);
  if (isNaN(id) || id <= 0) {
    return res.status(400).json({ message: "ID réservation invalide" });
  }
  req.params.id = id;
  next();
};

// ROUTES CRUD PRINCIPALES ✅
router.get("/", reservationController.getAll);              // GET /reservations
router.get("/:id", validateId, reservationController.getById); // GET /reservations/1
router.post("/", reservationController.create);             // POST /reservations
router.put("/:id", validateId, reservationController.update); // PUT /reservations/1
router.delete("/:id", validateId, reservationController.remove); // DELETE /reservations/1

// ROUTES SPÉCIALES ✅
router.post("/:id/annuler", validateId, reservationController.annuler); // POST /reservations/1/annuler

// BONUS: Routes utilitaires (pour dashboard)
/*
router.get("/stats", reservationController.getStats);
router.get("/salle/:salleId", reservationController.getBySalle);
router.patch("/:id/statut", validateId, reservationController.updateStatus);
*/

module.exports = router;
