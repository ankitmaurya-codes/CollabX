const express = require('express');
const {
  getRequests,
  createRequest,
  toggleVote,
  updateRequestStatus,
} = require('../controllers/requestController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/', getRequests);
router.post('/', createRequest);
router.post('/:id/vote', toggleVote);
router.patch('/:id/status', authorize('manager', 'admin'), updateRequestStatus);

module.exports = router;
