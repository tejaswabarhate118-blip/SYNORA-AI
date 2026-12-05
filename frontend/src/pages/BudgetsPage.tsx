import React, { useState, useEffect } from 'react';
import { 
  PieChart as PieIcon, 
  PlusCircle, 
  AlertTriangle, 
  CheckCircle2, 
  AlertOctagon, 
  Edit3, 
  Trash2, 
  X,
  Sparkles
} from 'lucide-react';
import { api } from '../services/api';
import { Budget } from '../types';
import { CATEGORIES, formatINR } from '../utils/formatters';
import { useToast } from '../context/ToastContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SkeletonCard } from '../components/SkeletonCard';

export const BudgetsPage: React.FC = () => {
  const { success, error } = useToast();
  const [loading, setLoading] = useState(true);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

  // Form state
  const [newCategory, setNewCategory] = useState(CATEGORIES[0]);
  const [newLimit, setNewLimit] = useState('');

  useEffect(() => {
    fetchBudgets();
  }, []);

  const fetchBudgets = async () => {
    setLoading(true);
    try {
      const data = await api.getBudgets();
      setBudgets(data);
    } catch (err: any) {
      error(err.message || 'Failed to load budgets');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const limit = parseFloat(newLimit);
    if (isNaN(limit) || limit <= 0) {
      error('Please enter a valid monthly budget limit.');
      return;
    }

    const currentMonth = new Date().toISOString().slice(0, 7);
    try {
      await api.createBudget({
        category: newCategory,
        monthly_limit: limit,
        month_year: currentMonth
      });
      success(`Budget for ${newCategory} created (${formatINR(limit)}).`);
      setShowAddModal(false);
      setNewLimit('');
      fetchBudgets();
    } catch (err: any) {
      error(err.message || 'Failed to create budget.');
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBudget) return;
    try {
      await api.updateBudget(editingBudget.id, editingBudget.monthly_limit);
      success('Budget limit updated successfully.');
      setEditingBudget(null);
      fetchBudgets();
    } catch (err: any) {
      error(err.message || 'Failed to update budget.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.deleteBudget(id);
      success('Budget removed.');
      fetchBudgets();
    } catch (err: any) {
      error(err.message || 'Failed to delete budget.');
    }
  };

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        <Breadcrumbs />
        <SkeletonCard rows={6} />
      </div>
    );
  }

  const overallBudget = budgets.find(b => b.category === 'OVERALL');
  const categoryBudgets = budgets.filter(b => b.category !== 'OVERALL');

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <Breadcrumbs />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            Budget Planner & Limits
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Real-time utilization tracking with automatic alerts at 80% and 100% capacity.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22] transition-colors shadow-sm self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Set Category Budget</span>
        </button>
      </div>

      {/* Overall Budget Hero Meter */}
      {overallBudget && (
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#0F1F16] via-[#162C20] to-[#234431] text-white border border-[#234431] shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-[#A7F432] uppercase tracking-wider">
                Overall Monthly Budget
              </span>
              <div className="text-2xl sm:text-3xl font-black mt-1">
                {formatINR(overallBudget.spent)}{' '}
                <span className="text-sm font-normal text-gray-400">
                  / {formatINR(overallBudget.monthly_limit)}
                </span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs text-gray-400 block">Remaining Headroom</span>
              <div className="text-xl sm:text-2xl font-extrabold text-[#33B8F7]">
                {formatINR(overallBudget.remaining)}
              </div>
            </div>
          </div>

          {/* Utilization Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-gray-300">Total Utilization</span>
              <span className={overallBudget.utilization_percentage >= 100 ? 'text-rose-400' : overallBudget.utilization_percentage >= 80 ? 'text-amber-400' : 'text-[#A7F432]'}>
                {overallBudget.utilization_percentage.toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-[#0F1F16] h-3 rounded-full overflow-hidden p-0.5 border border-[#234431]">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  overallBudget.utilization_percentage >= 100
                    ? 'bg-rose-500'
                    : overallBudget.utilization_percentage >= 80
                    ? 'bg-amber-400'
                    : 'bg-[#A7F432]'
                }`}
                style={{ width: `${Math.min(100, overallBudget.utilization_percentage)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Category Budgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categoryBudgets.map(b => {
          const isWarning = b.utilization_percentage >= 80 && b.utilization_percentage < 100;
          const isExceeded = b.utilization_percentage >= 100;

          return (
            <div
              key={b.id}
              className="p-6 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm hover:shadow-md transition-shadow space-y-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-sm text-gray-900 dark:text-white">
                    {b.category}
                  </h3>

                  {/* Status Badge */}
                  {isExceeded ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-500">
                      <AlertOctagon className="w-3 h-3" />
                      Exceeded
                    </span>
                  ) : isWarning ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-500">
                      <AlertTriangle className="w-3 h-3" />
                      80% Alert
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-500">
                      <CheckCircle2 className="w-3 h-3" />
                      Safe
                    </span>
                  )}
                </div>

                <div className="text-xl font-extrabold text-gray-900 dark:text-white">
                  {formatINR(b.spent)}{' '}
                  <span className="text-xs font-normal text-gray-400">
                    / {formatINR(b.monthly_limit)}
                  </span>
                </div>

                <span className="text-xs text-gray-500 dark:text-gray-400 block mt-1">
                  Remaining: <strong>{formatINR(b.remaining)}</strong>
                </span>

                {/* Progress bar */}
                <div className="w-full bg-gray-100 dark:bg-[#0F1F16] h-2 rounded-full overflow-hidden mt-3">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isExceeded ? 'bg-rose-500' : isWarning ? 'bg-amber-400' : 'bg-[#A7F432]'
                    }`}
                    style={{ width: `${Math.min(100, b.utilization_percentage)}%` }}
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 dark:border-[#234431]/60 flex items-center justify-between text-xs text-gray-400">
                <span>{b.utilization_percentage.toFixed(1)}% utilized</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditingBudget(b)}
                    className="p-1 rounded text-gray-400 hover:text-white hover:bg-[#234431]"
                    title="Edit limit"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(b.id)}
                    className="p-1 rounded text-gray-400 hover:text-rose-400 hover:bg-rose-950/30"
                    title="Delete budget"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-white dark:bg-[#0F1F16] border border-gray-200 dark:border-[#234431] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-[#234431]">
              <h3 className="font-bold text-base text-gray-900 dark:text-white">Set Monthly Budget</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                  Category
                </label>
                <select
                  value={newCategory}
                  onChange={e => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-xs"
                >
                  <option value="OVERALL">OVERALL (Total Monthly Outflow)</option>
                  {CATEGORIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                  Monthly Limit in INR (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-gray-400 font-bold">₹</span>
                  <input
                    type="number"
                    required
                    min="1"
                    value={newLimit}
                    onChange={e => setNewLimit(e.target.value)}
                    placeholder="15000"
                    className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22]"
                >
                  Save Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingBudget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm bg-white dark:bg-[#0F1F16] border border-gray-200 dark:border-[#234431] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-[#234431]">
              <h3 className="font-bold text-base text-gray-900 dark:text-white">
                Edit {editingBudget.category} Limit
              </h3>
              <button onClick={() => setEditingBudget(null)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                  New Monthly Limit (INR)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-gray-400 font-bold">₹</span>
                  <input
                    type="number"
                    required
                    min="1"
                    value={editingBudget.monthly_limit}
                    onChange={e => setEditingBudget({ ...editingBudget, monthly_limit: parseFloat(e.target.value) || 0 })}
                    className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingBudget(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22]"
                >
                  Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
