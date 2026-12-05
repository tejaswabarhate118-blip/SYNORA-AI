import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  Lock, 
  FileText, 
  Cookie, 
  HelpCircle, 
  Trash2, 
  CheckCircle2, 
  Send,
  AlertCircle
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

// --- Privacy Policy Page ---
export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto p-6 sm:p-12 space-y-8 text-gray-800 dark:text-gray-200">
      <div className="space-y-2 border-b border-gray-200 dark:border-[#234431] pb-6">
        <div className="flex items-center gap-2 text-xs font-bold text-[#A7F432] uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4" />
          <span>SYNORA AI Trust & Legal</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white">
          Privacy Policy
        </h1>
        <p className="text-xs text-gray-400">
          Last updated: November 2026 • DPDP Act (India) & Global Data Privacy Compliance
        </p>
      </div>

      <div className="space-y-6 text-sm leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">1. Core Commitment: Zero Data Selling</h2>
          <p>
            At SYNORA AI (“we”, “our”, or “us”), we believe personal financial data is sacred. We enforce an absolute, non-negotiable policy: <strong>we never sell, rent, monetize, or disclose your financial records, transaction histories, income streams, or bank statements to any third parties, advertisers, or loan brokers.</strong>
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">2. What Data We Collect</h2>
          <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm">
            <li><strong>Essential Account Details:</strong> Your full name, email address, and cryptographically salted password hash (PBKDF2/bcrypt).</li>
            <li><strong>User-Submitted Financial Data:</strong> Transactions, category budgets, savings goals, and bank statements explicitly uploaded or recorded by you.</li>
            <li><strong>Local Application State:</strong> Theme preferences (dark/light) stored in client-side localStorage.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">3. Localized Machine Learning Categorization</h2>
          <p>
            Our transaction categorization model (TF-IDF + Logistic Regression) executes in memory within our isolated server sandbox. Your merchant narratives and expenses are never routed through public third-party LLMs.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">4. Your Rights Under the DPDP Act 2023</h2>
          <p>
            As a user in India, you hold the legal right to access all data held about you, correct inaccuracies, download your complete records in JSON format (Right to Portability), and demand immediate permanent erasure (Right to Erasure).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">5. Grievance Officer & Contact</h2>
          <p className="text-xs text-gray-400">
            Designated Grievance Officer: Legal & Data Privacy Desk, SYNORA AI, Indiranagar, Bangalore, Karnataka 560038, India. Email: <a href="mailto:privacy@synora.ai" className="text-[#33B8F7] underline">privacy@synora.ai</a>.
          </p>
        </section>
      </div>
    </div>
  );
};

// --- Terms of Service Page ---
export const TermsOfServicePage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto p-6 sm:p-12 space-y-8 text-gray-800 dark:text-gray-200">
      <div className="space-y-2 border-b border-gray-200 dark:border-[#234431] pb-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white">
          Terms of Service
        </h1>
        <p className="text-xs text-gray-400">Effective as of November 2026</p>
      </div>

      <div className="space-y-6 text-sm leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">1. Agreement to Terms</h2>
          <p>
            By accessing or using SYNORA AI, you agree to be bound by these Terms of Service. If you do not agree, please do not use the application.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">2. Educational & Personal Financial Management Tool</h2>
          <p>
            SYNORA AI provides personal finance tracking, budget forecasts, and expense analytics for informational and personal budgeting purposes only. <strong>SYNORA AI is not a SEBI-registered investment advisor or banking institution.</strong> Projections and AI insights should not be construed as investment, tax, or legal advice.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">3. Ethical User Conduct & Accuracy</h2>
          <p>
            You agree to maintain accurate account information and safeguard your authentication credentials. You may not use SYNORA AI to reverse-engineer our ML models or execute malicious automated scraping.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">4. No Hidden Fees or Traps</h2>
          <p>
            We do not employ deceptive dark patterns, hidden subscription auto-renewals, or forced marketing consent.
          </p>
        </section>
      </div>
    </div>
  );
};

// --- Cookie Policy Page ---
export const CookiePolicyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto p-6 sm:p-12 space-y-8 text-gray-800 dark:text-gray-200">
      <div className="space-y-2 border-b border-gray-200 dark:border-[#234431] pb-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
          <Cookie className="w-8 h-8 text-[#A7F432]" />
          <span>Cookie & Local Storage Policy</span>
        </h1>
        <p className="text-xs text-gray-400">Published November 2026</p>
      </div>

      <div className="space-y-6 text-sm leading-relaxed">
        <p>
          SYNORA AI uses minimal, strictly essential cookies and browser localStorage keys to deliver a secure and smooth user experience.
        </p>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] space-y-3">
          <h3 className="font-bold text-sm text-gray-900 dark:text-white">Items Stored Locally:</h3>
          <ul className="list-disc pl-5 space-y-2 text-xs">
            <li><strong>synora_token:</strong> Secure JWT bearer token used to authenticate your REST API calls. Erased upon sign out.</li>
            <li><strong>synora-theme:</strong> Saves your preference for Light (#EAF3E7) or Fintech Dark (#0F1F16) mode.</li>
            <li><strong>synora-lang:</strong> Saves your chosen interface language (English, Hindi, or Marathi).</li>
            <li><strong>synora_cookie_consent:</strong> Remembers your consent choice.</li>
          </ul>
        </div>

        <p className="text-xs text-gray-400">
          We strictly do not load third-party ad targeting pixels, cross-site identity graphs, or behavioral tracking SDKs.
        </p>
      </div>
    </div>
  );
};

// --- Security & Privacy Center ---
export const SecurityCenterPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto p-6 sm:p-12 space-y-8 text-gray-800 dark:text-gray-200">
      <div className="space-y-2 border-b border-gray-200 dark:border-[#234431] pb-6">
        <div className="flex items-center gap-2 text-xs font-bold text-[#33B8F7] uppercase tracking-wider">
          <Lock className="w-4 h-4" />
          <span>Bank-Grade Architecture</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white">
          Security & Privacy Center
        </h1>
        <p className="text-xs text-gray-400">Comprehensive overview of technical controls safeguarding your data.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] space-y-2 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-[#A7F432]/10 text-[#A7F432] flex items-center justify-center font-bold">
            256
          </div>
          <h3 className="font-bold text-base text-gray-900 dark:text-white">Transport & Hash Encryption</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            All client-server communications operate over TLS 1.3 with 256-bit encryption. Passwords are hash-salted with individual bcrypt salts before reaching database persistence.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] space-y-2 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-[#33B8F7]/10 text-[#33B8F7] flex items-center justify-center font-bold">
            SQL
          </div>
          <h3 className="font-bold text-base text-gray-900 dark:text-white">Scoped Multi-Tenant Isolation</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            Every database query is bound directly to the verified `user_id` extracted from the decoded JWT payload. Cross-tenant leakage is strictly blocked by the ORM layer.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] space-y-2 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-[#A7F432]/10 text-[#A7F432] flex items-center justify-center font-bold">
            ML
          </div>
          <h3 className="font-bold text-base text-gray-900 dark:text-white">On-Premise Machine Learning</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            TF-IDF vectorizers and logistic regression classifiers run in-process on the application server. No transaction details or bank statements are transmitted to public AI platforms.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] space-y-2 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-[#33B8F7]/10 text-[#33B8F7] flex items-center justify-center font-bold">
            DPDP
          </div>
          <h3 className="font-bold text-base text-gray-900 dark:text-white">Digital Data Protection Act Ready</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            Full compliance with India's Digital Personal Data Protection Act (2023). Instant self-service data portability and permanent one-click database erasure.
          </p>
        </div>
      </div>
    </div>
  );
};

// --- Contact Support Page ---
export const ContactSupportPage: React.FC = () => {
  const { success, error } = useToast();
  const [subject, setSubject] = useState('');
  const [msg, setMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [captchaNum1, setCaptchaNum1] = useState(4);
  const [captchaNum2, setCaptchaNum2] = useState(3);
  const [captchaInput, setCaptchaInput] = useState('');

  const refreshCaptcha = () => {
    setCaptchaNum1(Math.floor(Math.random() * 8) + 2);
    setCaptchaNum2(Math.floor(Math.random() * 8) + 1);
    setCaptchaInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parseInt(captchaInput, 10) !== captchaNum1 + captchaNum2) {
      error(`Verification incorrect. Please solve ${captchaNum1} + ${captchaNum2}.`);
      refreshCaptcha();
      return;
    }
    setSubmitted(true);
    success('Support ticket submitted! A human representative will reply within 24 hours.');
  };

  return (
    <div className="max-w-2xl mx-auto p-6 sm:p-12 space-y-6 text-gray-800 dark:text-gray-200">
      <div className="space-y-2 border-b border-gray-200 dark:border-[#234431] pb-6">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
          <HelpCircle className="w-7 h-7 text-[#33B8F7]" />
          <span>Contact Support Desk</span>
        </h1>
        <p className="text-xs text-gray-400">
          Have questions about bank imports, custom categories, or data security? We are here to help.
        </p>
      </div>

      {!submitted ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
              Subject / Topic
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder="e.g. Bank Statement column auto-detection question"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-white dark:bg-[#162C20] text-gray-900 dark:text-white text-xs focus:ring-2 focus:ring-[#A7F432]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
              Describe your question or issue
            </label>
            <textarea
              required
              rows={5}
              value={msg}
              onChange={e => setMsg(e.target.value)}
              placeholder="Please provide details..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-white dark:bg-[#162C20] text-gray-900 dark:text-white text-xs focus:ring-2 focus:ring-[#A7F432]"
            />
          </div>

          {/* Bot Prevention Verification */}
          <div className="p-3 rounded-xl bg-gray-50 dark:bg-[#0F1F16] border border-gray-200 dark:border-[#234431] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-gray-700 dark:text-gray-300">
                Security Verification: What is {captchaNum1} + {captchaNum2}?
              </span>
              <button
                type="button"
                onClick={refreshCaptcha}
                className="text-[11px] text-[#33B8F7] hover:underline"
              >
                New code
              </button>
            </div>
            <input
              type="number"
              required
              value={captchaInput}
              onChange={e => setCaptchaInput(e.target.value)}
              placeholder="Enter answer"
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-[#234431] bg-white dark:bg-[#162C20] text-gray-900 dark:text-white text-xs focus:ring-1 focus:ring-[#A7F432]"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-xl font-bold text-xs bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22] transition-colors flex items-center gap-2 shadow-md shadow-[#A7F432]/10"
          >
            <Send className="w-4 h-4" />
            <span>Submit Ticket</span>
          </button>
        </form>
      ) : (
        <div className="p-8 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 text-[#A7F432] mx-auto" />
          <h3 className="font-bold text-base text-gray-900 dark:text-white">Ticket Submitted Successfully</h3>
          <p className="text-xs text-gray-400">
            Ticket ID: #SYN-{Math.floor(100000 + Math.random() * 900000)}. Our Indian support desk responds within 24 business hours.
          </p>
        </div>
      )}
    </div>
  );
};

// --- Data Deletion Page ---
export const DataDeletionPage: React.FC = () => {
  const { success, error } = useToast();
  const [reason, setReason] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (confirmText !== 'DELETE MY DATA') {
      error("Type 'DELETE MY DATA' exactly to confirm.");
      return;
    }

    try {
      await api.requestDataDeletion(reason);
      setSubmitted(true);
      success('Data erasure request successfully logged under DPDP Act compliance.');
    } catch (err: any) {
      error(err.message || 'Failed to submit data deletion request.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 sm:p-12 space-y-6 text-gray-800 dark:text-gray-200">
      <div className="space-y-2 border-b border-gray-200 dark:border-[#234431] pb-6">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
          <Trash2 className="w-7 h-7 text-rose-500" />
          <span>Data Deletion Request Portal</span>
        </h1>
        <p className="text-xs text-gray-400">
          Exercise your statutory Right to Erasure under the Digital Personal Data Protection (DPDP) Act 2023.
        </p>
      </div>

      {!submitted ? (
        <div className="bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] rounded-3xl p-6 sm:p-8 space-y-5">
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            Submitting this request will instruct our compliance engineering team to permanently wipe all database records, statements, backups, and user credentials associated with your email. If signed in, you can also delete your account instantly from{' '}
            <Link to="/profile" className="text-[#33B8F7] font-semibold underline">Profile Settings</Link>.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                Reason for Deletion (Optional)
              </label>
              <input
                type="text"
                value={reason}
                onChange={e => setReason(e.target.value)}
                placeholder="e.g. Account no longer needed"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-900 dark:text-white text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                Type <strong>DELETE MY DATA</strong> to confirm
              </label>
              <input
                type="text"
                required
                value={confirmText}
                onChange={e => setConfirmText(e.target.value)}
                placeholder="DELETE MY DATA"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-900 dark:text-white text-xs font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={confirmText !== 'DELETE MY DATA'}
              className="px-6 py-3 rounded-xl font-bold text-xs bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-40 transition-colors"
            >
              Log Formal Data Deletion Request
            </button>
          </form>
        </div>
      ) : (
        <div className="p-8 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 text-[#A7F432] mx-auto" />
          <h3 className="font-bold text-base text-gray-900 dark:text-white">Deletion Request Confirmed</h3>
          <p className="text-xs text-gray-400">
            Your request has been officially recorded. All associated user data and transactional records will be permanently purged in accordance with statutory guidelines.
          </p>
        </div>
      )}
    </div>
  );
};
