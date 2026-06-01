const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  performanceNumber: {
    type: String,
    trim: true
  },
  category: {
    type: String,
    enum: ['mr', 'mrs'],
    required: true
  },
  votes: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Candidate', candidateSchema);
