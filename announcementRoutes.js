
const express = require('express');
const db = require('../db');
const {
    authenticateToken,
    authorizeRole
} = require('../middleware/authMiddleware');

const router = express.Router();

// GET ALL ANNOUNCEMENTS
router.get('/', authenticateToken, (req, res) => {
    db.query(
        'SELECT * FROM announcements ORDER BY created_at DESC',
        (err, results) => {
            if (err) {
                return res.status(500).json({
                    message: 'Failed to retrieve announcements'
                });
            }

            res.json(results);
        }
    );
});

// CREATE ANNOUNCEMENT - ADMIN ONLY
router.post('/', authenticateToken, authorizeRole('admin'), async (req, res) => {
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({
            message: 'Announcement message is required'
        });
    }

    db.query(
        'INSERT INTO announcements (message, created_by) VALUES (?, ?)',
        [message, req.user.id],
       async (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: 'Failed to create announcement'
                });
            }

            const announcement = {
                id: result.insertId,
                message,
                created_by: req.user.id
            };

            const redisPublisher = req.app.get('redisPublisher');

if (redisPublisher) {
    await redisPublisher.publish(
        'announcements',
        JSON.stringify(announcement)
    );
}

            res.status(201).json({
                message: 'Announcement created successfully',
                announcement
            });
        }
    );
});

module.exports = router;
