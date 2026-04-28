const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { adminAuth } = require('../middleware/auth');

// GET daily income report
router.get('/daily', adminAuth, async (req, res) => {
  try {
    const { date } = req.query;
    const targetDate = date ? new Date(date) : new Date();
    targetDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const orders = await Order.find({
      createdAt: { $gte: targetDate, $lt: nextDay }
    }).populate('customer', 'name mobile');

    const totalIncome = orders.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalAdvance = orders.reduce((sum, o) => sum + o.advancePaid, 0);
    const totalBalance = orders.reduce((sum, o) => sum + (o.balanceDue || 0), 0);

    res.json({ orders, totalIncome, totalAdvance, totalBalance, date: targetDate });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET monthly income report
router.get('/monthly', adminAuth, async (req, res) => {
  try {
    const { year, month } = req.query;
    const y = parseInt(year) || new Date().getFullYear();
    const m = parseInt(month) || new Date().getMonth() + 1;

    const startDate = new Date(y, m - 1, 1);
    const endDate = new Date(y, m, 0, 23, 59, 59);

    const orders = await Order.find({
      createdAt: { $gte: startDate, $lte: endDate }
    }).populate('customer', 'name mobile');

    // Daily breakdown
    const dailyMap = {};
    orders.forEach(order => {
      const day = new Date(order.createdAt).getDate();
      if (!dailyMap[day]) dailyMap[day] = { orders: 0, income: 0 };
      dailyMap[day].orders++;
      dailyMap[day].income += order.totalAmount;
    });

    const totalIncome = orders.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalAdvance = orders.reduce((sum, o) => sum + o.advancePaid, 0);
    const totalBalance = orders.reduce((sum, o) => sum + (o.balanceDue || 0), 0);

    res.json({ orders, dailyBreakdown: dailyMap, totalIncome, totalAdvance, totalBalance });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET pending payments
router.get('/pending-payments', adminAuth, async (req, res) => {
  try {
    const orders = await Order.find({
      balanceDue: { $gt: 0 }
    }).populate('customer', 'name mobile').sort({ createdAt: -1 });

    const totalPending = orders.reduce((sum, o) => sum + (o.balanceDue || 0), 0);
    res.json({ orders, totalPending });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
