import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types based on database schema
export type UserRole = 'super_admin' | 'admin_training' | 'employee';
export type TrainingStatus = 'draft' | 'published' | 'archived';
export type EnrollmentStatus = 'enrolled' | 'in_progress' | 'completed' | 'dropped';
export type MaterialType = 'pdf' | 'video' | 'document';
export type AttemptStatus = 'passed' | 'failed' | 'in_progress';

export interface Profile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Training {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  category: string | null;
  tags: string[] | null;
  status: TrainingStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Material {
  id: string;
  training_id: string;
  title: string;
  file_url: string;
  type: MaterialType;
  order_index: number;
  created_at: string;
}

export interface Schedule {
  id: string;
  training_id: string;
  start_time: string;
  end_time: string;
  deadline: string | null;
  location: string | null;
  created_at: string;
  training?: Training;
}

export interface Enrollment {
  id: string;
  training_id: string;
  user_id: string;
  progress: number;
  status: EnrollmentStatus;
  enrolled_at: string;
  completed_at: string | null;
  training?: Training;
  profiles?: Profile;
}

export interface Quiz {
  id: string;
  training_id: string;
  title: string;
  timer_minutes: number;
  passing_grade: number;
  created_at: string;
  questions?: Question[];
  training?: Training;
}

export interface Question {
  id: string;
  quiz_id: string;
  text: string;
  options: string[];
  correct_answer: string;
  created_at: string;
}

export interface QuizAttempt {
  id: string;
  quiz_id: string;
  user_id: string;
  score: number;
  status: AttemptStatus;
  started_at: string;
  completed_at: string | null;
}

export interface Certificate {
  id: string;
  enrollment_id: string;
  user_id: string;
  file_url: string | null;
  generated_at: string;
  enrollment?: Enrollment & { training?: Training };
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}
