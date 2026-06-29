'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Building2, Globe, MapPin, Briefcase, Users, 
  ChevronRight, ArrowUpRight, FileText, Check, Edit3 
} from 'lucide-react';
import { Drawer } from '@/components/ui/drawer';


export default function CompaniesPage() {
  const { companies, applications, getApplicationsWithDetails, updateCompany, users } = useApp();
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [companyNotes, setCompanyNotes] = useState('');

  const activeCompany = companies.find((c) => c.id === selectedCompanyId);
  const companyApps = activeCompany
    ? getApplicationsWithDetails().filter((app) => app.company_id === activeCompany.id)
    : [];

  // Determine who has applied to this company
  const getApplicants = () => {
    const applicantIds = Array.from(new Set(companyApps.map((app) => app.owner_id)));
    return users.filter((u) => applicantIds.includes(u.id));
  };

  const handleOpenCompany = (companyId: string) => {
    const comp = companies.find((c) => c.id === companyId);
    if (comp) {
      setCompanyNotes(comp.notes || '');
    }
    setSelectedCompanyId(companyId);
    setIsEditingNotes(false);
  };

  const handleSaveNotes = () => {
    if (!activeCompany) return;
    updateCompany(activeCompany.id, { notes: companyNotes });
    setIsEditingNotes(false);
  };

  const applicants = getApplicants();

  return (
    <div className="space-y-4">
      {/* Page Description Header */}
      <div className="flex flex-col gap-1 px-1">
        <h2 className="text-sm font-bold text-slate-450 text-slate-400 uppercase tracking-wider">Company Directory</h2>
        <span className="text-[10px] text-slate-500 font-medium">Track notes and roles for each company in one place.</span>
      </div>

      {/* Companies List */}
      <div className="space-y-2.5">
        {companies.length > 0 ? (
          companies.map((company) => {
            const appCount = applications.filter((a) => a.company_id === company.id).length;
            return (
              <button
                key={company.id}
                onClick={() => handleOpenCompany(company.id)}
                className="w-full p-4 bg-slate-900/30 hover:bg-slate-900/60 border border-slate-900 rounded-2xl flex items-center justify-between text-left active:scale-99 transition-all group"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-400 group-hover:text-indigo-400 transition-colors shrink-0">
                    <Building2 className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-100 group-hover:text-indigo-400 transition-colors leading-tight">
                      {company.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1.5 text-[9px] text-slate-500 font-medium">
                      {company.industry && <span>{company.industry}</span>}
                      {company.location && (
                        <>
                          <span>•</span>
                          <span className="flex items-center gap-0.5">
                            <MapPin className="w-2.5 h-2.5" /> {company.location.split(',')[0]}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-extrabold px-2 py-0.75 bg-slate-950 border border-slate-850 text-slate-450 text-slate-400 rounded-md">
                    {appCount} {appCount === 1 ? 'Role' : 'Roles'}
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-650 text-slate-500" />
                </div>
              </button>
            );
          })
        ) : (
          <div className="p-12 border border-dashed border-slate-850 rounded-3xl text-center">
            <Building2 className="w-8 h-8 text-slate-700 mx-auto mb-2" />
            <p className="text-xs text-slate-500">No companies logged yet. Add applications to populate!</p>
          </div>
        )}
      </div>

      {/* Company Details Bottom Drawer */}
      <Drawer
        isOpen={!!selectedCompanyId}
        onClose={() => setSelectedCompanyId(null)}
        title={activeCompany?.name || 'Company Details'}
      >
        {activeCompany && (
          <div className="space-y-6 mt-2">
            {/* Metadata Badges */}
            <div className="flex flex-wrap gap-2 text-xs">
              {activeCompany.website && (
                <a
                  href={`https://${activeCompany.website}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-950 border border-slate-850 text-indigo-400 hover:bg-slate-900 transition-colors rounded-xl font-semibold"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>{activeCompany.website}</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              )}
              {activeCompany.industry && (
                <span className="px-3 py-1.5 bg-slate-950 border border-slate-850 text-slate-400 rounded-xl font-medium">
                  {activeCompany.industry}
                </span>
              )}
              {activeCompany.location && (
                <span className="px-3 py-1.5 bg-slate-950 border border-slate-850 text-slate-400 rounded-xl font-medium flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-555 text-slate-500" />
                  {activeCompany.location}
                </span>
              )}
            </div>

            {/* Applicants Info */}
            <div className="space-y-2">
              <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <Users className="w-3.5 h-3.5" /> Team Members Applied
              </span>
              <div className="flex gap-2">
                {applicants.length > 0 ? (
                  applicants.map((app) => (
                    <div
                      key={app.id}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-950 border border-slate-900 rounded-2xl text-xs font-semibold text-slate-300"
                    >
                      <span>{app.avatar}</span>
                      <span>{app.name}</span>
                    </div>
                  ))
                ) : (
                  <span className="text-xs text-slate-500 italic">No applications recorded</span>
                )}
              </div>
            </div>

            {/* Shared Company Notes */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" /> Shared Notes
                </span>
                {!isEditingNotes ? (
                  <button
                    onClick={() => setIsEditingNotes(true)}
                    className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                  >
                    <Edit3 className="w-3 h-3" /> Edit Notes
                  </button>
                ) : (
                  <button
                    onClick={handleSaveNotes}
                    className="text-[10px] font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                  >
                    <Check className="w-3 h-3" /> Save
                  </button>
                )}
              </div>

              {isEditingNotes ? (
                <textarea
                  value={companyNotes}
                  onChange={(e) => setCompanyNotes(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-2xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500 resize-none"
                  placeholder="Add interview tips, recruiter contacts, or referral details for this company..."
                />
              ) : (
                <div className="p-4 bg-slate-950 border border-slate-900 rounded-2xl min-h-20 text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {activeCompany.notes || (
                    <span className="text-slate-650 text-slate-500 italic">
                      No notes saved. Add shared notes about salaries, interview rounds, or networking details.
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Application List at this Company */}
            <div className="space-y-2.5">
              <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5" /> Applications ({companyApps.length})
              </span>
              
              <div className="space-y-2">
                {companyApps.map((app) => (
                  <div
                    key={app.id}
                    className="p-3 bg-slate-950 border border-slate-900 rounded-xl flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span>{app.owner.avatar}</span>
                      <div>
                        <h4 className="font-bold text-slate-200">{app.role}</h4>
                        <span className="text-[9px] text-slate-500 font-medium">
                          Applied {new Date(app.applied_date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <span className="font-semibold text-indigo-400 bg-indigo-500/5 px-2 py-0.75 rounded border border-indigo-500/10 text-[10px]">
                      {app.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
