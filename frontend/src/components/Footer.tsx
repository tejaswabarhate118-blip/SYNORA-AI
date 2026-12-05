import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0F1F16] text-white border-t border-[#234431] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          
          {/* Brand info */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#A7F432] text-[#0F1F16] font-black flex items-center justify-center text-sm shadow-sm">
                ₹
              </div>
              <span className="font-extrabold text-base tracking-tight text-white">
                SYNORA <span className="text-[#A7F432]">AI</span>
              </span>
            </div>
            <p className="text-xs text-gray-400 font-medium">
              Spend Smart. Save More. Live Better.
            </p>
            <p className="text-xs text-gray-400 leading-relaxed">
              India’s next-generation personal finance manager engineered for high-accuracy expense tracking, smart budget forecasting, and private savings acceleration.
            </p>
          </div>

          {/* Core Product */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#A7F432]">
              Product & Intelligence
            </h4>
            <ul className="space-y-2 text-xs text-gray-300">
              <li><Link to="/dashboard" className="hover:text-[#A7F432] transition-colors">Financial Dashboard</Link></li>
              <li><Link to="/expenses" className="hover:text-[#A7F432] transition-colors">AI Expense Categorization</Link></li>
              <li><Link to="/predictions" className="hover:text-[#A7F432] transition-colors">Spending Forecasts</Link></li>
              <li><Link to="/subscriptions" className="hover:text-[#A7F432] transition-colors">Subscription Sentinel</Link></li>
              <li><Link to="/chatbot" className="hover:text-[#A7F432] transition-colors">AI Finance Chatbot</Link></li>
            </ul>
          </div>

          {/* Trust & Legal */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#A7F432]">
              Trust & Security
            </h4>
            <ul className="space-y-2 text-xs text-gray-300">
              <li><Link to="/privacy" className="hover:text-[#A7F432] transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-[#A7F432] transition-colors">Terms of Service</Link></li>
              <li><Link to="/cookies" className="hover:text-[#A7F432] transition-colors">Cookie Policy</Link></li>
              <li><Link to="/security" className="hover:text-[#A7F432] transition-colors">Security & Privacy Center</Link></li>
              <li><Link to="/data-deletion" className="hover:text-[#A7F432] transition-colors">Data Deletion Request</Link></li>
            </ul>
          </div>

          {/* Support & Compliance */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#A7F432]">
              Support & Ethics
            </h4>
            <ul className="space-y-2 text-xs text-gray-300">
              <li><Link to="/support" className="hover:text-[#A7F432] transition-colors">Contact Support</Link></li>
              <li className="flex items-center gap-1.5 text-gray-400">
                <ShieldCheck className="w-3.5 h-3.5 text-[#33B8F7]" />
                <span>DPDP Act 2023 Compliant</span>
              </li>
              <li className="text-gray-400">Zero data selling guarantee</li>
              <li className="text-gray-400">INR (₹) formatted calculation</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-[#234431] flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 gap-4">
          <div>
            © {new Date().getFullYear()} SYNORA AI. All rights reserved. Built with precision for Indian users.
          </div>
          <div className="flex items-center gap-1 text-gray-400">
            <span>Powered by on-device ML & safe intelligence</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
