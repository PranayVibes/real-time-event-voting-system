const mongoose = require('mongoose');

const votingSessionSchema = new mongoose.Schema({
  isActive: {
    type: Boolean,
    default: false
  },
  startTime: {
    type: Date
  },
  endTime: {
    type: Date
  },
  duration: {
    type: Number, // in seconds
    default: 60
  },
  category: {
    type: String,
    enum: ['mr', 'mrs', 'both'],
    default: 'both'
  },
  showResults: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

module.exports = mongoose.model('VotingSession', votingSessionSchema);
