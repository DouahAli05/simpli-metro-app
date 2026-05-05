// Controllers/ticketController.js

const QRCode = require('qrcode');

exports.createTicket = (req, res) => {
  const { ticketId, email, paymentId } = req.body;
  req.db.execute(
    'INSERT INTO payements (ticket_id, email_client, payment_intent_id, montant, statut) VALUES (?, ?, ?, ?, ?)',
    [ticketId, email, paymentId, req.body.montant || 0, req.body.statut || 'succeeded']
  )
  .then(([result]) => {
    res.json({ message: 'Ticket créé', ticketId });
  })
  .catch(err => {
    console.error('Erreur base de données createTicket:', err);
    res.status(500).json({ error: 'Erreur base de données' });
  });
};

exports.getAllTickets = (req, res) => {
  req.db.query('SELECT * FROM tickets')
    .then(([rows]) => res.json(rows))
    .catch(err => {
      console.error('Erreur getAllTickets:', err);
      res.status(500).json({ error: 'Erreur serveur' });
    });
};

exports.getTicketById = (req, res) => {
  const { id } = req.params;
  req.db.query('SELECT * FROM tickets WHERE id = ?', [id])
    .then(([rows]) => {
      if (rows.length === 0) return res.status(404).json({ message: 'Non trouvé' });
      res.json(rows[0]);
    })
    .catch(err => {
      console.error('Erreur getTicketById:', err);
      res.status(500).json({ error: 'Erreur serveur' });
    });
};

exports.updateTicket = (req, res) => {
  const { id } = req.params;
  const updateData = req.body;
  // transforme updateData en SET clé=?,...
  const fields = Object.keys(updateData).map(key => `${key} = ?`).join(',');
  const values = Object.values(updateData);
  req.db.execute(
    `UPDATE tickets SET ${fields} WHERE id = ?`,
    [...values, id]
  )
  .then(() => res.json({ message: 'Ticket modifié' }))
  .catch(err => {
    console.error('Erreur updateTicket:', err);
    res.status(500).json({ error: 'Erreur base de données' });
  });
};

exports.deleteTicket = (req, res) => {
  const { id } = req.params;
  req.db.execute('DELETE FROM tickets WHERE id = ?', [id])
    .then(() => res.json({ message: 'Ticket supprimé' }))
    .catch(err => {
      console.error('Erreur deleteTicket:', err);
      res.status(500).json({ error: 'Erreur base de données' });
    });
};

exports.buyTicket = async (req, res) => {
  const userId = req.body.user_id ? req.body.user_id : null;
  const ticket_id = req.body.ticket_id;

  if (ticket_id === undefined) {
    return res.status(400).json({ message: 'ticket_id est requis' });
  }

  const payload = {
    ticketId: ticket_id,
    userId: userId, 
    date: new Date().toISOString(),
    valid: true,
  };

  try {
    const qrImage = await QRCode.toDataURL(JSON.stringify(payload));

    await req.db.execute(
      `INSERT INTO billets_usagers (user_id, ticket_id, qr_data)
       VALUES (?, ?, ?)`,
      [userId, ticket_id, JSON.stringify(payload)]
    );

    return res.status(201).json({
      qrImage,
      payload,
      message: userId
        ? "Billet généré pour utilisateur connecté ✅"
        : "Billet généré pour un invité ✅",
    });
  } catch (err) {
    console.error('Erreur buyTicket :', err);
    return res.status(500).json({ message: 'Erreur serveur lors de la génération du QR' });
  }
};



// Validation → passage de status actif → utilisé
exports.validateTicket = async (req, res) => {
  const { qrData } = req.body;
  if (!qrData) {
    return res.status(400).json({ message: 'Aucun qrData fourni.' });
  }

  try {
    const [rows] = await req.db.execute(
      `SELECT * FROM billets_usagers WHERE qr_data = ? AND status = 'actif'`,
      [qrData]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Billet introuvable ou déjà utilisé.' });
    }

    const billet = rows[0];
    await req.db.execute(
      `UPDATE billets_usagers SET status = 'utilisé' WHERE id = ?`,
      [billet.id]
    );

    res.json({ message: 'Billet validé ✅', billetId: billet.id });
  } catch (err) {
    console.error('Erreur validateTicket:', err);
    res.status(500).json({ message: 'Erreur serveur lors de la validation.' });
  }
};
// Controllers/ticketController.js
exports.getUserHistory = async (req, res) => {
  const { userId } = req.params;

  try {
    const [rows] = await req.db.execute(
      `SELECT bu.id,
              bu.ticket_id,
              t.titre,
              bu.date_achat,
              bu.status,
              bu.qr_data
       FROM billets_usagers bu
       JOIN tickets t ON bu.ticket_id = t.id
       WHERE bu.user_id = ?
       ORDER BY bu.date_achat DESC`,
      [userId]
    );

    return res.json(rows);
  } catch (err) {
    console.error('Erreur getUserHistory :', err);
    return res.status(500).json({ message: 'Erreur serveur lors du chargement de l’historique.' });
  }
};
