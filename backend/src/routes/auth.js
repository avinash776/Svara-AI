const express = require('express');
const { protect } = require('../middleware/auth');
const { registerValidation, loginValidation, updateProfileValidation } = require('../middleware/validation');
const AuthController = require('../controllers/AuthController');

const router = express.Router();

// Public routes
router.post('/register', registerValidation, AuthController.register);
router.post('/login', loginValidation, AuthController.login);

// Protected routes
router.get('/profile', protect, AuthController.getProfile);
router.put('/profile', protect, updateProfileValidation, AuthController.updateProfile);
router.post('/logout', protect, AuthController.logout);

module.exports = router;