
const express = require('express');
const db = require('../db');
const {
    authenticateToken,
    authorizeRole
} = require('../middleware/authMiddleware');

const router = express.Router();

// GET ALL USERS - ADMIN ONLY
router.get('/', authenticateToken, authorizeRole('admin'), (req, res) => {
    db.query(
        'SELECT id, name, email, role, created_at FROM users',
        (err, results) => {
            if (err) {
                return res.status(500).json({
                    message: 'Failed to retrieve users'
                });
            }
            res.json(results);
        }
    );
});

// GET CURRENT USER PROFILE
router.get('/profile', authenticateToken, (req, res) => {
    db.query(
        'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
        [req.user.id],
        (err, results) => {
            if (err) {
                return res.status(500).json({
                    message: 'Failed to retrieve profile'
                });
            }
            if (results.length === 0) {
                return res.status(404).json({
                    message: 'User not found'
                });
            }
            res.json(results[0]);
        }
    );
});

// UPDATE CURRENT USER PROFILE
router.put('/profile', authenticateToken, (req, res) => {
    const { name, email } = req.body;

    if (!name || !email) {
        return res.status(400).json({
            message: 'Name and email are required'
        });
    }

    db.query(
        'UPDATE users SET name = ?, email = ? WHERE id = ?',
        [name, email, req.user.id],
        (err) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({
                        message: 'Email already exists'
                    });
                }
                return res.status(500).json({
                    message: 'Profile update failed'
                });
            }
            res.json({
                message: 'Profile updated successfully'
            });
        }
    );
});

// USER CAN DELETE OWN ACCOUNT
router.delete('/account/me', authenticateToken, (req, res) => {
    db.query(
        'DELETE FROM users WHERE id = ?',
        [req.user.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: 'Account deletion failed'
                });
            }
            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: 'User not found'
                });
            }
            res.status(204).send();
        }
    );
});

// DELETE USER - ADMIN ONLY, PREVENT SELF-DELETE
router.delete('/:id', authenticateToken, authorizeRole('admin'), (req, res) => {
    if (Number(req.params.id) === Number(req.user.id)) {
        return res.status(403).json({
            message: 'You cannot delete your own admin account.'
        });
    }

    db.query(
        'DELETE FROM users WHERE id = ?',
        [req.params.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: 'User deletion failed'
                });
            }
            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: 'User not found'
                });
            }
            res.status(204).send();
        }
    );
});

module.exports = router;
