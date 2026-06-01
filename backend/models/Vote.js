const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema({
  deviceId: {
    type: String,
    required: true
  },
  candidateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Candidate',
    required: true
  },
  category: {
    type: String,
    enum: ['mr', 'mrs'],
    required: true
  },
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'VotingSession'
  },
  ipAddress: {
    type: String
  }
}, { timestamps: true });

// Compound index: one vote per device per category per session
voteSchema.index({ deviceId: 1, category: 1, sessionId: 1 }, { unique: true });

module.exports = mongoose.model('Vote', voteSchema);
