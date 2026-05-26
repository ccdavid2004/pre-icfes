import api from './api';

export interface SubjectStat {
  subject_id: number;
  subject_name: string;
  color_hex: string;
  total_attempts: number;
  total_questions: number;
  correct_answers: number;
  average_score: number;
  best_score: number;
  accuracy_percent: number;
}

export interface RecentAttempt {
  attempt_id: string;
  quiz_id: string;
  quiz_title: string;
  subject_name: string;
  color_hex: string;
  score: number;
  correct_count: number;
  incorrect_count: number;
  started_at: string;
  finished_at: string;
  difficulty: string;
}

export interface Recommendation {
  id: string;
  type: 'info' | 'warning' | 'success';
  title: string;
  message: string;
  action: string;
  icon: string;
}

export interface DashboardData {
  user: {
    xp: number;
    level: number;
    streak_count: number;
  };
  plan: {
    plan_id: string;
    current_day: number;
    target_score: number;
    end_date: string;
    progress_percent: number;
  } | null;
  subjectStats: SubjectStat[];
  recentAttempts: RecentAttempt[];
  recommendations: Recommendation[];
}

export const dashboardService = {
  async getDashboard(): Promise<DashboardData> {
    const { data } = await api.get('/dashboard');
    return data.data as DashboardData;
  }
};
