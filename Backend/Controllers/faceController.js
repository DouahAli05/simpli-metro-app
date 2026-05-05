const mysql = require("mysql2/promise");

const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_NAME'];
for (const name of requiredEnvVars) {
  if (!process.env[name]) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
}

async function getDB() {
  return await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME,
  });
}

// Enregistrement visage
exports.registerFace = async (req, res) => {
  try {
    const { face_descriptor } = req.body;
    const db = await getDB();

    // Génération automatique d'un identifiant unique
    const email = "face_user_" + Date.now() + "@auto.com";

    await db.execute(
      "INSERT INTO users (email, face_descriptor) VALUES (?, ?)",
      [email, JSON.stringify(face_descriptor)]
    );

    res.json({ message: `✅ Visage enregistré pour ${email}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Connexion visage
exports.loginFace = async (req, res) => {
  try {
    const { face_descriptor } = req.body;
    const query = Float32Array.from(face_descriptor);

    const db = await getDB();
    const [rows] = await db.execute(
      "SELECT email, face_descriptor FROM users WHERE face_descriptor IS NOT NULL"
    );

    for (let user of rows) {
      const stored = Float32Array.from(JSON.parse(user.face_descriptor));
      const distance = euclideanDistance(query, stored);

      if (distance < 0.6) {
        return res.json({ success: true, email: user.email });
      }
    }

    res.json({ success: false, error: "❌ Aucun visage correspondant" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

function euclideanDistance(arr1, arr2) {
  return Math.sqrt(
    arr1.reduce((sum, val, i) => sum + Math.pow(val - arr2[i], 2), 0)
  );
}
