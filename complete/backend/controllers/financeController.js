const pool = require('../config/db');

// @desc    Get all expenses for a trip
// @route   GET /api/finance/trips/:tripId/expenses
// @access  Private
const getExpenses = async (req, res) => {
  try {
    const [expenses] = await pool.query(
      `SELECT e.*, u.Name as PaidByName 
       FROM Expenses e
       JOIN Users u ON e.PaidByID = u.UserID
       WHERE e.TripID = ?
       ORDER BY e.ExpenseDate DESC`,
      [req.params.tripId]
    );
    res.json(expenses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving expenses' });
  }
};

// @desc    Add a new expense
// @route   POST /api/finance/trips/:tripId/expenses
// @access  Private
const addExpense = async (req, res) => {
  const { title, amount, category, expenseDate } = req.body;
  try {
    const [result] = await pool.query(
      'INSERT INTO Expenses (TripID, PaidByID, Title, Amount, Category, ExpenseDate) VALUES (?, ?, ?, ?, ?, ?)',
      [req.params.tripId, req.user.id, title, amount, category || 'other', expenseDate]
    );
    res.status(201).json({ message: 'Expense added', expenseId: result.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error adding expense' });
  }
};

module.exports = { getExpenses, addExpense };
