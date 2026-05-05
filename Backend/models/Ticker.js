module.exports = {
  // Créer un ticket (ex: inséré manuellement ou via panneau admin)
  create: (db, ticketData, callback) => {
    const { titre, description, prix, image_url, date_event } = ticketData;
    const sql = `
      INSERT INTO tickets (titre, description, prix, image_url, date_event, created_at)
      VALUES (?, ?, ?, ?, ?, NOW())
    `;
    db.query(sql, [titre, description, prix, image_url, date_event], callback);
  },

  // Récupérer tous les tickets
  findAll: (db, callback) => {
    const sql = 'SELECT * FROM tickets';
    db.query(sql, callback);
  },

  // Trouver un ticket par ID
  findById: (db, id, callback) => {
    const sql = 'SELECT * FROM tickets WHERE id = ?';
    db.query(sql, [id], callback);
  },

  // Modifier un ticket
  update: (db, id, updateData, callback) => {
    const { titre, description, prix, image_url, date_event } = updateData;
    const sql = `
      UPDATE tickets
      SET titre = ?, description = ?, prix = ?, image_url = ?, date_event = ?
      WHERE id = ?
    `;
    db.query(sql, [titre, description, prix, image_url, date_event, id], callback);
  },

  // Supprimer un ticket
  delete: (db, id, callback) => {
    const sql = 'DELETE FROM tickets WHERE id = ?';
    db.query(sql, [id], callback);
  }
};
