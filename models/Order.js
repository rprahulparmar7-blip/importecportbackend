const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  items: [{
    type: { type: String, enum: ['shirt', 'pant', 'coat', 'sherwani', 'coti', 'other'], required: true },
    quantity: { type: Number, default: 1 },
    price: { type: Number, required: true },
    notes: String
  }],
  totalAmount: { type: Number, required: true },
  advancePaid: { type: Number, default: 0 },
  balanceDue: { type: Number },
  status: {
    type: String,
    enum: ['measurement_done', 'stitching', 'trial', 'ready', 'delivered'],
    default: 'measurement_done'
  },
  deliveryDate: Date,
  notes: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

orderSchema.pre('save', function(next) {
  this.balanceDue = this.totalAmount - this.advancePaid;
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Order', orderSchema);
