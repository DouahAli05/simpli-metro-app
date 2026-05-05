const Stripe = require('stripe');
const ticketModel = require('../models/Ticker');
const nodemailer = require('nodemailer');

const requiredEnvVars = [
  'STRIPE_SECRET_KEY',
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_USER',
  'SMTP_PASS',
];

for (const name of requiredEnvVars) {
  if (!process.env[name]) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
}

const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

// SMTP transport configured from environment variables.
var transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});
// ✅ CREATION SESSION STRIPE
exports.createCheckoutSession = async (req, res) => {
  const { ticketId } = req.body;
  try {
    const [rows] = await req.db.query('SELECT * FROM tickets WHERE id = ?', [ticketId]);
    if (rows.length === 0) return res.status(404).json({ error: 'Ticket non trouvé' });

    const ticket = rows[0];

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: { name: ticket.titre },
          unit_amount: Math.round(ticket.prix * 100),
        },
        quantity: 1,
      }],
      success_url: `http://localhost:3000/confirmation/${ticketId}`,
      cancel_url: 'http://localhost:3000/',
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error('Erreur Stripe:', err);
    res.status(500).json({ error: 'Erreur serveur Stripe' });
  }
};
exports.saveTicket = async (req, res) => {
  const { email, montant } = req.body;
  const ticketId = `TICKET-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

  if (!email) {
    return res.status(400).json({ error: "Email manquant" });
  }

  try {
    await transporter.sendMail({
      from: '"SimpliMetro" <noreply@simpli-metro.com>',
      to: email,
      subject: "🎟️ Confirmation de votre achat",
      html: `
        <h2>Merci pour votre achat !</h2>
        <p>Votre billet <strong>${ticketId}</strong> a bien été enregistré.</p>
        <p>Montant payé : <strong>${montant || "non spécifié"} USD</strong></p>
        <p>À bientôt sur SimpliMetro 🚇</p>
      `
    });

    console.log("✅ Mail envoyé à :", email);
    res.json({ success: true, message: "Mail envoyé avec succès", ticketId });
  } catch (mailError) {
    console.error("❌ Erreur envoi e-mail:", mailError);
    res.status(500).json({ error: "Erreur lors de l'envoi de l'e-mail" });
  }
};