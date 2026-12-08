const { activeRooms, START_FEN } = require('../controllers/roomController');
const { validateMove } = require('../services/chessService');

function setupChessSocket(io) {
  io.on('connection', (socket) => {
    // Player joins a room channel
    socket.on('join_room', ({ roomCode, userId, username }) => {
      if (!roomCode) return;
      const cleanCode = roomCode.trim().toUpperCase();
      const room = activeRooms.get(cleanCode);
      if (!room) {
        socket.emit('room_error', { message: 'Room not found.' });
        return;
      }

      socket.join(cleanCode);

      const player = room.players.find((p) => p.userId === String(userId));
      if (player) {
        player.socketId = socket.id;
      }

      io.to(cleanCode).emit('room_update', { room });
      io.to(cleanCode).emit('receive_message', {
        sender: 'System',
        text: `${username || 'A player'} joined the room.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    });

    // Player makes a move on the board
    socket.on('make_move', ({ roomCode, from, to, promotion = 'q' }) => {
      if (!roomCode) return;
      const cleanCode = roomCode.trim().toUpperCase();
      const room = activeRooms.get(cleanCode);
      if (!room) return;

      const check = validateMove(room.gameState, { from, to, promotion });
      if (!check.valid) {
        socket.emit('move_error', { message: check.error });
        return;
      }

      room.gameState = check.fen;
      room.currentTurn = check.turn;
      room.moves.push(check.move.san);
      room.fenHistory.push(check.fen);

      if (check.isGameOver) {
        room.status = 'finished';
      }

      io.to(cleanCode).emit('move_made', {
        move: check.move,
        room,
        isCheck: check.isCheck,
        isCheckmate: check.isCheckmate,
        isDraw: check.isDraw,
        isGameOver: check.isGameOver
      });
    });

    // Chat message inside online room
    socket.on('send_message', ({ roomCode, sender, text }) => {
      if (!roomCode || !text) return;
      const cleanCode = roomCode.trim().toUpperCase();
      io.to(cleanCode).emit('receive_message', {
        sender: sender || 'Player',
        text,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    });

    // Player resigns
    socket.on('resign_game', ({ roomCode, username, color }) => {
      if (!roomCode) return;
      const cleanCode = roomCode.trim().toUpperCase();
      const room = activeRooms.get(cleanCode);
      if (!room) return;

      room.status = 'finished';
      const winnerColor = color === 'w' ? 'b' : 'w';

      io.to(cleanCode).emit('game_ended', {
        winnerColor,
        reason: `${username || 'Opponent'} resigned`
      });
    });

    // Reset room board for a rematch
    socket.on('restart_room', ({ roomCode }) => {
      if (!roomCode) return;
      const cleanCode = roomCode.trim().toUpperCase();
      const room = activeRooms.get(cleanCode);
      if (!room) return;

      room.gameState = START_FEN;
      room.currentTurn = 'w';
      room.moves = [];
      room.fenHistory = [START_FEN];
      room.status = room.players.length === 2 ? 'playing' : 'waiting';

      io.to(cleanCode).emit('room_update', { room });
    });
  });
}

module.exports = setupChessSocket;
