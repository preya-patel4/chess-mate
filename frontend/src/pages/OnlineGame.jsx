import React, { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { Globe, Copy, Check, Send, Flag, RotateCcw, Users } from 'lucide-react';
import Chessboard from '../components/Chessboard';
import PlayerCard from '../components/PlayerCard';
import MoveHistory from '../components/MoveHistory';
import { useChessGame } from '../hooks/useChessGame';
import { useAuth } from '../context/AuthContext';
import { createOnlineRoom, joinOnlineRoom, saveCompletedGame } from '../services/gameService';
import { getCapturedPieces, playMoveSound } from '../utils/chessUtils';

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (import.meta.env.PROD ? window.location.origin : 'http://localhost:5000');

export default function OnlineGame() {
  const { user, updateUser } = useAuth();
  const [room, setRoom] = useState(null);
  const [myColor, setMyColor] = useState('w');
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const [messages, setMessages] = useState([]);
  const [chatText, setChatText] = useState('');
  const [endMessage, setEndMessage] = useState('');

  const socketRef = useRef(null);
  const startTimeRef = useRef(Date.now());
  const savedRef = useRef(false);

  const chess = useChessGame();
  const { capturedByWhite, capturedByBlack } = getCapturedPieces(chess.game);

  useEffect(() => {
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  function connectSocket(activeRoom) {
    if (socketRef.current) {
      socketRef.current.disconnect();
    }

    const socket = io(SOCKET_URL);
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('join_room', {
        roomCode: activeRoom.roomCode,
        userId: user?._id,
        username: user?.username
      });
    });

    socket.on('room_update', ({ room: updatedRoom }) => {
      setRoom(updatedRoom);
      chess.syncExternalState(updatedRoom.gameState, updatedRoom.moves, updatedRoom.fenHistory);
      setEndMessage('');
      savedRef.current = false;
      startTimeRef.current = Date.now();
    });

    socket.on('move_made', ({ move, room: updatedRoom, isCheck, isCheckmate, isDraw }) => {
      setRoom(updatedRoom);
      chess.syncExternalState(updatedRoom.gameState, updatedRoom.moves, updatedRoom.fenHistory);
      playMoveSound(isCheck ? 'check' : move.captured ? 'capture' : 'move', user?.soundEnabled ?? true);

      if (isCheckmate) {
        const winnerColor = updatedRoom.currentTurn === 'w' ? 'b' : 'w';
        const didWin = winnerColor === myColor;
        setEndMessage(didWin ? 'Checkmate! You won!' : 'Checkmate! Opponent won.');
        saveOnlineResult(updatedRoom, didWin ? 'win' : 'loss', 'Checkmate');
      } else if (isDraw) {
        setEndMessage('Game drawn!');
        saveOnlineResult(updatedRoom, 'draw', 'Draw');
      }
    });

    socket.on('receive_message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on('game_ended', ({ winnerColor, reason }) => {
      const didWin = winnerColor === myColor;
      setEndMessage(`${didWin ? 'You won!' : 'You lost.'} (${reason})`);
      saveOnlineResult(room, didWin ? 'win' : 'loss', reason);
    });

    socket.on('room_error', ({ message }) => setError(message));
  }

  async function saveOnlineResult(activeRoom, result, reason) {
    if (savedRef.current) return;
    savedRef.current = true;
    const duration = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    const whitePlayer = activeRoom?.players?.find((p) => p.color === 'w')?.username || 'White';
    const blackPlayer = activeRoom?.players?.find((p) => p.color === 'b')?.username || 'Black';

    try {
      const data = await saveCompletedGame({
        whiteName: whitePlayer,
        blackName: blackPlayer,
        gameMode: 'online',
        difficulty: 'online',
        levelNumber: 1,
        result,
        reason,
        moves: activeRoom?.moves || [],
        duration
      });
      if (data.user) updateUser(data.user);
    } catch (err) {
      // Ignore save failure
    }
  }

  async function handleCreateRoom() {
    setError('');
    try {
      const data = await createOnlineRoom();
      setRoom(data.room);
      setMyColor(data.assignedColor);
      setMessages([]);
      chess.syncExternalState(data.room.gameState, [], data.room.fenHistory);
      connectSocket(data.room);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create room.');
    }
  }

  async function handleJoinRoom(e) {
    e.preventDefault();
    setError('');
    try {
      const data = await joinOnlineRoom(joinCode);
      setRoom(data.room);
      setMyColor(data.assignedColor);
      setMessages([]);
      chess.syncExternalState(data.room.gameState, data.room.moves, data.room.fenHistory);
      connectSocket(data.room);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not join room.');
    }
  }

  function handleMove(from, to, promotion) {
    if (!room || room.status !== 'playing' || endMessage) return false;
    if (room.currentTurn !== myColor) return false;

    const testMove = chess.makeMove(from, to, promotion);
    if (!testMove) return false;

    socketRef.current?.emit('make_move', {
      roomCode: room.roomCode,
      from,
      to,
      promotion
    });
    return true;
  }

  function handleSendMessage(e) {
    e.preventDefault();
    if (!chatText.trim() || !room) return;
    socketRef.current?.emit('send_message', {
      roomCode: room.roomCode,
      sender: user?.username || 'Player',
      text: chatText.trim()
    });
    setChatText('');
  }

  function copyRoomCode() {
    if (!room) return;
    navigator.clipboard.writeText(room.roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  // Lobby View before joining a room
  if (!room) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-[#211e1b] border border-[#383028] rounded-2xl p-6 text-center space-y-2">
          <Globe className="w-10 h-10 text-emerald-400 mx-auto" />
          <h1 className="text-2xl font-bold text-stone-100">Online Multiplayer Rooms</h1>
          <p className="text-sm text-stone-400">
            Create a private room and share the 6-character code, or join an existing room.
          </p>
        </div>

        {error && (
          <div className="px-4 py-3 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300">
            {error}
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-5">
          <div className="bg-[#211e1b] border border-[#383028] rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-stone-100">Create New Room</h2>
            <p className="text-xs text-stone-400">
              You play as White. Share your room code so a friend can join as Black.
            </p>
            <button
              onClick={handleCreateRoom}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm transition"
            >
              Create Room
            </button>
          </div>

          <form
            onSubmit={handleJoinRoom}
            className="bg-[#211e1b] border border-[#383028] rounded-2xl p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-stone-100">Join Room by Code</h2>
            <input
              type="text"
              required
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="Enter 6-char code (e.g. CH7K2P)"
              className="w-full px-3 py-2.5 rounded-xl bg-[#161412] border border-[#383028] text-sm uppercase tracking-widest text-stone-100 focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition"
            >
              Join Room
            </button>
          </form>
        </div>
      </div>
    );
  }

  const whitePlayer = room.players.find((p) => p.color === 'w');
  const blackPlayer = room.players.find((p) => p.color === 'b');
  const topPlayer = myColor === 'w' ? blackPlayer : whitePlayer;
  const bottomPlayer = myColor === 'w' ? whitePlayer : blackPlayer;
  const topColor = myColor === 'w' ? 'b' : 'w';

  return (
    <div className="space-y-5">
      {/* Room Header */}
      <div className="bg-[#211e1b] border border-[#383028] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-xs text-stone-400">Room Code:</span>
          <span className="px-3 py-1 rounded-lg bg-[#161412] border border-amber-500/40 font-mono font-bold text-amber-300 tracking-widest">
            {room.roomCode}
          </span>
          <button
            onClick={copyRoomCode}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2a241e] hover:bg-[#342d26] text-xs text-stone-200"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <Users className="w-4 h-4 text-emerald-400" />
          <span className="text-stone-300">
            {room.players.length < 2
              ? 'Waiting for opponent to join...'
              : endMessage || (room.currentTurn === myColor ? 'Your Turn' : "Opponent's Turn")}
          </span>
        </div>
      </div>

      {/* Board + Chat & History */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-3">
          <PlayerCard
            name={topPlayer?.username || 'Waiting for player...'}
            subtitle={topColor === 'w' ? 'White' : 'Black'}
            color={topColor}
            capturedPieces={topColor === 'w' ? capturedByWhite : capturedByBlack}
            timeSeconds={null}
            isTurn={room.status === 'playing' && room.currentTurn === topColor}
          />

          <Chessboard
            game={chess.game}
            position={chess.displayFen}
            onMove={handleMove}
            orientation={myColor === 'w' ? 'white' : 'black'}
            boardTheme={user?.boardTheme || 'classic'}
            isRewinding={chess.isRewinding}
            currentMoveNumber={chess.currentMoveNumber}
            totalMoves={chess.fenHistory.length - 1}
            onGoToStart={chess.goToStart}
            onStepBack={chess.stepBack}
            onStepForward={chess.stepForward}
            onGoToLive={chess.goToLive}
            disabled={room.status !== 'playing' || room.currentTurn !== myColor || Boolean(endMessage)}
            allowedColor={myColor}
          />

          <PlayerCard
            name={bottomPlayer?.username || user?.username}
            subtitle={`You (${myColor === 'w' ? 'White' : 'Black'})`}
            color={myColor}
            capturedPieces={myColor === 'w' ? capturedByWhite : capturedByBlack}
            timeSeconds={null}
            isTurn={room.status === 'playing' && room.currentTurn === myColor}
          />
        </div>

        <div className="lg:col-span-5 space-y-4">
          {endMessage && (
            <div className="bg-amber-500/15 border border-amber-500/40 rounded-xl p-4 text-sm font-bold text-amber-200">
              {endMessage}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => socketRef.current?.emit('restart_room', { roomCode: room.roomCode })}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#211e1b] hover:bg-[#2a2520] border border-[#383028] text-xs font-semibold text-stone-200"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Rematch</span>
            </button>
            <button
              onClick={() =>
                socketRef.current?.emit('resign_game', {
                  roomCode: room.roomCode,
                  username: user?.username,
                  color: myColor
                })
              }
              disabled={room.status !== 'playing' || Boolean(endMessage)}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-xs font-semibold text-red-300 disabled:opacity-40"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Resign</span>
            </button>
          </div>

          <MoveHistory
            moves={chess.moveHistory}
            currentMoveNumber={chess.currentMoveNumber}
            onSelectMove={chess.goToMove}
          />

          {/* Live Room Chat */}
          <div className="bg-[#211e1b] border border-[#332c25] rounded-xl flex flex-col h-56">
            <div className="px-4 py-2 border-b border-[#332c25] text-xs font-semibold text-stone-200">
              Live Chat
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2 text-xs">
              {messages.map((m, idx) => (
                <div key={idx}>
                  <span className="font-semibold text-amber-400">{m.sender}: </span>
                  <span className="text-stone-200">{m.text}</span>
                </div>
              ))}
            </div>
            <form onSubmit={handleSendMessage} className="p-2 border-t border-[#332c25] flex gap-2">
              <input
                type="text"
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 bg-[#161412] border border-[#383028] rounded-lg px-3 py-1.5 text-xs text-stone-100 focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-amber-500 text-stone-950 font-semibold hover:bg-amber-400"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
