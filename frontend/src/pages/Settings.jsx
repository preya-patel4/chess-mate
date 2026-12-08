import React, { useState } from 'react';
import { Settings as SettingsIcon, Volume2, Palette, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { updateUserSettings } from '../services/authService';
import { BOARD_THEMES } from '../utils/chessUtils';

export default function Settings() {
  const { user, updateUser } = useAuth();
  const [username, setUsername] = useState(user?.username || '');
  const [boardTheme, setBoardTheme] = useState(user?.boardTheme || 'classic');
  const [soundEnabled, setSoundEnabled] = useState(user?.soundEnabled ?? true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      const data = await updateUserSettings({ username, boardTheme, soundEnabled });
      updateUser(data.user);
      setSavedMsg('Settings saved!');
    } catch (err) {
      setSavedMsg('Could not save settings.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-100 flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-amber-400" />
          <span>Settings</span>
        </h1>
        <p className="text-sm text-stone-400">Customize your board colors, sound, and display name.</p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-[#211e1b] border border-[#383028] rounded-2xl p-6 space-y-6"
      >
        <div>
          <label className="block text-xs font-medium text-stone-300 mb-1.5">Display Name</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#161412] border border-[#383028] text-sm text-stone-100 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-xs font-medium text-stone-300 mb-3">
            <Palette className="w-4 h-4 text-amber-400" />
            <span>Chessboard Theme</span>
          </label>
          <div className="grid sm:grid-cols-2 gap-3">
            {Object.entries(BOARD_THEMES).map(([key, theme]) => (
              <button
                type="button"
                key={key}
                onClick={() => setBoardTheme(key)}
                className={`p-3 rounded-xl border flex items-center justify-between transition ${
                  boardTheme === key
                    ? 'bg-amber-500/15 border-amber-500 text-amber-200'
                    : 'bg-[#181512] border-[#302a24] text-stone-300 hover:bg-[#241f1b]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="grid grid-cols-2 w-8 h-8 rounded overflow-hidden border border-stone-700">
                    <div style={{ backgroundColor: theme.light }} />
                    <div style={{ backgroundColor: theme.dark }} />
                    <div style={{ backgroundColor: theme.dark }} />
                    <div style={{ backgroundColor: theme.light }} />
                  </div>
                  <span className="text-xs font-semibold">{theme.name}</span>
                </div>
                {boardTheme === key && <Check className="w-4 h-4 text-amber-400" />}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center justify-between bg-[#181512] border border-[#302a24] rounded-xl p-4 cursor-pointer">
          <div className="flex items-center gap-3">
            <Volume2 className="w-5 h-5 text-amber-400" />
            <div>
              <div className="text-sm font-semibold text-stone-100">Sound Effects</div>
              <div className="text-xs text-stone-400">Play subtle audio cues on moves and checks</div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={soundEnabled}
            onChange={(e) => setSoundEnabled(e.target.checked)}
            className="w-4 h-4 accent-amber-500"
          />
        </label>

        <div className="flex items-center justify-between">
          <span className="text-xs text-emerald-400 font-medium">{savedMsg}</span>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm transition"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
