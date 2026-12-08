const express = require('express');
const { getProfile, updateSettings, useHint } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/profile', protect, getProfile);
router.put('/settings', protect, updateSettings);
router.post('/use-hint', protect, useHint);

module.exports = router;
