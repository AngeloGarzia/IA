// routes/userRoutes.js - VERSION OPTIMISÉE
const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");

// Middleware validation ID (simple)
const validateId = (req, res, next) => {
  const id = parseInt(req.params.id);
  if (isNaN(id) || id <= 0) {
    return res.status(400).json({ message: "ID utilisateur invalide" });
  }
  req.params.id = id; // Nettoyé
  next();
};

// ROUTES CRUD - PARFAITES
router.get("/", userController.getAll);           // GET /users → Liste
router.get("/:id", validateId, userController.getById); // GET /users/1
router.post("/", userController.create);          // POST /users → Créer
router.put("/:id", validateId, userController.update); // PUT /users/1
router.delete("/:id", validateId, userController.remove); // DELETE /users/1

// BONUS: Routes utilitaires (optionnel)
/*
router.patch("/:id/role", validateId, userController.updateRole);
router.get("/me", userController.getCurrentUser);
*/

module.exports = router;

