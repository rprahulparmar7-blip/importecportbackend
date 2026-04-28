// routes/billing.js
const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { adminAuth } = require('../middleware/auth');

// GET bill for an order
router.get('/:orderId', adminAuth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId).populate('customer');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT update payment (advance/balance)
router.put('/:orderId/payment', adminAuth, async (req, res) => {
  try {
    const { advancePaid } = req.body;
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    order.advancePaid = advancePaid;
    order.balanceDue = order.totalAmount - advancePaid;
    await order.save();

    const populated = await order.populate('customer', 'name mobile');
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
