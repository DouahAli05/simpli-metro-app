const express = require('express');
const router = express.Router();
const { OpenAI } = require('openai');

require('dotenv').config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// GET historique des messages
router.get('/:userId', async (req, res) => {
  try {
    const [rows] = await req.db.execute(
      'SELECT sender, content FROM chatbot_messages WHERE user_id = ? ORDER BY id ASC',
      [req.params.userId]
    );
    res.json(rows);
  } catch (err) {
    console.error('Erreur historique :', err);
    res.status(500).json({ message: 'Erreur serveur historique chat' });
  }
});


router.post('/send', async (req, res) => {
  const { userId, message } = req.body;
  if (!message) return res.status(400).json({ message: "Le message est requis" });

  const safeUserId = (userId && !isNaN(userId)) ? userId : 0;

const systemPrompt = `
Tu es un assistant intelligent du site de réservation de terrains de sport 'SportSlot'.
Voici ce que tu dois savoir sur les fonctionnalités du site :

- Les utilisateurs peuvent rechercher et réserver des terrains (soccer, basket, etc.) en ligne.
- Certaines réservations sont gratuites, d’autres sont payantes (paiement sécurisé via Stripe).
- Lorsqu’un terrain est payant, le montant total est calculé selon la durée réservée.
- Les utilisateurs peuvent consulter l’historique de leurs réservations.
- Les réservations peuvent être modifiées ou annulées, avec paiement de la différence si nécessaire.
- Les créneaux déjà réservés par un utilisateur ne peuvent pas être pris par un autre au même moment.
- Le chatbot est disponible uniquement pour les utilisateurs connectés afin de répondre à leurs questions sur le service.

Règles :
- Réponds toujours de façon claire, concise et uniquement en lien avec la réservation de terrains et les fonctionnalités du site.
- Si la question ne concerne pas le service de réservation, réponds poliment que tu es un assistant dédié uniquement à ce service.
`;



  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message }
      ]
    });

    const reply = response.choices[0].message.content.trim();

    await req.db.execute(
      `INSERT INTO chatbot_messages (user_id, sender, content)
       VALUES (?, ?, ?), (?, ?, ?)`,
      [safeUserId, 'user', message, safeUserId, 'bot', reply]
    );

    res.json({ reply });

  } catch (e) {
    console.error("Erreur GPT:", e.message);
    res.status(500).json({ reply: "Erreur serveur 🤖" });
  }
});


module.exports = router;
