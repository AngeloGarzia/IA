// models/salleModel.js
const db = require("../config/db");

const SalleModel = {
  getAll(callback) {
    db.all("SELECT * FROM salles ORDER BY nom", [], callback);
  },

  getById(id, callback) {
    db.get("SELECT * FROM salles WHERE id = ?", [id], callback);
  },

  create(data, callback) {
    const { nom, capacite, localisation, type } = data;
    db.run(
      "INSERT INTO salles (nom, capacite, localisation, type) VALUES (?, ?, ?, ?)",
      [nom, capacite, localisation || null, type || null],
      function (err) {
        if (err) return callback(err);
        callback(null, { id: this.lastID, ...data });
      }
    );
  },

  update(id, data, callback) {
    const { nom, capacite, localisation, type } = data;
    db.run(
      "UPDATE salles SET nom = ?, capacite = ?, localisation = ?, type = ? WHERE id = ?",
      [nom, capacite, localisation || null, type || null, id],
      function (err) {
        if (err) return callback(err);
        callback(null, { id, ...data });
      }
    );
  },

  remove(id, callback) {
    db.run("DELETE FROM salles WHERE id = ?", [id], function (err) {
      if (err) return callback(err);
      callback(null);
    });
  }
};

module.exports = SalleModel;
