'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Flame, Target, BellRing, AlertCircle, 
  CheckCircle, ChevronRight 
} from 'lucide-react';

export default function DashboardPage() {
  const { 
    currentUser, 
    partnerUser, 
    getApplicationsWithDetails, 
    getActivitiesWithUsers,
    getUserGoalProgress, 
    getUserStreaks,
    getUserStats,
    setSelectedAppId
  } = useApp();

  const apps = getApplicationsWithDetails();
  const activities = getActivitiesWithUsers().slice(0, 5);

  // Stats & Progress
  const myProgress = getUserGoalProgress(currentUser.id);
  const partnerProgress = getUserGoalProgress(partnerUser.id);
  const myStreak = getUserStreaks(currentUser.id);
  
  const myStats = getUserStats(currentUser.id);
  const partnerStats = getUserStats(partnerUser.id);

  // Joint Daily Goal
  const jointCurrent = myProgress.daily.current + partnerProgress.daily.current;
  const jointTarget = myProgress.daily.target + partnerProgress.daily.target;
  const jointPercent = Math.min(Math.round((jointCurrent / jointTarget) * 100), 100);

  // Pipeline counts
  const pipelineStages = [
    { label: 'Wishlist', count: apps.filter(a => a.status === 'Wishlist').length, color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' },
    { label: 'Applied', count: apps.filter(a => a.status === 'Applied').length, color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
    { label: 'OA', count: apps.filter(a => ['OA Received', 'OA Completed'].includes(a.status)).length, color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
    { label: 'Interview', count: apps.filter(a => a.status.includes('Interview') || ['Recruiter Call', 'Manager Round', 'HR'].includes(a.status)).length, color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
    { label: 'Offer', count: apps.filter(a => ['Offer', 'Accepted'].includes(a.status)).length, color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  ];

  // Action Center items
  const getActionItems = () => {
    const items: {
      id: string;
      appId: string;
      type: 'followup' | 'interview' | 'oa' | 'no_update';
      title: string;
      subtitle: string;
      dateLabel?: string;
      severity: 'high' | 'medium' | 'low';
    }[] = [];

    const todayStr = new Date().toISOString().split('T')[0];

    apps.forEach((app) => {
      // 1. OA Deadlines
      if (app.status === 'OA Received' && app.next_followup) {
        const isOverdue = app.next_followup < todayStr;
        items.push({
          id: `oa-${app.id}`,
          appId: app.id,
          type: 'oa',
          title: `OA Deadline: ${app.company.name}`,
          subtitle: `${app.role}`,
          dateLabel: isOverdue ? 'Overdue!' : `Due ${new Date(app.next_followup).toLocaleDateString()}`,
          severity: isOverdue ? 'high' : 'medium',
        });
      }

      // 2. Upcoming Interviews
      const isInterviewStage = app.status.includes('Interview') || ['Recruiter Call', 'Manager Round', 'HR'].includes(app.status);
      if (isInterviewStage && app.next_followup) {
        items.push({
          id: `int-${app.id}`,
          appId: app.id,
          type: 'interview',
          title: `Interview: ${app.company.name}`,
          subtitle: `${app.role} (${app.status})`,
          dateLabel: new Date(app.next_followup).toLocaleDateString(),
          severity: 'high',
        });
      }

      // 3. Pending Follow-ups
      if (app.next_followup && !isInterviewStage && app.status !== 'OA Received') {
        const isPast = app.next_followup <= todayStr;
        if (isPast) {
          items.push({
            id: `fup-${app.id}`,
            appId: app.id,
            type: 'followup',
            title: `Follow up with ${app.company.name}`,
            subtitle: `${app.role}`,
            dateLabel: 'Needs Follow-up',
            severity: 'medium',
          });
        }
      }

      // 4. Stale applications (no updates in 7 days)
      const lastUpdate = new Date(app.last_updated);
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      if (
        lastUpdate < sevenDaysAgo && 
        ['Applied', 'Preparing'].includes(app.status)
      ) {
        items.push({
          id: `stale-${app.id}`,
          appId: app.id,
          type: 'no_update',
          title: `No updates from ${app.company.name}`,
          subtitle: `Applied ${new Date(app.applied_date).toLocaleDateString()}`,
          dateLabel: 'Stale',
          severity: 'low',
        });
      }
    });

    // Sort by severity (high -> medium -> low)
    return items.sort((a, b) => {
      const weight = { high: 3, medium: 2, low: 1 };
      return weight[b.severity] - weight[a.severity];
    });
  };

  const actionItems = getActionItems().slice(0, 4);

  // Time of day greeting
  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return 'Good Morning';
    if (hrs < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="space-y-6">
      {/* Welcome Card */}
      <div className="bg-gradient-to-tr from-slate-900 via-slate-900 to-indigo-950 border border-slate-900 rounded-3xl p-5 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="flex justify-between items-start">
          <div>
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">{getGreeting()}</span>
            <h2 className="text-xl font-bold text-slate-100 mt-0.5">{currentUser.name} {currentUser.avatar}</h2>
            <p className="text-xs text-slate-400 mt-1">
              {myProgress.daily.percent === 100 
                ? "You've met your daily target! 🏆" 
                : `${myProgress.daily.target - myProgress.daily.current} applications left today.`}
            </p>
          </div>
          {myStreak.current > 0 && (
            <div className="flex flex-col items-center bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-2xl text-center">
              <Flame className="w-5 h-5 text-amber-500 fill-amber-500" />
              <span className="text-xs font-bold text-amber-400 mt-0.5">{myStreak.current} Day</span>
              <span className="text-[8px] text-amber-550 text-amber-500 font-medium uppercase tracking-wider">Streak</span>
            </div>
          )}
        </div>
      </div>

      {/* Team Goal Card */}
      <div className="bg-slate-900/40 border border-slate-900 rounded-3xl p-5 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Target className="w-4.5 h-4.5 text-indigo-400" />
            <h3 className="text-xs font-bold text-slate-200">Joint Daily Target</h3>
          </div>
          <span className="text-xs font-bold text-indigo-400">{jointCurrent} / {jointTarget}</span>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-900">
          <div 
            className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-500"
            style={{ width: `${jointPercent}%` }}
          />
        </div>
        <div className="flex justify-between items-center mt-2">
          <span className="text-[9px] text-slate-500 font-medium">Keep each other consistent</span>
          {jointPercent === 100 && (
            <span className="text-[9px] text-emerald-400 font-bold flex items-center gap-1">
              <CheckCircle className="w-3 h-3" /> Daily Target Secured!
            </span>
          )}
        </div>
      </div>

      {/* Team Progress */}
      <div className="grid grid-cols-2 gap-4">
        {/* My Progress */}
        <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <span className="text-lg">{currentUser.avatar}</span>
              <h4 className="text-xs font-bold text-slate-300">{currentUser.name} (You)</h4>
            </div>
            <div className="space-y-1.5 mt-3">
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-500">Today</span>
                <span className="font-semibold text-slate-300">{myProgress.daily.current} / {myProgress.daily.target}</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-500">This Week</span>
                <span className="font-semibold text-slate-300">{myProgress.weekly.current} / {myProgress.weekly.target}</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-500">Interviews</span>
                <span className="font-semibold text-purple-400">{myStats.interviewsCount}</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-500">Offers</span>
                <span className="font-semibold text-emerald-400">{myStats.offersCount}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Partner Progress */}
        <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <span className="text-lg">{partnerUser.avatar}</span>
              <h4 className="text-xs font-bold text-slate-300">{partnerUser.name}</h4>
            </div>
            <div className="space-y-1.5 mt-3">
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-500">Today</span>
                <span className="font-semibold text-slate-300">{partnerProgress.daily.current} / {partnerProgress.daily.target}</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-500">This Week</span>
                <span className="font-semibold text-slate-300">{partnerProgress.weekly.current} / {partnerProgress.weekly.target}</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-500">Interviews</span>
                <span className="font-semibold text-purple-400">{partnerStats.interviewsCount}</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-500">Offers</span>
                <span className="font-semibold text-emerald-400">{partnerStats.offersCount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Center */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <BellRing className="w-4.5 h-4.5 text-amber-400 animate-pulse" />
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Action Center</h3>
          </div>
          {actionItems.length > 0 && (
            <span className="text-[10px] text-slate-500 font-semibold">{actionItems.length} tasks pending</span>
          )}
        </div>

        <div className="space-y-2">
          {actionItems.length > 0 ? (
            actionItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setSelectedAppId(item.appId)}
                className="w-full flex items-center justify-between p-3.5 bg-slate-900/30 hover:bg-slate-900/60 border border-slate-900 rounded-2xl text-left active:scale-99 transition-all"
              >
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5">
                    {item.severity === 'high' ? (
                      <AlertCircle className="w-4 h-4 text-rose-400" />
                    ) : item.severity === 'medium' ? (
                      <AlertCircle className="w-4 h-4 text-amber-400" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-slate-500" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">{item.title}</h4>
                    <p className="text-[10px] text-slate-500 font-medium mt-0.5">{item.subtitle}</p>
                  </div>
                </div>
                {item.dateLabel && (
                  <span className={`text-[9px] font-bold px-2 py-0.75 rounded-md border ${
                    item.severity === 'high'
                      ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                      : item.severity === 'medium'
                      ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}>
                    {item.dateLabel}
                  </span>
                )}
              </button>
            ))
          ) : (
            <div className="p-6 bg-slate-900/10 border border-slate-900 rounded-2xl text-center">
              <CheckCircle className="w-7 h-7 text-emerald-500 mx-auto mb-2 opacity-80" />
              <p className="text-xs text-slate-400 font-medium">All caught up! No critical tasks.</p>
            </div>
          )}
        </div>
      </div>

      {/* Pipeline Summary */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Workspace Pipeline</h3>
        <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-none snap-x -mx-4 px-4">
          {pipelineStages.map((stage) => (
            <div
              key={stage.label}
              className={`px-4 py-3 rounded-2xl border flex flex-col gap-1 shrink-0 w-24 snap-start ${stage.color}`}
            >
              <span className="text-[10px] font-bold text-slate-400">{stage.label}</span>
              <span className="text-xl font-black">{stage.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Activity Feed */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Recent Activity</h3>
          <span className="text-[10px] text-indigo-400 font-semibold flex items-center gap-0.5">
            View All <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </div>

        <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-4 space-y-4">
          {activities.length > 0 ? (
            activities.map((act) => (
              <div 
                key={act.id} 
                onClick={() => act.application_id && setSelectedAppId(act.application_id)}
                className={`flex gap-3 text-xs leading-normal items-start ${act.application_id ? 'cursor-pointer group' : ''}`}
              >
                <div className="w-7 h-7 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center select-none shrink-0 shadow-sm">
                  {act.user.avatar}
                </div>
                <div className="flex-1">
                  <div className="text-slate-300">
                    <span className="font-bold text-slate-200 group-hover:text-indigo-400 transition-colors">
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
                        <span className="italic text-slate-450 text-slate-400">&ldquo;{act.metadata.commentMessage}&rdquo;</span>
                      </>
                    )}
                    {act.action === 'company_added' && (
                      <>
                        added <span className="font-semibold text-slate-200">{act.metadata.companyName}</span> to the workspace
                      </>
                    )}
                  </div>
                  <span className="block text-[9px] text-slate-500 mt-0.75">
                    {new Date(act.created_at).toLocaleDateString()} at{' '}
                    {new Date(act.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-500 text-center py-4">No recent activity.</p>
          )}
        </div>
      </div>
    </div>
  );
}
