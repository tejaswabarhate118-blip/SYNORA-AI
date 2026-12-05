import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User as UserIcon, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const SignupPage: React.FC = () => {
  const { register } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [marketingAccepted, setMarketingAccepted] = useState(false);
  const [loading, setLoading] = useState(false);

  // Bot Prevention / CAPTCHA Challenge
  const [captchaNum1, setCaptchaNum1] = useState(3);
  const [captchaNum2, setCaptchaNum2] = useState(5);
  const [captchaInput, setCaptchaInput] = useState('');

  const refreshCaptcha = () => {
    setCaptchaNum1(Math.floor(Math.random() * 8) + 2);
    setCaptchaNum2(Math.floor(Math.random() * 8) + 1);
    setCaptchaInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parseInt(captchaInput, 10) !== captchaNum1 + captchaNum2) {
      error(`Verification challenge incorrect. Please calculate ${captchaNum1} + ${captchaNum2}.`);
      refreshCaptcha();
      return;
    }
    if (!termsAccepted) {
      error('You must agree to the Terms of Service and Privacy Policy to create an account.');
      return;
    }
    if (password.length < 6) {
      error('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      await register({
        email,
        password,
        full_name: fullName,
        terms_accepted: termsAccepted,
        marketing_accepted: marketingAccepted,
        currency: 'INR'
      });
      success('Account created successfully! Welcome to SYNORA AI.');
      navigate('/dashboard');
    } catch (err: any) {
      error(err.message || 'Registration failed. Please try again.');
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
            Create Your Account
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Spend Smart. Save More. Live Better.
          </p>
        </div>

        {/* Signup Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                required
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
              />
            </div>
          </div>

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
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="At least 6 characters"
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

          {/* Consents */}
          <div className="space-y-3 pt-2">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={termsAccepted}
                onChange={e => setTermsAccepted(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded text-[#A7F432] focus:ring-[#A7F432] accent-[#A7F432]"
              />
              <span className="text-xs text-gray-600 dark:text-gray-300 leading-snug">
                I agree to the{' '}
                <Link to="/terms" className="text-[#33B8F7] font-semibold hover:underline">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="text-[#33B8F7] font-semibold hover:underline">
                  Privacy Policy
                </Link>.
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={marketingAccepted}
                onChange={e => setMarketingAccepted(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded text-[#A7F432] focus:ring-[#A7F432] accent-[#A7F432]"
              />
              <span className="text-xs text-gray-500 dark:text-gray-400 leading-snug">
                (Optional) Receive occasional product updates and financial intelligence tips.
              </span>
            </label>
          </div>

          {/* Bot Prevention CAPTCHA */}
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
              placeholder="Enter sum"
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-[#234431] bg-white dark:bg-[#162C20] text-gray-900 dark:text-white text-xs focus:outline-none focus:ring-1 focus:ring-[#A7F432]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl font-bold text-sm bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22] disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#A7F432]/10"
          >
            {loading ? (
              <span>Creating Account...</span>
            ) : (
              <>
                <span>Create Account</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Footer link */}
        <div className="text-center text-xs text-gray-500 dark:text-gray-400 pt-1">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-[#33B8F7] hover:underline">
            Sign In
          </Link>
        </div>

        {/* Security badge */}
        <div className="pt-2 flex items-center justify-center gap-1.5 text-[11px] text-gray-400 text-center">
          <ShieldCheck className="w-3.5 h-3.5 text-[#A7F432]" />
          <span>Zero third-party trackers • Your data is strictly private</span>
        </div>
      </div>
    </div>
  );
};
