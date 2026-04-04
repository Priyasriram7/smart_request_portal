const mongoose = require('mongoose');

const fieldSchema = new mongoose.Schema({
  label: { type: String, required: true },
  type: { type: String, required: true }, // e.g., 'text', 'number', 'date', 'dropdown', 'file'
  options: [{ type: String }], // Optional, for dropdowns
  required: { type: Boolean, default: false }
});

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  fields: [fieldSchema],
  staffIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  approvalChain: [{
    level: Number,
    approverType: {
      type: String,
      enum: ['mentor', 'staff', 'team', 'hod', 'principal', 'warden']
    },
    approverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', default: null }
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Category', categorySchema);
