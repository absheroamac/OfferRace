'use client';

import React from 'react';
import { Header } from '@/components/header';
import { BottomNav } from '@/components/bottom-nav';
import { FloatingAction } from '@/components/floating-action';
import { ApplicationDrawer } from '@/components/application-drawer';
import { useApp } from '@/context/AppContext';

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { selectedAppId, setSelectedAppId, loading } = useApp();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-slate-500 mt-4 font-semibold">Loading your workspace...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900/40 flex justify-center">
      {/* Mobile Frame Container */}
      <div className="w-full max-w-md bg-slate-950 min-h-screen flex flex-col relative border-x border-slate-900 shadow-2xl pb-24">
        {/* Header */}
        <Header />

        {/* Page Content */}
        <main className="flex-1 px-4 py-5 overflow-y-auto">
          {children}
        </main>

        {/* Floating Action Button */}
        <FloatingAction />

        {/* Bottom Navigation */}
        <BottomNav />

        {/* Global Application Details Drawer */}
        <ApplicationDrawer
          applicationId={selectedAppId}
          onClose={() => setSelectedAppId(null)}
        />
      </div>
    </div>
  );
}
