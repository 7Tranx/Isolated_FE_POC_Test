const { users } = require('../models/dataStore');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');
const { v4: uuidv4 } = require('uuid');

const registerValidators = [
  body('username').isLength({ min: 3 }).withMessage('username min 3 chars'),
  body('email').isEmail().withMessage('invalid email'),
  body('password').isLength({ min: 6 }).withMessage('password min 6 chars')
];

async function register(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, error: { message: 'Validation failed', details: errors.array() } });
  const { username, email, password } = req.body;
  if (users.find(u => u.username === username)) return res.status(400).json({ success: false, error: { message: 'Username already exists' } });
  if (users.find(u => u.email === email)) return res.status(400).json({ success: false, error: { message: 'Email already exists' } });
  const hashed = await bcrypt.hash(password, 10);
  const newUser = { id: uuidv4(), username, email, password: hashed, role: 'user', score: 0, created_at: new Date().toISOString() };
  users.push(newUser);
  const token = jwt.sign({ id: newUser.id }, JWT_SECRET, { expiresIn: '12h' });
  return res.status(201).json({ success: true, data: { user: { id: newUser.id, username: newUser.username, email: newUser.email, role: newUser.role }, token } });
}

const loginValidators = [
  body('username').exists(),
  body('password').exists()
];

async function login(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, error: { message: 'Validation failed', details: errors.array() } });
  const { username, password } = req.body;
  const user = users.find(u => u.username === username);
  if (!user) return res.status(400).json({ success: false, error: { message: 'Invalid credentials' } });
  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ success: false, error: { message: 'Invalid credentials' } });
  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '12h' });
  return res.json({ success: true, data: { user: { id: user.id, username: user.username, email: user.email, role: user.role, score: user.score }, token } });
}

module.exports = { register, login, registerValidators, loginValidators };
