const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');

// GET /api/budgets?month=6&year=2026
router.get('/', auth, async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();

    const budgets = await Budget.find({ user: req.user._id, month, year });

    // Get spending per category for that month
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);
    const spending = await Transaction.aggregate([
      { $match: { user: req.user._id, type: 'expense', date: { $gte: start, $lte: end } } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } }
    ]);

    const spendMap = {};
    spending.forEach(s => { spendMap[s._id] = s.total; });

    const result = budgets.map(b => ({
      ...b.toObject(),
      spent: spendMap[b.category] || 0,
      remaining: b.limit - (spendMap[b.category] || 0),
      percentage: Math.round(((spendMap[b.category] || 0) / b.limit) * 100)
    }));

    res.json({ budgets: result, month, year });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/budgets
router.post('/', auth, async (req, res) => {
  try {
    const { category, limit, month, year } = req.body;
    const budget = await Budget.findOneAndUpdate(
      { user: req.user._id, category, month, year },
      { limit },
      { upsert: true, new: true }
    );
    res.status(201).json({ budget });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/budgets/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    await Budget.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
