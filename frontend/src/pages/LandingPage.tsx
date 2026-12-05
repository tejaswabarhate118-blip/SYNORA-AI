import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, 
  TrendingUp, 
  Lock, 
  ArrowRight, 
  Repeat, 
  Bot, 
  CheckCircle2, 
  Zap,
  EyeOff,
  BarChart3,
  FileSpreadsheet
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/formatters';

export const LandingPage: React.FC = () => {
  const { login, isAuthenticated } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const handleDemoLogin = async () => {
    try {
      await login('demo@synora.ai', 'Password123!');
      success('Welcome to SYNORA AI Demo. Signed in as Aarav Sharma.');
      navigate('/dashboard');
    } catch (err: any) {
      error(err.message || 'Demo login failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#EAF3E7] dark:bg-[#0F1F16] text-gray-900 dark:text-gray-100 transition-colors">
      
      {/* Hero Section */}
      <section className="pt-16 pb-20 md:pt-24 md:pb-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center space-y-6 max-w-4xl mx-auto">
          {/* Note: Badge above headline is omitted per strict design guidelines */}
          
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1] text-gray-900 dark:text-white">
            Spend Smart. Save More. Live Better.
          </h1>

          <p className="text-base sm:text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto font-normal leading-relaxed">
            SYNORA AI is an intelligent personal finance platform calibrated for Indian users. Track daily expenses in INR (₹), predict month-end cash flow, detect recurring subscriptions, and manage category budgets with complete data privacy.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-sm bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22] shadow-sm transition-colors flex items-center justify-center gap-2"
              >
                <span>Go to Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/signup"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-sm bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22] shadow-sm transition-colors flex items-center justify-center gap-2"
                >
                  <span>Create Free Account</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  onClick={handleDemoLogin}
                  className="w-full sm:w-auto px-7 py-4 rounded-xl font-bold text-sm bg-white dark:bg-[#162C20] text-gray-800 dark:text-white border border-gray-200 dark:border-[#234431] hover:border-[#33B8F7] shadow-sm transition-colors flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4 text-[#33B8F7]" />
                  <span>Try 6-Month Demo</span>
                </button>
              </>
            )}
          </div>

          {/* Privacy & Compliance Indicators */}
          <div className="flex flex-wrap items-center justify-center gap-6 pt-6 text-xs text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-[#A7F432]" />
              <span>DPDP Act 2023 Compliant</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-[#33B8F7]" />
              <span>Encrypted Data Storage</span>
            </div>
            <div className="flex items-center gap-1.5">
              <EyeOff className="w-4 h-4 text-emerald-600 dark:text-[#A7F432]" />
              <span>Zero Advertising Trackers</span>
            </div>
          </div>
        </div>

        {/* Live Interactive Dashboard Preview Card */}
        <div className="mt-14 max-w-5xl mx-auto rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-6 border-b border-gray-100 dark:border-[#234431] gap-4">
            <div>
              <span className="text-xs font-bold text-[#33B8F7] uppercase tracking-wider">Product Overview</span>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                Personal Cash Flow & Financial Intelligence
              </h3>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#EAF3E7] dark:bg-[#0F1F16] text-[#0F1F16] dark:text-[#A7F432] border border-[#A7F432]/30">
              <span className="w-2 h-2 rounded-full bg-[#A7F432]" />
              <span>Safe Daily Runway: {formatINR(1420)}/day</span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6">
            <div className="p-4 rounded-xl bg-gray-50 dark:bg-[#0F1F16] border border-gray-100 dark:border-[#234431]">
              <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Monthly Inflow</span>
              <div className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-[#A7F432] mt-1">
                {formatINR(125000)}
              </div>
              <span className="text-[11px] text-gray-400">Payroll credits</span>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 dark:bg-[#0F1F16] border border-gray-100 dark:border-[#234431]">
              <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Monthly Expenses</span>
              <div className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {formatINR(64320)}
              </div>
              <span className="text-[11px] text-[#33B8F7]">Budget utilization (75.6%)</span>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 dark:bg-[#0F1F16] border border-gray-100 dark:border-[#234431]">
              <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Net Savings</span>
              <div className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-[#A7F432] mt-1">
                {formatINR(60680)}
              </div>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">48.5% savings rate</span>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 dark:bg-[#0F1F16] border border-gray-100 dark:border-[#234431]">
              <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Financial Health</span>
              <div className="text-xl sm:text-2xl font-bold text-[#33B8F7] mt-1">
                88 / 100
              </div>
              <span className="text-[11px] text-gray-400 font-semibold">Optimal status</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#EAF3E7] dark:bg-[#0F1F16] border border-[#D2E3CE] dark:border-[#234431] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="text-xs sm:text-sm text-gray-800 dark:text-gray-200">
              <span className="font-bold">Automated Saving Tip:</span> You spent {formatINR(3400)} on dining out this weekend. Shifting two meals to home preparation could preserve {formatINR(950)} towards your savings goals.
            </p>
            <Link
              to="/signup"
              className="px-4 py-2 rounded-lg text-xs font-bold bg-[#A7F432] text-[#0F1F16] shrink-0 hover:bg-[#92dc22] transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Pillars (2-column balanced grid to avoid 3 icon boxes in a row) */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-gray-200 dark:border-[#234431]">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#33B8F7]">
            Core Capabilities
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
            Comprehensive financial management for Indian bank accounts and spending
          </h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300">
            Engineered around how Indians earn, spend, and save with native UPI and banking integrations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1 */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#EAF3E7] dark:bg-[#0F1F16] text-[#0F1F16] dark:text-[#A7F432] flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-emerald-600 dark:text-[#A7F432]" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              AI Transaction Categorization
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              Trained on Indian merchants including Swiggy, Zomato, Blinkit, D-Mart, BESCOM, IRCTC, and Apollo Pharmacy. Accurately predicts categories with confidence scores and learns from your corrections.
            </p>
          </div>

          {/* Card 2 */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#EAF3E7] dark:bg-[#0F1F16] text-[#33B8F7] flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-[#33B8F7]" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Monthly Spending Forecasts
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              Uses regression and weighted moving averages over past monthly patterns to project upcoming expenses across each category, calculating your expected savings buffer before the month begins.
            </p>
          </div>

          {/* Card 3 */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#EAF3E7] dark:bg-[#0F1F16] text-[#0F1F16] dark:text-[#A7F432] flex items-center justify-center">
              <Repeat className="w-5 h-5 text-emerald-600 dark:text-[#A7F432]" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Recurring Subscriptions Detection
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              Discovers repeating charges from OTT platforms (Netflix, Spotify, Prime), gym memberships, and home broadband. Flags duplicate entertainment subscriptions to eliminate leakage.
            </p>
          </div>

          {/* Card 4 */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#EAF3E7] dark:bg-[#0F1F16] text-[#33B8F7] flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5 text-[#33B8F7]" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Bank Statement Parser
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              Upload CSV or Excel statements from HDFC, SBI, ICICI, Axis, or Kotak. Intelligently identifies columns, ignores duplicate entries, and offers an editable preview before importing.
            </p>
          </div>
        </div>
      </section>

      {/* Security & Data Privacy Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="p-8 sm:p-10 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div className="space-y-5">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-[#A7F432]">
                Data Protection & Privacy
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                Your financial records belong exclusively to you
              </h2>
              <div className="space-y-3 text-sm text-gray-600 dark:text-gray-300">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-[#A7F432] shrink-0 mt-0.5" />
                  <span><strong>Zero Data Monetization:</strong> We do not sell or share user transaction records with third parties or advertisers.</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-[#A7F432] shrink-0 mt-0.5" />
                  <span><strong>Data Isolation:</strong> All queries are strictly scoped to your authenticated account ID with database-level isolation.</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-[#A7F432] shrink-0 mt-0.5" />
                  <span><strong>Portability and Deletion:</strong> Export all records in JSON format or delete your account permanently at any time.</span>
                </div>
              </div>
              <div className="pt-2 flex items-center gap-4 text-xs font-bold text-[#33B8F7]">
                <Link to="/privacy" className="hover:underline">
                  Privacy Policy
                </Link>
                <span>•</span>
                <Link to="/terms" className="hover:underline">
                  Terms and Conditions
                </Link>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-gray-50 dark:bg-[#0F1F16] border border-gray-200 dark:border-[#234431] space-y-3 text-xs">
              <h4 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#33B8F7]" />
                Security Standards
              </h4>
              <div className="space-y-2 font-mono text-gray-700 dark:text-gray-300">
                <div className="p-2.5 rounded-lg bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431]">
                  AUTH: bcrypt salted password hashing with secure JWT tokens
                </div>
                <div className="p-2.5 rounded-lg bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431]">
                  QUERIES: Parameterized queries enforcing strict per-user isolation
                </div>
                <div className="p-2.5 rounded-lg bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431]">
                  INFERENCE: Machine learning runs directly in server memory
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="pb-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto text-center space-y-6">
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
          Take control of your personal finances today
        </h2>
        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300">
          Join users managing expenses, building proactive budgets, and strengthening savings with SYNORA AI.
        </p>
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/signup"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22] shadow-sm transition-colors flex items-center justify-center gap-2"
          >
            <span>Create Your Free Account</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <button
            onClick={handleDemoLogin}
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl font-bold text-sm bg-white dark:bg-[#162C20] text-gray-800 dark:text-white border border-gray-200 dark:border-[#234431] hover:border-[#33B8F7] shadow-sm transition-colors"
          >
            Explore Interactive Demo
          </button>
        </div>

        <div className="pt-6 flex justify-center items-center gap-6 text-xs text-gray-500 dark:text-gray-400">
          <Link to="/privacy" className="hover:underline">Privacy Policy</Link>
          <span>•</span>
          <Link to="/terms" className="hover:underline">Terms and Conditions</Link>
        </div>
      </section>
    </div>
  );
};
