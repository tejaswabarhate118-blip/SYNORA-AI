import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ArrowRight, Zap, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    try {
      await login(email, password);
      success('Signed in successfully! Welcome back.');
      navigate('/dashboard');
    } catch (err: any) {
      error(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = async () => {
    setEmail('demo@synora.ai');
    setPassword('Password123!');
    setLoading(true);
    try {
      await login('demo@synora.ai', 'Password123!');
      success('Logged in with Demo Account (Aarav Sharma)!');
      navigate('/dashboard');
    } catch (err: any) {
      error(err.message || 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center p-4 sm:p-6 bg-[#EAF3E7] dark:bg-[#0F1F16] transition-colors">
      <div className="w-full max-w-md bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-[#0F1F16] border border-[#A7F432]/60 items-center justify-center text-[#A7F432] font-black text-2xl shadow-md">
            ₹
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">
            Sign in to SYNORA AI
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Spend Smart. Save More. Live Better.
          </p>
        </div>

        {/* Demo Fast Login Banner */}
        <div className="p-3.5 rounded-2xl bg-[#EAF3E7] dark:bg-[#0F1F16] border border-[#A7F432]/30 flex items-center justify-between gap-3">
          <div className="text-xs">
            <span className="font-bold text-gray-900 dark:text-white block">Reviewer Demo Access</span>
            <span className="text-gray-500 dark:text-gray-400">Pre-seeded with 6 months of data</span>
          </div>
          <button
            type="button"
            onClick={fillDemoCredentials}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22] transition-colors flex items-center gap-1 shrink-0"
          >
            <Zap className="w-3.5 h-3.5" />
            1-Click Demo
          </button>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Password
              </label>
              <Link to="/support" className="text-xs text-[#33B8F7] hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-3 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-gray-400 hover:text-gray-600 dark:hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl font-bold text-sm bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22] disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#A7F432]/10"
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Footer link */}
        <div className="text-center text-xs text-gray-500 dark:text-gray-400 pt-2">
          Don't have an account yet?{' '}
          <Link to="/signup" className="font-bold text-[#33B8F7] hover:underline">
            Create an account
          </Link>
        </div>

        {/* Security badge */}
        <div className="pt-2 flex items-center justify-center gap-1.5 text-[11px] text-gray-400 text-center">
          <ShieldCheck className="w-3.5 h-3.5 text-[#A7F432]" />
          <span>Protected by 256-bit encryption • DPDP Compliant</span>
        </div>
      </div>
    </div>
  );
};
