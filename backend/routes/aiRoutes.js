const express = require('express');
const { chatWithCampusBot, getAiReports } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.post('/chat', chatWithCampusBot);
router.get('/reports', getAiReports);

module.exports = router;
