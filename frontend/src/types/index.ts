export interface User {
  id: number;
  email: string;
  full_name: string;
  currency: string;
  monthly_salary: number;
  is_active: boolean;
  terms_accepted: boolean;
  marketing_accepted: boolean;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Transaction {
  id: number;
  user_id: number;
  amount: number;
  transaction_type: 'income' | 'expense';
  category: string;
  description: string;
  date: string;
  notes?: string;
  merchant?: string;
  payment_mode?: string;
  is_recurring?: boolean;
  confidence_score?: number;
  is_anomaly?: boolean;
  created_at?: string;
}

export interface TransactionSummary {
  total_balance: number;
  monthly_income: number;
  monthly_expenses: number;
  total_savings: number;
  daily_safe_to_spend: number;
  transaction_count: number;
}

export interface TransactionListResponse {
  items: Transaction[];
  total_count: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface Budget {
  id: number;
  user_id: number;
  category: string;
  monthly_limit: number;
  month_year: string;
  spent: number;
  remaining: number;
  utilization_percentage: number;
  status: 'safe' | 'warning_80' | 'exceeded_100';
  created_at?: string;
}

export interface SavingsGoal {
  id: number;
  user_id: number;
  title: string;
  target_amount: number;
  current_amount: number;
  deadline: string;
  category: string;
  notes?: string;
  progress_percentage: number;
  suggested_monthly_contribution: number;
  estimated_completion_date?: string;
  days_left: number;
  created_at?: string;
}

export interface SubscriptionItem {
  id: number;
  user_id: number;
  name: string;
  amount: number;
  billing_cycle: 'monthly' | 'quarterly' | 'yearly';
  next_due_date: string;
  category: string;
  is_active: boolean;
  detected_automatically: boolean;
  merchant?: string;
  notes?: string;
  days_until_due: number;
  monthly_cost: number;
  created_at?: string;
}

export interface SubscriptionsSummary {
  subscriptions: SubscriptionItem[];
  active_count: number;
  total_monthly_cost: number;
  total_yearly_cost: number;
  formatted_monthly: string;
  formatted_yearly: string;
  duplicates: {
    category: string;
    subscriptions: string[];
    message: string;
  }[];
}

export interface SmartNotificationItem {
  id: number;
  title: string;
  message: string;
  notification_type: 'info' | 'warning' | 'success' | 'alert';
  is_read: boolean;
  action_link?: string;
  created_at: string;
}

export interface HealthScoreBreakdown {
  total_score: number;
  rating: string;
  components: {
    savings_rate: { score: number; max: number; label: string; current_value: string };
    budget_adherence: { score: number; max: number; label: string; current_value: string };
    expense_consistency: { score: number; max: number; label: string; current_value: string };
    goal_velocity: { score: number; max: number; label: string; current_value: string };
    subscription_ratio: { score: number; max: number; label: string; current_value: string };
  };
  recommendations: string[];
}

export interface PredictionData {
  predicted_total: number;
  expected_savings: number;
  trend: 'rising' | 'stable' | 'falling';
  risk_level: 'low' | 'medium' | 'high';
  confidence: number;
  category_forecasts: {
    category: string;
    predicted_amount: number;
    percentage: number;
  }[];
  explanation: string;
}

export interface AIRecommendation {
  id: string;
  type: string;
  title: string;
  message: string;
  impact_amount: number;
  category: string;
  icon: string;
  priority: 'low' | 'medium' | 'high';
}

export interface MonthlyReportData {
  period: string;
  year: number;
  month: number;
  income: number;
  expense: number;
  savings: number;
  savings_rate: number;
  prev_month_expense: number;
  expense_mom_diff: number;
  expense_mom_pct: number;
  category_breakdown: {
    category: string;
    amount: number;
    percentage: number;
  }[];
}

export interface YearlyReportData {
  year: number;
  total_income: number;
  total_expense: number;
  total_savings: number;
  savings_rate: number;
  chart_data: {
    month: string;
    income: number;
    expense: number;
    savings: number;
  }[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  intent?: string;
}

export interface PreviewItem {
  temp_id: string;
  date: string;
  description: string;
  cleaned_description: string;
  amount: number;
  transaction_type: 'income' | 'expense';
  category: string;
  confidence_score: number;
  is_duplicate: boolean;
  selected: boolean;
}

export interface StatementUploadResponse {
  filename: string;
  total_extracted: number;
  duplicates_detected: number;
  ready_for_import: number;
  preview: PreviewItem[];
}
