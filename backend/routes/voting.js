const express = require('express');
const router = express.Router();
const Candidate = require('../models/Candidate');
const VotingSession = require('../models/VotingSession');
const Vote = require('../models/Vote');

// Get current session status + candidates (public)
router.get('/status', async (req, res) => {
  try {
    const session = await VotingSession.findOne().sort({ createdAt: -1 });
    const candidates = await Candidate.find({ isActive: true }).select('name performanceNumber category');
    
    let isActive = false;
    let endTime = null;
    let sessionId = null;
    let category = 'both';
    let showResults = false;

    if (session) {
      // Check if session is still valid (hasn't passed endTime)
      if (session.isActive && new Date() < new Date(session.endTime)) {
        isActive = true;
      }
      endTime = session.endTime;
      sessionId = session._id;
      category = session.category;
      showResults = session.showResults;
    }

    res.json({
      isActive,
      endTime,
      sessionId,
      category,
      showResults,
      candidates
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Cast a vote
router.post('/cast', async (req, res) => {
  try {
    const { deviceId, candidateId, category } = req.body;

    if (!deviceId || !candidateId || !category) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check active session
    const session = await VotingSession.findOne({ isActive: true }).sort({ createdAt: -1 });
    if (!session || new Date() > new Date(session.endTime)) {
      return res.status(400).json({ error: 'Voting is not active' });
    }

    // Check if candidate exists and belongs to this category
    const candidate = await Candidate.findOne({ _id: candidateId, category, isActive: true });
    if (!candidate) {
      return res.status(400).json({ error: 'Invalid candidate' });
    }

    // Check duplicate vote
    const existingVote = await Vote.findOne({
      deviceId,
      category,
      sessionId: session._id
    });
    if (existingVote) {
      return res.status(409).json({ error: 'You have already voted in this category' });
    }

    // Cast vote
    const vote = new Vote({
      deviceId,
      candidateId,
      category,
      sessionId: session._id,
      ipAddress: req.ip
    });
    await vote.save();

    // Increment candidate vote count
    await Candidate.findByIdAndUpdate(candidateId, { $inc: { votes: 1 } });

    // Emit live update to admin
    req.io.emit('voteUpdate', { category, candidateId });

    res.json({ message: 'Vote cast successfully' });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'You have already voted in this category' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Check if device has voted
router.get('/check/:deviceId', async (req, res) => {
  try {
    const session = await VotingSession.findOne().sort({ createdAt: -1 });
    if (!session) return res.json({ votedCategories: [] });

    const votes = await Vote.find({
      deviceId: req.params.deviceId,
      sessionId: session._id
    });

    const votedCategories = votes.map(v => v.category);
    res.json({ votedCategories });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
