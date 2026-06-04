const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

// Seed users with hashed passwords
const users = [
  {
    id: uuidv4(),
    username: 'admin',
    email: 'admin@example.com',
    password: bcrypt.hashSync('admin123', 10),
    role: 'admin',
    score: 0,
    created_at: new Date().toISOString()
  },
  {
    id: uuidv4(),
    username: 'user1',
    email: 'user1@example.com',
    password: bcrypt.hashSync('user123', 10),
    role: 'user',
    score: 0,
    created_at: new Date().toISOString()
  }
];

// Tasks and comments
const tasks = [
  {
    id: uuidv4(),
    title: 'Initial Task - Private Sample',
    description: 'This is a private task example for user1',
    category: 'Development',
    difficulty: 'medium',
    date: new Date().toISOString().split('T')[0],
    time_spent_minutes: 60,
    weight: 5,
    status: 'In Progress',
    private: true,
    creatorId: users[1].id,
    ai_suggestions: [],
    comments: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

module.exports = { users, tasks };
