const express = require('express');
const db = require('../config/db');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/', auth, async (req, res) => {
    try {
        const [tasks] = await db.query(
            'SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC',
            [req.user.id]
        );
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch tasks' });
    }
});

router.post('/', auth, async (req, res) => {
    const { title, description, status, priority, due_date } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required' });

    try {
        const [result] = await db.query(
            'INSERT INTO tasks (user_id, title, description, status, priority, due_date) VALUES (?, ?, ?, ?, ?, ?)',
            [req.user.id, title, description || '', status || 'Pending', priority || 'Medium', due_date || null]
        );
        const [newTask] = await db.query('SELECT * FROM tasks WHERE id = ?', [result.insertId]);

        req.io.to(`user_${req.user.id}`).emit('taskCreated', newTask[0]);
        res.status(201).json(newTask[0]);
    } catch (err) {
        res.status(500).json({ message: 'Failed to create task' });
    }
});

router.put('/:id', auth, async (req, res) => {
    const { title, description, status, priority, due_date } = req.body;
    try {
        const [result] = await db.query(
            'UPDATE tasks SET title = ?, description = ?, status = ?, priority = ?, due_date = ? WHERE id = ? AND user_id = ?',
            [title, description, status, priority, due_date || null, req.params.id, req.user.id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Task not found' });

        const [updatedTask] = await db.query('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
        req.io.to(`user_${req.user.id}`).emit('taskUpdated', updatedTask[0]);
        res.json(updatedTask[0]);
    } catch (err) {
        res.status(500).json({ message: 'Failed to update task' });
    }
});

router.delete('/:id', auth, async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM tasks WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Task not found' });

        req.io.to(`user_${req.user.id}`).emit('taskDeleted', Number(req.params.id));
        res.json({ message: 'Task deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Failed to delete task' });
    }
});

module.exports = router;
