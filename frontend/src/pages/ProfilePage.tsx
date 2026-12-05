import React, { useState } from 'react';
import { 
  User as UserIcon, 
  Lock, 
  Download, 
  Trash2, 
  ShieldCheck, 
  Sun, 
  Moon, 
  Bell, 
  Save, 
  Check, 
  AlertTriangle 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { formatINR } from '../utils/formatters';
import { Breadcrumbs } from '../components/Breadcrumbs';

export const ProfilePage: React.FC = () => {
  const { user, updateUser, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const { success, error } = useToast();

  // Profile Form
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [monthlySalary, setMonthlySalary] = useState(user?.monthly_salary?.toString() || '125000');
  const [currency, setCurrency] = useState(user?.currency || 'INR');
  const [profileSaving, setProfileSaving] = useState(false);

  // Password Form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);

  // Privacy / Consent
  const [marketingAccepted, setMarketingAccepted] = useState(user?.marketing_accepted || false);

  // Account Deletion
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [confirmPhrase, setConfirmPhrase] = useState('');
  const [deleting, setDeleting] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    try {
      const updated = await api.updateProfile({
        full_name: fullName,
        monthly_salary: parseFloat(monthlySalary) || 0,
        currency
      });
      updateUser(updated);
      success('Profile details saved successfully.');
    } catch (err: any) {
      error(err.message || 'Failed to update profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      error('New passwords do not match.');
      return;
    }
    if (newPassword.length < 6) {
      error('Password must be at least 6 characters.');
      return;
    }

    setPasswordSaving(true);
    try {
      await api.changePassword(currentPassword, newPassword);
      success('Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      error(err.message || 'Failed to change password. Check current password.');
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleUpdateConsent = async (val: boolean) => {
    setMarketingAccepted(val);
    try {
      await api.updatePrivacyConsent(val);
      success('Privacy and consent preference updated.');
    } catch {
      // ignore
    }
  };

  const handleExportData = () => {
    const url = api.getDataExportUrl();
    window.open(url, '_blank');
    success('Exporting your full SYNORA AI data archive...');
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (confirmPhrase !== 'PERMANENTLY DELETE') {
      error("Type 'PERMANENTLY DELETE' to confirm.");
      return;
    }

    setDeleting(true);
    try {
      await api.deleteAccount(deletePassword);
      success('Your account and financial records have been permanently erased.');
      logout();
      window.location.href = '/';
    } catch (err: any) {
      error(err.message || 'Account deletion failed. Check password.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-5xl mx-auto">
      <Breadcrumbs />

      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
          Profile & System Settings
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
          Manage your personal credentials, appearance, privacy controls, and data portability.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Profile Card */}
        <div className="bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-gray-100 dark:border-[#234431]">
            <div className="p-2.5 rounded-xl bg-[#A7F432]/10 text-[#A7F432]">
              <UserIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-gray-900 dark:text-white">Personal Information</h3>
              <p className="text-xs text-gray-400">{user?.email}</p>
            </div>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-900 dark:text-white text-xs focus:ring-2 focus:ring-[#A7F432]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                Monthly Net Salary (INR)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-gray-400 font-bold">₹</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={monthlySalary}
                  onChange={e => setMonthlySalary(e.target.value)}
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-900 dark:text-white text-xs focus:ring-2 focus:ring-[#A7F432]"
                />
              </div>
              <span className="text-[10px] text-gray-400 mt-1 block">
                Used to compute your daily safe runway and next-month savings buffers.
              </span>
            </div>

            <button
              type="submit"
              disabled={profileSaving}
              className="px-5 py-2.5 rounded-xl font-bold text-xs bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22] disabled:opacity-50 transition-all flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{profileSaving ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </form>
        </div>

        {/* Change Password Card */}
        <div className="bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-gray-100 dark:border-[#234431]">
            <div className="p-2.5 rounded-xl bg-[#33B8F7]/10 text-[#33B8F7]">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-gray-900 dark:text-white">Security & Password</h3>
              <p className="text-xs text-gray-400">Salted PBKDF2 / bcrypt hash</p>
            </div>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-900 dark:text-white text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-900 dark:text-white text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-900 dark:text-white text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={passwordSaving}
              className="px-5 py-2.5 rounded-xl font-bold text-xs bg-[#33B8F7] text-[#0F1F16] hover:bg-[#209fda] disabled:opacity-50 transition-all flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{passwordSaving ? 'Updating...' : 'Update Password'}</span>
            </button>
          </form>
        </div>

        {/* Theme & Display Preferences */}
        <div className="bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
          <h3 className="font-bold text-base text-gray-900 dark:text-white">Appearance & Theme</h3>
          <p className="text-xs text-gray-400">
            Choose your preferred color theme. Preference is saved in your browser localStorage.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`p-4 rounded-2xl border text-center font-bold text-xs flex flex-col items-center gap-2 transition-all ${
                theme === 'light'
                  ? 'bg-[#EAF3E7] text-[#0F1F16] border-[#A7F432] shadow-sm'
                  : 'bg-gray-50 dark:bg-[#0F1F16] text-gray-500 border-gray-200 dark:border-[#234431]'
              }`}
            >
              <Sun className="w-5 h-5 text-amber-500" />
              <span>Light Mint Theme (#EAF3E7)</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`p-4 rounded-2xl border text-center font-bold text-xs flex flex-col items-center gap-2 transition-all ${
                theme === 'dark'
                  ? 'bg-[#0F1F16] text-[#A7F432] border-[#A7F432] shadow-sm'
                  : 'bg-gray-50 dark:bg-[#0F1F16] text-gray-500 border-gray-200 dark:border-[#234431]'
              }`}
            >
              <Moon className="w-5 h-5 text-[#A7F432]" />
              <span>Fintech Dark (#0F1F16)</span>
            </button>
          </div>
        </div>

        {/* Data Portability & Deletion */}
        <div className="bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] rounded-3xl p-6 sm:p-8 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-base text-gray-900 dark:text-white">
              Data Portability & Erasure
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              Compliant with India's Digital Personal Data Protection (DPDP) Act. You retain full ownership of your records.
            </p>

            <div className="pt-4 space-y-3">
              <button
                type="button"
                onClick={handleExportData}
                className="w-full py-2.5 px-4 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-800 dark:text-white text-xs font-bold hover:border-[#33B8F7] transition-colors flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4 text-[#33B8F7]" />
                <span>Export All Account Data (JSON Archive)</span>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 dark:border-[#234431]/60">
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="text-xs font-bold text-rose-500 hover:text-rose-600 transition-colors flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Permanently Delete Account & Financial Records</span>
            </button>
          </div>
        </div>
      </div>

      {/* Account Deletion Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-white dark:bg-[#0F1F16] border border-red-300 dark:border-red-900/60 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-4">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-950/40 text-red-500 rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                Delete Account & Erase All Records?
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                This action is immediate and completely irreversible. All transactions, budgets, goals, and history will be permanently wiped.
              </p>
            </div>

            <form onSubmit={handleDeleteAccount} className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                  Type <strong>PERMANENTLY DELETE</strong> to confirm
                </label>
                <input
                  type="text"
                  required
                  value={confirmPhrase}
                  onChange={e => setConfirmPhrase(e.target.value)}
                  placeholder="PERMANENTLY DELETE"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-red-900 bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                  Your Current Password
                </label>
                <input
                  type="password"
                  required
                  value={deletePassword}
                  onChange={e => setDeletePassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-red-900 bg-gray-50 dark:bg-[#162C20] text-gray-900 dark:text-white text-xs"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={deleting || confirmPhrase !== 'PERMANENTLY DELETE'}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-40"
                >
                  {deleting ? 'Erasing...' : 'Confirm Permanent Deletion'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
