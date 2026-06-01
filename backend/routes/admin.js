const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const authMiddleware = require('../middleware/auth');
const Candidate = require('../models/Candidate');
const VotingSession = require('../models/VotingSession');
const Vote = require('../models/Vote');

// Admin login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  
  if (
    username === process.env.ADMIN_USERNAME &&
    password === process.env.ADMIN_PASSWORD
  ) {
    const token = jwt.sign(
      { username, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    return res.json({ token, message: 'Login successful' });
  }
  
  res.status(401).json({ error: 'Invalid credentials' });
});

// Add candidate (protected)
router.post('/candidates', authMiddleware, async (req, res) => {
  try {
    const { name, performanceNumber, category } = req.body;
    const candidate = new Candidate({ name, performanceNumber, category });
    await candidate.save();
    res.status(201).json(candidate);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete candidate (protected)
router.delete('/candidates/:id', authMiddleware, async (req, res) => {
  try {
    await Candidate.findByIdAndDelete(req.params.id);
    res.json({ message: 'Candidate deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all candidates with vote counts (admin)
router.get('/candidates', authMiddleware, async (req, res) => {
  try {
    const candidates = await Candidate.find().sort({ votes: -1 });
    res.json(candidates);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start voting
router.post('/session/start', authMiddleware, async (req, res) => {
  try {
    const { duration, category } = req.body;
    
    // Deactivate any existing session
    await VotingSession.updateMany({}, { isActive: false });
    
    const endTime = new Date(Date.now() + duration * 1000);
    const session = new VotingSession({
      isActive: true,
      startTime: new Date(),
      endTime,
      duration: duration || 60,
      category: category || 'both',
      showResults: false
    });
    await session.save();

    // Emit to all connected clients via socket
    req.io.emit('votingStarted', {
      sessionId: session._id,
      endTime,
      duration,
      category
    });

    // Auto-stop after duration
    setTimeout(async () => {
      session.isActive = false;
      await session.save();
      req.io.emit('votingStopped', { sessionId: session._id });
    }, duration * 1000);

    res.json(session);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Stop voting
router.post('/session/stop', authMiddleware, async (req, res) => {
  try {
    await VotingSession.updateMany({ isActive: true }, { isActive: false });
    req.io.emit('votingStopped', {});
    res.json({ message: 'Voting stopped' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Toggle show results
router.post('/session/reveal', authMiddleware, async (req, res) => {
  try {
    const session = await VotingSession.findOne().sort({ createdAt: -1 });
    if (session) {
      session.showResults = !session.showResults;
      await session.save();
      req.io.emit('resultsToggled', { show: session.showResults });
    }
    res.json({ showResults: session?.showResults });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reset all votes
router.post('/reset', authMiddleware, async (req, res) => {
  try {
    await Vote.deleteMany({});
    await Candidate.updateMany({}, { votes: 0 });
    await VotingSession.updateMany({}, { isActive: false });
    req.io.emit('votesReset', {});
    res.json({ message: 'All votes reset successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get live stats (admin only)
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const mrCandidates = await Candidate.find({ category: 'mr' }).sort({ votes: -1 });
    const mrsCandidates = await Candidate.find({ category: 'mrs' }).sort({ votes: -1 });
    const totalVotes = await Vote.countDocuments();
    const session = await VotingSession.findOne().sort({ createdAt: -1 });
    
    res.json({ mrCandidates, mrsCandidates, totalVotes, session });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
