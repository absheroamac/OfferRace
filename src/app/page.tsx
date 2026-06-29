'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Flame, Users, ArrowRight, Heart } from 'lucide-react';
import { motion } from 'framer-motion';

export default function GatewayPage() {
  const { users, setCurrentUserById } = useApp();
  const router = useRouter();

  const handleSelectProfile = (userId: string) => {
    setCurrentUserById(userId);
    router.push('/dashboard');
  };

  return (
    <main className="min-h-screen bg-slate-950 flex flex-col items-center justify-center px-6 py-12 relative overflow-hidden">
      {/* Background Decorative Gradients */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-violet-500/10 blur-[120px] pointer-events-none" />

      <div className="max-w-md w-full flex flex-col items-center z-10">
        {/* Brand Logo */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-3xl shadow-2xl shadow-indigo-500/30 mb-6 border border-indigo-400/20"
        >
          🏁
        </motion.div>

        {/* Title */}
        <motion.div
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight bg-gradient-to-r from-slate-100 via-indigo-200 to-indigo-400 bg-clip-text text-transparent">
            OfferRace
          </h1>
          <p className="text-sm text-slate-400 mt-2 font-medium">
            Collaborative Job Application Tracker for Couples
          </p>
        </motion.div>

        {/* Value Prop Cards Carousel/Grid */}
        <motion.div
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="grid grid-cols-2 gap-3 w-full mb-8"
        >
          <div className="p-3 bg-slate-900/40 border border-slate-900 rounded-2xl flex flex-col gap-1.5 backdrop-blur-sm">
            <Flame className="w-5 h-5 text-amber-500" />
            <h3 className="text-xs font-bold text-slate-200">Shared Streaks</h3>
            <p className="text-[10px] text-slate-500 leading-normal">Apply daily, build streaks, and hold each other accountable.</p>
          </div>
          <div className="p-3 bg-slate-900/40 border border-slate-900 rounded-2xl flex flex-col gap-1.5 backdrop-blur-sm">
            <Users className="w-5 h-5 text-indigo-400" />
            <h3 className="text-xs font-bold text-slate-200">Co-Op Play</h3>
            <p className="text-[10px] text-slate-500 leading-normal">Track progress together, comment on roles, and share notes.</p>
          </div>
        </motion.div>

        {/* Auth / Workspace Entry Card */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="w-full bg-slate-900/60 border border-slate-800 rounded-3xl p-6 shadow-2xl backdrop-blur-md text-center"
        >
          <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-indigo-400 mb-5 bg-indigo-500/5 py-1.5 px-3 rounded-full w-fit mx-auto border border-indigo-500/10">
            <Heart className="w-3.5 h-3.5 fill-indigo-400" />
            <span>Our Shared Workspace</span>
          </div>

          <h2 className="text-base font-bold text-slate-200 mb-6">Who is logging in today?</h2>

          {/* User Selection Grid */}
          <div className="grid grid-cols-2 gap-4">
            {users.length > 0 ? (
              users.map((user) => (
                <button
                  key={user.id}
                  onClick={() => handleSelectProfile(user.id)}
                  className="flex flex-col items-center p-4 bg-slate-950 hover:bg-slate-900 border border-slate-850 hover:border-slate-700 active:scale-95 transition-all rounded-2xl group text-center"
                >
                  <div className="w-14 h-14 rounded-full bg-slate-800 flex items-center justify-center text-3xl mb-3 shadow-md group-hover:scale-105 transition-transform duration-300">
                    {user.avatar}
                  </div>
                  <span className="text-xs font-bold text-slate-300 group-hover:text-indigo-400 transition-colors">
                    {user.name}
                  </span>
                  <span className="text-[9px] text-slate-555 text-slate-500 mt-0.5">
                    {user.email.split('@')[0]}
                  </span>
                </button>
              ))
            ) : (
              <div className="col-span-2 py-6 text-xs text-slate-500">Loading workspace profiles...</div>
            )}
          </div>

          {/* Create custom workspace (simulation) */}
          <div className="mt-6 pt-5 border-t border-slate-800/60">
            <button
              onClick={() => {
                alert('In MVP, the workspace is pre-configured for Absher & Grishma. You can edit names in Settings!');
              }}
              className="text-xs font-medium text-slate-500 hover:text-slate-400 flex items-center justify-center gap-1 mx-auto transition-colors"
            >
              <span>Set up a new couple workspace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ delay: 0.6 }}
          className="mt-12 text-[10px] text-slate-600 text-center flex items-center gap-1"
        >
          <span>Made with ❤️ for collaborative job hunters</span>
        </motion.div>
      </div>
    </main>
  );
}
