'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { 
  History, Briefcase, RefreshCw, MessageSquare, 
  Building2, ChevronRight 
} from 'lucide-react';
import { ActivityWithUser } from '@/lib/db/types';

export default function ActivityPage() {
  const { getActivitiesWithUsers, setSelectedAppId } = useApp();
  const activities = getActivitiesWithUsers();

  const getActivityIcon = (action: string) => {
    switch (action) {
      case 'applied':
        return <Briefcase className="w-4 h-4 text-blue-400" />;
      case 'status_change':
        return <RefreshCw className="w-4 h-4 text-purple-400" />;
      case 'comment':
        return <MessageSquare className="w-4 h-4 text-indigo-400" />;
      case 'company_added':
        return <Building2 className="w-4 h-4 text-emerald-400" />;
      default:
        return <History className="w-4 h-4 text-slate-400" />;
    }
  };

  // Group activities by date
  const groupActivitiesByDate = (acts: ActivityWithUser[]) => {
    const groups: { [key: string]: ActivityWithUser[] } = {};
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    acts.forEach((act) => {
      const actDate = new Date(act.created_at);
      let dateLabel = actDate.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
      
      if (actDate.toDateString() === new Date().toDateString()) {
        dateLabel = 'Today';
      } else if (actDate.toDateString() === yesterday.toDateString()) {
        dateLabel = 'Yesterday';
      }

      if (!groups[dateLabel]) {
        groups[dateLabel] = [];
      }
      groups[dateLabel].push(act);
    });

    return Object.keys(groups).map(date => ({
      date,
      items: groups[date]
    }));
  };

  const groupedActivities = groupActivitiesByDate(activities);

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-1 px-1">
        <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Workspace Activity</h2>
        <span className="text-[10px] text-slate-500 font-medium">Chronological record of all updates in this couple workspace.</span>
      </div>

      {/* Activity Timeline */}
      <div className="space-y-6">
        {groupedActivities.length > 0 ? (
          groupedActivities.map((group) => (
            <div key={group.date} className="space-y-3">
              {/* Date Header */}
              <h3 className="text-[10px] font-bold text-indigo-400/90 uppercase tracking-wider bg-indigo-500/5 px-3 py-1.5 rounded-xl border border-indigo-500/10 w-fit">
                {group.date}
              </h3>

              {/* Day Items */}
              <div className="space-y-2">
                {group.items.map((act) => (
                  <button
                    key={act.id}
                    onClick={() => act.application_id && setSelectedAppId(act.application_id)}
                    className={`w-full p-4 bg-slate-900/30 border border-slate-900 rounded-2xl flex items-start justify-between text-left transition-all ${
                      act.application_id ? 'hover:bg-slate-900/60 active:scale-99 cursor-pointer group' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Event Type Icon */}
                      <div className="w-8 h-8 rounded-xl bg-slate-950 border border-slate-850 flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                        {getActivityIcon(act.action)}
                      </div>
                      <div>
                        <div className="text-xs text-slate-300 leading-normal">
                          <span className="font-bold text-slate-200 group-hover:text-indigo-450 group-hover:text-indigo-400 transition-colors">
                            {act.user.name}
                          </span>{' '}
                          {act.action === 'applied' && (
                            <>
                              applied for <span className="font-semibold text-slate-200">{act.metadata.roleName}</span> at{' '}
                              <span className="font-semibold text-slate-200">{act.metadata.companyName}</span>
                            </>
                          )}
                          {act.action === 'status_change' && (
                            <>
                              updated <span className="font-semibold text-slate-200">{act.metadata.companyName}</span> ({act.metadata.roleName}) to{' '}
                              <span className="font-bold text-indigo-400">{act.metadata.newStatus}</span>
                            </>
                          )}
                          {act.action === 'comment' && (
                            <>
                              commented on <span className="font-semibold text-slate-200">{act.metadata.companyName}</span>:{' '}
                              <span className="italic text-slate-400">&ldquo;{act.metadata.commentMessage}&rdquo;</span>
                            </>
                          )}
                          {act.action === 'company_added' && (
                            <>
                              added <span className="font-semibold text-slate-200">{act.metadata.companyName}</span> to the workspace
                            </>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-2 mt-2 text-[9px] text-slate-500 font-medium">
                          <span>{act.user.avatar} {act.user.name}</span>
                          <span>•</span>
                          <span>
                            {new Date(act.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    </div>

                    {act.application_id && (
                      <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 transition-colors mt-2 shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="p-12 border border-dashed border-slate-850 rounded-3xl text-center">
            <History className="w-8 h-8 text-slate-700 mx-auto mb-2" />
            <p className="text-xs text-slate-500">No activity recorded yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
