const express = require('express');
const router = express.Router();
const faceController = require('../Controllers/faceController');

router.post('/register', faceController.registerFace);
router.post('/login', faceController.loginFace);

module.exports = router;