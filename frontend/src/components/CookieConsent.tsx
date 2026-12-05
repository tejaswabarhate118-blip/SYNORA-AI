import React, { useState, useEffect } from 'react';
import { ShieldCheck, Cookie, Settings, Check, X } from 'lucide-react';
import { Link } from 'react-router-dom';

export const CookieConsent: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('synora_cookie_consent');
    if (!consent) {
      // Show banner after brief delay
      const timer = setTimeout(() => setIsOpen(true), 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAcceptAll = () => {
    localStorage.setItem(
      'synora_cookie_consent',
      JSON.stringify({ essential: true, analytics: true, timestamp: new Date().toISOString() })
    );
    setIsOpen(false);
  };

  const handleRejectNonEssential = () => {
    localStorage.setItem(
      'synora_cookie_consent',
      JSON.stringify({ essential: true, analytics: false, timestamp: new Date().toISOString() })
    );
    setIsOpen(false);
  };

  const handleSavePreferences = () => {
    localStorage.setItem(
      'synora_cookie_consent',
      JSON.stringify({ essential: true, analytics: analyticsEnabled, timestamp: new Date().toISOString() })
    );
    setShowPreferences(false);
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 p-4 md:p-6 bg-gradient-to-t from-black/60 to-transparent pointer-events-none flex justify-center">
      <div className="pointer-events-auto max-w-4xl w-full bg-[#0F1F16] text-white border border-[#234431] rounded-2xl p-6 shadow-2xl backdrop-blur-md">
        {!showPreferences ? (
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-[#162C20] border border-[#234431] text-[#A7F432] rounded-xl shrink-0 mt-1">
                <Cookie className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold flex items-center gap-2">
                  <span>Privacy-First Cookie Transparency</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-[#A7F432]/20 text-[#A7F432] font-semibold border border-[#A7F432]/30">
                    DPDP Act Compliant
                  </span>
                </h3>
                <p className="text-xs md:text-sm text-gray-300 leading-relaxed max-w-2xl">
                  We only use essential local session cookies to keep you signed in securely and remember your theme. We do not sell your data or load third-party ad trackers. See our{' '}
                  <Link to="/cookies" className="text-[#33B8F7] underline hover:text-[#A7F432]">
                    Cookie Policy
                  </Link>.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 w-full md:w-auto">
              <button
                onClick={handleAcceptAll}
                className="flex-1 md:flex-initial px-4 py-2.5 rounded-xl font-bold text-xs md:text-sm bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22] transition-colors shadow-sm"
              >
                Accept All
              </button>
              <button
                onClick={handleRejectNonEssential}
                className="flex-1 md:flex-initial px-4 py-2.5 rounded-xl font-medium text-xs md:text-sm bg-[#162C20] hover:bg-[#234431] text-gray-200 border border-[#234431] transition-colors"
              >
                Reject Non-Essential
              </button>
              <button
                onClick={() => setShowPreferences(true)}
                className="px-3 py-2.5 rounded-xl font-medium text-xs md:text-sm text-gray-400 hover:text-white transition-colors"
              >
                Preferences
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#234431]">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Settings className="w-5 h-5 text-[#33B8F7]" />
                Cookie & Storage Preferences
              </h3>
              <button
                onClick={() => setShowPreferences(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid gap-3 py-2">
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#162C20] border border-[#234431]">
                <div>
                  <div className="font-semibold text-sm flex items-center gap-2">
                    <span>Strictly Essential Cookies</span>
                    <span className="text-[10px] uppercase font-bold text-[#A7F432] bg-[#A7F432]/10 px-2 py-0.5 rounded">Always Active</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Required for authentication, session integrity, and secure navigation.</p>
                </div>
                <Check className="w-5 h-5 text-[#A7F432] shrink-0" />
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#162C20] border border-[#234431]">
                <div>
                  <div className="font-semibold text-sm">Anonymous Feature Performance Metrics</div>
                  <p className="text-xs text-gray-400 mt-1">Helps us evaluate which AI budgeting views perform fastest.</p>
                </div>
                <input
                  type="checkbox"
                  checked={analyticsEnabled}
                  onChange={e => setAnalyticsEnabled(e.target.checked)}
                  className="w-5 h-5 accent-[#A7F432] rounded cursor-pointer"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowPreferences(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-400 hover:text-white"
              >
                Back
              </button>
              <button
                onClick={handleSavePreferences}
                className="px-5 py-2.5 rounded-xl text-xs md:text-sm font-bold bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22]"
              >
                Save Preferences
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
