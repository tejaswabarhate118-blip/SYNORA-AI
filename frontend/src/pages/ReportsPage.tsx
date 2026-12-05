import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Download, 
  Calendar, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight,
  FileSpreadsheet
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { api } from '../services/api';
import { MonthlyReportData, YearlyReportData } from '../types';
import { formatINR } from '../utils/formatters';
import { useToast } from '../context/ToastContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SkeletonCard } from '../components/SkeletonCard';

export const ReportsPage: React.FC = () => {
  const { error } = useToast();
  const [loading, setLoading] = useState(true);
  const [reportType, setReportType] = useState<'monthly' | 'yearly'>('monthly');

  const today = new Date();
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth() + 1);

  const [monthlyData, setMonthlyData] = useState<MonthlyReportData | null>(null);
  const [yearlyData, setYearlyData] = useState<YearlyReportData | null>(null);

  useEffect(() => {
    fetchReport();
  }, [reportType, selectedYear, selectedMonth]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      if (reportType === 'monthly') {
        const res = await api.getMonthlyReport(selectedYear, selectedMonth);
        setMonthlyData(res);
      } else {
        const res = await api.getYearlyReport(selectedYear);
        setYearlyData(res);
      }
    } catch (err: any) {
      error(err.message || 'Failed to fetch financial statement report.');
    } finally {
      setLoading(false);
    }
  };

  const downloadPdf = () => {
    const url = api.getPdfReportUrl(selectedYear, selectedMonth);
    window.open(url, '_blank');
  };

  const downloadCsv = () => {
    const url = api.getCsvReportUrl(selectedYear, selectedMonth);
    window.open(url, '_blank');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <Breadcrumbs />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
            <FileText className="w-7 h-7 text-[#A7F432]" />
            <span>Financial Statement Reports</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Auditable monthly & yearly statements with MoM variance and PDF downloads.
          </p>
        </div>

        {/* Action Buttons: PDF & CSV Download */}
        <div className="flex items-center gap-2">
          <button
            onClick={downloadPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-xs bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22] transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF</span>
          </button>

          <button
            onClick={downloadCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-xs bg-white dark:bg-[#162C20] text-gray-800 dark:text-white border border-gray-200 dark:border-[#234431] hover:border-[#33B8F7] transition-colors shadow-sm"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#33B8F7]" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Selector Controls */}
      <div className="bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] rounded-3xl p-4 sm:p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 p-1 bg-gray-100 dark:bg-[#0F1F16] rounded-2xl border border-gray-200 dark:border-[#234431]">
          <button
            onClick={() => setReportType('monthly')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              reportType === 'monthly'
                ? 'bg-[#A7F432] text-[#0F1F16] shadow-sm'
                : 'text-gray-600 dark:text-gray-400'
            }`}
          >
            Monthly Statement
          </button>
          <button
            onClick={() => setReportType('yearly')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              reportType === 'yearly'
                ? 'bg-[#A7F432] text-[#0F1F16] shadow-sm'
                : 'text-gray-600 dark:text-gray-400'
            }`}
          >
            Yearly Statement
          </button>
        </div>

        <div className="flex items-center gap-3">
          {reportType === 'monthly' && (
            <select
              value={selectedMonth}
              onChange={e => setSelectedMonth(parseInt(e.target.value))}
              className="px-3.5 py-2 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-800 dark:text-gray-200 text-xs font-semibold"
            >
              {[
                'January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'
              ].map((m, i) => (
                <option key={m} value={i + 1}>{m}</option>
              ))}
            </select>
          )}

          <select
            value={selectedYear}
            onChange={e => setSelectedYear(parseInt(e.target.value))}
            className="px-3.5 py-2 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-800 dark:text-gray-200 text-xs font-semibold"
          >
            {[2024, 2025, 2026, 2027].map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <SkeletonCard rows={6} />
      ) : reportType === 'monthly' && monthlyData ? (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-6 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-1">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Inflow</span>
              <div className="text-2xl font-black text-emerald-600 dark:text-[#A7F432]">
                {formatINR(monthlyData.income)}
              </div>
              <span className="text-[11px] text-gray-400">Payroll & credited capital</span>
            </div>

            <div className="p-6 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-1">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Expenses</span>
              <div className="text-2xl font-black text-gray-900 dark:text-white">
                {formatINR(monthlyData.expense)}
              </div>
              <span className="text-[11px] text-gray-400">Verified debits</span>
            </div>

            <div className="p-6 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-1">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Net Savings</span>
              <div className="text-2xl font-black text-emerald-600 dark:text-[#A7F432]">
                {formatINR(monthlyData.savings)}
              </div>
              <span className="text-[11px] text-emerald-500 font-semibold">{monthlyData.savings_rate}% savings rate</span>
            </div>

            <div className="p-6 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-1">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">MoM Variance</span>
              <div className="text-2xl font-black text-[#33B8F7]">
                {monthlyData.expense_mom_pct > 0 ? `+${monthlyData.expense_mom_pct}%` : `${monthlyData.expense_mom_pct}%`}
              </div>
              <span className="text-[11px] text-gray-400">Vs previous calendar month</span>
            </div>
          </div>

          {/* Category Breakdown Table */}
          <div className="bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
            <h3 className="font-bold text-base text-gray-900 dark:text-white">
              Category Expenditure Breakdown
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-[#234431] text-gray-400 font-semibold uppercase tracking-wider">
                    <th className="pb-3">Category</th>
                    <th className="pb-3 text-right">Amount (INR)</th>
                    <th className="pb-3 text-right">Share (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-[#234431]/50">
                  {monthlyData.category_breakdown?.map(c => (
                    <tr key={c.category} className="hover:bg-gray-50/50 dark:hover:bg-[#0F1F16]/50">
                      <td className="py-3 font-semibold text-gray-900 dark:text-white">{c.category}</td>
                      <td className="py-3 text-right font-extrabold text-[#A7F432]">{formatINR(c.amount)}</td>
                      <td className="py-3 text-right text-gray-400">{c.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : yearlyData ? (
        <div className="space-y-6">
          {/* Yearly Hero Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-6 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-1">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Year Total Inflow</span>
              <div className="text-2xl font-black text-emerald-600 dark:text-[#A7F432]">
                {formatINR(yearlyData.total_income)}
              </div>
            </div>
            <div className="p-6 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-1">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Year Total Expenses</span>
              <div className="text-2xl font-black text-gray-900 dark:text-white">
                {formatINR(yearlyData.total_expense)}
              </div>
            </div>
            <div className="p-6 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-1">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Net Annual Savings</span>
              <div className="text-2xl font-black text-[#33B8F7]">
                {formatINR(yearlyData.total_savings)} ({yearlyData.savings_rate}%)
              </div>
            </div>
          </div>

          {/* 12-Month Bar Chart */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-4">
            <h3 className="font-bold text-base text-gray-900 dark:text-white">
              12-Month Cashflow Trajectory ({selectedYear})
            </h3>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={yearlyData.chart_data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#234431" opacity={0.3} />
                  <XAxis dataKey="month" stroke="#9CA3AF" fontSize={11} />
                  <YAxis stroke="#9CA3AF" fontSize={11} tickFormatter={v => `₹${v >= 1000 ? `${v/1000}k` : v}`} />
                  <Tooltip
                    formatter={(v: any) => [formatINR(Number(v)), '']}
                    contentStyle={{ backgroundColor: '#0F1F16', borderColor: '#234431', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  />
                  <Legend />
                  <Bar dataKey="income" name="Income" fill="#33B8F7" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" name="Expenses" fill="#A7F432" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
