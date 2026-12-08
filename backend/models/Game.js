const mongoose = require('mongoose');

const gameSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  whitePlayer: {
    type: String,
    default: 'Player 1'
  },
  blackPlayer: {
    type: String,
    default: 'Computer'
  },
  whiteName: {
    type: String,
    default: 'White'
  },
  blackName: {
    type: String,
    default: 'Black'
  },
  gameMode: {
    type: String,
    enum: ['computer', 'local', 'online'],
    default: 'computer'
  },
  difficulty: {
    type: String,
    default: 'easy'
  },
  levelNumber: {
    type: Number,
    default: 1
  },
  result: {
    type: String,
    enum: ['win', 'loss', 'draw', 'white', 'black'],
    required: true
  },
  reason: {
    type: String,
    default: 'Checkmate'
  },
  moves: {
    type: [String],
    default: []
  },
  pgn: {
    type: String,
    default: ''
  },
  duration: {
    type: Number,
    default: 0
  },
  coinsEarned: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Game', gameSchema);
