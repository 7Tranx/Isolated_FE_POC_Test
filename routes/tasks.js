const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const taskCtrl = require('../controllers/taskController');

router.use(authenticateToken);

router.get('/', taskCtrl.listTasks);
router.post('/', taskCtrl.createValidators, taskCtrl.createTask);
router.get('/:id', taskCtrl.getTask);
router.put('/:id', taskCtrl.updateTask);
router.delete('/:id', taskCtrl.deleteTask);

// comments
router.get('/:id/comments', taskCtrl.listComments);
router.post('/:id/comments', taskCtrl.commentValidators, taskCtrl.addComment);

module.exports = router;
