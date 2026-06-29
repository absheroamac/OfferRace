'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  Company,
  Application,
  ApplicationWithDetails,
  Activity,
  ActivityWithUser,
  Comment,
  CommentWithUser,
  ApplicationStatus,
  WorkspaceStats,
} from '@/lib/db/types';
import {
  mockUsers,
  mockCompanies,
  mockApplications,
  mockActivities,
  mockComments,
  USER_ABSHER_ID,
  USER_GRISHMA_ID,
} from '@/lib/db/mockData';

interface AppContextType {
  users: User[];
  companies: Company[];
  applications: Application[];
  activities: Activity[];
  comments: Comment[];
  currentUser: User;
  partnerUser: User;
  loading: boolean;
  selectedAppId: string | null;
  setSelectedAppId: (id: string | null) => void;
  
  // Actions
  toggleUser: () => void;
  setCurrentUserById: (id: string) => void;
  addApplication: (
    appData: Omit<Application, 'id' | 'owner_id' | 'company_id' | 'created_at' | 'last_updated'>,
    companyName: string,
    companyDetails?: { website?: string; industry?: string; location?: string }
  ) => Application;
  updateApplicationStatus: (id: string, status: ApplicationStatus) => void;
  updateApplication: (id: string, updates: Partial<Application>) => void;
  deleteApplication: (id: string) => void;
  addComment: (applicationId: string, message: string) => void;
  addCompany: (companyData: Omit<Company, 'id' | 'created_at'>) => Company;
  updateCompany: (id: string, updates: Partial<Company>) => void;
  updateUserGoals: (userId: string, goals: { daily_goal: number; weekly_goal: number; monthly_goal: number }) => void;
  resetAllData: () => void;
  seedDemoData: () => void;

  // Helpers / Selectors
  getApplicationsWithDetails: () => ApplicationWithDetails[];
  getApplicationDetails: (id: string) => ApplicationWithDetails | undefined;
  getApplicationComments: (id: string) => CommentWithUser[];
  getActivitiesWithUsers: () => ActivityWithUser[];
  getUserStats: (userId: string) => WorkspaceStats;
  getTeamStats: () => WorkspaceStats;
  getUserStreaks: (userId: string) => { current: number; longest: number };
  getUserGoalProgress: (userId: string) => {
    daily: { current: number; target: number; percent: number };
    weekly: { current: number; target: number; percent: number };
    monthly: { current: number; target: number; percent: number };
  };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>(USER_ABSHER_ID);
  const [loading, setLoading] = useState(true);
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);

  // Initialize and load from localStorage
  useEffect(() => {
    const loadData = () => {
      try {
        const storedUsers = localStorage.getItem('offerrace_users');
        const storedCompanies = localStorage.getItem('offerrace_companies');
        const storedApps = localStorage.getItem('offerrace_applications');
        const storedActs = localStorage.getItem('offerrace_activities');
        const storedComments = localStorage.getItem('offerrace_comments');
        const storedCurrentUserId = localStorage.getItem('offerrace_current_user_id');

        if (storedUsers && storedCompanies && storedApps && storedActs && storedComments) {
          setUsers(JSON.parse(storedUsers));
          setCompanies(JSON.parse(storedCompanies));
          setApplications(JSON.parse(storedApps));
          setActivities(JSON.parse(storedActs));
          setComments(JSON.parse(storedComments));
        } else {
          // Seed with mock data
          setUsers(mockUsers);
          setCompanies(mockCompanies);
          setApplications(mockApplications);
          setActivities(mockActivities);
          setComments(mockComments);
          
          localStorage.setItem('offerrace_users', JSON.stringify(mockUsers));
          localStorage.setItem('offerrace_companies', JSON.stringify(mockCompanies));
          localStorage.setItem('offerrace_applications', JSON.stringify(mockApplications));
          localStorage.setItem('offerrace_activities', JSON.stringify(mockActivities));
          localStorage.setItem('offerrace_comments', JSON.stringify(mockComments));
        }

        if (storedCurrentUserId) {
          setCurrentUserId(storedCurrentUserId);
        } else {
          localStorage.setItem('offerrace_current_user_id', USER_ABSHER_ID);
        }
      } catch (e) {
        console.error('Failed to load local storage data', e);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Helper to sync state to localStorage on changes
  const syncToLocalStorage = (key: string, data: unknown) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.error(`Failed to sync ${key} to localStorage`, e);
    }
  };

  const currentUser = users.find((u) => u.id === currentUserId) || mockUsers[0];
  const partnerUser = users.find((u) => u.id !== currentUserId) || mockUsers[1];

  const toggleUser = () => {
    const nextId = currentUserId === USER_ABSHER_ID ? USER_GRISHMA_ID : USER_ABSHER_ID;
    setCurrentUserId(nextId);
    localStorage.setItem('offerrace_current_user_id', nextId);
  };

  const setCurrentUserById = (id: string) => {
    setCurrentUserId(id);
    localStorage.setItem('offerrace_current_user_id', id);
  };

  const addCompany = (companyData: Omit<Company, 'id' | 'created_at'>): Company => {
    const newCompany: Company = {
      ...companyData,
      id: `c-${Date.now()}`,
      created_at: new Date().toISOString(),
    };

    const updatedCompanies = [newCompany, ...companies];
    setCompanies(updatedCompanies);
    syncToLocalStorage('offerrace_companies', updatedCompanies);

    // Log activity for company creation
    const newActivity: Activity = {
      id: `act-${Date.now()}`,
      user_id: currentUserId,
      action: 'company_added',
      metadata: {
        companyName: newCompany.name,
        roleName: '',
      },
      created_at: new Date().toISOString(),
    };
    const updatedActivities = [newActivity, ...activities];
    setActivities(updatedActivities);
    syncToLocalStorage('offerrace_activities', updatedActivities);

    return newCompany;
  };

  const updateCompany = (id: string, updates: Partial<Company>) => {
    const updatedCompanies = companies.map((c) => (c.id === id ? { ...c, ...updates } : c));
    setCompanies(updatedCompanies);
    syncToLocalStorage('offerrace_companies', updatedCompanies);
  };

  const addApplication = (
    appData: Omit<Application, 'id' | 'owner_id' | 'company_id' | 'created_at' | 'last_updated'>,
    companyName: string,
    companyDetails?: { website?: string; industry?: string; location?: string }
  ): Application => {
    // 1. Find or create company
    let company = companies.find((c) => c.name.toLowerCase() === companyName.trim().toLowerCase());
    
    if (!company) {
      company = addCompany({
        name: companyName.trim(),
        website: companyDetails?.website || `${companyName.toLowerCase().replace(/\s+/g, '')}.com`,
        industry: companyDetails?.industry || 'Technology',
        location: companyDetails?.location || appData.location || 'Remote',
        notes: '',
      });
    }

    // 2. Create application
    const newApp: Application = {
      ...appData,
      id: `a-${Date.now()}`,
      owner_id: currentUserId,
      company_id: company.id,
      created_at: new Date().toISOString(),
      last_updated: new Date().toISOString(),
    };

    const updatedApps = [newApp, ...applications];
    setApplications(updatedApps);
    syncToLocalStorage('offerrace_applications', updatedApps);

    // 3. Log activity
    const newActivity: Activity = {
      id: `act-${Date.now()}-app`,
      application_id: newApp.id,
      user_id: currentUserId,
      action: 'applied',
      metadata: {
        companyName: company.name,
        roleName: newApp.role,
      },
      created_at: new Date().toISOString(),
    };
    const updatedActivities = [newActivity, ...activities];
    setActivities(updatedActivities);
    syncToLocalStorage('offerrace_activities', updatedActivities);

    return newApp;
  };

  const updateApplicationStatus = (id: string, status: ApplicationStatus) => {
    const app = applications.find((a) => a.id === id);
    if (!app) return;

    const oldStatus = app.status;
    if (oldStatus === status) return;

    const updatedApps = applications.map((a) =>
      a.id === id ? { ...a, status, last_updated: new Date().toISOString() } : a
    );
    setApplications(updatedApps);
    syncToLocalStorage('offerrace_applications', updatedApps);

    // Get company name for activity
    const company = companies.find((c) => c.id === app.company_id);
    const companyName = company ? company.name : 'Unknown Company';

    // Log activity
    const isInterview = status.toLowerCase().includes('interview') || status === 'Recruiter Call' || status === 'Manager Round';
    const actionType = isInterview ? 'interview_scheduled' : 'status_change';

    const newActivity: Activity = {
      id: `act-${Date.now()}`,
      application_id: id,
      user_id: currentUserId,
      action: actionType,
      metadata: {
        companyName,
        roleName: app.role,
        oldStatus,
        newStatus: status,
      },
      created_at: new Date().toISOString(),
    };

    const updatedActivities = [newActivity, ...activities];
    setActivities(updatedActivities);
    syncToLocalStorage('offerrace_activities', updatedActivities);
  };

  const updateApplication = (id: string, updates: Partial<Application>) => {
    const updatedApps = applications.map((a) =>
      a.id === id ? { ...a, ...updates, last_updated: new Date().toISOString() } : a
    );
    setApplications(updatedApps);
    syncToLocalStorage('offerrace_applications', updatedApps);

    // If status changed in the updates, log it
    if (updates.status) {
      const app = applications.find((a) => a.id === id);
      if (app && app.status !== updates.status) {
        updateApplicationStatus(id, updates.status);
      }
    }
  };

  const deleteApplication = (id: string) => {
    const updatedApps = applications.filter((a) => a.id !== id);
    setApplications(updatedApps);
    syncToLocalStorage('offerrace_applications', updatedApps);

    // Delete associated comments and activities
    const updatedComments = comments.filter((c) => c.application_id !== id);
    setComments(updatedComments);
    syncToLocalStorage('offerrace_comments', updatedComments);

    const updatedActivities = activities.filter((a) => a.application_id !== id);
    setActivities(updatedActivities);
    syncToLocalStorage('offerrace_activities', updatedActivities);
  };

  const addComment = (applicationId: string, message: string) => {
    const newComment: Comment = {
      id: `comm-${Date.now()}`,
      application_id: applicationId,
      user_id: currentUserId,
      message,
      created_at: new Date().toISOString(),
    };

    const updatedComments = [...comments, newComment];
    setComments(updatedComments);
    syncToLocalStorage('offerrace_comments', updatedComments);

    // Find app and company details for activity log
    const app = applications.find((a) => a.id === applicationId);
    const company = app ? companies.find((c) => c.id === app.company_id) : null;
    const companyName = company ? company.name : 'Unknown Company';
    const roleName = app ? app.role : 'Unknown Role';

    // Log activity
    const newActivity: Activity = {
      id: `act-${Date.now()}`,
      application_id: applicationId,
      user_id: currentUserId,
      action: 'comment',
      metadata: {
        companyName,
        roleName,
        commentMessage: message.length > 60 ? `${message.substring(0, 57)}...` : message,
      },
      created_at: new Date().toISOString(),
    };

    const updatedActivities = [newActivity, ...activities];
    setActivities(updatedActivities);
    syncToLocalStorage('offerrace_activities', updatedActivities);
  };

  const updateUserGoals = (userId: string, goals: { daily_goal: number; weekly_goal: number; monthly_goal: number }) => {
    const updatedUsers = users.map((u) => (u.id === userId ? { ...u, ...goals } : u));
    setUsers(updatedUsers);
    syncToLocalStorage('offerrace_users', updatedUsers);
  };

  const resetAllData = () => {
    setUsers(mockUsers);
    setCompanies([]);
    setApplications([]);
    setActivities([]);
    setComments([]);
    setCurrentUserId(USER_ABSHER_ID);

    localStorage.setItem('offerrace_users', JSON.stringify(mockUsers));
    localStorage.setItem('offerrace_companies', JSON.stringify([]));
    localStorage.setItem('offerrace_applications', JSON.stringify([]));
    localStorage.setItem('offerrace_activities', JSON.stringify([]));
    localStorage.setItem('offerrace_comments', JSON.stringify([]));
    localStorage.setItem('offerrace_current_user_id', USER_ABSHER_ID);
  };

  const seedDemoData = () => {
    setUsers(mockUsers);
    setCompanies(mockCompanies);
    setApplications(mockApplications);
    setActivities(mockActivities);
    setComments(mockComments);
    setCurrentUserId(USER_ABSHER_ID);

    localStorage.setItem('offerrace_users', JSON.stringify(mockUsers));
    localStorage.setItem('offerrace_companies', JSON.stringify(mockCompanies));
    localStorage.setItem('offerrace_applications', JSON.stringify(mockApplications));
    localStorage.setItem('offerrace_activities', JSON.stringify(mockActivities));
    localStorage.setItem('offerrace_comments', JSON.stringify(mockComments));
    localStorage.setItem('offerrace_current_user_id', USER_ABSHER_ID);
  };

  // Selectors
  const getApplicationsWithDetails = (): ApplicationWithDetails[] => {
    return applications
      .map((app) => {
        const company = companies.find((c) => c.id === app.company_id) || {
          id: app.company_id,
          name: 'Unknown Company',
          created_at: new Date().toISOString(),
        };
        const owner = users.find((u) => u.id === app.owner_id) || mockUsers[0];
        return { ...app, company, owner };
      })
      .sort((a, b) => new Date(b.last_updated).getTime() - new Date(a.last_updated).getTime());
  };

  const getApplicationDetails = (id: string): ApplicationWithDetails | undefined => {
    const app = applications.find((a) => a.id === id);
    if (!app) return undefined;

    const company = companies.find((c) => c.id === app.company_id) || {
      id: app.company_id,
      name: 'Unknown Company',
      created_at: new Date().toISOString(),
    };
    const owner = users.find((u) => u.id === app.owner_id) || mockUsers[0];
    return { ...app, company, owner };
  };

  const getApplicationComments = (id: string): CommentWithUser[] => {
    return comments
      .filter((c) => c.application_id === id)
      .map((c) => {
        const user = users.find((u) => u.id === c.user_id) || mockUsers[0];
        return { ...c, user };
      })
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  };

  const getActivitiesWithUsers = (): ActivityWithUser[] => {
    return activities
      .map((act) => {
        const user = users.find((u) => u.id === act.user_id) || mockUsers[0];
        return { ...act, user };
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  };

  // Stats calculations
  const calculateStats = (filteredApps: Application[]): WorkspaceStats => {
    const total = filteredApps.length;
    if (total === 0) {
      return {
        totalApplications: 0,
        interviewsCount: 0,
        offersCount: 0,
        responseRate: 0,
        interviewRate: 0,
        offerRate: 0,
        ghostRate: 0,
      };
    }

    const interviews = filteredApps.filter((a) =>
      ['Recruiter Call', 'Interview 1', 'Interview 2', 'Manager Round', 'HR', 'Offer', 'Accepted'].includes(a.status)
    ).length;

    const offers = filteredApps.filter((a) => ['Offer', 'Accepted'].includes(a.status)).length;
    const ghosts = filteredApps.filter((a) => a.status === 'Ghosted').length;
    const nonWishlistOrPrep = filteredApps.filter((a) => !['Wishlist', 'Preparing'].includes(a.status)).length;

    // Response rate: proportion of non-wishlist/prep applications that got a response (got past "Applied")
    const responded = filteredApps.filter(
      (a) => !['Wishlist', 'Preparing', 'Applied', 'Ghosted'].includes(a.status)
    ).length;

    const denominator = nonWishlistOrPrep > 0 ? nonWishlistOrPrep : total;

    return {
      totalApplications: total,
      interviewsCount: interviews,
      offersCount: offers,
      responseRate: Math.round((responded / denominator) * 100),
      interviewRate: Math.round((interviews / denominator) * 100),
      offerRate: Math.round((offers / denominator) * 100),
      ghostRate: Math.round((ghosts / total) * 100),
    };
  };

  const getUserStats = (userId: string) => {
    const userApps = applications.filter((a) => a.owner_id === userId);
    return calculateStats(userApps);
  };

  const getTeamStats = () => {
    return calculateStats(applications);
  };

  // Streak calculations
  const getUserStreaks = (userId: string): { current: number; longest: number } => {
    const userApps = applications.filter(
      (a) => a.owner_id === userId && !['Wishlist', 'Preparing'].includes(a.status)
    );
    if (userApps.length === 0) return { current: 0, longest: 0 };

    // Extract unique dates of applications
    const dates = Array.from(new Set(userApps.map((a) => a.applied_date))).sort(
      (a, b) => new Date(b).getTime() - new Date(a).getTime()
    );

    if (dates.length === 0) return { current: 0, longest: 0 };

    const todayStr = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    // Check if the latest application was today or yesterday to continue current streak
    let current = 0;
    const hasAppliedToday = dates.includes(todayStr);
    const hasAppliedYesterday = dates.includes(yesterdayStr);

    if (hasAppliedToday || hasAppliedYesterday) {
      current = 1;
      const checkDate = new Date(hasAppliedToday ? todayStr : yesterdayStr);
      
      while (true) {
        checkDate.setDate(checkDate.getDate() - 1);
        const checkDateStr = checkDate.toISOString().split('T')[0];
        if (dates.includes(checkDateStr)) {
          current++;
        } else {
          break;
        }
      }
    }

    // Calculate longest streak
    let longest = 0;
    let tempStreak = 0;
    
    // Sort dates ascending for forward pass
    const sortedDates = [...dates].reverse();
    if (sortedDates.length > 0) {
      tempStreak = 1;
      longest = 1;
      
      for (let i = 1; i < sortedDates.length; i++) {
        const prev = new Date(sortedDates[i - 1]);
        const curr = new Date(sortedDates[i]);
        
        // Calculate difference in days
        const diffTime = Math.abs(curr.getTime() - prev.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
          tempStreak++;
        } else if (diffDays > 1) {
          tempStreak = 1; // reset
        }
        
        if (tempStreak > longest) {
          longest = tempStreak;
        }
      }
    }

    return {
      current,
      longest: Math.max(longest, current),
    };
  };

  // Goal Progress Calculations
  const getUserGoalProgress = (userId: string) => {
    const user = users.find((u) => u.id === userId) || mockUsers[0];
    const userApps = applications.filter(
      (a) => a.owner_id === userId && !['Wishlist', 'Preparing'].includes(a.status)
    );

    const todayStr = new Date().toISOString().split('T')[0];

    // Daily count
    const dailyCount = userApps.filter((a) => a.applied_date === todayStr).length;

    // Weekly count (last 7 days including today)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const weeklyCount = userApps.filter((a) => new Date(a.applied_date) >= sevenDaysAgo).length;

    // Monthly count (last 30 days including today)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const monthlyCount = userApps.filter((a) => new Date(a.applied_date) >= thirtyDaysAgo).length;

    return {
      daily: {
        current: dailyCount,
        target: user.daily_goal,
        percent: Math.min(Math.round((dailyCount / user.daily_goal) * 100), 100),
      },
      weekly: {
        current: weeklyCount,
        target: user.weekly_goal,
        percent: Math.min(Math.round((weeklyCount / user.weekly_goal) * 100), 100),
      },
      monthly: {
        current: monthlyCount,
        target: user.monthly_goal,
        percent: Math.min(Math.round((monthlyCount / user.monthly_goal) * 100), 100),
      },
    };
  };

  return (
    <AppContext.Provider
      value={{
        users,
        companies,
        applications,
        activities,
        comments,
        currentUser,
        partnerUser,
        loading,
        selectedAppId,
        setSelectedAppId,
        toggleUser,
        setCurrentUserById,
        addApplication,
        updateApplicationStatus,
        updateApplication,
        deleteApplication,
        addComment,
        addCompany,
        updateCompany,
        updateUserGoals,
        resetAllData,
        seedDemoData,
        getApplicationsWithDetails,
        getApplicationDetails,
        getApplicationComments,
        getActivitiesWithUsers,
        getUserStats,
        getTeamStats,
        getUserStreaks,
        getUserGoalProgress,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
