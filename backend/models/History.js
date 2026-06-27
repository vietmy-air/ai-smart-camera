const mongoose = require('mongoose');

const historySchema = new mongoose.Schema({
  trackingId: {
    type: String,
    required: true,
  },
  objectName: {
    type: String,
    required: true,
  },
  confidence: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ['detected', 'picked_up'],
    default: 'detected',
  },
  timeDetected: {
    type: Date,
    default: Date.now,
  },
  timePickedUp: {
    type: Date,
    default: null,
  },
  imagePath: {
    type: String, // Đường dẫn ảnh preview lưu ở server
  }
}, {
  timestamps: true 
});

module.exports = mongoose.model('History', historySchema);