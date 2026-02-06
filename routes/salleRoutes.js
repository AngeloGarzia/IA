// routes/salleRoutes.js - VERSION OPTIMISÉE
const express = require("express");
const router = express.Router();
const salleController = require("../controllers/salleController");

// Middleware validation ID
const validateId = (req, res, next) => {
  const id = parseInt(req.params.id);
  if (isNaN(id) || id <= 0) {
    return res.status(400).json({ message: "ID salle invalide" });
  }
  req.params.id = id;
  next();
};

// ROUTES CRUD - PARFAITES ✅
router.get("/", salleController.getAll);           // GET /salles → Liste
router.get("/:id", validateId, salleController.getById); // GET /salles/1
router.post("/", salleController.create);          // POST /salles
router.put("/:id", validateId, salleController.update); // PUT /salles/1
router.delete("/:id", validateId, salleController.remove); // DELETE /salles/1

// BONUS: Recherche (pour filtres dashboard)
router.get("/search", (req, res) => {
  const { q } = req.query;
  if (!q) return salleController.getAll(req, res);
  // Implémenter salleController.search(q)
});

// ⚠️ SUPPR RESTRICT: Ne supprime PAS si réservations actives
// (géré dans salleController.remove)

module.exports = router;
