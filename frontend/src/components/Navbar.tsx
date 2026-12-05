import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Bell, 
  Search, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  LogOut, 
  User, 
  Shield, 
  Check, 
  Globe,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { SmartNotificationItem } from '../types';

interface Props {
  onOpenCommandPalette: () => void;
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<Props> = ({ onOpenCommandPalette, onToggleSidebar }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, t } = useLanguage();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState<SmartNotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isAuthenticated) {
      loadNotifications();
      const interval = setInterval(loadNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const loadNotifications = async () => {
    try {
      const res = await api.getNotifications();
      setNotifications(res.notifications);
      setUnreadCount(res.unread_count);
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch {
      // ignore
    }
  };

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifDropdown(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setShowUserDropdown(false);
      }
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setShowLangDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/85 dark:bg-[#0F1F16]/90 border-b border-gray-200/80 dark:border-[#234431] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Left: Brand Logo & Mobile Sidebar trigger */}
          <div className="flex items-center gap-3">
            {isAuthenticated && (
              <button
                onClick={onToggleSidebar}
                className="lg:hidden p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#162C20]"
                aria-label="Toggle Navigation Sidebar"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}

            <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#0F1F16] to-[#162C20] border border-[#A7F432]/60 flex items-center justify-center shadow-md shadow-[#A7F432]/10 group-hover:scale-105 transition-transform">
                <span className="text-[#A7F432] font-black text-lg tracking-tighter">₹</span>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-lg tracking-tight text-gray-900 dark:text-white">
                    SYNORA
                  </span>
                  <span className="text-xs px-1.5 py-0.2 rounded font-extrabold bg-[#A7F432] text-[#0F1F16]">
                    AI
                  </span>
                </div>
                <span className="hidden sm:inline-block text-[10px] text-gray-500 dark:text-gray-400 font-medium tracking-wider">
                  Spend Smart. Save More.
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Quick Search Command trigger */}
          <div className="hidden md:flex flex-1 max-w-md mx-4">
            <button
              onClick={onOpenCommandPalette}
              className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl border border-gray-200 dark:border-[#234431] bg-gray-50/70 dark:bg-[#162C20]/70 text-gray-500 dark:text-gray-400 text-xs hover:border-[#A7F432]/50 hover:bg-white dark:hover:bg-[#162C20] transition-all"
            >
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-[#33B8F7]" />
                <span>Search transactions, budgets, insights...</span>
              </div>
              <kbd className="px-2 py-0.5 text-[10px] font-semibold bg-gray-200/60 dark:bg-[#0F1F16] border border-gray-300 dark:border-[#234431] rounded text-gray-600 dark:text-gray-300">
                ⌘K
              </kbd>
            </button>
          </div>

          {/* Right actions: Language, Theme, Notifications, User */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search icon on mobile */}
            <button
              onClick={onOpenCommandPalette}
              className="md:hidden p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#162C20]"
              aria-label="Open Search"
            >
              <Search className="w-5 h-5 text-[#33B8F7]" />
            </button>

            {/* Language Selector */}
            <div className="relative" ref={langRef}>
              <button
                onClick={() => setShowLangDropdown(!showLangDropdown)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#162C20] transition-colors"
                aria-label="Select Language"
              >
                <Globe className="w-4 h-4 text-[#33B8F7]" />
                <span className="uppercase">{lang}</span>
              </button>

              {showLangDropdown && (
                <div className="absolute right-0 mt-2 w-36 rounded-xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-xl py-1.5 z-50 animate-fadeIn text-xs">
                  {[
                    { code: 'en', label: 'English (EN)' },
                    { code: 'hi', label: 'हिन्दी (HI)' },
                    { code: 'mr', label: 'मराठी (MR)' },
                  ].map(item => (
                    <button
                      key={item.code}
                      onClick={() => {
                        setLang(item.code as any);
                        setShowLangDropdown(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2 text-left hover:bg-[#EAF3E7] dark:hover:bg-[#234431] ${
                        lang === item.code ? 'font-bold text-[#0F1F16] dark:text-[#A7F432]' : 'text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <span>{item.label}</span>
                      {lang === item.code && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-gray-600 dark:text-[#A7F432] hover:bg-gray-100 dark:hover:bg-[#162C20] transition-colors"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5 text-[#A7F432]" /> : <Moon className="w-5 h-5 text-gray-700" />}
            </button>

            {/* Notifications Center (Only when authenticated) */}
            {isAuthenticated && (
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                  className="p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#162C20] relative transition-colors"
                  aria-label="View Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#A7F432] ring-2 ring-white dark:ring-[#0F1F16]" />
                  )}
                </button>

                {showNotifDropdown && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-2xl overflow-hidden z-50 animate-fadeIn text-sm">
                    <div className="p-3.5 border-b border-gray-200 dark:border-[#234431] flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900 dark:text-white">Smart Notifications</span>
                        {unreadCount > 0 && (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#A7F432] text-[#0F1F16]">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-[11px] font-medium text-[#33B8F7] hover:underline"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-gray-100 dark:divide-[#234431]/60">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-xs text-gray-400">
                          No notifications right now. You're all caught up!
                        </div>
                      ) : (
                        notifications.map(n => (
                          <div
                            key={n.id}
                            className={`p-3.5 transition-colors ${
                              !n.is_read ? 'bg-[#EAF3E7]/50 dark:bg-[#0F1F16]/50' : ''
                            } hover:bg-gray-50 dark:hover:bg-[#0F1F16]/80`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-semibold text-xs text-gray-900 dark:text-white">
                                {n.title}
                              </span>
                              <span className="text-[10px] text-gray-400 shrink-0">
                                {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 leading-relaxed">
                              {n.message}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Auth / User Menu */}
            {isAuthenticated ? (
              <div className="relative" ref={userRef}>
                <button
                  onClick={() => setShowUserDropdown(!showUserDropdown)}
                  className="flex items-center gap-2 p-1 pl-2 rounded-xl hover:bg-gray-100 dark:hover:bg-[#162C20] transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#A7F432] text-[#0F1F16] font-bold flex items-center justify-center text-xs shadow-sm">
                    {user?.full_name?.charAt(0) || 'U'}
                  </div>
                  <span className="hidden md:inline-block text-xs font-semibold text-gray-800 dark:text-gray-200">
                    {user?.full_name?.split(' ')[0]}
                  </span>
                </button>

                {showUserDropdown && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-2xl py-2 z-50 animate-fadeIn text-xs">
                    <div className="px-4 py-2 border-b border-gray-100 dark:border-[#234431]">
                      <div className="font-bold text-gray-900 dark:text-white truncate">{user?.full_name}</div>
                      <div className="text-gray-400 truncate">{user?.email}</div>
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setShowUserDropdown(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-[#EAF3E7] dark:hover:bg-[#234431] transition-colors"
                    >
                      <User className="w-4 h-4 text-[#33B8F7]" />
                      <span>Profile & Settings</span>
                    </Link>

                    <Link
                      to="/security"
                      onClick={() => setShowUserDropdown(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-[#EAF3E7] dark:hover:bg-[#234431] transition-colors"
                    >
                      <Shield className="w-4 h-4 text-[#A7F432]" />
                      <span>Security & Encryption</span>
                    </Link>

                    <div className="border-t border-gray-100 dark:border-[#234431] my-1"></div>

                    <button
                      onClick={() => {
                        logout();
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors font-semibold"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22] shadow-sm transition-all"
                >
                  Get Started Free
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
