import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Swords,
  GraduationCap,
  Bot,
  Users,
  Globe,
  History,
  BarChart3,
  User,
  Settings,
  LogOut,
  Coins,
  Crown
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/play', label: 'Play Chess', icon: Swords },
  { to: '/free-trial', label: 'Free Trial', icon: GraduationCap },
  { to: '/computer-game', label: 'Computer Game', icon: Bot },
  { to: '/local-game', label: 'Local 2-Player', icon: Users },
  { to: '/online-game', label: 'Online Room', icon: Globe },
  { to: '/history', label: 'Game History', icon: History },
  { to: '/statistics', label: 'Statistics', icon: BarChart3 },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings }
];

export default function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="w-64 shrink-0 bg-[#1b1815] border-r border-[#332c25] flex flex-col justify-between min-h-screen">
      <div>
        {/* Brand Header */}
        <div className="px-5 py-5 border-b border-[#332c25] flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight text-stone-100">Smart-Chess</h1>
            <p className="text-xs text-stone-400">Learn • Play • Earn</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                      : 'text-stone-300 hover:bg-[#26211c] hover:text-stone-100'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom User Card */}
      <div className="p-4 border-t border-[#332c25] space-y-3">
        {user && (
          <div className="bg-[#231f1b] border border-[#383028] rounded-xl p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-stone-100 truncate">
                {user.username}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300">
                Lv.{user.level || 1}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-amber-400 font-medium">
              <Coins className="w-3.5 h-3.5" />
              <span>{user.coins ?? 0} Coins</span>
            </div>
          </div>
        )}

        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-stone-300 bg-[#26211c] hover:bg-red-500/15 hover:text-red-300 border border-[#383028] transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
