const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { adminAuth, customerAuth } = require('../middleware/auth');

// GET all orders (admin)
router.get('/', adminAuth, async (req, res) => {
  try {
    const { status, date, customerId } = req.query;
    let query = {};
    if (status) query.status = status;
    if (customerId) query.customer = customerId;
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      query.createdAt = { $gte: start, $lte: end };
    }

    const orders = await Order.find(query)
      .populate('customer', 'name mobile')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET today's deliveries (admin)
router.get('/today-delivery', adminAuth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const orders = await Order.find({
      deliveryDate: { $gte: today, $lt: tomorrow }
    }).populate('customer', 'name mobile');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET dashboard stats
router.get('/stats', adminAuth, async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const pendingOrders = await Order.countDocuments({
      status: { $in: ['measurement_done', 'stitching', 'trial', 'ready'] }
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const todayDelivery = await Order.countDocuments({
      deliveryDate: { $gte: today, $lt: tomorrow }
    });

    const incomeResult = await Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    const totalIncome = incomeResult[0]?.total || 0;

    res.json({ totalOrders, pendingOrders, todayDelivery, totalIncome });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET single order
router.get('/:id', adminAuth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('customer');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST create order (admin)
router.post('/', adminAuth, async (req, res) => {
  try {
    const order = new Order(req.body);
    await order.save();
    const populated = await order.populate('customer', 'name mobile');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT update order status (admin)
router.put('/:id/status', adminAuth, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: new Date() },
      { new: true }
    ).populate('customer', 'name mobile');
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT update order
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('customer', 'name mobile');
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE order
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    await Order.findByIdAndDelete(req.params.id);
    res.json({ message: 'Order deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===== CUSTOMER ROUTES =====
// GET customer's own orders
router.get('/my/orders', customerAuth, async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.customer.id })
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
