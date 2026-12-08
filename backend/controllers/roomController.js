const generateRoomCode = require('../utils/generateRoomCode');

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

// In-memory store for active multiplayer rooms
const activeRooms = new Map();

// POST /api/rooms
async function createRoom(req, res, next) {
  try {
    let roomCode = generateRoomCode();
    while (activeRooms.has(roomCode)) {
      roomCode = generateRoomCode();
    }

    const room = {
      roomCode,
      players: [
        {
          userId: String(req.user._id),
          username: req.user.username,
          color: 'w',
          socketId: null
        }
      ],
      status: 'waiting',
      currentTurn: 'w',
      gameState: START_FEN,
      moves: [],
      fenHistory: [START_FEN],
      createdAt: new Date().toISOString()
    };

    activeRooms.set(roomCode, room);
    return res.status(201).json({ room, assignedColor: 'w' });
  } catch (error) {
    next(error);
  }
}

// POST /api/rooms/join
async function joinRoom(req, res, next) {
  try {
    const { roomCode } = req.body;
    if (!roomCode) {
      return res.status(400).json({ message: 'Please enter a room code.' });
    }

    const cleanCode = roomCode.trim().toUpperCase();
    const room = activeRooms.get(cleanCode);

    if (!room) {
      return res.status(404).json({ message: 'Room not found. Check the code and try again.' });
    }

    const userId = String(req.user._id);
    const existingPlayer = room.players.find((p) => p.userId === userId);

    if (existingPlayer) {
      return res.json({ room, assignedColor: existingPlayer.color });
    }

    if (room.players.length >= 2) {
      return res.status(400).json({ message: 'This room already has two players.' });
    }

    const newPlayer = {
      userId,
      username: req.user.username,
      color: 'b',
      socketId: null
    };

    room.players.push(newPlayer);
    room.status = 'playing';

    return res.json({ room, assignedColor: 'b' });
  } catch (error) {
    next(error);
  }
}

// GET /api/rooms/:roomCode
async function getRoom(req, res, next) {
  try {
    const cleanCode = req.params.roomCode.trim().toUpperCase();
    const room = activeRooms.get(cleanCode);

    if (!room) {
      return res.status(404).json({ message: 'Room not found.' });
    }

    return res.json({ room });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  activeRooms,
  START_FEN,
  createRoom,
  joinRoom,
  getRoom
};
