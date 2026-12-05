import React, { useState, useEffect } from 'react';
import { 
  Repeat, 
  PlusCircle, 
  Sparkles, 
  AlertTriangle, 
  Calendar, 
  Trash2, 
  Edit3, 
  X, 
  CheckCircle2,
  BellRing
} from 'lucide-react';
import { api } from '../services/api';
import { SubscriptionsSummary, SubscriptionItem } from '../types';
import { formatINR, formatDate } from '../utils/formatters';
import { useToast } from '../context/ToastContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SkeletonCard } from '../components/SkeletonCard';

export const SubscriptionsPage: React.FC = () => {
  const { success, error } = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<SubscriptionsSummary | null>(null);
  const [detecting, setDetecting] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSub, setEditingSub] = useState<SubscriptionItem | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [cycle, setCycle] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');
  const [nextDue, setNextDue] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState('Entertainment');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const fetchSubscriptions = async () => {
    setLoading(true);
    try {
      const res = await api.getSubscriptions();
      setData(res);
    } catch (err: any) {
      error(err.message || 'Failed to load subscriptions');
    } finally {
      setLoading(false);
    }
  };

  const handleDetect = async () => {
    setDetecting(true);
    try {
      const res = await api.detectSubscriptions();
      success(`Discovery complete! Synced ${res.detected_count} recurring payment patterns.`);
      fetchSubscriptions();
    } catch (err: any) {
      error(err.message || 'Detection failed');
    } finally {
      setDetecting(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmt = parseFloat(amount);
    if (!name || isNaN(numAmt) || numAmt <= 0) {
      error('Please enter valid subscription details.');
      return;
    }

    try {
      await api.createSubscription({
        name,
        amount: numAmt,
        billing_cycle: cycle,
        next_due_date: nextDue,
        category,
        notes: notes || undefined
      });
      success(`Subscription "${name}" added.`);
      setShowAddModal(false);
      setName('');
      setAmount('');
      fetchSubscriptions();
    } catch (err: any) {
      error(err.message || 'Failed to save subscription.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.deleteSubscription(id);
      success('Subscription deleted.');
      fetchSubscriptions();
    } catch (err: any) {
      error(err.message || 'Failed to delete subscription.');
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

  const subs = data?.subscriptions || [];
  const duplicates = data?.duplicates || [];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <Breadcrumbs />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
            <Repeat className="w-7 h-7 text-[#A7F432]" />
            <span>Subscription Sentinel</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Detect recurring payments, monitor renewal dates, and eliminate duplicate memberships.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDetect}
            disabled={detecting}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-xs bg-white dark:bg-[#162C20] text-gray-800 dark:text-white border border-gray-200 dark:border-[#234431] hover:border-[#33B8F7] transition-colors shadow-sm"
          >
            <Sparkles className="w-4 h-4 text-[#33B8F7]" />
            <span>{detecting ? 'Scanning...' : 'Auto-Detect Recurring'}</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-xs bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22] transition-colors shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Subscription</span>
          </button>
        </div>
      </div>

      {/* Overview Metric Banners */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-6 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-1">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
            Active Subscriptions
          </span>
          <div className="text-3xl font-black text-gray-900 dark:text-white">
            {data?.active_count || 0}
          </div>
          <span className="text-[11px] text-[#A7F432] font-semibold">
            Tracked monthly obligations
          </span>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-1">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
            Monthly Recurring Outflow
          </span>
          <div className="text-3xl font-black text-rose-500">
            {formatINR(data?.total_monthly_cost)}
          </div>
          <span className="text-[11px] text-gray-400">
            Auto-debited each month
          </span>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-1">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
            Annualized Recurring Total
          </span>
          <div className="text-3xl font-black text-[#33B8F7]">
            {formatINR(data?.total_yearly_cost)}
          </div>
          <span className="text-[11px] text-gray-400">
            12-month commitment projection
          </span>
        </div>
      </div>

      {/* Duplicate Subscription Warnings */}
      {duplicates.length > 0 && (
        <div className="space-y-3">
          {duplicates.map((dup, i) => (
            <div
              key={i}
              className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 flex items-start gap-3"
            >
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-gray-800 dark:text-gray-200">
                <span className="font-bold">Duplicate Category Alert ({dup.category}): </span>
                {dup.message}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Subscriptions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subs.map(sub => (
          <div
            key={sub.id}
            className="p-6 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm hover:shadow-md transition-shadow space-y-4 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-gray-100 dark:bg-[#0F1F16] text-gray-500 dark:text-gray-400">
                    {sub.category}
                  </span>
                  <h3 className="font-bold text-base text-gray-900 dark:text-white mt-1">
                    {sub.name}
                  </h3>
                </div>

                <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-[#A7F432]/20 text-[#0F1F16] dark:text-[#A7F432] uppercase">
                  {sub.billing_cycle}
                </span>
              </div>

              <div className="text-2xl font-black text-gray-900 dark:text-white mt-3">
                {formatINR(sub.amount)}
                <span className="text-xs font-normal text-gray-400"> / {sub.billing_cycle}</span>
              </div>

              <div className="mt-3 p-3 rounded-2xl bg-gray-50 dark:bg-[#0F1F16] border border-gray-100 dark:border-[#234431] space-y-1 text-xs">
                <div className="flex items-center justify-between text-gray-500 dark:text-gray-400">
                  <span>Next Renewal:</span>
                  <strong className="text-gray-800 dark:text-gray-200">{formatDate(sub.next_due_date)}</strong>
                </div>
                <div className="flex items-center justify-between text-gray-500 dark:text-gray-400">
                  <span>Days Left:</span>
                  <strong className="text-[#33B8F7]">{sub.days_until_due} days</strong>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 dark:border-[#234431]/60 flex items-center justify-between text-xs">
              <span className="text-gray-400">
                {sub.detected_automatically ? 'AI Auto-Detected' : 'Custom Added'}
              </span>
              <button
                onClick={() => handleDelete(sub.id)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-rose-400 hover:bg-rose-950/20"
                title="Delete subscription"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Subscription Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-white dark:bg-[#0F1F16] border border-gray-200 dark:border-[#234431] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-[#234431]">
              <h3 className="font-bold text-base text-gray-900 dark:text-white">Add Subscription</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                  Service / Provider Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Netflix Premium, Spotify, Cult.fit"
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                    Amount (INR)
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder="649"
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                    Billing Cycle
                  </label>
                  <select
                    value={cycle}
                    onChange={e => setCycle(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-xs"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                    Next Due Date
                  </label>
                  <input
                    type="date"
                    required
                    value={nextDue}
                    onChange={e => setNextDue(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-xs"
                  >
                    <option value="Entertainment">Entertainment</option>
                    <option value="Bills and Utilities">Bills & Utilities</option>
                    <option value="Healthcare">Healthcare & Fitness</option>
                    <option value="Education">Education & Courses</option>
                    <option value="Other">Other</option>
                  </select>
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
                  Save Subscription
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
