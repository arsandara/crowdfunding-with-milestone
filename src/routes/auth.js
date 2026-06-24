// src/routes/auth.js
const express = require('express');
const router = express.Router();
const { register, login, getProfile } = require('../controllers/AuthController');
const { verifyToken } = require('../middlewares/auth');

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected route
router.get('/profile', verifyToken, getProfile);

module.exports = router;