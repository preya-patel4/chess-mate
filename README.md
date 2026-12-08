# Smart-Chess

A full-stack interactive chess web application built with React, Tailwind CSS, chess.js, react-chessboard, Node.js, Express, Socket.IO, and MongoDB (with automatic local JSON storage fallback).

## Features
- **Game Instructions on Login**: Immediately shows clear rules, piece movement guide, coin & hint info, with **Start Game** and **Free Trial** buttons side by side.
- **Free Trial Mode**: Guided beginner lessons + unlimited free practice hints so new players can learn before playing real matches.
- **Hints & Coins System**: 3 free hints for every new account, then 25 coins per hint.
- **5 Levels with Coin Rewards**: Level 1 (+50 coins) through Level 5 (+400 coins) across Easy, Medium, and Hard AI difficulties.
- **Rewind & Move History**: Step backward/forward or click any move to rewind the board and review past moves.
- **Two-Player Local Mode & Online Multiplayer**: Play on one device or create/join rooms with a 6-character room code over Socket.IO.
- **Game History, Statistics, Profile & Settings**: Track wins, losses, draws, coins, level progress, replay past games, and customize board themes.

## Running Locally

### 1. Backend
```bash
cd backend
npm install
npm start
```
Backend runs on `http://localhost:5000`. If MongoDB is not running locally, it automatically stores data in `backend/data/db.json`.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.
