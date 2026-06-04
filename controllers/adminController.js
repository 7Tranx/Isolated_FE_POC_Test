const { users, tasks } = require('../models/dataStore');

function listUsers(req, res) {
  const safe = users.map(u => ({ id: u.id, username: u.username, email: u.email, role: u.role, score: u.score, created_at: u.created_at }));
  return res.json({ success: true, data: safe });
}

function deleteUser(req, res) {
  const idx = users.findIndex(u => u.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, error: { message: 'User not found' } });
  // remove user's tasks as well
  const userId = users[idx].id;
  for (let i = tasks.length - 1; i >= 0; i--) if (tasks[i].creatorId === userId) tasks.splice(i, 1);
  users.splice(idx, 1);
  return res.json({ success: true, data: { message: 'User and their tasks removed' } });
}

function listAllTasks(req, res) {
  return res.json({ success: true, data: tasks });
}

function deleteTaskAdmin(req, res) {
  const idx = tasks.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, error: { message: 'Task not found' } });
  tasks.splice(idx, 1);
  return res.json({ success: true, data: { message: 'Deleted' } });
}

module.exports = { listUsers, deleteUser, listAllTasks, deleteTaskAdmin };
