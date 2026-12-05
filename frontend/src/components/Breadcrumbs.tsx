import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const ROUTE_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  expenses: 'Expense Tracker',
  transactions: 'Transactions',
  upload: 'Upload Statement',
  insights: 'AI Insights',
  predictions: 'Predictions',
  budgets: 'Budgets',
  goals: 'Savings Goals',
  chatbot: 'Finance Chatbot',
  subscriptions: 'Subscriptions',
  reports: 'Reports',
  profile: 'Profile & Settings',
  privacy: 'Privacy Policy',
  terms: 'Terms of Service',
  security: 'Security Center',
  cookies: 'Cookie Policy',
  support: 'Support',
  'data-deletion': 'Data Deletion',
};

export const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter(x => x);

  if (pathnames.length === 0 || pathnames[0] === 'login' || pathnames[0] === 'signup') {
    return null;
  }

  return (
    <nav className="flex items-center text-xs font-medium text-gray-500 dark:text-gray-400 mb-6 overflow-x-auto whitespace-nowrap pb-1">
      <Link
        to="/dashboard"
        className="flex items-center hover:text-gray-900 dark:hover:text-white transition-colors gap-1.5"
      >
        <Home className="w-3.5 h-3.5" />
        <span>Home</span>
      </Link>

      {pathnames.map((segment, index) => {
        const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
        const isLast = index === pathnames.length - 1;
        const label = ROUTE_LABELS[segment] || segment;

        return (
          <React.Fragment key={routeTo}>
            <ChevronRight className="w-3.5 h-3.5 mx-2 text-gray-400 dark:text-gray-600 shrink-0" />
            {isLast ? (
              <span className="font-semibold text-gray-900 dark:text-[#A7F432]">
                {label}
              </span>
            ) : (
              <Link
                to={routeTo}
                className="hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                {label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
