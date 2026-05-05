require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const chatbotRoutes = require('./routes/chatbotRoutes');



const app = express();
app.use(cors({
  origin: ['http://localhost:5080', 'http://localhost:38014'],
}));
app.use(express.json());

const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_NAME', 'OPENAI_API_KEY'];
for (const name of requiredEnvVars) {
  if (!process.env[name]) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
}

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME,
});

app.use((req, res, next) => {
  req.db = db;
  next();
});

app.use('/chat', chatbotRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Chatbot service running on port ${PORT}`));
