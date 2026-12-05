import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  ShieldAlert, 
  Sparkles, 
  ArrowRight,
  PieChart as PieIcon,
  HelpCircle
} from 'lucide-react';
import { api } from '../services/api';
import { PredictionData } from '../types';
import { formatINR } from '../utils/formatters';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SkeletonCard } from '../components/SkeletonCard';

export const PredictionsPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [prediction, setPrediction] = useState<PredictionData | null>(null);

  useEffect(() => {
    fetchPrediction();
  }, []);

  const fetchPrediction = async () => {
    setLoading(true);
    try {
      const data = await api.getPredictions();
      setPrediction(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        <Breadcrumbs />
        <SkeletonCard rows={6} />
      </div>
    );
  }

  const trendIcon = prediction?.trend === 'rising' ? (
    <TrendingUp className="w-5 h-5 text-rose-500" />
  ) : prediction?.trend === 'falling' ? (
    <TrendingDown className="w-5 h-5 text-emerald-500" />
  ) : (
    <Minus className="w-5 h-5 text-[#33B8F7]" />
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <Breadcrumbs />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
            <span>Monthly Spending Prediction</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#A7F432] text-[#0F1F16] font-extrabold">
              AI Forecast
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Forecasting next month’s total expenses, category-wise distributions, and risk parameters.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] text-xs font-semibold text-gray-600 dark:text-gray-300">
          <span>Model Confidence:</span>
          <strong className="text-[#33B8F7]">{Math.round((prediction?.confidence || 0.85) * 100)}%</strong>
        </div>
      </div>

      {/* Main Forecast Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-6 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-2">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
            Predicted Total Outflow
          </span>
          <div className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">
            {formatINR(prediction?.predicted_total)}
          </div>
          <span className="text-[11px] text-gray-400 block">
            Next month total projection
          </span>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-2">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
            Expected Net Savings
          </span>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-[#A7F432]">
            {formatINR(prediction?.expected_savings)}
          </div>
          <span className="text-[11px] text-emerald-500 font-semibold block">
            Projected cash surplus
          </span>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-2">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
            Trajectory Trend
          </span>
          <div className="flex items-center gap-2 text-2xl font-black text-gray-900 dark:text-white capitalize">
            {trendIcon}
            <span>{prediction?.trend}</span>
          </div>
          <span className="text-[11px] text-gray-400 block">
            Relative to past 3 months
          </span>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] shadow-sm space-y-2">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
            Overspending Risk
          </span>
          <div className="text-2xl font-black capitalize text-emerald-600 dark:text-[#A7F432]">
            {prediction?.risk_level} Risk
          </div>
          <span className="text-[11px] text-gray-400 block">
            Safe fiscal headroom
          </span>
        </div>
      </div>

      {/* Category-Wise Forecasts */}
      <div className="bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-[#234431]">
          <div>
            <h3 className="font-bold text-base text-gray-900 dark:text-white">
              Category-Wise Spending Forecast
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Breakdown of anticipated expenses across key spending buckets
            </p>
          </div>
          <PieIcon className="w-5 h-5 text-[#33B8F7]" />
        </div>

        <div className="grid gap-4">
          {prediction?.category_forecasts?.map(cat => (
            <div
              key={cat.category}
              className="p-4 rounded-2xl bg-gray-50 dark:bg-[#0F1F16] border border-gray-100 dark:border-[#234431] space-y-2"
            >
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                <span className="text-gray-900 dark:text-white">{cat.category}</span>
                <div className="flex items-center gap-3">
                  <span className="text-gray-400 font-normal">{cat.percentage}% of total</span>
                  <span className="font-extrabold text-[#A7F432]">{formatINR(cat.predicted_amount)}</span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-gray-200 dark:bg-[#162C20] h-2 rounded-full overflow-hidden">
                <div
                  className="bg-[#A7F432] h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, cat.percentage * 2.5)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mathematical & ML Explanation */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#EAF3E7] dark:bg-[#0F1F16] border border-[#D2E3CE] dark:border-[#234431] space-y-3">
        <h4 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-[#33B8F7]" />
          <span>How SYNORA AI Generates This Projection</span>
        </h4>
        <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
          {prediction?.explanation}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
          Unlike static budget tools, SYNORA AI uses dynamic weighted moving averages and linear regression slopes computed on your actual verified transactions. If you introduce new recurring bills or adjust discretionary budgets, the forecasts continuously adapt in real-time.
        </p>
      </div>
    </div>
  );
};
