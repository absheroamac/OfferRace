'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer 
} from 'recharts';
import { 
  TrendingUp, Percent, Award, Briefcase, Calendar, 
  BarChart3, Users 
} from 'lucide-react';

export default function AnalyticsPage() {
  const { 
    currentUser, 
    partnerUser, 
    applications, 
    getUserStats, 
    getTeamStats,
    getUserStreaks
  } = useApp();

  const [mounted, setMounted] = useState(false);
  const [filterOwner, setFilterOwner] = useState<'team' | 'me' | 'partner'>('team');

  // Prevent SSR hydration issues with Recharts
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const activeUser = filterOwner === 'me' ? currentUser : filterOwner === 'partner' ? partnerUser : null;
  const stats = activeUser ? getUserStats(activeUser.id) : getTeamStats();
  const streak = activeUser 
    ? getUserStreaks(activeUser.id) 
    : { 
        current: Math.max(getUserStreaks(currentUser.id).current, getUserStreaks(partnerUser.id).current),
        longest: Math.max(getUserStreaks(currentUser.id).longest, getUserStreaks(partnerUser.id).longest)
      };

  // 1. Funnel Calculations
  const getFunnelData = () => {
    const ownerApps = activeUser 
      ? applications.filter(a => a.owner_id === activeUser.id)
      : applications;
    
    const applied = ownerApps.filter(a => !['Wishlist', 'Preparing'].includes(a.status)).length;
    
    const oa = ownerApps.filter(a => 
      ['OA Received', 'OA Completed', 'Recruiter Call', 'Interview 1', 'Interview 2', 'Manager Round', 'HR', 'Offer', 'Accepted'].includes(a.status)
    ).length;

    const interview = ownerApps.filter(a => 
      ['Recruiter Call', 'Interview 1', 'Interview 2', 'Manager Round', 'HR', 'Offer', 'Accepted'].includes(a.status)
    ).length;

    const offer = ownerApps.filter(a => ['Offer', 'Accepted'].includes(a.status)).length;
    const accepted = ownerApps.filter(a => a.status === 'Accepted').length;

    const rate = (num: number, den: number) => {
      if (den === 0) return 0;
      return Math.round((num / den) * 100);
    };

    return [
      { stage: 'Applied', count: applied, conversion: 100 },
      { stage: 'OA', count: oa, conversion: rate(oa, applied) },
      { stage: 'Interview', count: interview, conversion: rate(interview, oa) },
      { stage: 'Offer', count: offer, conversion: rate(offer, interview) },
      { stage: 'Accepted', count: accepted, conversion: rate(accepted, offer) },
    ];
  };

  const funnelData = getFunnelData();

  // 2. Weekly Application Chart Data
  const getWeeklyChartData = () => {
    const ownerApps = activeUser 
      ? applications.filter(a => a.owner_id === activeUser.id && !['Wishlist', 'Preparing'].includes(a.status))
      : applications.filter(a => !['Wishlist', 'Preparing'].includes(a.status));
    
    // Get last 7 days
    const chartData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const count = ownerApps.filter(a => a.applied_date === dateStr).length;
      
      const label = d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' });
      chartData.push({ name: label, Applications: count });
    }
    return chartData;
  };

  const weeklyData = getWeeklyChartData();

  // 3. Status Distribution Data
  const getStatusDistribution = () => {
    const ownerApps = activeUser 
      ? applications.filter(a => a.owner_id === activeUser.id)
      : applications;

    const distribution: { [key: string]: number } = {};
    ownerApps.forEach(a => {
      distribution[a.status] = (distribution[a.status] || 0) + 1;
    });

    return Object.keys(distribution).map(key => ({
      name: key,
      value: distribution[key]
    })).sort((a, b) => b.value - a.value);
  };

  const statusDistribution = getStatusDistribution().slice(0, 5);

  const COLORS = ['#6366f1', '#a855f7', '#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-6">
      {/* Top Owner Filter Toggle */}
      <div className="flex bg-slate-900 border border-slate-850 p-1 rounded-2xl">
        {[
          { id: 'team', label: 'Team Stats', icon: Users },
          { id: 'me', label: currentUser.name, avatar: currentUser.avatar },
          { id: 'partner', label: partnerUser.name, avatar: partnerUser.avatar },
        ].map((tab) => {
          const active = filterOwner === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setFilterOwner(tab.id as 'team' | 'me' | 'partner')}
              className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                active 
                  ? 'bg-slate-800 text-indigo-450 text-indigo-455 text-indigo-400 font-bold shadow-sm' 
                  : 'text-slate-500 hover:text-slate-400'
              }`}
            >
              {tab.avatar ? <span>{tab.avatar}</span> : tab.icon && <tab.icon className="w-4 h-4" />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-4">
        {/* Total Apps */}
        <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-2xl">
          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Briefcase className="w-3.5 h-3.5 text-indigo-400" /> Applications
          </span>
          <p className="text-2xl font-extrabold text-slate-100 mt-1">{stats.totalApplications}</p>
          <span className="text-[9px] text-slate-500 font-medium">Total roles logged</span>
        </div>

        {/* Interview Rate */}
        <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-2xl">
          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Percent className="w-3.5 h-3.5 text-purple-400" /> Interview Rate
          </span>
          <p className="text-2xl font-extrabold text-slate-100 mt-1">{stats.interviewRate}%</p>
          <span className="text-[9px] text-slate-500 font-medium">Applications to interviews</span>
        </div>

        {/* Response Rate */}
        <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-2xl">
          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-blue-400" /> Response Rate
          </span>
          <p className="text-2xl font-extrabold text-slate-100 mt-1">{stats.responseRate}%</p>
          <span className="text-[9px] text-slate-500 font-medium">Any reply post-applied</span>
        </div>

        {/* Streak */}
        <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-2xl">
          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Award className="w-3.5 h-3.5 text-amber-500" /> Active Streak
          </span>
          <p className="text-2xl font-extrabold text-slate-100 mt-1">{streak.current}d</p>
          <span className="text-[9px] text-slate-500 font-medium">Longest: {streak.longest}d</span>
        </div>
      </div>

      {/* Conversion Funnel */}
      <div className="bg-slate-900/30 border border-slate-900 rounded-3xl p-5 backdrop-blur-sm">
        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-5 flex items-center gap-1.5">
          <TrendingUp className="w-4.5 h-4.5 text-indigo-400" /> Funnel Conversion
        </h3>

        {/* Funnel Display */}
        <div className="space-y-3.5">
          {funnelData.map((item, index) => {
            const nextItem = funnelData[index + 1];
            const dropRate = nextItem && item.count > 0 ? Math.round((nextItem.count / item.count) * 100) : null;
            
            // Width decreases for each level of the funnel
            const widths = ['w-full', 'w-[90%]', 'w-[80%]', 'w-[70%]', 'w-[60%]'];
            const bgGradients = [
              'from-indigo-600 to-indigo-700',
              'from-indigo-500 to-indigo-600',
              'from-purple-500 to-purple-650 text-white',
              'from-violet-500 to-violet-650',
              'from-emerald-500 to-emerald-600'
            ];

            return (
              <div key={item.stage} className="flex flex-col items-center">
                {/* Funnel Bar */}
                <div className={`flex items-center justify-between px-4 py-2 bg-gradient-to-r ${bgGradients[index]} rounded-xl shadow-lg ${widths[index]} text-xs font-semibold text-white`}>
                  <span>{item.stage}</span>
                  <div className="flex items-center gap-3">
                    <span className="opacity-80">{item.count} roles</span>
                    {index > 0 && <span className="bg-white/15 px-1.5 py-0.5 rounded text-[9px] font-black">{item.conversion}%</span>}
                  </div>
                </div>

                {/* Funnel Connection Arrow (Drop Rate) */}
                {dropRate !== null && (
                  <div className="flex flex-col items-center my-0.75 text-[9px] font-bold text-slate-500">
                    <div className="h-2.5 w-0.5 bg-slate-800" />
                    <span className="bg-slate-950 border border-slate-900 px-1.5 py-0.25 rounded-md">
                      {dropRate}% pass rate
                    </span>
                    <div className="h-2.5 w-0.5 bg-slate-800" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Applications Over Time (Recharts) */}
      <div className="bg-slate-900/30 border border-slate-900 rounded-3xl p-5 backdrop-blur-sm">
        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-4 flex items-center gap-1.5">
          <Calendar className="w-4.5 h-4.5 text-indigo-400" /> Daily Applications
        </h3>

        <div className="h-44 w-full">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <XAxis 
                  dataKey="name" 
                  stroke="#475569" 
                  fontSize={9} 
                  tickLine={false}
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#475569" 
                  fontSize={9} 
                  tickLine={false}
                  axisLine={false} 
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{ 
                    backgroundColor: '#0f172a', 
                    borderColor: '#1e293b', 
                    borderRadius: '12px',
                    fontSize: '11px',
                    color: '#f8fafc'
                  }}
                  cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }}
                />
                <Bar 
                  dataKey="Applications" 
                  fill="url(#colorApps)" 
                  radius={[6, 6, 0, 0]} 
                >
                  <defs>
                    <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#818cf8" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full flex items-center justify-center text-slate-500 text-xs">
              Loading chart...
            </div>
          )}
        </div>
      </div>

      {/* Top Status Distributions */}
      <div className="bg-slate-900/30 border border-slate-900 rounded-3xl p-5 backdrop-blur-sm">
        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-4 flex items-center gap-1.5">
          <BarChart3 className="w-4.5 h-4.5 text-indigo-400" /> Status Distribution
        </h3>

        <div className="space-y-3.5">
          {statusDistribution.length > 0 ? (
            statusDistribution.map((item, index) => {
              const maxVal = Math.max(...statusDistribution.map(d => d.value));
              const percent = maxVal > 0 ? Math.round((item.value / maxVal) * 100) : 0;
              const barColor = COLORS[index % COLORS.length];

              return (
                <div key={item.name} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-300">{item.name}</span>
                    <span className="font-bold text-slate-450 text-slate-400">{item.value} roles</span>
                  </div>
                  <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-900">
                    <div 
                      className="h-full rounded-full transition-all duration-500"
                      style={{ 
                        width: `${percent}%`,
                        backgroundColor: barColor
                      }}
                    />
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-xs text-slate-500 text-center py-4">No data available.</p>
          )}
        </div>
      </div>
    </div>
  );
}
