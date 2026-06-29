'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock 
} from 'lucide-react';

export default function CalendarPage() {
  const { getApplicationsWithDetails, setSelectedAppId } = useApp();
  const apps = getApplicationsWithDetails();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(new Date().toISOString().split('T')[0]);

  // Generate days in the current month
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    const days: Date[] = [];
    
    // Fill in days from previous month to align with weekday
    const firstDayIndex = firstDay.getDay(); // 0 is Sunday
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      days.push(new Date(year, month, -i));
    }
    
    // Current month days
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }
    
    // Fill in days from next month to complete the grid (multiples of 7)
    const totalSlots = 42; // 6 rows of 7
    const remainingSlots = totalSlots - days.length;
    for (let i = 1; i <= remainingSlots; i++) {
      days.push(new Date(year, month + 1, i));
    }
    
    return days;
  };

  const days = getDaysInMonth(currentDate);

  // Get events (Interviews, OAs, Follow-ups) from applications
  const getEventsForDate = (dateStr: string) => {
    const events: {
      appId: string;
      companyName: string;
      role: string;
      type: 'interview' | 'oa' | 'followup';
      title: string;
      status: string;
      ownerAvatar: string;
    }[] = [];

    apps.forEach((app) => {
      // 1. Interviews or general follow-up dates
      const isInterview = app.status.includes('Interview') || ['Recruiter Call', 'Manager Round', 'HR'].includes(app.status);
      
      if (app.next_followup === dateStr) {
        if (isInterview) {
          events.push({
            appId: app.id,
            companyName: app.company.name,
            role: app.role,
            type: 'interview',
            title: `${app.status} Interview`,
            status: app.status,
            ownerAvatar: app.owner.avatar,
          });
        } else if (app.status === 'OA Received') {
          events.push({
            appId: app.id,
            companyName: app.company.name,
            role: app.role,
            type: 'oa',
            title: `OA Deadline`,
            status: app.status,
            ownerAvatar: app.owner.avatar,
          });
        } else {
          events.push({
            appId: app.id,
            companyName: app.company.name,
            role: app.role,
            type: 'followup',
            title: `Follow-up Reminder`,
            status: app.status,
            ownerAvatar: app.owner.avatar,
          });
        }
      }
    });

    return events;
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const formatMonthYear = (date: Date) => {
    return date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  };

  const selectedDateEvents = getEventsForDate(selectedDateStr);
  const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  return (
    <div className="space-y-5">
      {/* Calendar Card */}
      <div className="bg-slate-900/30 border border-slate-900 rounded-3xl p-4 backdrop-blur-sm">
        {/* Month Navigation */}
        <div className="flex items-center justify-between mb-4 px-1">
          <h3 className="text-sm font-bold text-slate-200">{formatMonthYear(currentDate)}</h3>
          <div className="flex bg-slate-950 border border-slate-850 rounded-xl p-0.5">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-1 text-center mb-2">
          {weekDays.map((wd, i) => (
            <span key={i} className="text-[10px] font-bold text-slate-650 text-slate-500 uppercase tracking-wider">
              {wd}
            </span>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((day, index) => {
            const dayStr = day.toISOString().split('T')[0];
            const isSelected = selectedDateStr === dayStr;
            const isCurrentMonth = day.getMonth() === currentDate.getMonth();
            const events = getEventsForDate(dayStr);
            const isToday = new Date().toISOString().split('T')[0] === dayStr;

            return (
              <button
                key={index}
                onClick={() => setSelectedDateStr(dayStr)}
                className={`aspect-square rounded-xl flex flex-col items-center justify-between p-1 border relative transition-all active:scale-90 ${
                  isSelected
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/10'
                    : isToday
                    ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400 font-bold'
                    : isCurrentMonth
                    ? 'bg-slate-950/40 border-slate-900 text-slate-300 hover:border-slate-800'
                    : 'bg-slate-950/10 border-transparent text-slate-700'
                }`}
              >
                {/* Day number */}
                <span className="text-xs font-semibold">{day.getDate()}</span>

                {/* Event Dots */}
                <div className="flex gap-0.5 justify-center w-full min-h-1.5">
                  {events.slice(0, 3).map((ev, i) => (
                    <span
                      key={i}
                      className={`w-1 h-1 rounded-full ${
                        ev.type === 'interview'
                          ? 'bg-purple-400'
                          : ev.type === 'oa'
                          ? 'bg-amber-400'
                          : 'bg-blue-400'
                      }`}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Agenda */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider px-1">
          Agenda – {new Date(selectedDateStr).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
        </h3>

        <div className="space-y-2">
          {selectedDateEvents.length > 0 ? (
            selectedDateEvents.map((ev, index) => (
              <button
                key={index}
                onClick={() => setSelectedAppId(ev.appId)}
                className="w-full flex items-center justify-between p-4 bg-slate-900/30 hover:bg-slate-900/60 border border-slate-900 rounded-2xl text-left active:scale-99 transition-all"
              >
                <div className="flex items-start gap-3">
                  <span className="text-lg mt-0.5">{ev.ownerAvatar}</span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-100">{ev.companyName}</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5 font-medium">{ev.role}</p>
                    
                    {/* Badge */}
                    <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-md mt-2 border.5 ${
                      ev.type === 'interview'
                        ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                        : ev.type === 'oa'
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                    }`}>
                      <Clock className="w-2.5 h-2.5" />
                      {ev.title}
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-650 text-slate-500" />
              </button>
            ))
          ) : (
            <div className="p-6 bg-slate-900/10 border border-slate-900 rounded-2xl text-center">
              <CalendarIcon className="w-7 h-7 text-slate-700 mx-auto mb-2" />
              <p className="text-xs text-slate-500 font-medium">No events scheduled for this day.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
