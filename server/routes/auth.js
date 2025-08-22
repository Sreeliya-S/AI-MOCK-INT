const express = require('express');
const router = express.Router();

const { register, login, getProfile, verifyToken, logout } = require('../controllers/authController');

// Registration Route
router.post('/register', register);

// Login Route
router.post('/login', login);

// Profile Route (secured)
router.get('/profile', verifyToken, getProfile);

// Logout Route (secured)
router.post('/logout', verifyToken, logout);

module.exports = router;
