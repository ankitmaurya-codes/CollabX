const express = require('express');
const {
  getItems,
  getItemById,
  createItem,
  updateItem,
  updateStock,
  deleteItem,
} = require('../controllers/itemController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/', getItems);
router.get('/:id', getItemById);
router.post('/', authorize('manager', 'admin'), createItem);
router.put('/:id', authorize('manager', 'admin'), updateItem);
router.patch('/:id/stock', authorize('manager', 'admin'), updateStock);
router.delete('/:id', authorize('manager', 'admin'), deleteItem);

module.exports = router;
