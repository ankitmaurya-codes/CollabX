const express = require('express');
const {
  getBorrowRecords,
  createBorrowRequest,
  updateBorrowStatus,
} = require('../controllers/borrowController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/', getBorrowRecords);
router.post('/', createBorrowRequest);
router.patch('/:id/status', authorize('manager', 'admin'), updateBorrowStatus);

module.exports = router;
