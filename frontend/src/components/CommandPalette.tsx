import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  LayoutDashboard, 
  PlusCircle, 
  Receipt, 
  Upload, 
  Sparkles, 
  TrendingUp, 
  PieChart, 
  Target, 
  Bot, 
  Repeat, 
  FileText, 
  User, 
  ShieldCheck, 
  HelpCircle,
  X,
  Calculator,
  Users
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onOpenAffordability?: () => void;
  onOpenSplitBill?: () => void;
}

export const CommandPalette: React.FC<Props> = ({
  isOpen,
  onClose,
  onOpenAffordability,
  onOpenSplitBill
}) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const commands = [
    { id: 'dash', label: 'Go to Dashboard', icon: LayoutDashboard, category: 'Navigation', action: () => navigate('/dashboard') },
    { id: 'add_txn', label: 'Add New Transaction', icon: PlusCircle, category: 'Action', action: () => navigate('/expenses') },
    { id: 'txns', label: 'View All Transactions', icon: Receipt, category: 'Navigation', action: () => navigate('/transactions') },
    { id: 'upload', label: 'Upload Bank Statement (CSV/Excel)', icon: Upload, category: 'Action', action: () => navigate('/upload') },
    { id: 'afford', label: 'Can I Afford This? (Purchase Simulator)', icon: Calculator, category: 'Action', action: () => { onClose(); onOpenAffordability?.(); } },
    { id: 'split', label: 'Split Bill Calculator with Friends', icon: Users, category: 'Action', action: () => { onClose(); onOpenSplitBill?.(); } },
    { id: 'insights', label: 'AI Spending Insights & Recommendations', icon: Sparkles, category: 'Navigation', action: () => navigate('/insights') },
    { id: 'pred', label: 'Next-Month Spending Forecast', icon: TrendingUp, category: 'Navigation', action: () => navigate('/predictions') },
    { id: 'budgets', label: 'Budget Planner & Limits', icon: PieChart, category: 'Navigation', action: () => navigate('/budgets') },
    { id: 'goals', label: 'Savings Goals Tracker', icon: Target, category: 'Navigation', action: () => navigate('/goals') },
    { id: 'bot', label: 'AI Finance Assistant Chatbot', icon: Bot, category: 'Navigation', action: () => navigate('/chatbot') },
    { id: 'subs', label: 'Subscription Sentinel & Manager', icon: Repeat, category: 'Navigation', action: () => navigate('/subscriptions') },
    { id: 'reports', label: 'Financial Statement Reports (PDF/CSV)', icon: FileText, category: 'Navigation', action: () => navigate('/reports') },
    { id: 'profile', label: 'Profile, Security & Data Export', icon: User, category: 'Navigation', action: () => navigate('/profile') },
    { id: 'privacy', label: 'Privacy Policy & Zero Data Selling Center', icon: ShieldCheck, category: 'Help & Legal', action: () => navigate('/privacy') },
    { id: 'support', label: 'Contact Support & Help Desk', icon: HelpCircle, category: 'Help & Legal', action: () => navigate('/support') },
  ];

  const filtered = commands.filter(c => 
    c.label.toLowerCase().includes(query.toLowerCase()) || 
    c.category.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else setQuery('');
      }
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % Math.max(1, filtered.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + filtered.length) % Math.max(1, filtered.length));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[selectedIndex]) {
          filtered[selectedIndex].action();
          onClose();
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filtered, selectedIndex, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="w-full max-w-2xl bg-white dark:bg-[#0F1F16] border border-gray-200 dark:border-[#234431] rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center px-4 py-3.5 border-b border-gray-200 dark:border-[#234431] gap-3">
          <Search className="w-5 h-5 text-[#33B8F7]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search commands, pages, actions, insights... (Type to filter)"
            className="w-full bg-transparent text-sm md:text-base font-medium text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none"
          />
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-[#162C20] border border-gray-300 dark:border-[#234431] rounded">
            ESC
          </kbd>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2 divide-y divide-gray-100 dark:divide-[#162C20]">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-gray-500 dark:text-gray-400">
              No matching pages or tools found for "{query}".
            </div>
          ) : (
            filtered.map((item, index) => {
              const Icon = item.icon;
              const isSelected = index === selectedIndex;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-left text-sm transition-colors ${
                    isSelected
                      ? 'bg-[#EAF3E7] dark:bg-[#162C20] text-[#0F1F16] dark:text-[#A7F432]'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#162C20]/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${isSelected ? 'bg-[#A7F432] text-[#0F1F16]' : 'bg-gray-100 dark:bg-[#0F1F16] text-gray-500 dark:text-gray-400'}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-semibold">{item.label}</div>
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
                    {item.category}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2.5 bg-gray-50 dark:bg-[#162C20] border-t border-gray-200 dark:border-[#234431] flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>ESC Close</span>
          </div>
          <span className="font-semibold text-[#A7F432]">SYNORA AI v1.0</span>
        </div>
      </div>
    </div>
  );
};
