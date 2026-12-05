import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft, HelpCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const NotFoundPage: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-16">
      <div className="max-w-md w-full text-center space-y-6 p-8 rounded-2xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm">
        <div className="w-16 h-16 rounded-xl bg-gray-100 dark:bg-[#0F1F16] text-[#33B8F7] flex items-center justify-center mx-auto">
          <HelpCircle className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-4xl font-extrabold text-gray-900 dark:text-white">404</span>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Page Not Found
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            The page you are looking for does not exist or has been moved. Check the URL or navigate back to safety.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to={isAuthenticated ? "/dashboard" : "/"}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl font-bold text-xs bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22] transition-colors flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4" />
            <span>{isAuthenticated ? "Back to Dashboard" : "Go to Home"}</span>
          </Link>
          <button
            onClick={() => window.history.back()}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl font-bold text-xs bg-white dark:bg-[#162C20] text-gray-800 dark:text-white border border-gray-200 dark:border-[#234431] hover:border-[#33B8F7] transition-colors flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go Back</span>
          </button>
        </div>
      </div>
    </div>
  );
};
