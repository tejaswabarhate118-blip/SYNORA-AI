import React, { useState, useEffect } from 'react';
import { 
  Target, 
  PlusCircle, 
  Calendar, 
  TrendingUp, 
  Coins, 
  CheckCircle2, 
  X, 
  Trash2,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { api } from '../services/api';
import { SavingsGoal } from '../types';
import { formatINR, formatDate } from '../utils/formatters';
import { useToast } from '../context/ToastContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SkeletonCard } from '../components/SkeletonCard';

export const GoalsPage: React.FC = () => {
  const { success, error } = useToast();
  const [loading, setLoading] = useState(true);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [contributingGoal, setContributingGoal] = useState<SavingsGoal | null>(null);
  const [contributionAmount, setContributionAmount] = useState('');

  // Add Goal Form State
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [initialAmount, setInitialAmount] = useState('0');
  const [deadline, setDeadline] = useState('');
  const [category, setCategory] = useState('General');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    setLoading(true);
    try {
      const data = await api.getGoals();
      setGoals(data);
    } catch (err: any) {
      error(err.message || 'Failed to load savings goals');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseFloat(targetAmount);
    const initial = parseFloat(initialAmount) || 0;
    if (!title || isNaN(target) || target <= 0 || !deadline) {
      error('Please complete all required fields.');
      return;
    }

    try {
      await api.createGoal({
        title,
        target_amount: target,
        current_amount: initial,
        deadline,
        category,
        notes: notes || undefined
      });
      success(`Goal "${title}" created successfully!`);
      setShowAddModal(false);
      setTitle('');
      setTargetAmount('');
      setInitialAmount('0');
      setDeadline('');
      fetchGoals();
    } catch (err: any) {
      error(err.message || 'Failed to create goal.');
    }
  };

  const handleContribute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contributingGoal) return;
    const amt = parseFloat(contributionAmount);
    if (isNaN(amt) || amt <= 0) {
      error('Enter a valid contribution amount.');
      return;
    }

    try {
      await api.contributeToGoal(contributingGoal.id, amt);
      success(`Added ${formatINR(amt)} towards "${contributingGoal.title}"!`);
      setContributingGoal(null);
      setContributionAmount('');
      fetchGoals();
    } catch (err: any) {
      error(err.message || 'Failed to deposit contribution.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.deleteGoal(id);
      success('Savings goal deleted.');
      fetchGoals();
    } catch (err: any) {
      error(err.message || 'Failed to delete goal.');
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

  const totalSavedInGoals = goals.reduce((acc, g) => acc + g.current_amount, 0);
  const totalTargetInGoals = goals.reduce((acc, g) => acc + g.target_amount, 0);
  const overallProgress = totalTargetInGoals > 0 ? (totalSavedInGoals / totalTargetInGoals) * 100 : 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <Breadcrumbs />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
            <span>Savings Goals</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#A7F432] text-[#0F1F16] font-extrabold">
              {goals.length} Active
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Set target deadlines, track automated progress, and calculate monthly savings pace.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22] transition-colors shadow-sm self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Savings Goal</span>
        </button>
      </div>

      {/* Aggregate Goal Summary Meter */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Total Goals Capital Accumulated
            </span>
            <div className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white mt-1">
              {formatINR(totalSavedInGoals)}{' '}
              <span className="text-sm font-normal text-gray-400">
                / {formatINR(totalTargetInGoals)}
              </span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs text-gray-400 block">Overall Target Velocity</span>
            <span className="text-xl sm:text-2xl font-extrabold text-[#33B8F7]">
              {overallProgress.toFixed(1)}% Achieved
            </span>
          </div>
        </div>

        <div className="w-full bg-gray-100 dark:bg-[#0F1F16] h-3 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-[#33B8F7] to-[#A7F432] h-full rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, overallProgress)}%` }}
          />
        </div>
      </div>

      {/* Goals Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {goals.map(goal => {
          const isComplete = goal.progress_percentage >= 100;

          return (
            <div
              key={goal.id}
              className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm hover:shadow-md transition-shadow space-y-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-gray-100 dark:bg-[#0F1F16] text-gray-500 dark:text-gray-400">
                      {goal.category}
                    </span>
                    <h3 className="font-bold text-base text-gray-900 dark:text-white mt-1">
                      {goal.title}
                    </h3>
                  </div>

                  {isComplete ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Achieved!
                    </span>
                  ) : (
                    <span className="text-xs font-extrabold text-[#A7F432]">
                      {goal.progress_percentage.toFixed(1)}%
                    </span>
                  )}
                </div>

                {/* Amounts */}
                <div className="flex items-baseline gap-2 mt-3">
                  <span className="text-2xl font-black text-gray-900 dark:text-white">
                    {formatINR(goal.current_amount)}
                  </span>
                  <span className="text-xs text-gray-400 font-medium">
                    of {formatINR(goal.target_amount)}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-gray-100 dark:bg-[#0F1F16] h-2.5 rounded-full overflow-hidden mt-3">
                  <div
                    className="bg-[#A7F432] h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, goal.progress_percentage)}%` }}
                  />
                </div>

                {/* Stats & Suggested pacing */}
                <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-gray-100 dark:border-[#234431]/60 text-xs">
                  <div>
                    <span className="text-gray-400 block">Deadline:</span>
                    <strong className="text-gray-800 dark:text-gray-200">
                      {formatDate(goal.deadline)} ({goal.days_left}d left)
                    </strong>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Suggested Pace:</span>
                    <strong className="text-[#33B8F7]">
                      {formatINR(goal.suggested_monthly_contribution)} / mo
                    </strong>
                  </div>
                </div>

                {goal.notes && (
                  <p className="text-xs text-gray-400 italic mt-2">"{goal.notes}"</p>
                )}
              </div>

              {/* Action buttons */}
              <div className="pt-4 border-t border-gray-100 dark:border-[#234431]/60 flex items-center justify-between">
                <button
                  onClick={() => setContributingGoal(goal)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22] transition-colors flex items-center gap-1.5"
                >
                  <Coins className="w-3.5 h-3.5" />
                  <span>Add Funds</span>
                </button>

                <button
                  onClick={() => handleDelete(goal.id)}
                  className="p-2 rounded-xl text-gray-400 hover:text-rose-400 hover:bg-rose-950/20 transition-colors"
                  title="Delete goal"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Goal Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-white dark:bg-[#0F1F16] border border-gray-200 dark:border-[#234431] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-[#234431]">
              <h3 className="font-bold text-base text-gray-900 dark:text-white">Create Savings Goal</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                  Goal Name
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. MacBook Pro M3, Emergency Fund"
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                    Target (INR)
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={targetAmount}
                    onChange={e => setTargetAmount(e.target.value)}
                    placeholder="150000"
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                    Initial Savings
                  </label>
                  <input
                    type="number"
                    value={initialAmount}
                    onChange={e => setInitialAmount(e.target.value)}
                    placeholder="0"
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                    Target Deadline
                  </label>
                  <input
                    type="date"
                    required
                    value={deadline}
                    onChange={e => setDeadline(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    placeholder="Gadgets, Travel, House"
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                  Notes (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="e.g. Save 15k monthly from freelancing"
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-xs"
                />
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
                  Create Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Contribution Funds Modal */}
      {contributingGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm bg-white dark:bg-[#0F1F16] border border-gray-200 dark:border-[#234431] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-[#234431]">
              <h3 className="font-bold text-base text-gray-900 dark:text-white">
                Contribute to "{contributingGoal.title}"
              </h3>
              <button onClick={() => setContributingGoal(null)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleContribute} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                  Deposit Amount in INR (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-gray-400 font-bold">₹</span>
                  <input
                    type="number"
                    required
                    min="1"
                    value={contributionAmount}
                    onChange={e => setContributionAmount(e.target.value)}
                    placeholder="5000"
                    className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setContributingGoal(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22]"
                >
                  Deposit Funds
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
