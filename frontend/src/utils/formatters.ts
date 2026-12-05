/**
 * Formats a numeric amount in the Indian numbering format e.g. ₹1,25,000
 */
export function formatINR(val: number | null | undefined, showSymbol: boolean = true): string {
  if (val === null || val === undefined || isNaN(val)) {
    return showSymbol ? '₹0' : '0';
  }

  const isNeg = val < 0;
  const absVal = Math.abs(val);
  const rounded = Math.round(absVal);
  const s = rounded.toString();

  let formatted = '';
  if (s.length <= 3) {
    formatted = s;
  } else {
    const last3 = s.slice(-3);
    let rest = s.slice(0, -3);
    const groups: string[] = [];
    while (rest.length > 2) {
      groups.unshift(rest.slice(-2));
      rest = rest.slice(0, -2);
    }
    if (rest.length > 0) {
      groups.unshift(rest);
    }
    formatted = groups.join(',') + ',' + last3;
  }

  return `${isNeg ? '-' : ''}${showSymbol ? '₹' : ''}${formatted}`;
}

/**
 * Format date string e.g. "15 Nov 2026"
 */
export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
}

/**
 * Relative date formatter
 */
export function formatRelativeTime(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return formatDate(dateStr);
  } catch {
    return dateStr;
  }
}

/**
 * Standard Categories List
 */
export const CATEGORIES = [
  'Food and Dining',
  'Shopping',
  'Transportation',
  'Education',
  'Entertainment',
  'Healthcare',
  'Bills and Utilities',
  'Travel',
  'Other'
];

/**
 * Multi-language localization dictionary for English, Hindi, and Marathi
 */
export type SupportedLang = 'en' | 'hi' | 'mr';

export const TRANSLATIONS: Record<SupportedLang, Record<string, string>> = {
  en: {
    appName: 'SYNORA AI',
    tagline: 'Spend Smart. Save More. Live Better.',
    dashboard: 'Dashboard',
    expenseTracker: 'Expense Tracker',
    transactions: 'Transactions',
    uploadStatement: 'Upload Statement',
    aiInsights: 'AI Insights',
    predictions: 'Predictions',
    budgets: 'Budgets',
    goals: 'Savings Goals',
    chatbot: 'Finance Chatbot',
    subscriptions: 'Subscriptions',
    reports: 'Reports',
    profile: 'Profile & Settings',
    logout: 'Sign Out',
    totalBalance: 'Total Balance',
    monthlyIncome: 'Monthly Income',
    monthlyExpenses: 'Monthly Expenses',
    totalSavings: 'Total Savings',
    healthScore: 'Financial Health Score',
    safeToSpend: 'Safe to Spend Today',
    recentTransactions: 'Recent Transactions',
    viewAll: 'View All',
    search: 'Search transactions, budgets, insights...',
    addExpense: 'Add Transaction',
    canIAfford: 'Can I Afford This?',
    splitBill: 'Split Bill',
  },
  hi: {
    appName: 'सिनोरा एआई',
    tagline: 'स्मार्ट खर्च करें। अधिक बचत करें। बेहतर जिएं।',
    dashboard: 'डैशबोर्ड',
    expenseTracker: 'खर्च ट्रैकर',
    transactions: 'लेन-देन इतिहास',
    uploadStatement: 'बैंक स्टेटमेंट अपलोड',
    aiInsights: 'एआई अंतर्दृष्टि',
    predictions: 'व्यय पूर्वानुमान',
    budgets: 'बजट योजना',
    goals: 'बचत लक्ष्य',
    chatbot: 'एआई वित्त चैटबॉट',
    subscriptions: 'सब्सक्रिप्शन',
    reports: 'वित्तीय रिपोर्ट',
    profile: 'प्रोफाइल और सेटिंग्स',
    logout: 'लॉग आउट',
    totalBalance: 'कुल शेष',
    monthlyIncome: 'मासिक आय',
    monthlyExpenses: 'मासिक व्यय',
    totalSavings: 'कुल बचत',
    healthScore: 'वित्तीय स्वास्थ्य स्कोर',
    safeToSpend: 'आज सुरक्षित खर्च सीमा',
    recentTransactions: 'हाल के लेन-देन',
    viewAll: 'सभी देखें',
    search: 'लेनदेन, बजट, इनसाइट्स खोजें...',
    addExpense: 'लेन-देन जोड़ें',
    canIAfford: 'क्या मैं यह खरीद सकता हूँ?',
    splitBill: 'बिल साझा करें',
  },
  mr: {
    appName: 'सिनोरा एआय',
    tagline: 'हुशारीने खर्च करा. अधिक बचत करा. उत्तम जगा.',
    dashboard: 'डॅशबोर्ड',
    expenseTracker: 'खर्च ट्रॅकर',
    transactions: 'व्यवहार इतिहास',
    uploadStatement: 'बँक स्टेटमेंट अपलोड',
    aiInsights: 'एआय इनसाइट्स',
    predictions: 'खर्च अंदाज',
    budgets: 'मासिक बजेट',
    goals: 'बचत उद्दिष्टे',
    chatbot: 'एआय फायनान्स बॉट',
    subscriptions: 'सबस्क्रिप्शन',
    reports: 'आर्थिक अहवाल',
    profile: 'प्रोफाइल आणि सेटिंग्ज',
    logout: 'बाहेर पडा',
    totalBalance: 'एकूण शिल्लक',
    monthlyIncome: 'मासिक उत्पन्न',
    monthlyExpenses: 'मासिक खर्च',
    totalSavings: 'एकूण बचत',
    healthScore: 'आर्थिक आरोग्य स्कोअर',
    safeToSpend: 'आज सुरक्षित खर्च मर्यादा',
    recentTransactions: 'नुकतेच झालेले व्यवहार',
    viewAll: 'सर्व पहा',
    search: 'व्यवहार, बजेट, इनसाइट्स शोधा...',
    addExpense: 'व्यवहार जोडा',
    canIAfford: 'मला हे परवडेल का?',
    splitBill: 'बिल विभागणी',
  }
};
