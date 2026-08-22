const express = require('express');
const router = express.Router();
const { signup, login, forgotPassword, verifyOtp, getDashboard, resetPassword } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/signup', signup);
router.post('/login', login);
router.post('/forgot', forgotPassword);
router.post('/verify-otp', verifyOtp);
router.post('/reset-password', resetPassword);
router.get('/dashboard', protect, getDashboard);

module.exports = router;
