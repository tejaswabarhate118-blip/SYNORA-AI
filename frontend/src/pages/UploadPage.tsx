import React, { useState, useRef } from 'react';
import { 
  Upload, 
  FileSpreadsheet, 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  Sparkles, 
  ArrowRight,
  ShieldCheck,
  X,
  Edit2
} from 'lucide-react';
import { api } from '../services/api';
import { PreviewItem, StatementUploadResponse } from '../types';
import { CATEGORIES, formatINR, formatDate } from '../utils/formatters';
import { useToast } from '../context/ToastContext';
import { Breadcrumbs } from '../components/Breadcrumbs';

export const UploadPage: React.FC = () => {
  const { success, error } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isParsing, setIsParsing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const [parseResult, setParseResult] = useState<StatementUploadResponse | null>(null);
  const [previewItems, setPreviewItems] = useState<PreviewItem[]>([]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelected(e.target.files[0]);
    }
  };

  const handleFileSelected = (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!['csv', 'xlsx', 'xls'].includes(ext || '')) {
      error('Please upload a valid bank statement file in CSV or Excel format (.csv, .xlsx, .xls).');
      return;
    }
    setSelectedFile(file);
    startParse(file);
  };

  const startParse = async (file: File) => {
    setIsParsing(true);
    setUploadProgress(20);

    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 85) {
          clearInterval(interval);
          return 85;
        }
        return prev + 15;
      });
    }, 200);

    try {
      const res = await api.parseStatement(file);
      clearInterval(interval);
      setUploadProgress(100);
      setParseResult(res);
      setPreviewItems(res.preview);
      success(`Extracted ${res.total_extracted} entries (${res.duplicates_detected} duplicates flagged).`);
    } catch (err: any) {
      clearInterval(interval);
      setUploadProgress(0);
      error(err.message || 'Failed to parse bank statement.');
    } finally {
      setIsParsing(false);
    }
  };

  const handleCategoryChange = (index: number, newCat: string) => {
    setPreviewItems(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], category: newCat };
      return copy;
    });
  };

  const handleToggleSelect = (index: number) => {
    setPreviewItems(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], selected: !copy[index].selected };
      return copy;
    });
  };

  const handleConfirmImport = async () => {
    const toImport = previewItems
      .filter(item => item.selected && !item.is_duplicate)
      .map(item => ({
        date: item.date,
        description: item.cleaned_description || item.description,
        amount: item.amount,
        transaction_type: item.transaction_type,
        category: item.category,
        notes: 'Imported via Bank Statement Parser',
        payment_mode: 'Bank Statement Import'
      }));

    if (toImport.length === 0) {
      error('No selected non-duplicate transactions to import.');
      return;
    }

    setIsImporting(true);
    try {
      const res = await api.confirmImport(toImport);
      success(res.message);
      // Reset state
      setSelectedFile(null);
      setParseResult(null);
      setPreviewItems([]);
      setUploadProgress(0);
    } catch (err: any) {
      error(err.message || 'Import confirmation failed.');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <Breadcrumbs />

      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
          Bank Statement Upload
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
          Auto-detects HDFC, SBI, ICICI, Axis, and Kotak statements. Review and refine AI categories before final import.
        </p>
      </div>

      {/* Upload Box */}
      {!parseResult && (
        <div className="bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] rounded-3xl p-8 sm:p-12 shadow-sm text-center space-y-6">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv, .xlsx, .xls"
            onChange={handleFileChange}
            className="hidden"
          />

          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-3xl p-8 sm:p-12 cursor-pointer transition-all flex flex-col items-center justify-center space-y-4 ${
              dragActive
                ? 'border-[#A7F432] bg-[#EAF3E7] dark:bg-[#0F1F16]'
                : 'border-gray-300 dark:border-[#234431] hover:border-[#33B8F7] bg-gray-50/50 dark:bg-[#0F1F16]/50'
            }`}
          >
            <div className="w-16 h-16 rounded-2xl bg-[#A7F432]/10 border border-[#A7F432]/30 flex items-center justify-center text-[#A7F432]">
              <Upload className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                Drag and drop your statement file here, or{' '}
                <span className="text-[#33B8F7] underline">browse files</span>
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Supports CSV, Excel (.xlsx, .xls) up to 25MB
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-[11px] text-gray-400">
              <span className="px-2 py-0.5 rounded bg-gray-200 dark:bg-[#162C20]">HDFC</span>
              <span className="px-2 py-0.5 rounded bg-gray-200 dark:bg-[#162C20]">SBI</span>
              <span className="px-2 py-0.5 rounded bg-gray-200 dark:bg-[#162C20]">ICICI</span>
              <span className="px-2 py-0.5 rounded bg-gray-200 dark:bg-[#162C20]">Axis</span>
              <span className="px-2 py-0.5 rounded bg-gray-200 dark:bg-[#162C20]">Kotak</span>
              <span className="px-2 py-0.5 rounded bg-gray-200 dark:bg-[#162C20]">All Standard CSVs</span>
            </div>
          </div>

          {/* Progress Bar when uploading */}
          {isParsing && (
            <div className="space-y-2 max-w-md mx-auto pt-4">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Parsing columns & classifying Indian merchants...</span>
                <span className="font-bold text-[#A7F432]">{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-[#0F1F16] h-2 rounded-full overflow-hidden">
                <div
                  className="bg-[#A7F432] h-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Privacy statement */}
          <div className="p-4 rounded-2xl bg-gray-50 dark:bg-[#0F1F16] border border-gray-100 dark:border-[#234431] flex items-center justify-center gap-2 text-xs text-gray-500 dark:text-gray-400">
            <ShieldCheck className="w-4 h-4 text-[#A7F432]" />
            <span>Files are processed in ephemeral local memory. Bank passwords or account numbers are never retained.</span>
          </div>
        </div>
      )}

      {/* Preview Section */}
      {parseResult && (
        <div className="bg-white dark:bg-[#162C20] border border-gray-200 dark:border-[#234431] rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-[#234431]">
            <div>
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-[#33B8F7]" />
                <h3 className="font-bold text-base text-gray-900 dark:text-white">
                  {parseResult.filename}
                </h3>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Extracted: <strong>{parseResult.total_extracted}</strong> | Ready: <strong className="text-emerald-500">{parseResult.ready_for_import}</strong> | Duplicates: <strong className="text-amber-500">{parseResult.duplicates_detected}</strong>
              </p>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={() => {
                  setParseResult(null);
                  setSelectedFile(null);
                }}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-gray-400 hover:text-white border border-gray-200 dark:border-[#234431]"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmImport}
                disabled={isImporting}
                className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl font-bold text-xs bg-[#A7F432] text-[#0F1F16] hover:bg-[#92dc22] disabled:opacity-50 transition-all flex items-center justify-center gap-1.5 shadow-md shadow-[#A7F432]/10"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isImporting ? 'Importing...' : `Confirm Import (${previewItems.filter(i => i.selected && !i.is_duplicate).length})`}</span>
              </button>
            </div>
          </div>

          {/* Interactive table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 dark:border-[#234431] text-gray-400 font-semibold uppercase tracking-wider">
                  <th className="pb-3 w-8">Import</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Cleaned Description</th>
                  <th className="pb-3">Category (Editable)</th>
                  <th className="pb-3 text-right">Amount (INR)</th>
                  <th className="pb-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-[#234431]/50">
                {previewItems.map((item, index) => (
                  <tr
                    key={item.temp_id || index}
                    className={`hover:bg-gray-50/50 dark:hover:bg-[#0F1F16]/50 transition-colors ${
                      item.is_duplicate ? 'opacity-60 bg-amber-50/30 dark:bg-amber-950/10' : ''
                    }`}
                  >
                    <td className="py-3">
                      <input
                        type="checkbox"
                        checked={item.selected && !item.is_duplicate}
                        disabled={item.is_duplicate}
                        onChange={() => handleToggleSelect(index)}
                        className="w-4 h-4 rounded text-[#A7F432] accent-[#A7F432]"
                      />
                    </td>
                    <td className="py-3 text-gray-500 dark:text-gray-400 whitespace-nowrap">
                      {formatDate(item.date)}
                    </td>
                    <td className="py-3 font-semibold text-gray-900 dark:text-white max-w-[250px] truncate">
                      {item.cleaned_description || item.description}
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-1.5">
                        <select
                          value={item.category}
                          onChange={e => handleCategoryChange(index, e.target.value)}
                          className="px-2 py-1 rounded-lg border border-gray-200 dark:border-[#234431] bg-gray-50 dark:bg-[#0F1F16] text-gray-800 dark:text-gray-200 text-xs focus:ring-1 focus:ring-[#A7F432]"
                        >
                          {CATEGORIES.map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                        <span className="text-[10px] text-gray-400">
                          {Math.round(item.confidence_score * 100)}%
                        </span>
                      </div>
                    </td>
                    <td className={`py-3 text-right font-bold whitespace-nowrap ${
                      item.transaction_type === 'income' ? 'text-emerald-500' : 'text-gray-900 dark:text-white'
                    }`}>
                      {item.transaction_type === 'income' ? '+' : '-'}{formatINR(item.amount)}
                    </td>
                    <td className="py-3 text-center whitespace-nowrap">
                      {item.is_duplicate ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-500">
                          Duplicate Skipped
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400">
                          Ready
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
