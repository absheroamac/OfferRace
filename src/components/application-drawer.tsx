'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Drawer } from './ui/drawer';
import { 
  Briefcase, MapPin, DollarSign, Link2, FileText, 
  LayoutTemplate, MessageSquare, History, Edit3, Check, Trash2, Clock 
} from 'lucide-react';
import { ApplicationStatus, ApplicationPriority } from '@/lib/db/types';

interface ApplicationDrawerProps {
  applicationId: string | null;
  onClose: () => void;
}

export const ApplicationDrawer: React.FC<ApplicationDrawerProps> = ({
  applicationId,
  onClose,
}) => {
  const { 
    getApplicationDetails, 
    getApplicationComments, 
    getActivitiesWithUsers, 
    updateApplication, 
    deleteApplication, 
    addComment,
    currentUser 
  } = useApp();

  const [activeTab, setActiveTab] = useState<'general' | 'timeline' | 'comments'>('general');
  const [isEditing, setIsEditing] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');

  // Edit form states
  const [role, setRole] = useState('');
  const [location, setLocation] = useState('');
  const [salary, setSalary] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  const [resumeVersion, setResumeVersion] = useState('');
  const [portfolioVersion, setPortfolioVersion] = useState('');
  const [notes, setNotes] = useState('');
  const [nextFollowup, setNextFollowup] = useState('');
  const [priority, setPriority] = useState<ApplicationPriority>('Medium');

  const appDetails = applicationId ? getApplicationDetails(applicationId) : undefined;
  const commentsList = applicationId ? getApplicationComments(applicationId) : [];
  const appActivities = getActivitiesWithUsers().filter((act) => act.application_id === applicationId);

  // Form state initialized explicitly when clicking the Edit button to avoid useEffect warnings.

  if (!appDetails) return null;

  const handleSave = () => {
    if (!role.trim()) return;
    updateApplication(appDetails.id, {
      role: role.trim(),
      location: location.trim() || undefined,
      salary: salary.trim() || undefined,
      job_url: jobUrl.trim() || undefined,
      resume_version: resumeVersion.trim() || undefined,
      portfolio_version: portfolioVersion.trim() || undefined,
      notes: notes.trim() || undefined,
      next_followup: nextFollowup || undefined,
      priority,
    });
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete the application for ${appDetails.role} at ${appDetails.company.name}?`)) {
      deleteApplication(appDetails.id);
      onClose();
    }
  };

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    addComment(appDetails.id, newCommentText.trim());
    setNewCommentText('');
  };

  const handleStatusChange = (newStatus: ApplicationStatus) => {
    updateApplication(appDetails.id, { status: newStatus });
  };

  const statuses: ApplicationStatus[] = [
    'Wishlist', 'Preparing', 'Applied', 'OA Received', 'OA Completed', 
    'Recruiter Call', 'Interview 1', 'Interview 2', 'Manager Round', 
    'HR', 'Offer', 'Accepted', 'Rejected', 'Ghosted'
  ];

  // Unused status color helper removed.

  return (
    <Drawer
      isOpen={!!applicationId}
      onClose={onClose}
      title={`${appDetails.company.name}`}
    >
      {/* App Quick Header */}
      <div className="flex items-start justify-between mt-1 mb-4">
        <div>
          <h4 className="text-sm font-semibold text-slate-300 leading-tight">
            {appDetails.role}
          </h4>
          <span className="text-[11px] text-slate-500 font-medium">
            Added by {appDetails.owner.name} • {new Date(appDetails.created_at).toLocaleDateString()}
          </span>
        </div>

        {/* Edit / Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {!isEditing ? (
            <button
              onClick={() => {
                if (appDetails) {
                  setRole(appDetails.role || '');
                  setLocation(appDetails.location || '');
                  setSalary(appDetails.salary || '');
                  setJobUrl(appDetails.job_url || '');
                  setResumeVersion(appDetails.resume_version || '');
                  setPortfolioVersion(appDetails.portfolio_version || '');
                  setNotes(appDetails.notes || '');
                  setNextFollowup(appDetails.next_followup || '');
                  setPriority(appDetails.priority || 'Medium');
                }
                setIsEditing(true);
              }}
              className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-indigo-400 hover:bg-slate-900 transition-colors"
            >
              <Edit3 className="w-4 h-4" />
            </button>
          ) : (
            <>
              <button
                onClick={handleSave}
                className="p-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 transition-colors"
              >
                <Check className="w-4 h-4" />
              </button>
              <button
                onClick={handleDelete}
                className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Status Selector */}
      <div className="mb-6">
        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Workflow Status</label>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none snap-x -mx-6 px-6">
          {statuses.map((s) => {
            const active = appDetails.status === s;
            return (
              <button
                key={s}
                onClick={() => handleStatusChange(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 snap-start border transition-all ${
                  active
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-300'
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 mb-5">
        {[
          { id: 'general', label: 'Details', icon: Briefcase },
          { id: 'timeline', label: 'Timeline', icon: History },
          { id: 'comments', label: `Comments (${commentsList.length})`, icon: MessageSquare },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as 'general' | 'timeline' | 'comments')}
              className={`flex-1 pb-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-all ${
                active
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-400'
              }`}
            >
              <Icon className="w-3.75 h-3.75" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="space-y-4">
        {activeTab === 'general' && (
          <div className="space-y-4">
            {isEditing ? (
              // Edit Form
              <div className="space-y-4.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Role Title</label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Location</label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Salary</label>
                    <input
                      type="text"
                      value={salary}
                      onChange={(e) => setSalary(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Job URL</label>
                  <input
                    type="text"
                    value={jobUrl}
                    onChange={(e) => setJobUrl(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Resume Version</label>
                    <input
                      type="text"
                      value={resumeVersion}
                      onChange={(e) => setResumeVersion(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Portfolio Version</label>
                    <input
                      type="text"
                      value={portfolioVersion}
                      onChange={(e) => setPortfolioVersion(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Priority</label>
                    <div className="flex bg-slate-950 border border-slate-800 rounded-xl p-0.5">
                      {(['Low', 'Medium', 'High'] as ApplicationPriority[]).map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPriority(p)}
                          className={`flex-1 py-1 text-xs font-semibold rounded-lg transition-all ${
                            priority === p
                              ? 'bg-indigo-600 text-white'
                              : 'text-slate-500'
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Follow-up Date</label>
                    <input
                      type="date"
                      value={nextFollowup}
                      onChange={(e) => setNextFollowup(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-indigo-500 [color-scheme:dark]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Notes</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-indigo-500 resize-none"
                  />
                </div>
              </div>
            ) : (
              // View Details
              <div className="space-y-4.5">
                {/* Specs Grid */}
                <div className="grid grid-cols-2 gap-4 bg-slate-950 border border-slate-900 rounded-2xl p-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-indigo-400" /> Location
                    </span>
                    <p className="text-xs text-slate-300 font-medium">{appDetails.location || 'Not Specified'}</p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <DollarSign className="w-3 h-3 text-indigo-400" /> Salary Range
                    </span>
                    <p className="text-xs text-slate-300 font-medium">{appDetails.salary || 'Not Specified'}</p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <FileText className="w-3 h-3 text-indigo-400" /> Resume Version
                    </span>
                    <p className="text-xs text-slate-300 font-medium">{appDetails.resume_version || 'Not Specified'}</p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <LayoutTemplate className="w-3 h-3 text-indigo-400" /> Portfolio Version
                    </span>
                    <p className="text-xs text-slate-300 font-medium">{appDetails.portfolio_version || 'Not Specified'}</p>
                  </div>
                </div>

                {/* Job Link */}
                {appDetails.job_url && (
                  <a
                    href={appDetails.job_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3.5 bg-indigo-950/20 border border-indigo-900/30 text-indigo-400 hover:bg-indigo-950/40 active:scale-98 transition-all rounded-xl text-xs font-semibold"
                  >
                    <span className="flex items-center gap-2">
                      <Link2 className="w-4 h-4" /> Go to Job Posting
                    </span>
                    <span>↗</span>
                  </a>
                )}

                {/* Next Follow-up Reminder */}
                {appDetails.next_followup && (
                  <div className="flex items-center gap-3 p-3.5 bg-amber-500/5 border border-amber-500/10 text-amber-400 rounded-xl text-xs">
                    <Clock className="w-4.5 h-4.5 shrink-0" />
                    <div>
                      <span className="font-bold block uppercase text-[9px] tracking-wider text-slate-500 mb-0.5">Next Follow-up Reminder</span>
                      <span className="font-semibold text-slate-300">
                        {new Date(appDetails.next_followup).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                      </span>
                    </div>
                  </div>
                )}

                {/* Notes */}
                <div className="space-y-1.5">
                  <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Notes</span>
                  <div className="p-4 bg-slate-950 border border-slate-900 rounded-2xl min-h-20 text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {appDetails.notes || (
                      <span className="text-slate-600 italic">No notes added. Tap the edit icon above to write notes.</span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'timeline' && (
          <div className="space-y-4 pt-1">
            {appActivities.length > 0 ? (
              <div className="relative border-l border-slate-850 pl-4.5 ml-2.5 space-y-5">
                {appActivities.map((act) => (
                  <div key={act.id} className="relative text-xs">
                    {/* Circle marker */}
                    <div className="absolute -left-[24.5px] top-1 w-2.5 h-2.5 rounded-full bg-indigo-500 ring-4 ring-slate-900" />
                    
                    <div>
                      <span className="font-semibold text-slate-200">{act.user.name}</span>{' '}
                      <span className="text-slate-400">
                        {act.action === 'applied' && 'created this application'}
                        {act.action === 'status_change' && (
                          <>
                            moved status from <span className="text-slate-500 line-through">{act.metadata.oldStatus}</span> to{' '}
                            <span className="font-semibold text-indigo-400">{act.metadata.newStatus}</span>
                          </>
                        )}
                        {act.action === 'comment' && 'added a comment'}
                        {act.action === 'interview_scheduled' && (
                          <>
                            scheduled an interview: <span className="font-semibold text-indigo-400">{act.metadata.newStatus}</span>
                          </>
                        )}
                      </span>
                      <span className="block text-[10px] text-slate-500 mt-1">
                        {new Date(act.created_at).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 text-center py-6">No timeline events recorded.</p>
            )}
          </div>
        )}

        {activeTab === 'comments' && (
          <div className="flex flex-col h-[350px] bg-slate-950/50 border border-slate-900 rounded-2xl overflow-hidden">
            {/* Comments List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {commentsList.length > 0 ? (
                commentsList.map((comm) => {
                  const isSelf = comm.user_id === currentUser.id;
                  return (
                    <div
                      key={comm.id}
                      className={`flex gap-2 max-w-[85%] ${isSelf ? 'ml-auto flex-row-reverse' : ''}`}
                    >
                      {/* Avatar */}
                      <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-xs shrink-0 select-none shadow-sm">
                        {comm.user.avatar}
                      </div>

                      {/* Bubble */}
                      <div>
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="text-[10px] font-bold text-slate-400">{comm.user.name}</span>
                          <span className="text-[9px] text-slate-600">
                            {new Date(comm.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <div
                          className={`p-2.5 rounded-2xl text-xs leading-relaxed ${
                            isSelf
                              ? 'bg-indigo-600 text-white rounded-tr-none'
                              : 'bg-slate-900 text-slate-300 rounded-tl-none border border-slate-850'
                          }`}
                        >
                          {comm.message}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-4">
                  <MessageSquare className="w-8 h-8 text-slate-700 mb-2" />
                  <p className="text-xs text-slate-500">No comments yet. Support your partner!</p>
                </div>
              )}
            </div>

            {/* Comment Input */}
            <form onSubmit={handleSendComment} className="p-3 bg-slate-900 border-t border-slate-850 flex gap-2">
              <input
                type="text"
                placeholder={`Reply as ${currentUser.name}...`}
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all active:scale-95 shrink-0"
              >
                Send
              </button>
            </form>
          </div>
        )}
      </div>
    </Drawer>
  );
};
