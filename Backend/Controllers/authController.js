const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} = require('@simplewebauthn/server');
const base64url = require('base64url');

const SECRET_KEY = process.env.JWT_SECRET;

if (!SECRET_KEY) {
  throw new Error('Missing required environment variable: JWT_SECRET');
}

const userModel = require('../models/User');

let expectedChallenge = null;

// === Fonctions classiques existantes ===

exports.signUp = async (req, res) => {
  const db = req.db;
  const { email, password } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    await db.query('INSERT INTO users (email, password) VALUES (?, ?)', [email, hashedPassword]);
    res.status(201).json({ message: 'Utilisateur créé avec succès' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Email déjà utilisé' });
    }
    console.error(err);
    res.status(500).json({ error: 'Erreur lors de la création de l’utilisateur' });
  }
};

exports.login = async (req, res) => {
  const db = req.db;
  const { email, password } = req.body;

  try {
    const [results] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (results.length === 0) return res.status(404).json({ error: 'Utilisateur non trouvé' });

    const user = results[0];
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).json({ error: 'Mot de passe incorrect' });

    const token = jwt.sign({ id: user.id }, SECRET_KEY, { expiresIn: '30d' });
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.updatePassword = async (req, res) => {
  const db = req.db;
  const { email, currentPassword, newPassword } = req.body;

  try {
    const [results] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (results.length === 0) return res.status(404).json({ error: 'Utilisateur non trouvé' });

    const user = results[0];
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(401).json({ error: 'Mot de passe actuel incorrect' });

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    await db.query('UPDATE users SET password = ? WHERE email = ?', [hashedNewPassword, email]);

    res.status(200).json({ message: 'Mot de passe mis à jour avec succès' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur lors de la mise à jour du mot de passe' });
  }
};

exports.deleteAccount = async (req, res) => {
  const db = req.db;
  const authorizationHeader = req.header('Authorization');
  const { password } = req.body;

  if (!authorizationHeader) {
    return res.status(401).json({ error: 'Authorization header missing' });
  }

  try {
    const token = authorizationHeader.replace('Bearer ', '');
    const decoded = jwt.verify(token, SECRET_KEY);
    const userId = decoded.id;

    const [results] = await db.query('SELECT * FROM users WHERE id = ?', [userId]);
    if (results.length === 0) return res.status(404).json({ error: 'Utilisateur non trouvé' });

    const user = results[0];
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).json({ error: 'Mot de passe incorrect' });

    await db.query('DELETE FROM users WHERE id = ?', [userId]);

    res.status(200).json({ message: 'Compte supprimé avec succès' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur lors de la suppression du compte' });
  }
};
// === WEBAUTHN - INSCRIPTION ===

// Étape 1: Générer options d’enregistrement
exports.generateRegistrationOptions = (req, res) => {
  const db = req.db;
  const { email } = req.body;

  userModel.getUserByEmail(db, email, (err, results) => {
    if (err) return res.status(500).json({ error: 'Erreur serveur' });
    if (results.length === 0) return res.status(404).json({ error: 'Utilisateur non trouvé' });

    const user = results[0];

    const options = generateRegistrationOptions({
      rpName: 'Ton App',
      rpID: 'tondomaine.com',            // ADAPTE À TON DOMAINE
      userID: user.id.toString(),
      userName: email,
      timeout: 60000,
      attestationType: 'none',
    });

    expectedChallenge = options.challenge;

    res.json(options);
  });
};

// Étape 2: Vérifier réponse d’inscription
exports.verifyRegistrationResponse = (req, res) => {
  const db = req.db;
  const body = req.body;
  const { email } = body;

  userModel.getUserByEmail(db, email, async (err, results) => {
    if (err) return res.status(500).json({ error: 'Erreur serveur' });
    if (results.length === 0) return res.status(404).json({ error: 'Utilisateur non trouvé' });

    const user = results[0];

    try {
      const verification = await verifyRegistrationResponse({
        response: body,
        expectedChallenge,
        expectedOrigin: 'https://tondomaine.com',  // ADAPTE
        expectedRPID: 'tondomaine.com',
      });

      const { verified, registrationInfo } = verification;

      if (verified && registrationInfo) {
        const { credentialPublicKey, credentialID, counter } = registrationInfo;

        const newAuthenticator = {
          credentialID: credentialID, // Binaire Buffer
          publicKey: credentialPublicKey, // Binaire Buffer
          counter,
          transports: body.transports || [],
        };

        // Utiliser base64url pour stocker en VARBINARY
        const authToStore = {
          credentialID: credentialID.toString('base64url'),
          publicKey: credentialPublicKey.toString('base64url'),
          counter,
          transports: newAuthenticator.transports,
        };

        userModel.addAuthenticator(db, user.id, authToStore, (err) => {
          if (err) return res.status(500).json({ error: 'Erreur sauvegarde authenticator' });
          return res.json({ verified: true });
        });
      } else {
        return res.status(400).json({ verified: false, error: 'Vérification inscription échouée' });
      }
    } catch (error) {
      return res.status(400).json({ verified: false, error: error.message });
    }
  });
};

// === WEBAUTHN - AUTHENTIFICATION ===

// Étape 1: Générer options d'authentification
exports.generateAuthOptions = (req, res) => {
  const db = req.db;
  const { email } = req.body;

  userModel.getUserByEmail(db, email, (err, results) => {
    if (err) return res.status(500).json({ error: 'Erreur serveur' });
    if (results.length === 0) return res.status(404).json({ error: 'Utilisateur non trouvé' });

    const user = results[0];

    userModel.getAuthenticatorsByUserId(db, user.id, (err, authResults) => {
      if (err) return res.status(500).json({ error: 'Erreur authenticators' });

      const authenticators = authResults || [];

      const allowCredentials = authenticators.map(auth => ({
        id: base64url.toBuffer(auth.credentialID),
        type: 'public-key',
        transports: JSON.parse(auth.transports),
      }));

      const options = generateAuthenticationOptions({
        timeout: 60000,
        allowCredentials,
        userVerification: 'preferred',
      });

      expectedChallenge = options.challenge;

      res.json(options);
    });
  });
};

// Étape 2: Vérifier réponse d'authentification
exports.verifyAuthResponse = (req, res) => {
  const db = req.db;
  const body = req.body;
  const { email } = body;

  userModel.getUserByEmail(db, email, (err, results) => {
    if (err) return res.status(500).json({ error: 'Erreur serveur' });
    if (results.length === 0) return res.status(404).json({ error: 'Utilisateur non trouvé' });

    const user = results[0];

    userModel.getAuthenticatorsByUserId(db, user.id, async (err, authResults) => {
      if (err) return res.status(500).json({ error: 'Erreur authenticators' });

      const authenticators = authResults || [];

      const authenticator = authenticators.find(auth => auth.credentialID === body.id);

      if (!authenticator) {
        return res.status(400).json({ error: 'Authenticator inconnu' });
      }

      try {
        const verification = await verifyAuthenticationResponse({
          response: body,
          expectedChallenge,
          expectedOrigin: 'https://tondomaine.com',  // ADAPTE
          expectedRPID: 'tondomaine.com',
          authenticator: {
            credentialPublicKey: base64url.toBuffer(authenticator.publicKey),
            credentialID: base64url.toBuffer(authenticator.credentialID),
            counter: authenticator.counter,
          },
        });

        if (verification.verified) {
          // JWT classique
          const token = jwt.sign({ id: user.id }, SECRET_KEY, { expiresIn: '30d' });

          // TODO: Mettre à jour counter en base ici si besoin

          res.json({ verified: true, token });
        } else {
          res.status(401).json({ verified: false, error: 'Authentification échouée' });
        }
      } catch (error) {
        res.status(400).json({ verified: false, error: error.message });
      }
    });
  });
};