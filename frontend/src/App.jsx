import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import InstructionsModal from './components/InstructionsModal';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import PlayChess from './pages/PlayChess';
import FreeTrial from './pages/FreeTrial';
import ComputerGame from './pages/ComputerGame';
import LocalGame from './pages/LocalGame';
import OnlineGame from './pages/OnlineGame';
import GameHistory from './pages/GameHistory';
import Statistics from './pages/Statistics';
import Profile from './pages/Profile';
import Settings from './pages/Settings';

function AppLayout({ title, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#161412] flex items-center justify-center text-stone-300 text-sm">
        Loading Smart-Chess...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-[#161412] flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title={title} />
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
      <InstructionsModal />
    </div>
  );
}

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/dashboard" replace /> : <Login />}
      />
      <Route
        path="/register"
        element={user ? <Navigate to="/dashboard" replace /> : <Register />}
      />

      <Route
        path="/dashboard"
        element={
          <AppLayout title="Dashboard">
            <Dashboard />
          </AppLayout>
        }
      />
      <Route
        path="/play"
        element={
          <AppLayout title="Play Chess">
            <PlayChess />
          </AppLayout>
        }
      />
      <Route
        path="/free-trial"
        element={
          <AppLayout title="Free Trial & Practice">
            <FreeTrial />
          </AppLayout>
        }
      />
      <Route
        path="/computer-game"
        element={
          <AppLayout title="Play vs Computer">
            <ComputerGame />
          </AppLayout>
        }
      />
      <Route
        path="/local-game"
        element={
          <AppLayout title="Two-Player Local Match">
            <LocalGame />
          </AppLayout>
        }
      />
      <Route
        path="/online-game"
        element={
          <AppLayout title="Online Multiplayer">
            <OnlineGame />
          </AppLayout>
        }
      />
      <Route
        path="/history"
        element={
          <AppLayout title="Game History & Replay">
            <GameHistory />
          </AppLayout>
        }
      />
      <Route
        path="/statistics"
        element={
          <AppLayout title="Statistics">
            <Statistics />
          </AppLayout>
        }
      />
      <Route
        path="/profile"
        element={
          <AppLayout title="Player Profile">
            <Profile />
          </AppLayout>
        }
      />
      <Route
        path="/settings"
        element={
          <AppLayout title="Settings">
            <Settings />
          </AppLayout>
        }
      />

      <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
    </Routes>
  );
}
