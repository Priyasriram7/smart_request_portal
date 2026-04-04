const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true,
  },
  trackingId: {
    type: String,
    unique: true
  },
  formData: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  status: {
    type: String,
    enum: ['submitted', 'in_progress', 'approved', 'rejected'],
    default: 'submitted'
  },
  currentLevel: {
    type: Number,
    default: 1
  },
  approvalChain: [{
    level: { type: Number, required: true },
    approverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    remarks: { type: String },
    timestamp: { type: Date }
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Request', requestSchema);
