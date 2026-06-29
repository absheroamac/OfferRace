export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string; // Emoji or image URL
  daily_goal: number;
  weekly_goal: number;
  monthly_goal: number;
  created_at: string;
}

export interface Company {
  id: string;
  name: string;
  website?: string;
  industry?: string;
  location?: string;
  notes?: string;
  created_at: string;
}

export type ApplicationStatus =
  | 'Wishlist'
  | 'Preparing'
  | 'Applied'
  | 'OA Received'
  | 'OA Completed'
  | 'Recruiter Call'
  | 'Interview 1'
  | 'Interview 2'
  | 'Manager Round'
  | 'HR'
  | 'Offer'
  | 'Accepted'
  | 'Rejected'
  | 'Ghosted';

export type ApplicationPriority = 'Low' | 'Medium' | 'High';

export interface Application {
  id: string;
  company_id: string;
  owner_id: string;
  role: string;
  location?: string;
  salary?: string;
  job_url?: string;
  resume_version?: string;
  portfolio_version?: string;
  status: ApplicationStatus;
  priority: ApplicationPriority;
  notes?: string;
  applied_date: string; // YYYY-MM-DD
  last_updated: string; // ISO string
  next_followup?: string; // YYYY-MM-DD
  created_at: string; // ISO string
}

export interface ApplicationWithDetails extends Application {
  company: Company;
  owner: User;
}

export type ActivityAction =
  | 'applied'
  | 'status_change'
  | 'comment'
  | 'reminder'
  | 'interview_scheduled'
  | 'company_added';

export interface Activity {
  id: string;
  application_id?: string;
  user_id: string;
  action: ActivityAction;
  metadata: {
    companyName: string;
    roleName: string;
    oldStatus?: ApplicationStatus;
    newStatus?: ApplicationStatus;
    commentMessage?: string;
    interviewType?: string;
    interviewDate?: string;
  };
  created_at: string; // ISO string
}

export interface ActivityWithUser extends Activity {
  user: User;
}

export interface Comment {
  id: string;
  application_id: string;
  user_id: string;
  message: string;
  created_at: string; // ISO string
}

export interface CommentWithUser extends Comment {
  user: User;
}

export interface Attachment {
  id: string;
  application_id: string;
  file_name: string;
  file_url: string;
  type: string;
  created_at: string;
}

export interface WorkspaceStats {
  totalApplications: number;
  interviewsCount: number;
  offersCount: number;
  responseRate: number; // % of applications that got past 'Applied' (OA, Recruiter, Interview, Offer, etc.)
  interviewRate: number; // % of applications that got to Interview
  offerRate: number; // % of applications that got to Offer
  ghostRate: number; // % of applications that are Ghosted
}
