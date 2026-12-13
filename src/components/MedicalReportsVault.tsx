import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { MedicalReportFile } from '../types';
import { nativeBridge } from '../services/nativeBridge';
import { MORPH_SPRING } from './MotionPrimitives';
import {
  FileText,
  Upload,
  Trash2,
  X,
  Download,
  FolderLock,
  AlertCircle,
  Plus,
} from 'lucide-react';

interface MedicalReportsVaultProps {
  reports: MedicalReportFile[];
  onAddReport: (report: MedicalReportFile) => Promise<void>;
  onDeleteReport: (id: string) => Promise<void>;
}

const CATEGORIES: MedicalReportFile['category'][] = [
  'Prescription',
  'Lab Result',
  'Scan / Imaging',
  'Vaccination',
  'Other',
];

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function dataUrlToBlobUrl(dataUrl: string): string | null {
  try {
    const match = /^data:([^;]+);base64,(.+)$/.exec(dataUrl);
    if (!match) return null;
    const mime = match[1];
    const binary = atob(match[2]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mime });
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

export function MedicalReportsVault({
  reports,
  onAddReport,
  onDeleteReport,
}: MedicalReportsVaultProps) {
  const [label, setLabel] = useState('');
  const [category, setCategory] = useState<MedicalReportFile['category']>('Prescription');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [viewingReport, setViewingReport] = useState<MedicalReportFile | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const previewBlobUrl = useMemo(() => {
    if (!viewingReport) return null;
    return dataUrlToBlobUrl(viewingReport.dataUrl);
  }, [viewingReport]);

  useEffect(() => {
    return () => {
      if (previewBlobUrl) {
        URL.revokeObjectURL(previewBlobUrl);
      }
    };
  }, [previewBlobUrl]);

  useEffect(() => {
    if (!viewingReport) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setViewingReport(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [viewingReport]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isImage = file.type.startsWith('image/');
    if (!isPdf && !isImage) {
      setError('Only PDF documents and image files (JPG, PNG, WebP) are supported.');
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setError('File exceeds the 10 MB offline vault limit. Compress or resize and try again.');
      return;
    }

    setIsSaving(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const dataUrl = String(reader.result || '');
        const cleanLabel =
          label.trim() || file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
        const report: MedicalReportFile = {
          id: `med-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          label: cleanLabel.slice(0, 80),
          category,
          fileName: file.name,
          mimeType: isPdf ? 'application/pdf' : file.type || 'image/jpeg',
          sizeBytes: file.size,
          dataUrl,
          uploadedAt: Date.now(),
        };
        await onAddReport(report);
        setLabel('');
        void nativeBridge.haptic('light');
      } catch {
        setError('Could not save report to IndexedDB. Check available device storage.');
      } finally {
        setIsSaving(false);
      }
    };
    reader.onerror = () => {
      setIsSaving(false);
      setError('Failed to read the selected file.');
    };
    reader.readAsDataURL(file);
  };

  return (
    <section
      aria-label="Offline Medical Reports Vault"
      className="rounded-2xl border border-[#27272A] bg-[#141417] p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <FolderLock className="h-4 w-4 text-rose-400" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-zinc-100">
              Offline Medical Reports Vault
            </h2>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Store prescriptions, lab reports, and imaging PDFs or photos directly in IndexedDB for instant 0-signal emergency access.
          </p>
        </div>
        <span className="font-mono text-[11px] text-zinc-400 tabular-nums">
          {reports.length} {reports.length === 1 ? 'file' : 'files'} stored locally
        </span>
      </div>

      {/* Upload bar */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_165px_auto]">
        <div>
          <label htmlFor="med-report-label" className="sr-only">
            Report label
          </label>
          <input
            id="med-report-label"
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Label (e.g., Allergy Rx, ECG Jan 2026)"
            maxLength={80}
            className="min-h-[44px] w-full rounded-xl border border-[#27272A] bg-[#09090B] px-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-rose-500/60 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="med-report-category" className="sr-only">
            Report category
          </label>
          <select
            id="med-report-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as MedicalReportFile['category'])}
            className="min-h-[44px] w-full rounded-xl border border-[#27272A] bg-[#09090B] px-3 text-xs text-zinc-100 focus:border-rose-500/60 focus:outline-none"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,image/*"
          onChange={handleFileChange}
          className="sr-only"
          aria-label="Upload medical report PDF or image"
        />
        <button
          type="button"
          disabled={isSaving}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-rose-500/45 bg-[#2A1215] px-4 text-xs font-semibold text-rose-100 transition-colors hover:bg-[#3A161A] disabled:opacity-50 whitespace-nowrap"
        >
          <Upload className="h-4 w-4 text-rose-400" aria-hidden="true" />
          <span>{isSaving ? 'Saving…' : 'Upload PDF / Image'}</span>
        </button>
      </div>

      {error && (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-900/60 bg-[#201114] px-3 py-2 text-xs text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Morphing Reports Card Grid */}
      {reports.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-[#27272A] bg-[#09090B] px-4 py-6 text-center">
          <p className="text-xs font-medium text-zinc-300">
            No offline medical files saved yet.
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            Upload a prescription photo or PDF lab report above so paramedics can view it offline.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {reports.map((report) => {
            const isPdf = report.mimeType === 'application/pdf';
            return (
              <motion.div
                key={report.id}
                layoutId={`vault-card-${report.id}`}
                transition={MORPH_SPRING}
                role="button"
                tabIndex={0}
                aria-label={`View ${report.label}`}
                onClick={() => {
                  void nativeBridge.haptic('light');
                  setViewingReport(report);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    void nativeBridge.haptic('light');
                    setViewingReport(report);
                  }
                }}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#27272A] bg-[#09090B] text-left transition-colors hover:border-rose-500/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/70"
              >
                <motion.div
                  layoutId={`vault-media-${report.id}`}
                  transition={MORPH_SPRING}
                  className="relative h-32 w-full overflow-hidden border-b border-[#27272A] bg-[#141417]"
                >
                  {isPdf ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#181113] px-4 text-center">
                      <FileText className="h-7 w-7 text-rose-400" aria-hidden="true" />
                      <span className="max-w-full truncate font-mono text-[11px] text-zinc-400">
                        {report.fileName}
                      </span>
                    </div>
                  ) : (
                    <img
                      src={report.dataUrl}
                      alt={report.label}
                      className="h-full w-full object-cover"
                    />
                  )}
                </motion.div>

                <div className="flex items-end justify-between gap-2 p-3.5">
                  <div className="min-w-0 flex-1">
                    <motion.h3
                      layoutId={`vault-title-${report.id}`}
                      transition={MORPH_SPRING}
                      className="truncate font-display text-sm font-semibold text-zinc-100"
                    >
                      {report.label}
                    </motion.h3>
                    <motion.p
                      layoutId={`vault-sub-${report.id}`}
                      transition={MORPH_SPRING}
                      className="mt-0.5 truncate font-mono text-[11px] text-zinc-400 tabular-nums"
                    >
                      {report.category} · {formatBytes(report.sizeBytes)} ·{' '}
                      {new Date(report.uploadedAt).toLocaleDateString()}
                    </motion.p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void nativeBridge.haptic('light');
                        if (window.confirm(`Delete "${report.label}" from your offline Medical Vault?`)) {
                          void onDeleteReport(report.id);
                        }
                      }}
                      aria-label={`Delete ${report.label}`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#27272A] bg-[#141417] text-zinc-400 hover:border-rose-600 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span
                      aria-hidden="true"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#27272A] bg-[#1C1C21] text-zinc-300 transition-colors group-hover:border-rose-500/40 group-hover:text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Morphed Full Report Viewer Modal */}
      <AnimatePresence>
        {viewingReport && (
          <motion.div
            key="vault-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setViewingReport(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {viewingReport && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
          <motion.div
            layoutId={`vault-card-${viewingReport.id}`}
            transition={MORPH_SPRING}
            role="dialog"
            aria-modal="true"
            aria-labelledby="med-report-viewer-title"
            className="pointer-events-auto relative flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#27272A] bg-[#141417] shadow-[0_24px_70px_rgba(0,0,0,0.85)]"
          >
              {/* Corner Close × Button */}
              <button
                type="button"
                onClick={() => setViewingReport(null)}
                aria-label="Close report viewer"
                className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#27272A] bg-[#1C1C21]/95 text-zinc-200 transition-colors hover:bg-[#27272A] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/70"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <motion.div
                layoutId={`vault-media-${viewingReport.id}`}
                transition={MORPH_SPRING}
                className="flex min-h-[180px] flex-1 items-center justify-center overflow-auto bg-[#09090B] p-4"
              >
                {viewingReport.mimeType === 'application/pdf' ? (
                  previewBlobUrl ? (
                    <iframe
                      src={previewBlobUrl}
                      title={viewingReport.label}
                      className="h-[58vh] w-full rounded-xl border border-[#27272A] bg-white"
                    />
                  ) : (
                    <p className="py-12 text-center text-xs text-zinc-400">
                      Unable to preview PDF inline in this browser. Use Save Copy below to open locally.
                    </p>
                  )
                ) : (
                  <img
                    src={viewingReport.dataUrl}
                    alt={viewingReport.label}
                    className="mx-auto max-h-[58vh] w-auto rounded-xl object-contain"
                  />
                )}
              </motion.div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#27272A] bg-[#141417] px-5 py-4">
                <div className="min-w-0 flex-1">
                  <motion.h3
                    layoutId={`vault-title-${viewingReport.id}`}
                    transition={MORPH_SPRING}
                    id="med-report-viewer-title"
                    className="truncate font-display text-base font-bold text-zinc-50"
                  >
                    {viewingReport.label}
                  </motion.h3>
                  <motion.p
                    layoutId={`vault-sub-${viewingReport.id}`}
                    transition={MORPH_SPRING}
                    className="mt-0.5 truncate font-mono text-[11px] text-zinc-400 tabular-nums"
                  >
                    {viewingReport.category} · {viewingReport.fileName} ·{' '}
                    {formatBytes(viewingReport.sizeBytes)}
                  </motion.p>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="flex items-center gap-2 shrink-0"
                >
                  {previewBlobUrl && (
                    <a
                      href={previewBlobUrl}
                      download={viewingReport.fileName}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#27272A] bg-[#09090B] px-3.5 text-xs font-medium text-zinc-100 hover:border-zinc-500"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Save Copy</span>
                    </a>
                  )}
                </motion.div>
              </div>
          </motion.div>
        </div>
      )}
    </section>
  );
}
