import React, { useState, useEffect } from 'react';
import { 
  PlusCircle, 
  Sparkles, 
  Calendar, 
  CreditCard, 
  Tag, 
  AlignLeft, 
  Check, 
  ArrowUpRight, 
  ArrowDownRight,
  Filter
} from 'lucide-react';
import { api } from '../services/api';
import { Transaction } from '../types';
import { CATEGORIES, formatINR, formatDate } from '../utils/formatters';
import { useToast } from '../context/ToastContext';
import { Breadcrumbs } from '../components/Breadcrumbs';

export const ExpenseTrackerPage: React.FC = () => {
  const { success, error } = useToast();
  
  const [txnType, setTxnType] = useState<'expense' | 'income'>('expense');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food and Dining');
  const [dateVal, setDateVal] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [notes, setNotes] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [loading, setLoading] = useState(false);

  // AI Suggestion State
  const [aiSuggestion, setAiSuggestion] = useState<{ category: string; confidence: number } | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);

  // View state
  const [timeView, setTimeView] = useState<'daily' | 'weekly' | 'monthly'>('monthly');
  const [recentTxns, setRecentTxns] = useState<Transaction[]>([]);

  useEffect(() => {
    loadTransactions();
  }, [timeView]);

  const loadTransactions = async () => {
    try {
      const res = await api.getTransactions({ page: 1, page_size: 10, sort_by: 'date', sort_order: 'desc' });
      setRecentTxns(res.items);
    } catch (err) {
      console.error(err);
    }
  };

  // Debounced AI Category suggestion
  useEffect(() => {
    if (!description.trim() || description.length < 3) {
      setAiSuggestion(null);
      return;
    }

    const timer = setTimeout(async () => {
      setIsPredicting(true);
      try {
        const pred = await api.predictCategory(description);
        if (pred && pred.confidence_score > 0.5) {
          setAiSuggestion({
            category: pred.category,
            confidence: Math.round(pred.confidence_score * 100)
          });
          // Auto-apply if not manually changed yet
          setCategory(pred.category);
        }
      } catch {
        // ignore
      } finally {
        setIsPredicting(false);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [description]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmt = parseFloat(amount);
    if (!description || isNaN(numAmt) || numAmt <= 0) {
      error('Please provide a valid description and positive amount.');
      return;
    }

    setLoading(true);
    try {
      await api.createTransaction({
        description,
        amount: numAmt,
        transaction_type: txnType,
        category,
        date: dateVal,
        payment_mode: paymentMode,
        notes: notes || undefined,
        is_recurring: isRecurring
      });
      success(`Successfully added ${txnType}: ${description} (${formatINR(numAmt)})`);
      setDescription('');
      setAmount('');
      setNotes('');
      setAiSuggestion(null);
      loadTransactions();
    } catch (err: any) {
      error(err.message || 'Failed to save transaction.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <Breadcrumbs />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            Expense Tracker
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Manual expense & income logging with instant on-premise AI categorization.
          </p>
        </div>

        {/* View toggles */}
        <div className="flex items-center gap-1.5 p-1 bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] rounded-2xl">
          {(['daily', 'weekly', 'monthly'] as const).map(v => (
            <button
              key={v}
              onClick={() => setTimeView(v)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                timeView === v
                  ? 'bg-[#A7F432] text-[#0F1F16] shadow-sm'
                  : 'text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white'
              }`}
            >
              {v} View
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Entry Form */}
        <div className="lg:col-span-1 bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] rounded-3xl p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-[#234431]">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
              <PlusCircle className="w-4 h-4 text-[#A7F432]" />
              <span>Record New Transaction</span>
            </h3>

            {/* Income / Expense Toggle */}
            <div className="flex p-0.5 rounded-xl bg-gray-100 dark:bg-[#0F1F16] border border-gray-200 dark:border-[#234431]">
              <button
                type="button"
                onClick={() => setTxnType('expense')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  txnType === 'expense'
                    ? 'bg-rose-500 text-white shadow'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => setTxnType('income')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  txnType === 'income'
                    ? 'bg-emerald-500 text-white shadow'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                Income
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                Description / Merchant
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="e.g. Swiggy delivery, Metro recharge, Decathlon"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
                />
                {isPredicting && (
                  <span className="absolute right-3 top-3 text-[10px] text-gray-400 animate-pulse">
                    AI Predicting...
                  </span>
                )}
              </div>

              {/* Live AI Suggestion Pill */}
              {aiSuggestion && (
                <div className="mt-2 p-2 rounded-xl bg-[#EAF3E7] dark:bg-[#0F1F16] border border-[#A7F432]/40 flex items-center justify-between text-xs animate-fadeIn">
                  <div className="flex items-center gap-1.5 text-gray-800 dark:text-gray-200">
                    <Sparkles className="w-3.5 h-3.5 text-[#33B8F7]" />
                    <span>AI Suggested: <strong>{aiSuggestion.category}</strong></span>
                  </div>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#A7F432] text-[#0F1F16]">
                    {aiSuggestion.confidence}% match
                  </span>
                </div>
              )}
            </div>

            {/* Amount */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                Amount in INR (₹)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-gray-400 font-bold">₹</span>
                <input
                  type="number"
                  required
                  min="0.01"
                  step="any"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="850.00"
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
                />
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
              >
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Date & Payment Mode */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={dateVal}
                  onChange={e => setDateVal(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                  Payment Mode
                </label>
                <select
                  value={paymentMode}
                  onChange={e => setPaymentMode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
                >
                  <option value="UPI">UPI (GPay/PhonePe)</option>
                  <option value="Credit Card">Credit Card</option>
                  <option value="Debit Card">Debit Card</option>
                  <option value="Net Banking">Net Banking</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                Notes (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="e.g. Lunch with team, shared bill"
                className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
              />
            </div>

            {/* Recurring toggle */}
            <label className="flex items-center gap-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={isRecurring}
                onChange={e => setIsRecurring(e.target.checked)}
                className="w-4 h-4 rounded text-[#A7F432] focus:ring-[#A7F432] accent-[#A7F432]"
              />
              <span className="text-xs text-gray-600 dark:text-gray-400">
                Mark as recurring monthly bill / subscription
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold text-xs md:text-sm bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22] disabled:opacity-50 transition-all shadow-md shadow-[#A7F432]/10"
            >
              {loading ? 'Adding Transaction...' : `Save ${txnType === 'income' ? 'Income' : 'Expense'}`}
            </button>
          </form>
        </div>

        {/* Recent Transactions List & Insights */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-[#234431]">
              <h3 className="font-bold text-sm text-gray-900 dark:text-white">
                Recorded Transactions ({recentTxns.length})
              </h3>
              <span className="text-xs text-gray-400">
                Showing recent entries
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-[#234431] text-gray-400 font-semibold uppercase tracking-wider">
                    <th className="pb-3">Description</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3">Mode</th>
                    <th className="pb-3">Date</th>
                    <th className="pb-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-[#234431]/50">
                  {recentTxns.map(t => (
                    <tr key={t.id} className="hover:bg-gray-50/50 dark:hover:bg-[#0F1F16]/50 transition-colors">
                      <td className="py-3 font-semibold text-gray-900 dark:text-white max-w-[200px] truncate">
                        {t.description}
                        {t.notes && <span className="block text-[10px] text-gray-400 font-normal">{t.notes}</span>}
                      </td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-gray-100 dark:bg-[#0F1F16] text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-[#234431]">
                          {t.category}
                        </span>
                      </td>
                      <td className="py-3 text-gray-500 dark:text-gray-400">
                        {t.payment_mode || 'UPI'}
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
        </div>
      </div>
    </div>
  );
};
