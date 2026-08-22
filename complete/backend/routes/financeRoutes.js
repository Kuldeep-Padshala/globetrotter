const express = require('express');
const router = express.Router();
const { getExpenses, addExpense } = require('../controllers/financeController');
const { protect } = require('../middleware/authMiddleware');

router.route('/trips/:tripId/expenses')
  .get(protect, getExpenses)
  .post(protect, addExpense);

module.exports = router;
