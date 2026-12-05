import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  Download, 
  Trash2, 
  Edit3, 
  ChevronLeft, 
  ChevronRight, 
  X, 
  Check,
  Calendar
} from 'lucide-react';
import { api } from '../services/api';
import { Transaction } from '../types';
import { CATEGORIES, formatINR, formatDate } from '../utils/formatters';
import { useToast } from '../context/ToastContext';
import { Breadcrumbs } from '../components/Breadcrumbs';

export const TransactionsPage: React.FC = () => {
  const { success, error } = useToast();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [type, setType] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'category'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Edit / Delete Modal State
  const [editingTxn, setEditingTxn] = useState<Transaction | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    fetchTransactions();
  }, [page, category, type, startDate, endDate, sortBy, sortOrder]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      fetchTransactions();
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await api.getTransactions({
        page,
        page_size: 15,
        search: search || undefined,
        category: category !== 'All' ? category : undefined,
        transaction_type: type !== 'All' ? type.toLowerCase() : undefined,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        sort_by: sortBy,
        sort_order: sortOrder,
      });
      setTransactions(res.items);
      setTotalCount(res.total_count);
      setTotalPages(res.total_pages);
    } catch (err: any) {
      error(err.message || 'Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.deleteTransaction(id);
      success('Transaction removed successfully.');
      setDeletingId(null);
      fetchTransactions();
    } catch (err: any) {
      error(err.message || 'Failed to delete transaction.');
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTxn) return;

    try {
      await api.updateTransaction(editingTxn.id, {
        description: editingTxn.description,
        amount: editingTxn.amount,
        category: editingTxn.category,
        date: editingTxn.date,
        notes: editingTxn.notes
      });
      success('Transaction updated successfully.');
      setEditingTxn(null);
      fetchTransactions();
    } catch (err: any) {
      error(err.message || 'Failed to update transaction.');
    }
  };

  const handleExportCsv = () => {
    const url = api.getExportCsvUrl({
      category: category !== 'All' ? category : undefined,
      transaction_type: type !== 'All' ? type.toLowerCase() : undefined,
      start_date: startDate || undefined,
      end_date: endDate || undefined,
    });
    window.open(url, '_blank');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <Breadcrumbs />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            Transaction History
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Search, filter, edit, and export your entire financial history.
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-white dark:bg-[#162C20] text-gray-800 dark:text-white border border-gray-200 dark:border-[#234431] hover:border-[#A7F432] transition-colors shadow-sm self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-[#33B8F7]" />
          <span>Export Filtered (CSV)</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] rounded-3xl p-4 sm:p-6 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search input */}
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search description, notes..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
            />
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={category}
              onChange={e => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Type Filter */}
          <div>
            <select
              value={type}
              onChange={e => {
                setType(e.target.value);
                setPage(1);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
            >
              <option value="All">All Types (Income & Expenses)</option>
              <option value="Expense">Expenses Only</option>
              <option value="Income">Income Only</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="flex gap-2">
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="flex-1 px-3 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
            >
              <option value="date">Date</option>
              <option value="amount">Amount</option>
              <option value="category">Category</option>
            </select>
            <button
              onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
              className="px-3 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-700 dark:text-gray-300 text-xs font-bold hover:bg-gray-100 dark:hover:bg-[#234431] transition-colors"
              title="Toggle sort order"
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>Total Records Found: <strong>{totalCount}</strong></span>
          <span>Page {page} of {totalPages}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 dark:border-[#234431] text-gray-400 font-semibold uppercase tracking-wider">
                <th className="pb-3">Date</th>
                <th className="pb-3">Description</th>
                <th className="pb-3">Category</th>
                <th className="pb-3">Mode</th>
                <th className="pb-3 text-right">Amount</th>
                <th className="pb-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-[#234431]/50">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-400">
                    Loading transactions...
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-400">
                    No transactions match your filters.
                  </td>
                </tr>
              ) : (
                transactions.map(t => (
                  <tr key={t.id} className="hover:bg-gray-50/50 dark:hover:bg-[#0F1F16]/50 transition-colors">
                    <td className="py-3 text-gray-500 dark:text-gray-400 whitespace-nowrap">
                      {formatDate(t.date)}
                    </td>
                    <td className="py-3 font-semibold text-gray-900 dark:text-white max-w-[240px] truncate">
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
                    <td className={`py-3 text-right font-bold whitespace-nowrap ${
                      t.transaction_type === 'income' ? 'text-emerald-500' : 'text-gray-900 dark:text-white'
                    }`}>
                      {t.transaction_type === 'income' ? '+' : '-'}{formatINR(t.amount)}
                    </td>
                    <td className="py-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setEditingTxn(t)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#234431] transition-colors"
                          title="Edit transaction"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingId(t.id)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-950/30 transition-colors"
                          title="Delete transaction"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-[#234431]">
          <button
            disabled={page <= 1}
            onClick={() => setPage(prev => Math.max(1, prev - 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-[#234431] text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#0F1F16] disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>

          <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
            Page {page} of {totalPages}
          </span>

          <button
            disabled={page >= totalPages}
            onClick={() => setPage(prev => Math.min(totalPages, prev + 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-[#234431] text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#0F1F16] disabled:opacity-40"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Edit Modal */}
      {editingTxn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-white dark:bg-[#0F1F16] border border-gray-200 dark:border-[#234431] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-[#234431]">
              <h3 className="font-bold text-base text-gray-900 dark:text-white">Edit Transaction</h3>
              <button onClick={() => setEditingTxn(null)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Description</label>
                <input
                  type="text"
                  required
                  value={editingTxn.description}
                  onChange={e => setEditingTxn({ ...editingTxn, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-xs focus:ring-2 focus:ring-[#A7F432]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Amount (INR)</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={editingTxn.amount}
                  onChange={e => setEditingTxn({ ...editingTxn, amount: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-xs focus:ring-2 focus:ring-[#A7F432]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Category</label>
                <select
                  value={editingTxn.category}
                  onChange={e => setEditingTxn({ ...editingTxn, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-xs"
                >
                  {CATEGORIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={editingTxn.date}
                  onChange={e => setEditingTxn({ ...editingTxn, date: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingTxn(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22]"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm bg-white dark:bg-[#0F1F16] border border-gray-200 dark:border-[#234431] rounded-3xl p-6 shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-950/40 text-red-500 rounded-full flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-gray-900 dark:text-white">Delete Transaction?</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              This action cannot be undone and will update your cumulative balances.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-gray-100 dark:bg-[#162C20] text-gray-700 dark:text-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deletingId)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
