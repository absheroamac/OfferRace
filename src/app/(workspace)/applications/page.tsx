'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Briefcase, Search, SlidersHorizontal, List, Columns, 
  MapPin, Calendar, X 
} from 'lucide-react';
import { Drawer } from '@/components/ui/drawer';
import { ApplicationStatus } from '@/lib/db/types';

export default function ApplicationsPage() {
  const { 
    getApplicationsWithDetails, 
    currentUser, 
    setSelectedAppId,
    updateApplicationStatus
  } = useApp();

  const apps = getApplicationsWithDetails();

  // State
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [kanbanStage, setKanbanStage] = useState<string>('Applied');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOwner, setFilterOwner] = useState<'all' | 'me' | 'partner'>('all');
  const [filterPriority, setFilterPriority] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');

  // Filter application list
  const filteredApps = apps.filter((app) => {
    // 1. Search query
    const matchesSearch = 
      app.company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.role.toLowerCase().includes(searchQuery.toLowerCase());
    
    // 2. Owner
    let matchesOwner = true;
    if (filterOwner === 'me') {
      matchesOwner = app.owner_id === currentUser.id;
    } else if (filterOwner === 'partner') {
      matchesOwner = app.owner_id !== currentUser.id;
    }

    // 3. Priority
    const matchesPriority = filterPriority === 'All' || app.priority === filterPriority;

    // 4. Status
    const matchesStatus = filterStatus === 'All' || app.status === filterStatus;

    return matchesSearch && matchesOwner && matchesPriority && matchesStatus;
  });

  const handleClearFilters = () => {
    setSearchQuery('');
    setFilterOwner('all');
    setFilterPriority('All');
    setFilterStatus('All');
  };

  const getStatusColor = (s: ApplicationStatus) => {
    switch (s) {
      case 'Offer': case 'Accepted': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Rejected': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'Ghosted': return 'bg-slate-800 text-slate-400 border-slate-700';
      case 'Interview 1': case 'Interview 2': case 'Manager Round': case 'Recruiter Call': case 'HR':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'OA Received': case 'OA Completed': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      default: return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
    }
  };

  const activeFiltersCount = 
    (searchQuery ? 1 : 0) + 
    (filterOwner !== 'all' ? 1 : 0) + 
    (filterPriority !== 'All' ? 1 : 0) + 
    (filterStatus !== 'All' ? 1 : 0);

  const kanbanStages = ['Wishlist', 'Applied', 'OA', 'Interview', 'Offer'];
  
  const getKanbanStageApps = (stage: string) => {
    return filteredApps.filter((app) => {
      if (stage === 'OA') {
        return ['OA Received', 'OA Completed'].includes(app.status);
      }
      if (stage === 'Interview') {
        return app.status.includes('Interview') || ['Recruiter Call', 'Manager Round', 'HR'].includes(app.status);
      }
      if (stage === 'Offer') {
        return ['Offer', 'Accepted'].includes(app.status);
      }
      return app.status === stage;
    });
  };

  const statuses: ApplicationStatus[] = [
    'Wishlist', 'Preparing', 'Applied', 'OA Received', 'OA Completed', 
    'Recruiter Call', 'Interview 1', 'Interview 2', 'Manager Round', 
    'HR', 'Offer', 'Accepted', 'Rejected', 'Ghosted'
  ];

  return (
    <div className="space-y-4">
      {/* Top Search & Toggle Bar */}
      <div className="flex gap-2.5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search company or role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9.5 pr-4 py-2 bg-slate-900 border border-slate-850 rounded-xl text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 text-xs"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')} 
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Trigger Button */}
        <button
          onClick={() => setIsFilterOpen(true)}
          className={`px-3.5 rounded-xl border flex items-center justify-center gap-1.5 transition-all text-xs font-semibold relative ${
            activeFiltersCount > 0
              ? 'bg-indigo-600/15 border-indigo-500/30 text-indigo-400'
              : 'bg-slate-900 border-slate-850 text-slate-400 hover:text-slate-200'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          {activeFiltersCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-indigo-600 text-white text-[9px] font-black flex items-center justify-center">
              {activeFiltersCount}
            </span>
          )}
        </button>

        {/* View Toggle */}
        <div className="flex bg-slate-900 border border-slate-850 p-0.5 rounded-xl">
          <button
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded-lg transition-all ${
              viewMode === 'list' ? 'bg-slate-800 text-indigo-400' : 'text-slate-500 hover:text-slate-400'
            }`}
            title="List View"
          >
            <List className="w-4.5 h-4.5" />
          </button>
          <button
            onClick={() => setViewMode('kanban')}
            className={`p-1.5 rounded-lg transition-all ${
              viewMode === 'kanban' ? 'bg-slate-800 text-indigo-400' : 'text-slate-500 hover:text-slate-400'
            }`}
            title="Kanban View"
          >
            <Columns className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {viewMode === 'list' ? (
        /* List View */
        <div className="space-y-2.5">
          {filteredApps.length > 0 ? (
            filteredApps.map((app) => (
              <div
                key={app.id}
                onClick={() => setSelectedAppId(app.id)}
                className="w-full p-4 bg-slate-900/30 hover:bg-slate-900/60 border border-slate-900 rounded-2xl flex items-center justify-between transition-all active:scale-99 cursor-pointer group"
              >
                <div className="flex items-start gap-3">
                  {/* Owner Avatar */}
                  <div className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-sm shrink-0 select-none shadow-sm mt-0.5">
                    {app.owner.avatar}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-100 group-hover:text-indigo-400 transition-colors leading-tight">
                      {app.company.name}
                    </h3>
                    <p className="text-[10px] text-slate-400 mt-0.5 font-medium leading-none">{app.role}</p>
                    <div className="flex items-center gap-2 mt-2 text-[9px] text-slate-500">
                      {app.location && (
                        <span className="flex items-center gap-0.5">
                          <MapPin className="w-3 h-3" /> {app.location.split(',')[0]}
                        </span>
                      )}
                      <span className="flex items-center gap-0.5">
                        <Calendar className="w-3 h-3" /> {new Date(app.applied_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Side Status & Priority */}
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <span className={`text-[9px] font-bold px-2 py-0.75 rounded-md border ${getStatusColor(app.status)}`}>
                    {app.status}
                  </span>
                  {app.priority === 'High' && (
                    <span className="text-[8px] font-extrabold px-1.5 py-0.25 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded uppercase tracking-wider">
                      High
                    </span>
                  )}
                  {app.priority === 'Medium' && (
                    <span className="text-[8px] font-extrabold px-1.5 py-0.25 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded uppercase tracking-wider">
                      Med
                    </span>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="p-12 border border-dashed border-slate-850 rounded-3xl text-center">
              <Briefcase className="w-8 h-8 text-slate-700 mx-auto mb-2" />
              <p className="text-xs text-slate-500">No applications match your filters.</p>
              {activeFiltersCount > 0 && (
                <button
                  onClick={handleClearFilters}
                  className="mt-3 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        /* Kanban Board (Tabbed Columns for Mobile) */
        <div className="space-y-4.5">
          {/* Kanban Tabs */}
          <div className="flex bg-slate-900 border border-slate-850 p-1 rounded-2xl overflow-x-auto scrollbar-none">
            {kanbanStages.map((stage) => {
              const count = getKanbanStageApps(stage).length;
              const active = kanbanStage === stage;
              return (
                <button
                  key={stage}
                  onClick={() => setKanbanStage(stage)}
                  className={`flex-1 py-2 px-3 text-[11px] font-bold rounded-xl shrink-0 transition-all flex items-center justify-center gap-1 ${
                    active ? 'bg-slate-800 text-indigo-400 shadow-sm' : 'text-slate-500 hover:text-slate-400'
                  }`}
                >
                  <span>{stage}</span>
                  <span className={`text-[9px] px-1.5 py-0.25 rounded-md font-extrabold ${
                    active ? 'bg-indigo-500/20 text-indigo-400' : 'bg-slate-950 text-slate-600'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Kanban Stage Cards */}
          <div className="space-y-2.5">
            {getKanbanStageApps(kanbanStage).length > 0 ? (
              getKanbanStageApps(kanbanStage).map((app) => (
                <div
                  key={app.id}
                  className="w-full p-4 bg-slate-900/30 border border-slate-900 rounded-2xl flex flex-col transition-all relative group"
                >
                  <div 
                    onClick={() => setSelectedAppId(app.id)}
                    className="flex items-start justify-between cursor-pointer"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-sm shrink-0 mt-0.5">
                        {app.owner.avatar}
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-slate-100 group-hover:text-indigo-400 transition-colors leading-tight">
                          {app.company.name}
                        </h3>
                        <p className="text-[10px] text-slate-400 mt-0.5 font-medium leading-none">{app.role}</p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      {app.priority === 'High' && (
                        <span className="text-[8px] font-extrabold px-1.5 py-0.25 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded uppercase tracking-wider">
                          High
                        </span>
                      )}
                      <span className="text-[10px] text-slate-500 font-medium">
                        {new Date(app.applied_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  </div>

                  {/* Move Column Action Selector */}
                  <div className="mt-4 pt-3 border-t border-slate-850 flex items-center justify-between">
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      Current Status: <span className="text-slate-300 font-semibold">{app.status}</span>
                    </span>
                    
                    {/* Quick status selector */}
                    <select
                      value={app.status}
                      onChange={(e) => updateApplicationStatus(app.id, e.target.value as ApplicationStatus)}
                      className="bg-slate-950 border border-slate-800 text-[10px] font-bold text-indigo-400 px-2 py-1 rounded-lg focus:outline-none focus:border-indigo-500 cursor-pointer"
                    >
                      {statuses.map((s) => (
                        <option key={s} value={s} className="bg-slate-950 text-slate-300">
                          Move to {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 border border-dashed border-slate-850 rounded-3xl text-center">
                <Briefcase className="w-8 h-8 text-slate-700 mx-auto mb-2" />
                <p className="text-xs text-slate-500">No applications in this stage.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Filter Bottom Drawer */}
      <Drawer
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        title="Filter Applications"
      >
        <div className="space-y-5 mt-2">
          {/* Owner Filter */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Workspace Member</label>
            <div className="flex bg-slate-950 border border-slate-800 rounded-xl p-0.5">
              {[
                { id: 'all', label: 'Everyone' },
                { id: 'me', label: 'Only Me' },
                { id: 'partner', label: 'Only Partner' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setFilterOwner(opt.id as 'all' | 'me' | 'partner')}
                  className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                    filterOwner === opt.id
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Workflow Status</label>
            <div className="grid grid-cols-3 gap-2">
              {['All', ...statuses].map((statusOpt) => (
                <button
                  key={statusOpt}
                  onClick={() => setFilterStatus(statusOpt)}
                  className={`py-1.5 text-xs font-semibold rounded-xl border transition-all text-center ${
                    filterStatus === statusOpt
                      ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400 font-bold'
                      : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-300'
                  }`}
                >
                  {statusOpt}
                </button>
              ))}
            </div>
          </div>

          {/* Priority Filter */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Priority</label>
            <div className="flex bg-slate-950 border border-slate-800 rounded-xl p-0.5">
              {['All', 'Low', 'Medium', 'High'].map((priOpt) => (
                <button
                  key={priOpt}
                  onClick={() => setFilterPriority(priOpt)}
                  className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                    filterPriority === priOpt
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-400'
                  }`}
                >
                  {priOpt}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={handleClearFilters}
              className="flex-1 py-3 border border-slate-800 rounded-xl font-semibold text-slate-400 hover:text-slate-300 transition-all text-xs"
            >
              Reset Filters
            </button>
            <button
              onClick={() => setIsFilterOpen(false)}
              className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/10 transition-all text-xs"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </Drawer>
    </div>
  );
}
