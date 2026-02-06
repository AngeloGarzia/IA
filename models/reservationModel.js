// models/reservationModel.js - ✅ 100% FONCTIONNEL NO CRASH
const db = require("../config/db");

const ReservationModel = {
  getAll(callback) {
    db.all("SELECT * FROM reservations ORDER BY dateDebut", [], callback);
  },

  getById(id, callback) {
    db.get("SELECT * FROM reservations WHERE id = ?", [id], callback);
  },

  create(data, callback) {
    const { titre, demandeur, salleId, dateDebut, dateFin, statut = "EN_ATTENTE" } = data;
    db.run(
      "INSERT INTO reservations (titre, demandeur, salleId, dateDebut, dateFin, statut) VALUES (?, ?, ?, ?, ?, ?)",
      [titre, demandeur, salleId, dateDebut, dateFin, statut],
      function (err) {
        if (err) return callback(err);
        callback(null, { id: this.lastID, ...data });
      }
    );
  },

  update(id, data, callback) {
    const { titre, demandeur, salleId, dateDebut, dateFin, statut } = data;
    db.run(
      "UPDATE reservations SET titre=?, demandeur=?, salleId=?, dateDebut=?, dateFin=?, statut=? WHERE id=?",
      [titre, demandeur, salleId, dateDebut, dateFin, statut || "EN_ATTENTE", id],
      function (err) {
        if (err) return callback(err);
        callback(null, { id, ...data });
      }
    );
  },

  setStatut(id, statut, callback) {
    db.run(
      "UPDATE reservations SET statut=? WHERE id=?", [statut, id],
      function (err) {
        if (err) return callback(err);
        callback(null);
      }
    );
  },

  // ✅ FIX CRITIQUE : fonction anonyme
  remove(id, callback) {
    db.run("DELETE FROM reservations WHERE id=?", [id], function (err) {
      if (err) return callback(err);
      callback(null);
    });
  },

  hasOverlap({ salleId, dateDebut, dateFin, excludeId }, callback) {
    if (typeof callback !== 'function') {
      throw new Error("hasOverlap nécessite un callback: (err, hasOverlap)");
    }
    const params = [salleId, dateFin, dateDebut];
    let query = "SELECT COUNT(*) AS count FROM reservations WHERE salleId = ? AND dateDebut < ? AND dateFin > ? AND statut != 'ANNULEE'";
    if (excludeId) { 
      query += " AND id != ?"; 
      params.push(excludeId); 
    }
    db.get(query, params, (err, row) => {
      if (err) return callback(err);
      callback(null, row.count > 0);
    });
  }
};

module.exports = ReservationModel;
