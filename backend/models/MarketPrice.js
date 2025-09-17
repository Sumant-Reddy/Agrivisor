const mongoose = require('mongoose');

const marketPriceSchema = new mongoose.Schema({
  commodity: {
    type: String,
    required: true,
    index: true
  },
  variety: String,
  state: {
    type: String,
    required: true,
    index: true
  },
  district: {
    type: String,
    required: true,
    index: true
  },
  market: {
    type: String,
    required: true
  },
  price: {
    min: Number,
    max: Number,
    modal: Number
  },
  unit: {
    type: String,
    default: 'Quintal'
  },
  date: {
    type: Date,
    required: true,
    index: true
  },
  source: {
    type: String,
    enum: ['agmarknet', 'enam'],
    required: true
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Compound indexes for efficient queries
marketPriceSchema.index({ commodity: 1, state: 1, district: 1, date: -1 });
marketPriceSchema.index({ date: -1, commodity: 1 });

// TTL index to automatically delete old records (keep 30 days)
marketPriceSchema.index({ date: 1 }, { expireAfterSeconds: 2592000 });

module.exports = mongoose.model('MarketPrice', marketPriceSchema);
