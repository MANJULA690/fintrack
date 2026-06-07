const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Transaction = require('../models/Transaction');

// GET /api/analytics/summary?month=6&year=2026
router.get('/summary', auth, async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();

    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);

    // This month
    const [thisMonth] = await Transaction.aggregate([
      { $match: { user: req.user._id, date: { $gte: start, $lte: end } } },
      { $group: { _id: null, income: { $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] } }, expense: { $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] } } } }
    ]);

    // Last month
    const lastStart = new Date(year, month - 2, 1);
    const lastEnd = new Date(year, month - 1, 0, 23, 59, 59);
    const [lastMonth] = await Transaction.aggregate([
      { $match: { user: req.user._id, date: { $gte: lastStart, $lte: lastEnd }, type: 'expense' } },
      { $group: { _id: null, expense: { $sum: '$amount' } } }
    ]);

    const currentExpense = thisMonth?.expense || 0;
    const lastExpense = lastMonth?.expense || 0;
    const change = lastExpense ? (((currentExpense - lastExpense) / lastExpense) * 100).toFixed(1) : 0;

    res.json({
      totalIncome: thisMonth?.income || 0,
      totalExpense: currentExpense,
      balance: (thisMonth?.income || 0) - currentExpense,
      changeFromLastMonth: parseFloat(change),
      month, year
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/analytics/by-category?month=6&year=2026
router.get('/by-category', auth, async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);

    const data = await Transaction.aggregate([
      { $match: { user: req.user._id, type: 'expense', date: { $gte: start, $lte: end } } },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } }
    ]);

    const totalExpense = data.reduce((s, d) => s + d.total, 0);
    const result = data.map(d => ({
      category: d._id,
      total: d.total,
      count: d.count,
      percentage: totalExpense ? Math.round((d.total / totalExpense) * 100) : 0
    }));

    res.json({ data: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/analytics/weekly?month=6&year=2026
router.get('/weekly', auth, async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);

    const data = await Transaction.aggregate([
      { $match: { user: req.user._id, type: 'expense', date: { $gte: start, $lte: end } } },
      { $group: { _id: { $dayOfWeek: '$date' }, total: { $sum: '$amount' } } },
      { $sort: { '_id': 1 } }
    ]);

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const result = days.map((day, i) => {
      const found = data.find(d => d._id === i + 1);
      return { day, total: found?.total || 0 };
    });

    res.json({ data: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/analytics/trend?months=6
router.get('/trend', auth, async (req, res) => {
  try {
    const months = parseInt(req.query.months) || 6;
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth() - months + 1, 1);

    const data = await Transaction.aggregate([
      { $match: { user: req.user._id, type: 'expense', date: { $gte: start } } },
      { $group: { _id: { month: { $month: '$date' }, year: { $year: '$date' } }, total: { $sum: '$amount' } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const result = data.map(d => ({
      label: `${monthNames[d._id.month - 1]} ${d._id.year}`,
      total: d.total
    }));

    res.json({ data: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
