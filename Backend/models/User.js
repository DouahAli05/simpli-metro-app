module.exports = {
  createUser: (db, userData, callback) => {
    const { email, password } = userData;
    const sql = 'INSERT INTO users (email, password) VALUES (?, ?)';
    db.query(sql, [email, password], callback);
  },

  getUserByEmail: (db, email, callback) => {
    const sql = 'SELECT * FROM users WHERE email = ?';
    db.query(sql, [email], callback);
  },

  getAuthenticatorsByUserId: (db, userId, callback) => {
    const sql = 'SELECT * FROM authenticators WHERE user_id = ?';
    db.query(sql, [userId], callback);
  },

  addAuthenticator: (db, userId, authenticator, callback) => {
    const { credentialID, publicKey, counter, transports } = authenticator;
    const sql = `INSERT INTO authenticators (user_id, credentialID, publicKey, counter, transports)
                 VALUES (?, ?, ?, ?, ?)`;
    db.query(sql, [userId, credentialID, publicKey, counter, JSON.stringify(transports)], callback);
  }
};