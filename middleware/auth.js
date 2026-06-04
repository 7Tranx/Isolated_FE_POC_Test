const jwt = require('jsonwebtoken');
const { users } = require('../models/dataStore');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, error: { message: 'Token required' } });
  jwt.verify(token, JWT_SECRET, (err, payload) => {
    if (err) return res.status(403).json({ success: false, error: { message: 'Invalid token' } });
    const user = users.find(u => u.id === payload.id);
    if (!user) return res.status(401).json({ success: false, error: { message: 'User not found' } });
    req.user = { id: user.id, username: user.username, role: user.role };
    next();
  });
}

function isAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
  if (req.user.role !== 'admin') return res.status(403).json({ success: false, error: { message: 'Admin resource' } });
  next();
}

module.exports = { authenticateToken, isAdmin, JWT_SECRET };
