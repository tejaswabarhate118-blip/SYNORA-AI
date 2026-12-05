import React, { useState } from 'react';
import { Users, X, DollarSign, Calculator, Share2 } from 'lucide-react';
import { formatINR } from '../utils/formatters';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const SplitBillModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [totalAmount, setTotalAmount] = useState('3600');
  const [peopleCount, setPeopleCount] = useState('4');
  const [tipPercent, setTipPercent] = useState(5);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const bill = parseFloat(totalAmount) || 0;
  const people = parseInt(peopleCount) || 1;
  const tipAmount = (bill * tipPercent) / 100;
  const grandTotal = bill + tipAmount;
  const perPerson = grandTotal / Math.max(1, people);

  const copyBreakdown = () => {
    const text = `🍽️ SYNORA AI Bill Split:\nTotal: ${formatINR(grandTotal)} (${formatINR(bill)} + ${tipPercent}% service/tip)\nPeople: ${people}\nPer Person: ${formatINR(perPerson)}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="w-full max-w-md bg-white dark:bg-[#0F1F16] border border-gray-200 dark:border-[#234431] rounded-3xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-[#234431]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#33B8F7]/10 text-[#33B8F7] border border-[#33B8F7]/30">
              <Users className="w-5 h-5 text-[#33B8F7]" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                Split Bill Tracker
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Instantly split group dining and travel bills
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
              Total Bill Amount (INR)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-3 text-gray-400 font-bold">₹</span>
              <input
                type="number"
                min="1"
                value={totalAmount}
                onChange={e => setTotalAmount(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#33B8F7]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
              Split Between (Number of People)
            </label>
            <input
              type="number"
              min="1"
              max="50"
              value={peopleCount}
              onChange={e => setPeopleCount(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#33B8F7]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
              Tip / Service Charge
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[0, 5, 10, 15].map(pct => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setTipPercent(pct)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                    tipPercent === pct
                      ? 'bg-[#33B8F7] text-[#0F1F16] border-[#33B8F7] font-bold'
                      : 'bg-gray-50 dark:bg-[#162C20] text-gray-700 dark:text-gray-300 border-gray-200 dark:border-[#234431]'
                  }`}
                >
                  {pct === 0 ? 'None' : `${pct}%`}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#EAF3E7] dark:bg-[#162C20] border border-[#D2E3CE] dark:border-[#234431] text-center space-y-2">
            <span className="text-xs uppercase font-bold text-gray-500 dark:text-gray-400 tracking-wider">
              Each Person Pays
            </span>
            <div className="text-3xl font-extrabold text-[#0F1F16] dark:text-[#A7F432]">
              {formatINR(perPerson)}
            </div>
            <div className="text-[11px] text-gray-500 dark:text-gray-400">
              Total with tip: {formatINR(grandTotal)} ({people} people)
            </div>
          </div>

          <button
            onClick={copyBreakdown}
            className="w-full py-3 rounded-xl font-bold text-xs md:text-sm bg-[#0F1F16] dark:bg-[#234431] text-[#A7F432] border border-[#234431] hover:bg-[#162C20] transition-colors flex items-center justify-center gap-2"
          >
            <Share2 className="w-4 h-4" />
            {copied ? 'Copied to Clipboard!' : 'Share Split Summary'}
          </button>
        </div>
      </div>
    </div>
  );
};
