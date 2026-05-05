const express = require('express');
const router = express.Router();
const { OpenAI } = require('openai');

require('dotenv').config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// 🔹 GET historique des messages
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

// 🔹 POST message utilisateur
router.post('/send', async (req, res) => {
  const { userId, message } = req.body;
  if (!message) return res.status(400).json({ message: "Le message est requis" });

  const safeUserId = (userId && !isNaN(userId)) ? userId : 0;

  const systemPrompt = `
Tu es un assistant intelligent du site SimpliMétro. Voici les fonctionnalités que tu dois connaître :

- Les utilisateurs peuvent acheter des billets en ligne.
- Après l’achat, un QR code est généré.
- Un email de confirmation est envoyé avec les détails du billet.
- Les utilisateurs peuvent scanner le QR code à l’entrée du métro.
- Il est possible de consulter l’historique des achats.
- Un chatbot est disponible uniquement pour les utilisateurs connectés.

Voici les types de billets actuellement disponibles :

- Soirée illimitée : 5.50 $
- Week-end illimité : 14.00 $
- 1 passage : 3.75 $
- 2 passages : 7.00 $
- Carte journalière : 11.00 $
- Carte hebdomadaire : 30.00 $
- Carte mensuelle : 94.00 $

Réponds toujours de façon claire, concise et uniquement en lien avec SimpliMétro. Si la question sort du contexte, dis poliment que tu es un assistant dédié à ce service.
`;

  // ✅ Ajoute ce log ici :
  console.log("🔧 Prompt envoyé à GPT:\n", systemPrompt);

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
