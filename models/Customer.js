// models/Customer.js
const mongoose = require('mongoose');

const measurementSchema = new mongoose.Schema({
  shirt: {
    length: Number, shoulder: Number, chest: Number,
    waist: Number, sleeve: Number, collar: Number
  },
  pant: {
    length: Number, waist: Number, hip: Number,
    thigh: Number, knee: Number, bottom: Number
  },
  coat: {
    length: Number, shoulder: Number, chest: Number,
    waist: Number, sleeve: Number
  }
});

const customerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  mobile: { type: String, required: true, unique: true },
  address: String,
  measurement: measurementSchema,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Customer', customerSchema);
