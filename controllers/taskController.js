const { tasks, users } = require('../models/dataStore');
const { body, validationResult } = require('express-validator');
const { v4: uuidv4 } = require('uuid');

const ALLOWED_CATEGORIES = ['Development', 'Incident', 'Change_Request', 'Testing', 'Research', 'Learning'];
const ALLOWED_DIFFICULTIES = ['easy', 'medium', 'hard'];

const createValidators = [
  body('title').isLength({ min: 3 }),
  body('description').isLength({ min: 3 }),
  body('category').isIn(ALLOWED_CATEGORIES),
  body('date').notEmpty().withMessage('date required'),
  body('time_spent_minutes').isInt({ min: 0 }).withMessage('time_spent_minutes required'),
  body('difficulty').isIn(ALLOWED_DIFFICULTIES)
];

async function generateAISuggestions(description) {
  // simulate async AI with delay and create suggestions based on description
  await new Promise(r => setTimeout(r, 500));
  const sentences = description.split(/[.\n]/).map(s => s.trim()).filter(Boolean);
  const base = sentences.length ? sentences : [description];
  const suggestions = base.map((s, i) => `Step ${i + 1}: ${s.slice(0, 120)} - consider breaking down and estimating`);
  // add a couple generic suggestions
  suggestions.push('Review acceptance criteria');
  suggestions.push('Add tests and documentation');
  return suggestions;
}

async function createTask(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, error: { message: 'Validation failed', details: errors.array() } });
  const { title, description, category, date, time_spent_minutes, weight = 1, difficulty, private: isPrivate = false } = req.body;
  const ai_suggestions = await generateAISuggestions(description);
  const task = {
    id: uuidv4(),
    title,
    description,
    category,
    difficulty,
    date,
    time_spent_minutes,
    weight,
    status: 'Open',
    private: !!isPrivate,
    creatorId: req.user.id,
    ai_suggestions,
    comments: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  tasks.push(task);
  return res.status(201).json({ success: true, data: task });
}

function listTasks(req, res) {
  // if query ?mine only user's tasks
  let result = tasks.slice();
  if (req.query.mine === 'true') result = result.filter(t => t.creatorId === req.user.id);
  // filter out private tasks not owned by user
  result = result.filter(t => !(t.private && t.creatorId !== req.user.id));
  return res.json({ success: true, data: result });
}

function getTask(req, res) {
  const task = tasks.find(t => t.id === req.params.id);
  if (!task) return res.status(404).json({ success: false, error: { message: 'Task not found' } });
  if (task.private && task.creatorId !== req.user.id) return res.status(403).json({ success: false, error: { message: 'Private task' } });
  return res.json({ success: true, data: task });
}

async function updateTask(req, res) {
  const task = tasks.find(t => t.id === req.params.id);
  if (!task) return res.status(404).json({ success: false, error: { message: 'Task not found' } });
  if (task.creatorId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ success: false, error: { message: 'Not allowed' } });
  // immutability: if status === 'Completed', block changes to weight, category, created_at
  if (task.status === 'Completed') {
    const forbiddenFields = ['weight', 'category', 'created_at'];
    for (const f of forbiddenFields) {
      if (f in req.body) return res.status(400).json({ success: false, error: { message: `Cannot change ${f} on a completed task` } });
    }
  }
  // apply updates
  const updatable = ['title', 'description', 'status', 'time_spent_minutes', 'date', 'weight', 'difficulty', 'private'];
  updatable.forEach(k => { if (k in req.body) task[k] = req.body[k]; });
  // If status set to Completed and it wasn't Completed before, add score
  if (req.body.status === 'Completed' && task.status !== 'Completed') {
    let points = 0;
    if (task.difficulty === 'easy') points = 10;
    if (task.difficulty === 'medium') points = 20;
    if (task.difficulty === 'hard') points = 30;
    const user = users.find(u => u.id === task.creatorId);
    if (user) user.score = (user.score || 0) + points;
  }
  task.updated_at = new Date().toISOString();
  return res.json({ success: true, data: task });
}

function deleteTask(req, res) {
  const idx = tasks.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, error: { message: 'Task not found' } });
  const task = tasks[idx];
  if (task.creatorId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ success: false, error: { message: 'Not allowed' } });
  tasks.splice(idx, 1);
  return res.json({ success: true, data: { message: 'Deleted' } });
}

// Comments
const commentValidators = [
  body('text').isLength({ min: 1 }).withMessage('text required')
];

function listComments(req, res) {
  const task = tasks.find(t => t.id === req.params.id);
  if (!task) return res.status(404).json({ success: false, error: { message: 'Task not found' } });
  if (task.private && task.creatorId !== req.user.id) return res.status(403).json({ success: false, error: { message: 'Private task' } });
  return res.json({ success: true, data: task.comments });
}

function addComment(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, error: { message: 'Validation failed', details: errors.array() } });
  const task = tasks.find(t => t.id === req.params.id);
  if (!task) return res.status(404).json({ success: false, error: { message: 'Task not found' } });
  if (task.private && task.creatorId !== req.user.id) return res.status(403).json({ success: false, error: { message: 'Private task' } });
  const comment = { id: uuidv4(), text: req.body.text, authorId: req.user.id, created_at: new Date().toISOString() };
  task.comments.push(comment);
  task.updated_at = new Date().toISOString();
  return res.status(201).json({ success: true, data: comment });
}

module.exports = {
  createTask,
  listTasks,
  getTask,
  updateTask,
  deleteTask,
  createValidators,
  commentValidators,
  listComments,
  addComment,
  ALLOWED_CATEGORIES,
  ALLOWED_DIFFICULTIES,
  generateAISuggestions
};
