require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise'); 
const cors = require('cors');
const multer = require('multer');
const chatRoutes = require('./Controllers/chatController');


const app = express();
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_NAME'];
for (const name of requiredEnvVars) {
    if (!process.env[name]) {
        throw new Error(`Missing required environment variable: ${name}`);
    }
}

// Connexion MySQL avec Promesse
let db;
mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME
}).then(connection => {
    db = connection;
    console.log('✅ Connecté à MySQL avec Promise wrapper');
}).catch(err => {
    console.error('❌ Erreur de connexion MySQL :', err);
    process.exit(1);
});

//  Middleware pour injecter la BDD dans chaque requête
app.use((req, res, next) => {
    req.db = db;
    next();
});
const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname.replace(/\s/g, '_'));
  }
});
const upload = multer({ storage }); 
const authRoutes = require('./routes/authRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const paymentRoutes = require('./routes/paymentRoutes');

const faceRoutes = require('./routes/faceRoutes');
app.use('/api/face', faceRoutes);

app.use('/auth', authRoutes);
app.use('/tickets', ticketRoutes);
app.use('/payment', paymentRoutes);
app.use('/chat', chatRoutes);

const PORT = Number(process.env.PORT) || 3010;
app.listen(PORT, () => {
    console.log(` Serveur démarré sur http://localhost:${PORT}`);
});
