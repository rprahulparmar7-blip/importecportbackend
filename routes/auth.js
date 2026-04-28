const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const OTP = require('../models/OTP');
const Customer = require('../models/Customer');
const { sendOTP, generateOTP } = require('../utils/sendOTP');

// ============== ADMIN LOGIN ==============
// POST /api/auth/admin/login
router.post('/admin/login', (req, res) => {
  const { adminId, password } = req.body;

  if (adminId !== process.env.ADMIN_ID || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign(
    { id: 'admin', role: 'admin' },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({ token, message: 'Admin login successful' });
});

// ============== CUSTOMER OTP LOGIN ==============
// POST /api/auth/customer/send-otp
router.post('/customer/send-otp', async (req, res) => {
  try {
    const { mobile } = req.body;

    if (!mobile || mobile.length !== 10) {
      return res.status(400).json({ message: 'Valid 10-digit mobile number required' });
    }

    // Check if customer exists
    const customer = await Customer.findOne({ mobile });
    if (!customer) {
      return res.status(404).json({ message: 'Mobile number not registered. Please contact shop.' });
    }

    // Delete old OTPs for this mobile
    await OTP.deleteMany({ mobile });

    // Generate new OTP
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    await OTP.create({ mobile, otp, expiresAt });

    // Send OTP
    await sendOTP(mobile, otp);

    res.json({ message: 'OTP sent successfully', mobile });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/auth/customer/verify-otp
router.post('/customer/verify-otp', async (req, res) => {
  try {
    const { mobile, otp } = req.body;

    const otpRecord = await OTP.findOne({ mobile, otp });
    if (!otpRecord) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    if (new Date() > otpRecord.expiresAt) {
      await OTP.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({ message: 'OTP expired. Please request a new one.' });
    }

    // Delete used OTP
    await OTP.deleteOne({ _id: otpRecord._id });

    const customer = await Customer.findOne({ mobile });

    const token = jwt.sign(
      { id: customer._id, mobile, role: 'customer' },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      token,
      customer: { name: customer.name, mobile: customer.mobile, id: customer._id },
      message: 'Login successful'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
