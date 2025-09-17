const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['crop_calendar', 'weather_alert', 'market_alert', 'scheme_deadline'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: String,
  scheduledDate: {
    type: Date,
    required: true
  },
  crop: String,
  location: {
    state: String,
    district: String
  },
  status: {
    type: String,
    enum: ['pending', 'sent', 'failed', 'cancelled'],
    default: 'pending'
  },
  notificationChannels: [{
    type: String,
    enum: ['telegram', 'sms', 'email']
  }],
  metadata: {
    type: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

// Indexes
reminderSchema.index({ user: 1, scheduledDate: 1 });
reminderSchema.index({ scheduledDate: 1, status: 1 });
reminderSchema.index({ type: 1, status: 1 });

module.exports = mongoose.model('Reminder', reminderSchema);
