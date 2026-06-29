'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Bell, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Header: React.FC = () => {
  const { currentUser, setCurrentUserById, users, getActivitiesWithUsers, getUserStreaks } = useApp();
  const [showNotifications, setShowNotifications] = useState(false);

  const activities = getActivitiesWithUsers().slice(0, 5); // Show last 5 activities as notifications
  const currentUserStreak = getUserStreaks(currentUser.id);

  return (
    <header className="sticky top-0 z-30 w-full bg-slate-950/80 backdrop-blur-md border-b border-slate-900 px-4 py-3 pb-safe-top">
      <div className="max-w-md mx-auto flex items-center justify-between">
        {/* Left Side: Brand/Workspace */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">
            🏁
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-100 tracking-tight leading-none">OfferRace</h1>
            <span className="text-[10px] text-slate-400 font-medium">Couple Workspace</span>
          </div>
        </div>

        {/* Right Side: Actions */}
        <div className="flex items-center gap-2.5">
          {/* Streak Indicator */}
          {currentUserStreak.current > 0 && (
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full text-xs font-semibold"
            >
              <Flame className="w-3.5 h-3.5 fill-amber-500 animate-pulse" />
              <span>{currentUserStreak.current}d</span>
            </motion.div>
          )}

          {/* Notification Bell */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
              }}
              className="p-2 rounded-xl bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800 transition-all active:scale-95 relative"
            >
              <Bell className="w-4.5 h-4.5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-indigo-500 rounded-full ring-2 ring-slate-950" />
            </button>

            {/* Notifications Dropdown */}
            <AnimatePresence>
              {showNotifications && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-72 bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-2xl z-50 origin-top-right"
                  >
                    <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
                      <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Recent Activity</h4>
                      <span className="text-[10px] text-indigo-400 font-medium">View All</span>
                    </div>
                    <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                      {activities.length > 0 ? (
                        activities.map((act) => (
                          <div key={act.id} className="text-xs text-slate-400 leading-relaxed">
                            <span className="font-semibold text-slate-200">{act.user.name}</span>{' '}
                            {act.action === 'applied' && `applied to ${act.metadata.companyName}`}
                            {act.action === 'status_change' && `updated ${act.metadata.companyName} to ${act.metadata.newStatus}`}
                            {act.action === 'comment' && `commented on ${act.metadata.companyName}`}
                            {act.action === 'company_added' && `added ${act.metadata.companyName}`}
                            <span className="block text-[9px] text-slate-500 mt-0.5">
                              {new Date(act.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-slate-500 text-center py-4">No recent notifications</p>
                      )}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* User Switcher (Avatars side-by-side) */}
          <div className="flex items-center bg-slate-900 border border-slate-800 p-1 rounded-full relative">
            {users.map((user) => {
              const isSelf = user.id === currentUser.id;
              return (
                <button
                  key={user.id}
                  onClick={() => {
                    if (!isSelf) {
                      setCurrentUserById(user.id);
                    }
                  }}
                  className={`relative w-7 h-7 rounded-full flex items-center justify-center text-sm transition-all duration-300 ${
                    isSelf 
                      ? 'bg-indigo-600 scale-110 shadow-lg shadow-indigo-500/20 z-10' 
                      : 'opacity-50 hover:opacity-80 scale-90 z-0'
                  }`}
                  title={`Switch to ${user.name}`}
                >
                  <span>{user.avatar}</span>
                  {isSelf && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-emerald-500 rounded-full ring-1 ring-slate-950" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
};
