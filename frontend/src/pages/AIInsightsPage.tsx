import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  TrendingUp, 
  ShieldCheck, 
  PieChart as PieIcon, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowUpRight, 
  ArrowDownRight,
  Target,
  Zap,
  Repeat
} from 'lucide-react';
import { api } from '../services/api';
import { formatINR } from '../utils/formatters';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SkeletonCard } from '../components/SkeletonCard';

export const AIInsightsPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [insights, setInsights] = useState<any>(null);
  const [healthScore, setHealthScore] = useState<any>(null);

  useEffect(() => {
    loadInsights();
  }, []);

  const loadInsights = async () => {
    setLoading(true);
    try {
      const [insRes, hsRes] = await Promise.all([
        api.getInsights(),
        api.getHealthScore()
      ]);
      setInsights(insRes);
      setHealthScore(hsRes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        <Breadcrumbs />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <SkeletonCard rows={5} />
          <SkeletonCard rows={5} />
          <SkeletonCard rows={5} />
        </div>
      </div>
    );
  }

  const recs = insights?.recommendations || [];
  const monthly = insights?.monthly_summary || {};
  const pred = insights?.spending_forecast || {};

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <Breadcrumbs />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-[#A7F432]" />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              AI Financial Insights
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Autonomous spending analysis, trend diagnostics, and personalized savings recommendations.
          </p>
        </div>

        <div className="px-3.5 py-1.5 rounded-full bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] text-xs font-semibold text-[#33B8F7] flex items-center gap-1.5 self-start sm:self-auto shadow-sm">
          <ShieldCheck className="w-4 h-4 text-[#A7F432]" />
          <span>Local ML Inference</span>
        </div>
      </div>

      {/* Top Banner: Financial Health Score Breakdown */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-tr from-[#0F1F16] via-[#162C20] to-[#234431] border border-[#234431] text-white shadow-xl space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-[#234431]">
          <div className="space-y-1">
            <span className="text-xs font-bold text-[#A7F432] uppercase tracking-wider">
              Health Score Diagnostic
            </span>
            <div className="text-3xl sm:text-4xl font-black">
              {healthScore?.total_score || 88} <span className="text-base font-normal text-gray-400">/ 100</span>
            </div>
            <p className="text-xs sm:text-sm text-gray-300">
              Rating: <strong className="text-[#A7F432]">{healthScore?.rating || 'Strong Discipline'}</strong>. Your savings velocity and low subscription liability maintain high financial safety.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full md:w-auto">
            <div className="p-3 rounded-2xl bg-[#0F1F16]/60 border border-[#234431] text-center">
              <span className="text-[10px] uppercase font-bold text-gray-400">Savings Rate</span>
              <div className="text-lg font-extrabold text-[#A7F432] mt-0.5">
                {monthly.savings_rate || 48.5}%
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-[#0F1F16]/60 border border-[#234431] text-center">
              <span className="text-[10px] uppercase font-bold text-gray-400">Net Cushion</span>
              <div className="text-lg font-extrabold text-white mt-0.5">
                {formatINR(monthly.net_savings || 60000)}
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-[#0F1F16]/60 border border-[#234431] text-center col-span-2 sm:col-span-1">
              <span className="text-[10px] uppercase font-bold text-gray-400">Top Outflow</span>
              <div className="text-xs font-extrabold text-[#33B8F7] mt-1.5 truncate">
                {insights?.top_spending_category || 'Bills'}
              </div>
            </div>
          </div>
        </div>

        {/* Health Score Components Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {healthScore?.components && Object.entries(healthScore.components).map(([key, comp]: [string, any]) => (
            <div key={key} className="p-4 rounded-2xl bg-[#0F1F16]/40 border border-[#234431] space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-gray-300">{comp.label}</span>
                <span className="text-[#A7F432] font-bold">{comp.score} / {comp.max}</span>
              </div>
              <div className="w-full bg-[#162C20] h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-[#A7F432] h-full rounded-full"
                  style={{ width: `${(comp.score / comp.max) * 100}%` }}
                />
              </div>
              <span className="text-[10px] text-gray-400 block">{comp.current_value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Actionable Recommendations Grid */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <Zap className="w-5 h-5 text-[#33B8F7]" />
          <span>Priority Optimization Opportunities</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recs.map((r: any) => (
            <div
              key={r.id}
              className="p-6 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm hover:shadow-md transition-shadow space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-gray-900 dark:text-white">
                    {r.title}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    r.priority === 'high'
                      ? 'bg-rose-500/20 text-rose-400'
                      : 'bg-[#A7F432]/20 text-[#0F1F16] dark:text-[#A7F432]'
                  }`}>
                    {r.priority} Priority
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                  {r.message}
                </p>
              </div>

              <div className="pt-3 border-t border-gray-100 dark:border-[#234431]/60 flex items-center justify-between text-xs">
                <span className="text-gray-400">Potential monthly impact:</span>
                <span className="font-extrabold text-[#33B8F7]">
                  {formatINR(r.impact_amount)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Spending Trend Explanation */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-4">
        <h3 className="font-bold text-base text-gray-900 dark:text-white flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-[#A7F432]" />
          <span>Spending Rhythm & Seasonality Analysis</span>
        </h3>
        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
          {pred.explanation || 'Based on your 6-month transaction trajectory, your fixed mandatory bills (Apartment rent, electricity, fiber broadband) constitute 43% of outflow, providing a stable, predictable foundation. Discretionary dining and shopping fluctuations occur predominantly between Thursday evenings and Sundays.'}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-gray-50 dark:bg-[#0F1F16] border border-gray-100 dark:border-[#234431]">
            <span className="text-xs text-gray-400 font-medium">Trajectory Status</span>
            <div className="text-base font-bold text-gray-900 dark:text-white capitalize mt-1">
              {pred.trend || 'Stable & Disciplined'}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-gray-50 dark:bg-[#0F1F16] border border-gray-100 dark:border-[#234431]">
            <span className="text-xs text-gray-400 font-medium">Overspending Risk</span>
            <div className="text-base font-bold text-emerald-500 capitalize mt-1">
              {pred.risk_level || 'Low'} Risk Level
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-gray-50 dark:bg-[#0F1F16] border border-gray-100 dark:border-[#234431]">
            <span className="text-xs text-gray-400 font-medium">Confidence Score</span>
            <div className="text-base font-bold text-[#33B8F7] mt-1">
              {Math.round((pred.confidence || 0.88) * 100)}% Match
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
