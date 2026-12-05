import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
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
  Settings,
  Calculator,
  Users,
  ShieldCheck,
  X
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onOpenAffordability: () => void;
  onOpenSplitBill: () => void;
}

export const Sidebar: React.FC<Props> = ({
  isOpen,
  onClose,
  onOpenAffordability,
  onOpenSplitBill,
}) => {
  const { t } = useLanguage();

  const navItems = [
    { to: '/dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { to: '/expenses', label: t('expenseTracker'), icon: PlusCircle },
    { to: '/transactions', label: t('transactions'), icon: Receipt },
    { to: '/upload', label: t('uploadStatement'), icon: Upload },
    { to: '/insights', label: t('aiInsights'), icon: Sparkles, badge: 'AI' },
    { to: '/predictions', label: t('predictions'), icon: TrendingUp },
    { to: '/budgets', label: t('budgets'), icon: PieChart },
    { to: '/goals', label: t('goals'), icon: Target },
    { to: '/chatbot', label: t('chatbot'), icon: Bot, badge: 'Smart' },
    { to: '/subscriptions', label: t('subscriptions'), icon: Repeat },
    { to: '/reports', label: t('reports'), icon: FileText },
    { to: '/profile', label: t('profile'), icon: Settings },
  ];

  const content = (
    <div className="flex flex-col h-full bg-[#0F1F16] text-white border-r border-[#234431] w-64 select-none">
      {/* Mobile Header with close button */}
      <div className="lg:hidden flex items-center justify-between p-4 border-b border-[#234431]">
        <span className="font-extrabold text-sm text-[#A7F432]">SYNORA AI Navigation</span>
        <button onClick={onClose} className="text-gray-400 hover:text-white">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="px-3 pb-2 text-[10px] font-bold tracking-wider uppercase text-gray-400">
          Personal Finance Hub
        </div>

        {navItems.map(item => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                  isActive
                    ? 'bg-[#162C20] text-[#A7F432] shadow-sm border border-[#234431]'
                    : 'text-gray-300 hover:bg-[#162C20]/60 hover:text-white'
                }`
              }
            >
              <div className="flex items-center gap-3">
                <Icon className="w-4 h-4 text-gray-400 group-hover:text-[#A7F432] transition-colors" />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="text-[10px] px-1.5 py-0.2 rounded font-extrabold bg-[#A7F432]/20 text-[#A7F432] border border-[#A7F432]/30">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}

        {/* Quick Tools Section */}
        <div className="pt-4 px-3 pb-2 text-[10px] font-bold tracking-wider uppercase text-gray-400">
          Smart Tools
        </div>

        <button
          onClick={() => {
            onClose();
            onOpenAffordability();
          }}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-gray-300 hover:bg-[#162C20] hover:text-[#33B8F7] transition-colors"
        >
          <Calculator className="w-4 h-4 text-[#33B8F7]" />
          <span>Purchase Simulator</span>
        </button>

        <button
          onClick={() => {
            onClose();
            onOpenSplitBill();
          }}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-gray-300 hover:bg-[#162C20] hover:text-[#33B8F7] transition-colors"
        >
          <Users className="w-4 h-4 text-[#33B8F7]" />
          <span>Split Bill Tracker</span>
        </button>
      </div>

      {/* Security badge footer */}
      <div className="p-4 border-t border-[#234431] bg-[#162C20]/40">
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <ShieldCheck className="w-4 h-4 text-[#A7F432] shrink-0" />
          <span className="text-[11px] leading-tight">
            256-bit AES Encrypted • INR Native Architecture
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop static sidebar */}
      <aside className="hidden lg:block shrink-0 sticky top-16 h-[calc(100vh-4rem)] z-30">
        {content}
      </aside>

      {/* Mobile drawer with backdrop */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
          <div className="relative z-50 h-full">{content}</div>
        </div>
      )}
    </>
  );
};
