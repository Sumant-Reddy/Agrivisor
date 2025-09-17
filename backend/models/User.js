const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  telegramId: {
    type: String,
    unique: true,
    sparse: true
  },
  phone: {
    type: String,
    unique: true,
    sparse: true
  },
  name: {
    type: String,
    required: true
  },
  language: {
    type: String,
    default: 'en',
    enum: ['en', 'hi', 'te', 'ta']
  },
  location: {
    state: String,
    district: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  crops: [{
    name: String,
    variety: String,
    plantingDate: Date,
    expectedHarvest: Date
  }],
  preferences: {
    weatherAlerts: { type: Boolean, default: true },
    marketAlerts: { type: Boolean, default: true },
    schemeAlerts: { type: Boolean, default: true },
    voiceEnabled: { type: Boolean, default: false }
  },
  subscription: {
    type: {
      type: String,
      enum: ['free', 'premium'],
      default: 'free'
    },
    expiresAt: Date
  }
}, {
  timestamps: true
});

// Indexes for better performance
userSchema.index({ telegramId: 1 });
userSchema.index({ phone: 1 });
userSchema.index({ 'location.coordinates': '2dsphere' });

module.exports = mongoose.model('User', userSchema);
