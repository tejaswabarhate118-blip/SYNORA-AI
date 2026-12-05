import React, { useState } from 'react';
import { Calculator, X, CheckCircle2, AlertTriangle, ShieldCheck, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { formatINR } from '../utils/formatters';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const AffordabilityModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [itemName, setItemName] = useState('');
  const [itemCost, setItemCost] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  if (!isOpen) return null;

  const handleSimulate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cost = parseFloat(itemCost);
    if (!itemName || isNaN(cost) || cost <= 0) return;

    setLoading(true);
    try {
      const res = await api.simulateAffordability(itemName, cost);
      setResult(res);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="w-full max-w-lg bg-white dark:bg-[#0F1F16] border border-gray-200 dark:border-[#234431] rounded-3xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-[#234431]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#A7F432]/10 text-[#0F1F16] dark:text-[#A7F432] border border-[#A7F432]/30">
              <Calculator className="w-5 h-5 text-[#A7F432]" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                "Can I Afford This?" Simulator
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                AI evaluation against your live surplus & budgets
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <form onSubmit={handleSimulate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                What do you want to buy?
              </label>
              <input
                type="text"
                required
                value={itemName}
                onChange={e => setItemName(e.target.value)}
                placeholder="e.g. Sony WH-1000XM5 Headphones, iPhone 16"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                Estimated Price in INR (₹)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-gray-400 font-bold">₹</span>
                <input
                  type="number"
                  required
                  min="1"
                  step="any"
                  value={itemCost}
                  onChange={e => setItemCost(e.target.value)}
                  placeholder="24,990"
                  className="w-full pl-9 pr-4 py-3 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-bold text-sm bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22] disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-md shadow-[#A7F432]/10"
            >
              <Sparkles className="w-4 h-4" />
              {loading ? 'Evaluating Financial Impact...' : 'Evaluate Affordability'}
            </button>
          </form>

          {result && (
            <div className={`p-5 rounded-2xl border text-sm transition-all duration-300 ${
              result.can_afford
                ? 'bg-emerald-50 dark:bg-[#162C20] border-emerald-300 dark:border-emerald-800 text-gray-800 dark:text-gray-200'
                : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-gray-800 dark:text-gray-200'
            }`}>
              <div className="flex items-center gap-2.5 font-bold text-base mb-2">
                {result.can_afford ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    <span className="text-emerald-700 dark:text-emerald-400">
                      Affordable Without Debt!
                    </span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                    <span className="text-amber-700 dark:text-amber-400">
                      Financial Caution: Plan Ahead
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs md:text-sm leading-relaxed mb-3">
                {result.reason}
              </p>
              <div className="p-3 rounded-xl bg-white/70 dark:bg-[#0F1F16]/60 border border-gray-200/50 dark:border-[#234431] text-xs">
                <span className="font-bold text-[#33B8F7]">💡 Strategic Recommendation: </span>
                {result.suggestion}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
