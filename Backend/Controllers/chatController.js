const express = require('express');
const router = express.Router();
const { OpenAI } = require('openai');

if (!process.env.OPENAI_API_KEY) {
  throw new Error('Missing required environment variable: OPENAI_API_KEY');
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});


router.get('/:userId', async (req, res) => {
  try {
    const [rows] = await req.db.execute(
      'SELECT sender, content FROM chatbot_messages WHERE user_id = ? ORDER BY id ASC',
      [req.params.userId]
    );
    res.json(rows);
  } catch (err) {
    console.error('Erreur get chat history :', err);
    res.status(500).json({ message: 'Erreur serveur historique chat' });
  }
});

// 🔹 Envoyer un message + réponse GPT + BDD
router.post('/send', async (req, res) => {
  const { userId, message } = req.body;

  if (!message) {
    return res.status(400).json({ message: "Le message est requis" });
  }

  const safeUserId = (userId && !isNaN(userId)) ? userId : 0; // 0 = invité

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: "system", content: "Tu es un assistant du site SimpliMetro." },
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
