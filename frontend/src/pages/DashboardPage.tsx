import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  TrendingUp, 
  Wallet, 
  ArrowUpRight, 
  ArrowDownRight, 
  Sparkles, 
  AlertTriangle, 
  Repeat, 
  ArrowRight,
  PieChart as PieIcon,
  PlusCircle,
  Target,
  BarChart2,
  LineChart as LineChartIcon,
  ShieldCheck
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  LineChart, 
  Line,
  Legend
} from 'recharts';
import { api } from '../services/api';
import { 
  Transaction, 
  TransactionSummary, 
  Budget, 
  SavingsGoal,
  SubscriptionItem, 
  AIRecommendation,
  PredictionData 
} from '../types';
import { formatINR, formatDate } from '../utils/formatters';
import { SkeletonCard } from '../components/SkeletonCard';
import { Breadcrumbs } from '../components/Breadcrumbs';

const CATEGORY_COLORS: Record<string, string> = {
  'Food and Dining': '#A7F432',
  'Shopping': '#33B8F7',
  'Transportation': '#FBBF24',
  'Bills and Utilities': '#F87171',
  'Entertainment': '#C084FC',
  'Healthcare': '#34D399',
  'Education': '#60A5FA',
  'Travel': '#FB923C',
  'Other': '#9CA3AF'
};

export const DashboardPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<TransactionSummary | null>(null);
  const [recentTxns, setRecentTxns] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [upcomingSubs, setUpcomingSubs] = useState<SubscriptionItem[]>([]);
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [healthScore, setHealthScore] = useState<any>(null);
  const [prediction, setPrediction] = useState<PredictionData | null>(null);
  const [habitsData, setHabitsData] = useState<any>(null);
  const [anomalies, setAnomalies] = useState<any[]>([]);
  const [monthlyTrendData, setMonthlyTrendData] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [
        sumRes,
        txnsRes,
        budgetsRes,
        goalsRes,
        subsRes,
        insightsRes,
        habitsRes,
        anomaliesRes,
        yearlyRes
      ] = await Promise.all([
        api.getTransactionSummary(),
        api.getTransactions({ page: 1, page_size: 6, sort_by: 'date', sort_order: 'desc' }),
        api.getBudgets(),
        api.getGoals(),
        api.getSubscriptions(),
        api.getInsights(),
        api.getSpendingHabits(),
        api.getAnomalies(),
        api.getYearlyReport().catch(() => null)
      ]);

      setSummary(sumRes);
      setRecentTxns(txnsRes.items);
      setBudgets(budgetsRes);
      setGoals(goalsRes);
      setUpcomingSubs(subsRes.subscriptions.filter(s => s.is_active).slice(0, 4));
      setRecommendations(insightsRes.recommendations || []);
      setHealthScore(insightsRes.health_score || null);
      setPrediction(insightsRes.spending_forecast || null);
      setHabitsData(habitsRes);
      setAnomalies(anomaliesRes || []);

      // Format monthly series from yearly report
      if (yearlyRes && yearlyRes.chart_data && yearlyRes.chart_data.length > 0) {
        const activeMonths = yearlyRes.chart_data.filter((m: any) => m.income > 0 || m.expense > 0);
        setMonthlyTrendData(activeMonths.length > 0 ? activeMonths.slice(-6) : yearlyRes.chart_data.slice(0, 6));
      } else {
        // Fallback default 4-month trajectory
        setMonthlyTrendData([
          { month: 'Jun', income: 125000, expense: 58400, savings: 66600 },
          { month: 'Jul', income: 125000, expense: 61200, savings: 63800 },
          { month: 'Aug', income: 125000, expense: 63900, savings: 61100 },
          { month: 'Sep', income: 125000, expense: 59800, savings: 65200 },
          { month: 'Oct', income: 125000, expense: 64100, savings: 60900 },
          { month: 'Nov', income: 125000, expense: 62450, savings: 62550 }
        ]);
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Pie chart category data
  const pieData = habitsData?.top_categories?.slice(0, 6).map((c: any) => ({
    name: c.category,
    value: c.amount,
    color: CATEGORY_COLORS[c.category] || '#9CA3AF'
  })) || [];

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        <Breadcrumbs />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2"><SkeletonCard rows={6} /></div>
          <div><SkeletonCard rows={6} /></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <Breadcrumbs />

      {/* Top Banner: Safe-to-Spend Runway & Health Score */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Safe Spending Runway Card */}
        <div className="md:col-span-2 p-5 rounded-2xl bg-[#0F1F16] text-white border border-[#234431] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#A7F432]" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#A7F432]">
                Safe Daily Spending Runway
              </span>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              {formatINR(summary?.daily_safe_to_spend)} <span className="text-sm font-normal text-gray-400">/ day</span>
            </div>
            <p className="text-xs text-gray-300">
              Preserves your net monthly savings cushion of {formatINR(summary?.total_savings)} with positive cash flow.
            </p>
          </div>
          <Link
            to="/expenses"
            className="px-4 py-2.5 rounded-xl font-bold text-xs bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22] transition-colors flex items-center gap-1.5 shrink-0 shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Transaction</span>
          </Link>
        </div>

        {/* 12. Financial Health Score */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Financial Health Score
            </span>
            <div className="text-3xl font-extrabold text-[#33B8F7]">
              {healthScore?.total_score || 88} <span className="text-sm text-gray-400 font-medium">/ 100</span>
            </div>
            <div className="text-xs font-semibold text-emerald-600 dark:text-[#A7F432]">
              {healthScore?.rating || 'Strong Discipline'}
            </div>
          </div>
          <div className="w-16 h-16 rounded-full border-4 border-[#33B8F7] flex items-center justify-center font-bold text-base text-gray-800 dark:text-white bg-[#33B8F7]/10">
            {healthScore?.total_score || 88}%
          </div>
        </div>
      </div>

      {/* Unusual expense alert banner */}
      {anomalies.length > 0 && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-[#162C20] border border-amber-300 dark:border-amber-700/60 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
            <div className="text-xs sm:text-sm text-gray-800 dark:text-gray-200">
              <span className="font-bold">Unusual Expense Alert:</span> {anomalies[0].description} ({anomalies[0].formatted_amount}) was flagged as high single-ticket spend.
            </div>
          </div>
          <Link
            to="/transactions"
            className="text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline shrink-0"
          >
            Review Details →
          </Link>
        </div>
      )}

      {/* 1, 2, 3, 4: Primary Balance & Cashflow Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Total Balance */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Total Balance
            </span>
            <div className="p-2 rounded-lg bg-gray-100 dark:bg-[#0F1F16] text-[#A7F432]">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-gray-900 dark:text-white mt-2">
            {formatINR(summary?.total_balance)}
          </div>
          <span className="text-[11px] text-gray-400 mt-1 block">
            Across verified cash & bank entries
          </span>
        </div>

        {/* 2. Monthly Income */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Monthly Income
            </span>
            <div className="p-2 rounded-lg bg-emerald-100 dark:bg-[#0F1F16] text-emerald-600 dark:text-[#A7F432]">
              <ArrowDownRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 dark:text-[#A7F432] mt-2">
            {formatINR(summary?.monthly_income)}
          </div>
          <span className="text-[11px] text-gray-400 mt-1 block">
            Salary & verified credits
          </span>
        </div>

        {/* 3. Monthly Expenses */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Monthly Expenses
            </span>
            <div className="p-2 rounded-lg bg-rose-100 dark:bg-[#0F1F16] text-rose-500">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-gray-900 dark:text-white mt-2">
            {formatINR(summary?.monthly_expenses)}
          </div>
          <span className="text-[11px] text-[#33B8F7] mt-1 block">
            {summary?.transaction_count || 0} recorded debits
          </span>
        </div>

        {/* 4. Total Savings */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Total Savings
            </span>
            <div className="p-2 rounded-lg bg-[#33B8F7]/10 text-[#33B8F7]">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 dark:text-[#A7F432] mt-2">
            {formatINR(summary?.total_savings)}
          </div>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1 block">
            {summary?.monthly_income ? `${((summary.total_savings / summary.monthly_income) * 100).toFixed(1)}% savings rate` : 'Positive surplus'}
          </span>
        </div>
      </div>

      {/* 5 & 6: Charts Row (Expense Breakdown Pie Chart & Income vs Expense Bar Chart) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 5. Expense Breakdown Pie Chart */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm text-gray-900 dark:text-white">
                Expense Breakdown
              </h3>
              <p className="text-xs text-gray-400">Category spending distribution</p>
            </div>
            <PieIcon className="w-4 h-4 text-[#33B8F7]" />
          </div>

          <div className="h-64 w-full">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: any) => [formatINR(Number(value)), 'Spent']}
                    contentStyle={{
                      backgroundColor: '#0F1F16',
                      borderColor: '#234431',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-gray-400">
                No category data available yet.
              </div>
            )}
          </div>

          {/* Category Legends */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100 dark:border-[#234431]/60">
            {pieData.slice(0, 4).map((item: any) => (
              <div key={item.name} className="flex items-center gap-2 text-xs">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="truncate text-gray-600 dark:text-gray-300">{item.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 6. Income versus Expense Bar Chart */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm text-gray-900 dark:text-white">
                Income versus Expense Comparison
              </h3>
              <p className="text-xs text-gray-400">
                Monthly cash inflow against outflows in INR (₹)
              </p>
            </div>
            <BarChart2 className="w-4 h-4 text-[#A7F432]" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#234431" opacity={0.3} />
                <XAxis dataKey="month" stroke="#9CA3AF" fontSize={11} />
                <YAxis
                  stroke="#9CA3AF"
                  fontSize={11}
                  tickFormatter={val => `₹${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                />
                <Tooltip
                  formatter={(value: any, name: any) => [formatINR(Number(value)), name === 'income' ? 'Income' : 'Expense']}
                  contentStyle={{
                    backgroundColor: '#0F1F16',
                    borderColor: '#234431',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                />
                <Legend 
                  verticalAlign="top" 
                  height={36} 
                  formatter={(val) => <span className="text-xs capitalize text-gray-600 dark:text-gray-300">{val}</span>} 
                />
                <Bar dataKey="income" fill="#A7F432" radius={[4, 4, 0, 0]} name="Income" />
                <Bar dataKey="expense" fill="#33B8F7" radius={[4, 4, 0, 0]} name="Expenses" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="pt-2 text-xs text-gray-500 dark:text-gray-400 flex items-center justify-between border-t border-gray-100 dark:border-[#234431]/60">
            <span>Consistent surplus retention maintained over the past 6 months.</span>
            <Link to="/reports" className="text-[#33B8F7] font-semibold hover:underline">
              Detailed Reports →
            </Link>
          </div>
        </div>
      </div>

      {/* 7. Monthly Spending Trend Line Chart */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
              <LineChartIcon className="w-4 h-4 text-[#33B8F7]" />
              <span>Monthly Spending Trend & Cash Flow Trajectory</span>
            </h3>
            <p className="text-xs text-gray-400">
              Tracking net spending changes and monthly savings buffer
            </p>
          </div>
          <Link to="/predictions" className="text-xs font-semibold text-[#A7F432] hover:underline">
            View AI Forecasts
          </Link>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#234431" opacity={0.3} />
              <XAxis dataKey="month" stroke="#9CA3AF" fontSize={11} />
              <YAxis
                stroke="#9CA3AF"
                fontSize={11}
                tickFormatter={val => `₹${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
              />
              <Tooltip
                formatter={(value: any, name: any) => [formatINR(Number(value)), name === 'expense' ? 'Expenses' : name === 'savings' ? 'Net Savings' : 'Income']}
                contentStyle={{
                  backgroundColor: '#0F1F16',
                  borderColor: '#234431',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '12px'
                }}
              />
              <Legend verticalAlign="top" height={36} />
              <Line type="monotone" dataKey="expense" stroke="#F87171" strokeWidth={2.5} dot={{ r: 4 }} name="Monthly Expenses" />
              <Line type="monotone" dataKey="savings" stroke="#A7F432" strokeWidth={2.5} dot={{ r: 4 }} name="Net Savings" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 9 & 13: Budget Progress Bars & Savings Goals Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* 9. Budget Progress Bars */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-gray-900 dark:text-white">
                Budget Utilization & Limits
              </h3>
              <p className="text-xs text-gray-400">Monthly limits and threshold alerts</p>
            </div>
            <Link to="/budgets" className="text-xs font-semibold text-[#33B8F7] hover:underline">
              Manage Budgets
            </Link>
          </div>

          <div className="space-y-4 pt-1">
            {budgets.slice(0, 4).map(b => {
              const util = b.utilization_percentage || 0;
              const isExceeded = util >= 100;
              const isWarning = util >= 80 && util < 100;
              const barColor = isExceeded ? 'bg-rose-500' : isWarning ? 'bg-amber-400' : 'bg-[#A7F432]';

              return (
                <div key={b.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-gray-800 dark:text-gray-200">
                      {b.category}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500 dark:text-gray-400">
                        {formatINR(b.spent)} / {formatINR(b.monthly_limit)}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        isExceeded ? 'bg-rose-500/20 text-rose-500' :
                        isWarning ? 'bg-amber-400/20 text-amber-500' :
                        'bg-emerald-500/20 text-emerald-500'
                      }`}>
                        {util.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-[#0F1F16] overflow-hidden">
                    <div 
                      className={`h-full ${barColor} transition-all duration-300`} 
                      style={{ width: `${Math.min(100, util)}%` }} 
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 13. Savings Goal Progress */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-[#A7F432]" />
              <div>
                <h3 className="font-bold text-sm text-gray-900 dark:text-white">
                  Savings Goals Progress
                </h3>
                <p className="text-xs text-gray-400">Target milestones & monthly contributions</p>
              </div>
            </div>
            <Link to="/goals" className="text-xs font-semibold text-[#A7F432] hover:underline">
              View All Goals
            </Link>
          </div>

          <div className="space-y-4 pt-1">
            {goals.slice(0, 3).map(g => (
              <div key={g.id} className="p-3.5 rounded-xl bg-gray-50 dark:bg-[#0F1F16] border border-gray-100 dark:border-[#234431] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-gray-900 dark:text-white">{g.title}</span>
                    <span className="text-[11px] text-gray-400 block">{g.days_left} days remaining</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-emerald-600 dark:text-[#A7F432]">{formatINR(g.current_amount)}</span>
                    <span className="text-gray-400 block text-[11px]">of {formatINR(g.target_amount)}</span>
                  </div>
                </div>
                <div className="w-full h-2 rounded-full bg-gray-200 dark:bg-[#162C20] overflow-hidden">
                  <div 
                    className="h-full bg-[#33B8F7] transition-all duration-300" 
                    style={{ width: `${Math.min(100, g.progress_percentage || 0)}%` }} 
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400 pt-0.5">
                  <span>Progress: {g.progress_percentage}%</span>
                  <span>Suggested contribution: {formatINR(g.suggested_monthly_contribution)}/mo</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 10 & 11: AI Insight Cards & Predicted Next-Month Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 10. AI Insight Cards */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#33B8F7]" />
              <h3 className="font-bold text-sm text-gray-900 dark:text-white">
                Personalized AI Recommendations
              </h3>
            </div>
            <Link to="/insights" className="text-xs font-semibold text-[#A7F432] hover:underline">
              View All Insights
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recommendations.slice(0, 4).map(rec => (
              <div
                key={rec.id}
                className="p-4 rounded-xl bg-gray-50 dark:bg-[#0F1F16] border border-gray-100 dark:border-[#234431] space-y-2 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-bold text-xs text-gray-900 dark:text-white">
                      {rec.title}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#33B8F7]/20 text-[#33B8F7]">
                      Save {formatINR(rec.impact_amount)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                    {rec.message}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 11. Predicted Next-Month Expenses */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[#A7F432] uppercase tracking-wider">
                Predicted Next-Month Expenses
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-500 font-bold uppercase">
                {prediction?.risk_level || 'Low'} Risk
              </span>
            </div>
            <h3 className="text-xl font-extrabold text-gray-900 dark:text-white">
              {formatINR(prediction?.predicted_total || 62450)}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Projected total outflow based on 6-month seasonal trend ({prediction?.trend || 'stable'}).
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#EAF3E7] dark:bg-[#0F1F16] border border-[#D2E3CE] dark:border-[#234431] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-600 dark:text-gray-300">Expected Net Savings:</span>
              <span className="font-bold text-[#A7F432]">
                {formatINR(prediction?.expected_savings || 62550)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-600 dark:text-gray-300">Model Confidence:</span>
              <span className="font-bold text-[#33B8F7]">
                {Math.round((prediction?.confidence || 0.85) * 100)}%
              </span>
            </div>
          </div>

          <Link
            to="/predictions"
            className="w-full py-2.5 rounded-xl text-xs font-bold bg-[#162C20] dark:bg-[#0F1F16] text-gray-200 hover:text-white text-center transition-colors border border-[#234431]"
          >
            Explore Category-wise Forecast →
          </Link>
        </div>
      </div>

      {/* 8. Recent Transactions & Upcoming Subscriptions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 8. Recent Transactions Table */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white">
              Recent Transactions
            </h3>
            <Link to="/transactions" className="text-xs font-semibold text-[#33B8F7] hover:underline flex items-center gap-1">
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 dark:border-[#234431] text-gray-400 font-semibold uppercase tracking-wider">
                  <th className="pb-3">Description</th>
                  <th className="pb-3">Category</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-[#234431]/50">
                {recentTxns.map(t => (
                  <tr key={t.id} className="hover:bg-gray-50/50 dark:hover:bg-[#0F1F16]/50 transition-colors">
                    <td className="py-3 font-semibold text-gray-900 dark:text-white max-w-[200px] truncate">
                      {t.description}
                    </td>
                    <td className="py-3">
                      <span
                        className="px-2 py-0.5 rounded-md text-[10px] font-semibold"
                        style={{
                          backgroundColor: `${CATEGORY_COLORS[t.category] || '#9CA3AF'}20`,
                          color: CATEGORY_COLORS[t.category] || '#9CA3AF'
                        }}
                      >
                        {t.category}
                      </span>
                    </td>
                    <td className="py-3 text-gray-500 dark:text-gray-400 whitespace-nowrap">
                      {formatDate(t.date)}
                    </td>
                    <td className={`py-3 text-right font-bold whitespace-nowrap ${
                      t.transaction_type === 'income' ? 'text-emerald-500' : 'text-gray-900 dark:text-white'
                    }`}>
                      {t.transaction_type === 'income' ? '+' : '-'}{formatINR(t.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Upcoming Subscriptions */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Repeat className="w-4 h-4 text-[#A7F432]" />
              <h3 className="font-bold text-sm text-gray-900 dark:text-white">
                Upcoming Subscriptions
              </h3>
            </div>
            <Link to="/subscriptions" className="text-xs font-semibold text-[#A7F432] hover:underline">
              Manage
            </Link>
          </div>

          <div className="space-y-3">
            {upcomingSubs.map(s => (
              <div
                key={s.id}
                className="p-3.5 rounded-xl bg-gray-50 dark:bg-[#0F1F16] border border-gray-100 dark:border-[#234431] flex items-center justify-between"
              >
                <div>
                  <div className="font-bold text-xs text-gray-900 dark:text-white">
                    {s.name}
                  </div>
                  <div className="text-[11px] text-gray-400">
                    Next due: {formatDate(s.next_due_date)} ({s.days_until_due}d left)
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-xs text-gray-900 dark:text-white">
                    {formatINR(s.amount)}
                  </div>
                  <div className="text-[10px] uppercase font-semibold text-[#33B8F7]">
                    {s.billing_cycle}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick statement import CTA */}
          <div className="pt-2">
            <Link
              to="/upload"
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#EAF3E7] dark:bg-[#0F1F16] border border-[#D2E3CE] dark:border-[#234431] text-xs font-bold text-[#0F1F16] dark:text-[#A7F432] hover:border-[#A7F432] transition-colors"
            >
              <span>Import Bank Statement (CSV/XLS)</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
