const express = require('express');
const { getGames, saveGame, getStats, getAiMove } = require('../controllers/gameController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getGames);
router.post('/', protect, saveGame);
router.get('/stats', protect, getStats);
router.post('/ai-move', protect, getAiMove);

module.exports = router;
