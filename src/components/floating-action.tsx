'use client';

import React, { useState } from 'react';
import { Plus, Building2, Briefcase, Calendar, ChevronDown, ChevronUp, MapPin, DollarSign, Link2, FileText, LayoutTemplate, AlertCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Drawer } from './ui/drawer';
import { ApplicationStatus, ApplicationPriority } from '@/lib/db/types';

export const FloatingAction: React.FC = () => {
  const { addApplication, companies } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  
  // Form State
  const [companyName, setCompanyName] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState<ApplicationStatus>('Applied');
  const [appliedDate, setAppliedDate] = useState(new Date().toISOString().split('T')[0]);
  const [priority, setPriority] = useState<ApplicationPriority>('Medium');
  
  // Optional Fields Toggle
  const [showOptional, setShowOptional] = useState(false);
  const [location, setLocation] = useState('');
  const [salary, setSalary] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  const [resumeVersion, setResumeVersion] = useState('');
  const [portfolioVersion, setPortfolioVersion] = useState('');
  const [notes, setNotes] = useState('');
  const [nextFollowup, setNextFollowup] = useState('');

  // Auto-suggest state
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [error, setError] = useState('');

  const handleCompanyChange = (val: string) => {
    setCompanyName(val);
    if (val.trim() === '') {
      setSuggestions([]);
      return;
    }
    const filtered = companies
      .filter((c) => c.name.toLowerCase().includes(val.toLowerCase()))
      .map((c) => c.name)
      .slice(0, 3);
    setSuggestions(filtered);
  };

  const handleSelectSuggestion = (name: string) => {
    setCompanyName(name);
    setSuggestions([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !role.trim()) {
      setError('Company name and role are required.');
      return;
    }

    addApplication(
      {
        role: role.trim(),
        location: location.trim() || undefined,
        salary: salary.trim() || undefined,
        job_url: jobUrl.trim() || undefined,
        resume_version: resumeVersion.trim() || undefined,
        portfolio_version: portfolioVersion.trim() || undefined,
        status,
        priority,
        notes: notes.trim() || undefined,
        applied_date: appliedDate,
        next_followup: nextFollowup || undefined,
      },
      companyName.trim()
    );

    // Reset Form
    setCompanyName('');
    setRole('');
    setStatus('Applied');
    setAppliedDate(new Date().toISOString().split('T')[0]);
    setPriority('Medium');
    setLocation('');
    setSalary('');
    setJobUrl('');
    setResumeVersion('');
    setPortfolioVersion('');
    setNotes('');
    setNextFollowup('');
    setShowOptional(false);
    setError('');
    
    // Close Drawer
    setIsOpen(false);
  };

  const statuses: ApplicationStatus[] = [
    'Wishlist', 'Preparing', 'Applied', 'OA Received', 'OA Completed', 
    'Recruiter Call', 'Interview 1', 'Interview 2', 'Manager Round', 
    'HR', 'Offer', 'Accepted', 'Rejected', 'Ghosted'
  ];

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-14 h-14 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-500 text-white flex items-center justify-center shadow-[0_8px_30px_rgb(99,102,241,0.4)] border border-indigo-400/20 active:scale-95 transition-all duration-300 group"
        aria-label="Quick Add Job Application"
      >
        <Plus className="w-8 h-8 group-hover:rotate-90 transition-transform duration-300" />
      </button>

      {/* Quick Add Bottom Drawer */}
      <Drawer
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false);
          setError('');
        }}
        title="Quick Add Application"
      >
        <form onSubmit={handleSubmit} className="space-y-4.5 mt-2">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-2 text-red-400 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Company Name */}
          <div className="relative">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Company Name *</label>
            <div className="relative">
              <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
              <input
                type="text"
                placeholder="Google, Adobe, Stripe..."
                value={companyName}
                onChange={(e) => handleCompanyChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 text-sm"
                required
              />
            </div>
            {/* Auto suggestions */}
            {suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-slate-950 border border-slate-800 rounded-xl shadow-2xl overflow-hidden z-20">
                {suggestions.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => handleSelectSuggestion(name)}
                    className="w-full text-left px-4 py-2 text-xs text-slate-300 hover:bg-slate-900 transition-colors border-b border-slate-900 last:border-0"
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Role / Position */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Role / Title *</label>
            <div className="relative">
              <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
              <input
                type="text"
                placeholder="Software Engineer, Product Designer..."
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 text-sm"
                required
              />
            </div>
          </div>

          {/* Status Grid (Two rows of horizontal scrolling or grid) */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Status</label>
            <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-none snap-x -mx-1 px-1">
              {statuses.slice(0, 7).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 snap-start border transition-all ${
                    status === s
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-300'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-none snap-x -mx-1 px-1">
              {statuses.slice(7).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 snap-start border transition-all ${
                    status === s
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-300'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Two Column Layout: Applied Date & Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Applied Date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500 pointer-events-none" />
                <input
                  type="date"
                  value={appliedDate}
                  onChange={(e) => setAppliedDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-indigo-500 text-sm [color-scheme:dark]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Priority</label>
              <div className="flex bg-slate-950 border border-slate-800 rounded-xl p-0.5">
                {(['Low', 'Medium', 'High'] as ApplicationPriority[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      priority === p
                        ? p === 'High'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : p === 'Medium'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-slate-800 text-slate-300 border border-slate-700'
                        : 'text-slate-500 border border-transparent hover:text-slate-400'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Toggle Optional Fields */}
          <button
            type="button"
            onClick={() => setShowOptional(!showOptional)}
            className="flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors pt-1"
          >
            {showOptional ? (
              <>
                <ChevronUp className="w-4 h-4" /> Hide Additional Details
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" /> Add More Details (Salary, URL, Resume, Notes...)
              </>
            )}
          </button>

          {/* Optional Fields Container */}
          {showOptional && (
            <div className="space-y-4.5 pt-2 border-t border-slate-800/60 animate-fadeIn">
              {/* Location & Salary */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
                    <input
                      type="text"
                      placeholder="e.g. San Jose, CA"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder:text-slate-700 focus:outline-none focus:border-indigo-500 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Salary Range</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
                    <input
                      type="text"
                      placeholder="e.g. $150k - $180k"
                      value={salary}
                      onChange={(e) => setSalary(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder:text-slate-700 focus:outline-none focus:border-indigo-500 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Job URL */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Job URL</label>
                <div className="relative">
                  <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
                  <input
                    type="url"
                    placeholder="https://company.com/jobs/123"
                    value={jobUrl}
                    onChange={(e) => setJobUrl(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder:text-slate-700 focus:outline-none focus:border-indigo-500 text-sm"
                  />
                </div>
              </div>

              {/* Resume & Portfolio Version */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Resume Version</label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
                    <input
                      type="text"
                      placeholder="v4-senior-frontend"
                      value={resumeVersion}
                      onChange={(e) => setResumeVersion(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder:text-slate-700 focus:outline-none focus:border-indigo-500 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Portfolio Version</label>
                  <div className="relative">
                    <LayoutTemplate className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
                    <input
                      type="text"
                      placeholder="v2-interactive"
                      value={portfolioVersion}
                      onChange={(e) => setPortfolioVersion(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder:text-slate-700 focus:outline-none focus:border-indigo-500 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Next Follow-up Reminder */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Next Follow-up Reminder</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500 pointer-events-none" />
                  <input
                    type="date"
                    value={nextFollowup}
                    onChange={(e) => setNextFollowup(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-indigo-500 text-sm [color-scheme:dark]"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Notes</label>
                <textarea
                  placeholder="Hiring manager details, referral contacts, prep strategy..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder:text-slate-700 focus:outline-none focus:border-indigo-500 text-sm resize-none"
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3 mt-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-98 transition-all font-semibold text-white shadow-lg shadow-indigo-600/20 text-sm flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" /> Add Application
          </button>
        </form>
      </Drawer>
    </>
  );
};
