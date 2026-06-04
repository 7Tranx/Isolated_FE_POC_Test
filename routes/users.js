const express = require('express');
const router = express.Router();
const { users } = require('../models/dataStore');
const { authenticateToken } = require('../middleware/auth');

router.get('/leaderboard', (req, res) => {
  const ranked = users
    .map(u => ({ id: u.id, username: u.username, score: u.score || 0 }))
    .sort((a, b) => b.score - a.score);
  return res.json({ success: true, data: ranked });
});

// optional: protected profile endpoint
router.get('/me', authenticateToken, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ success: false, error: { message: 'User not found' } });
  return res.json({ success: true, data: { id: user.id, username: user.username, email: user.email, role: user.role, score: user.score } });
});

module.exports = router;
