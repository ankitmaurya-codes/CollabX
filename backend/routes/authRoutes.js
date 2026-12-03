const express = require('express');
const { register, login, getMe, getPublicOverview } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.get('/public-departments', getPublicOverview);

module.exports = router;
