const express = require('express');
const router = express.Router();
const { authenticateToken, isAdmin } = require('../middleware/auth');
const adminCtrl = require('../controllers/adminController');

router.use(authenticateToken, isAdmin);

router.get('/users', adminCtrl.listUsers);
router.delete('/users/:id', adminCtrl.deleteUser);

router.get('/tasks', adminCtrl.listAllTasks);
router.delete('/tasks/:id', adminCtrl.deleteTaskAdmin);

module.exports = router;
