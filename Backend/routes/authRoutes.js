const express = require('express');
const router = express.Router();
const authController = require('../Controllers/authController');

router.post('/signUp', authController.signUp);
router.post('/login', authController.login);
router.put('/updatePassword', authController.updatePassword);
router.delete('/deleteAccount', authController.deleteAccount);

// WebAuthn
router.post('/webauthn/registration-options', authController.generateRegistrationOptions);
router.post('/webauthn/verify-registration', authController.verifyRegistrationResponse);
router.post('/webauthn/authentication-options', authController.generateAuthOptions);
router.post('/webauthn/verify-authentication', authController.verifyAuthResponse);

module.exports = router;