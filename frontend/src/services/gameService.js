import api from './api';

export async function getSavedGames() {
  const response = await api.get('/games');
  return response.data;
}

export async function saveCompletedGame(gameData) {
  const response = await api.post('/games', gameData);
  return response.data;
}

export async function getGameStats() {
  const response = await api.get('/games/stats');
  return response.data;
}

export async function getAiMove(fen, difficulty, levelNumber) {
  const response = await api.post('/games/ai-move', {
    fen,
    difficulty,
    levelNumber
  });
  return response.data;
}

export async function createOnlineRoom() {
  const response = await api.post('/rooms');
  return response.data;
}

export async function joinOnlineRoom(roomCode) {
  const response = await api.post('/rooms/join', { roomCode });
  return response.data;
}

export async function getOnlineRoom(roomCode) {
  const response = await api.get(`/rooms/${roomCode}`);
  return response.data;
}
