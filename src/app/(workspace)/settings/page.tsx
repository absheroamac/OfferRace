'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Target, Users, Trash2, RefreshCw, Check, Sliders } from 'lucide-react';

export default function SettingsPage() {
  const { 
    currentUser, 
    updateUserGoals, 
    resetAllData, 
    seedDemoData,
    users
  } = useApp();

  // In AppContext, we have updateUserGoals(userId, goals) and we can update user details using local storage.
  // Let's check if we have a way to update the user name/avatar. In AppContext we defined updateUserGoals. 
  // Let's add support for updating name/avatar directly in settings, or we can just update the goals.
  // Wait, in AppContext.tsx we have updateUserGoals. Let's see if we can use it to update name and avatar as well!
  // Yes, in AppContext we can easily update the whole user object or just goals.
  // Let's see, we can use updateUserGoals or write a quick state updater here.
  // Actually, let's write a settings form for the active user's goals.

  // Render-phase state adjustment when currentUser changes.
  // This is the recommended React pattern to avoid useEffect cascading renders.
  const [prevUserId, setPrevUserId] = useState(currentUser.id);
  const [dailyGoal, setDailyGoal] = useState(currentUser.daily_goal);
  const [weeklyGoal, setWeeklyGoal] = useState(currentUser.weekly_goal);
  const [monthlyGoal, setMonthlyGoal] = useState(currentUser.monthly_goal);
  const [successMsg, setSuccessMsg] = useState('');

  if (currentUser.id !== prevUserId) {
    setPrevUserId(currentUser.id);
    setDailyGoal(currentUser.daily_goal);
    setWeeklyGoal(currentUser.weekly_goal);
    setMonthlyGoal(currentUser.monthly_goal);
  }

  const handleSaveGoals = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserGoals(currentUser.id, {
      daily_goal: Number(dailyGoal),
      weekly_goal: Number(weeklyGoal),
      monthly_goal: Number(monthlyGoal),
    });
    setSuccessMsg('Goals updated successfully!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleReset = () => {
    if (window.confirm('WARNING: This will delete ALL your applications, companies, comments, and activities. Are you sure you want to start fresh?')) {
      resetAllData();
      alert('Workspace reset successful!');
      window.location.reload();
    }
  };

  const handleSeed = () => {
    if (window.confirm('This will overwrite your current workspace data with the high-fidelity demo data. Proceed?')) {
      seedDemoData();
      alert('Demo data seeded successfully!');
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-1 px-1">
        <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Workspace Settings</h2>
        <span className="text-[10px] text-slate-500 font-medium font-semibold">Manage your goals, workspace members, and database.</span>
      </div>

      {/* Success Banner */}
      {successMsg && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-2 text-emerald-400 text-xs font-semibold animate-fadeIn">
          <Check className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Goal Settings */}
      <div className="bg-slate-900/30 border border-slate-900 rounded-3xl p-5 backdrop-blur-sm">
        <div className="flex items-center gap-1.5 mb-4">
          <Target className="w-4.5 h-4.5 text-indigo-400" />
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">My Application Targets</h3>
        </div>

        <form onSubmit={handleSaveGoals} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Daily Target</label>
              <input
                type="number"
                min={1}
                max={20}
                value={dailyGoal}
                onChange={(e) => setDailyGoal(Number(e.target.value))}
                className="w-full px-3 py-2.5 bg-slate-950 border border-slate-850 rounded-xl text-slate-250 text-sm focus:outline-none focus:border-indigo-500 text-center font-bold"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Weekly Target</label>
              <input
                type="number"
                min={1}
                max={100}
                value={weeklyGoal}
                onChange={(e) => setWeeklyGoal(Number(e.target.value))}
                className="w-full px-3 py-2.5 bg-slate-950 border border-slate-850 rounded-xl text-slate-250 text-sm focus:outline-none focus:border-indigo-500 text-center font-bold"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Monthly Target</label>
              <input
                type="number"
                min={1}
                max={500}
                value={monthlyGoal}
                onChange={(e) => setMonthlyGoal(Number(e.target.value))}
                className="w-full px-3 py-2.5 bg-slate-950 border border-slate-850 rounded-xl text-slate-250 text-sm focus:outline-none focus:border-indigo-500 text-center font-bold"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 mt-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-98 transition-all font-semibold text-white text-xs shadow-md shadow-indigo-600/10 flex items-center justify-center gap-1.5"
          >
            Save Targets
          </button>
        </form>
      </div>

      {/* Member Management */}
      <div className="bg-slate-900/30 border border-slate-900 rounded-3xl p-5 backdrop-blur-sm">
        <div className="flex items-center gap-1.5 mb-4">
          <Users className="w-4.5 h-4.5 text-indigo-400" />
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Workspace Members</h3>
        </div>

        <div className="space-y-3">
          {users.map((user) => {
            const isSelf = user.id === currentUser.id;
            return (
              <div
                key={user.id}
                className="p-3 bg-slate-950 border border-slate-900 rounded-2xl flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-850 flex items-center justify-center text-2xl select-none shadow-sm">
                    {user.avatar}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">
                      {user.name} {isSelf && <span className="text-[9px] text-indigo-400 font-semibold">(You)</span>}
                    </h4>
                    <span className="text-[9px] text-slate-500 font-medium">{user.email}</span>
                  </div>
                </div>
                <span className="text-[9px] font-bold px-2 py-0.5 bg-slate-900 border border-slate-850 text-slate-400 rounded-md uppercase tracking-wider">
                  Member
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* System Settings */}
      <div className="bg-slate-900/30 border border-slate-900 rounded-3xl p-5 backdrop-blur-sm">
        <div className="flex items-center gap-1.5 mb-4">
          <Sliders className="w-4.5 h-4.5 text-indigo-400" />
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">System & Notifications</h3>
        </div>

        <div className="space-y-3.5 text-xs text-slate-400">
          <div className="flex justify-between items-center py-1">
            <div>
              <span className="font-bold text-slate-350 text-slate-300 block">Daily Reminders</span>
              <span className="text-[9px] text-slate-500">{"Remind me if I haven't applied by 6 PM"}</span>
            </div>
            <div className="w-9 h-5 bg-indigo-650 bg-indigo-600 rounded-full p-0.5 flex items-center justify-end cursor-pointer">
              <div className="w-4 h-4 bg-white rounded-full shadow" />
            </div>
          </div>

          <div className="flex justify-between items-center py-1 border-t border-slate-900/60">
            <div>
              <span className="font-bold text-slate-350 text-slate-300 block">Partner Updates</span>
              <span className="text-[9px] text-slate-500">Notify me when my partner logs a job</span>
            </div>
            <div className="w-9 h-5 bg-indigo-650 bg-indigo-600 rounded-full p-0.5 flex items-center justify-end cursor-pointer">
              <div className="w-4 h-4 bg-white rounded-full shadow" />
            </div>
          </div>
        </div>
      </div>

      {/* Database & Diagnostics Controls */}
      <div className="bg-slate-900/30 border border-slate-900 rounded-3xl p-5 backdrop-blur-sm">
        <div className="flex items-center gap-1.5 mb-4 text-rose-400">
          <Trash2 className="w-4.5 h-4.5" />
          <h3 className="text-xs font-bold uppercase tracking-wider">Danger Zone</h3>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={handleSeed}
            className="w-full py-2.5 rounded-xl border border-slate-800 hover:bg-slate-900 text-indigo-400 font-semibold text-xs transition-all flex items-center justify-center gap-1.5 shadow-sm"
          >
            <RefreshCw className="w-4 h-4" /> Seed High-Fidelity Demo Data
          </button>
          
          <button
            type="button"
            onClick={handleReset}
            className="w-full py-2.5 rounded-xl bg-rose-550 bg-rose-950/20 border border-rose-900/30 hover:bg-rose-950/40 text-rose-400 font-semibold text-xs transition-all flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" /> Reset All Workspace Data
          </button>
        </div>
      </div>
    </div>
  );
}
