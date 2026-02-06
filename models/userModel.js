// models/userModel.js
const db = require("../config/db");

const UserModel = {
  getAll(callback) {
    db.all("SELECT id, email, role, createdAt FROM users ORDER BY createdAt DESC", [], callback);
  },

  getById(id, callback) {
    db.get("SELECT id, email, role, createdAt FROM users WHERE id = ?", [id], callback);
  },

  getByEmail(email, callback) {
    db.get("SELECT * FROM users WHERE email = ?", [email], callback);
  },

  create(data, callback) {
    const { email, password, role } = data;
    const createdAt = new Date().toISOString();

    db.run(
      "INSERT INTO users (email, password, role, createdAt) VALUES (?, ?, ?, ?)",
      [email, password, role || "USER", createdAt],
      function (err) {
        if (err) return callback(err);
        callback(null, { id: this.lastID, email, role: role || "USER", createdAt });
      }
    );
  },

  update(id, data, callback) {
    const { email, password, role } = data;

    // si password est fourni on le met à jour, sinon on ne touche pas
    if (password) {
      db.run(
        "UPDATE users SET email = ?, password = ?, role = ? WHERE id = ?",
        [email, password, role, id],
        function (err) {
          if (err) return callback(err);
          callback(null, { id, email, role });
        }
      );
    } else {
      db.run(
        "UPDATE users SET email = ?, role = ? WHERE id = ?",
        [email, role, id],
        function (err) {
          if (err) return callback(err);
          callback(null, { id, email, role });
        }
      );
    }
  },

  remove(id, callback) {
    db.run("DELETE FROM users WHERE id = ?", [id], function (err) {
      if (err) return callback(err);
      callback(null);
    });
  }
};

module.exports = UserModel;
