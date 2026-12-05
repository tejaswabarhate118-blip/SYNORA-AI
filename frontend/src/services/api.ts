import { 
  AuthResponse, 
  User, 
  Transaction, 
  TransactionSummary, 
  TransactionListResponse, 
  Budget, 
  SavingsGoal, 
  SubscriptionsSummary, 
  SmartNotificationItem, 
  PredictionData, 
  MonthlyReportData, 
  YearlyReportData,
  StatementUploadResponse
} from '../types';

const API_BASE = '/api/v1';

class ApiClient {
  private getToken(): string | null {
    return localStorage.getItem('synora_token');
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (!(options.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    if (!res.ok) {
      let errorDetail = 'An error occurred';
      try {
        const errJson = await res.json();
        errorDetail = errJson.detail || errJson.message || errorDetail;
      } catch {
        errorDetail = res.statusText || errorDetail;
      }
      throw new Error(errorDetail);
    }

    // Handle 204 No Content
    if (res.status === 204) {
      return {} as T;
    }

    return res.json();
  }

  // --- Auth ---
  async login(email: string, password: string): Promise<AuthResponse> {
    return this.request<AuthResponse>('/auth/login/json', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(data: {
    email: string;
    password: string;
    full_name: string;
    terms_accepted: boolean;
    marketing_accepted?: boolean;
    currency?: string;
  }): Promise<AuthResponse> {
    return this.request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getMe(): Promise<User> {
    return this.request<User>('/auth/me');
  }

  // --- Transactions ---
  async getTransactions(params: Record<string, any> = {}): Promise<TransactionListResponse> {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        query.append(k, String(v));
      }
    });
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request<TransactionListResponse>(`/transactions${qs}`);
  }

  async getTransactionSummary(monthYear?: string): Promise<TransactionSummary> {
    const qs = monthYear ? `?month_year=${monthYear}` : '';
    return this.request<TransactionSummary>(`/transactions/summary${qs}`);
  }

  async createTransaction(data: Partial<Transaction>): Promise<Transaction> {
    return this.request<Transaction>('/transactions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateTransaction(id: number, data: Partial<Transaction>): Promise<Transaction> {
    return this.request<Transaction>(`/transactions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteTransaction(id: number): Promise<void> {
    return this.request<void>(`/transactions/${id}`, {
      method: 'DELETE',
    });
  }

  async predictCategory(description: string): Promise<{ category: string; confidence_score: number }> {
    return this.request<{ category: string; confidence_score: number }>(
      `/categories/predict?description=${encodeURIComponent(description)}`
    );
  }

  getExportCsvUrl(params: Record<string, any> = {}): string {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') query.append(k, String(v));
    });
    return `${API_BASE}/transactions/export/csv?${query.toString()}`;
  }

  // --- Statement Upload ---
  async parseStatement(file: File): Promise<StatementUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.request<StatementUploadResponse>('/upload/parse', {
      method: 'POST',
      body: formData,
    });
  }

  async confirmImport(transactions: any[]): Promise<{ status: string; imported_count: number; message: string }> {
    return this.request<{ status: string; imported_count: number; message: string }>('/upload/confirm', {
      method: 'POST',
      body: JSON.stringify({ transactions }),
    });
  }

  // --- Budgets ---
  async getBudgets(monthYear?: string): Promise<Budget[]> {
    const qs = monthYear ? `?month_year=${monthYear}` : '';
    return this.request<Budget[]>(`/budgets${qs}`);
  }

  async createBudget(data: { category: string; monthly_limit: number; month_year: string }): Promise<Budget> {
    return this.request<Budget>('/budgets', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateBudget(id: number, monthly_limit: number): Promise<Budget> {
    return this.request<Budget>(`/budgets/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ monthly_limit }),
    });
  }

  async deleteBudget(id: number): Promise<void> {
    return this.request<void>(`/budgets/${id}`, {
      method: 'DELETE',
    });
  }

  // --- Savings Goals ---
  async getGoals(): Promise<SavingsGoal[]> {
    return this.request<SavingsGoal[]>('/goals');
  }

  async createGoal(data: Partial<SavingsGoal>): Promise<SavingsGoal> {
    return this.request<SavingsGoal>('/goals', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateGoal(id: number, data: Partial<SavingsGoal>): Promise<SavingsGoal> {
    return this.request<SavingsGoal>(`/goals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async contributeToGoal(id: number, amount: number): Promise<SavingsGoal> {
    return this.request<SavingsGoal>(`/goals/${id}/contribute`, {
      method: 'POST',
      body: JSON.stringify({ amount }),
    });
  }

  async deleteGoal(id: number): Promise<void> {
    return this.request<void>(`/goals/${id}`, {
      method: 'DELETE',
    });
  }

  // --- Subscriptions ---
  async getSubscriptions(): Promise<SubscriptionsSummary> {
    return this.request<SubscriptionsSummary>('/subscriptions');
  }

  async detectSubscriptions(): Promise<{ status: string; detected_count: number; detected: any[] }> {
    return this.request<{ status: string; detected_count: number; detected: any[] }>('/subscriptions/detect', {
      method: 'POST',
    });
  }

  async createSubscription(data: any): Promise<any> {
    return this.request('/subscriptions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateSubscription(id: number, data: any): Promise<any> {
    return this.request(`/subscriptions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteSubscription(id: number): Promise<void> {
    return this.request<void>(`/subscriptions/${id}`, {
      method: 'DELETE',
    });
  }

  // --- Predictions & Insights ---
  async getPredictions(): Promise<PredictionData> {
    return this.request<PredictionData>('/predictions');
  }

  async getInsights(): Promise<any> {
    return this.request<any>('/insights');
  }

  // --- Analytics ---
  async getSpendingHabits(): Promise<any> {
    return this.request<any>('/analytics/spending-habits');
  }

  async getHealthScore(): Promise<any> {
    return this.request<any>('/analytics/health-score');
  }

  async getSafeToSpend(): Promise<any> {
    return this.request<any>('/analytics/safe-to-spend');
  }

  async getAnomalies(): Promise<any[]> {
    return this.request<any[]>('/analytics/anomalies');
  }

  async simulateAffordability(itemName: string, itemCost: number): Promise<any> {
    return this.request<any>('/analytics/affordability-simulator', {
      method: 'POST',
      body: JSON.stringify({ item_name: itemName, item_cost: itemCost }),
    });
  }

  // --- Chatbot ---
  async chatQuery(message: string): Promise<{ query: string; response: string; intent?: string }> {
    return this.request<{ query: string; response: string; intent?: string }>('/chatbot/query', {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  }

  // --- Reports ---
  async getMonthlyReport(year?: number, month?: number): Promise<MonthlyReportData> {
    const qs = year && month ? `?year=${year}&month=${month}` : '';
    return this.request<MonthlyReportData>(`/reports/monthly${qs}`);
  }

  async getYearlyReport(year?: number): Promise<YearlyReportData> {
    const qs = year ? `?year=${year}` : '';
    return this.request<YearlyReportData>(`/reports/yearly${qs}`);
  }

  getPdfReportUrl(year?: number, month?: number): string {
    const qs = year && month ? `?year=${year}&month=${month}` : '';
    return `${API_BASE}/reports/download/pdf${qs}`;
  }

  getCsvReportUrl(year?: number, month?: number): string {
    const qs = year && month ? `?year=${year}&month=${month}` : '';
    return `${API_BASE}/reports/download/csv${qs}`;
  }

  // --- Notifications ---
  async getNotifications(): Promise<{ notifications: SmartNotificationItem[]; unread_count: number }> {
    return this.request<{ notifications: SmartNotificationItem[]; unread_count: number }>('/notifications');
  }

  async markNotificationRead(id: number): Promise<void> {
    return this.request<void>(`/notifications/${id}/read`, { method: 'PUT' });
  }

  async markAllNotificationsRead(): Promise<void> {
    return this.request<void>('/notifications/mark-all-read', { method: 'POST' });
  }

  // --- Profile & Settings ---
  async updateProfile(data: { full_name?: string; monthly_salary?: number; currency?: string }): Promise<User> {
    return this.request<User>('/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async changePassword(current_password: string, new_password: string): Promise<any> {
    return this.request('/profile/change-password', {
      method: 'PUT',
      body: JSON.stringify({ current_password, new_password }),
    });
  }

  async getPrivacyConsent(): Promise<any> {
    return this.request('/privacy/consent');
  }

  async updatePrivacyConsent(marketing_accepted: boolean): Promise<any> {
    return this.request('/privacy/consent', {
      method: 'PUT',
      body: JSON.stringify({ marketing_accepted }),
    });
  }

  async requestDataDeletion(reason: string): Promise<any> {
    return this.request('/privacy/data-deletion-request', {
      method: 'POST',
      body: JSON.stringify({ reason, confirm_text: 'DELETE MY DATA' }),
    });
  }

  async deleteAccount(password: string): Promise<any> {
    return this.request('/account-delete', {
      method: 'DELETE',
      body: JSON.stringify({ password, confirmation_text: 'PERMANENTLY DELETE' }),
    });
  }

  getDataExportUrl(): string {
    return `${API_BASE}/data-export/all`;
  }
}

export const api = new ApiClient();
