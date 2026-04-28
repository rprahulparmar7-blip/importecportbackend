const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  shopName: { type: String, default: 'Liberty Tailer' },
  address: String,
  mobile: String,
  charges: {
    shirt: { type: Number, default: 300 },
    pant: { type: Number, default: 400 },
    coat: { type: Number, default: 1500 },
    sherwani: { type: Number, default: 2000 },
    coti: { type: Number, default: 1800 },
    other: { type: Number, default: 500 }
  },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Settings', settingsSchema);
