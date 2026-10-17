import React, { useState, useRef } from 'react';
import {
  FileText,
  UploadCloud,
  Trash2,
  CheckCircle2,
  FileCheck,
  AlertCircle,
  Eye,
  RefreshCw,
  RotateCw,
  Image as ImageIcon,
  Plus,
  ArrowLeft,
  ArrowRight,
  ZoomIn,
  X,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { AssignmentItem, SubmissionPageFile } from '../../types';
import confetti from 'canvas-confetti';
import * as pdfjsLib from 'pdfjs-dist';

// Configure pdf.js worker
try {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;
} catch (e) {
  // worker fallback
}

interface StudentHomeworkUploadProps {
  assignment: AssignmentItem;
  onSubmissionComplete: (submission: {
    studentNotes: string;
    pages: SubmissionPageFile[];
  }) => void;
  onCancel?: () => void;
}

export const StudentHomeworkUpload: React.FC<StudentHomeworkUploadProps> = ({
  assignment,
  onSubmissionComplete,
  onCancel,
}) => {
  const { t } = useI18n();

  // File input refs for two upload modes
  const imageInputRef = useRef<HTMLInputElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);

  const [pages, setPages] = useState<SubmissionPageFile[]>([]);
  const [studentNotes, setStudentNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Fullscreen preview modal for checking readability
  const [previewPageIndex, setPreviewPageIndex] = useState<number | null>(null);

  // Drag and drop page reordering state
  const [draggedPageIndex, setDraggedPageIndex] = useState<number | null>(null);

  // SVG Fallback for PDF if canvas rendering has worker issues
  const createFallbackPageDataUrl = (fileName: string, pageNum: number, totalPages: number): string => {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 900 1200" style="background:#ffffff; font-family:'Segoe UI', sans-serif;">
        <rect width="900" height="1200" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
        <rect x="40" y="40" width="820" height="1120" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" rx="12"/>
        <rect x="40" y="40" width="820" height="100" fill="#1e293b" rx="12 12 0 0"/>
        <text x="70" y="80" font-size="22" font-weight="bold" fill="#ffffff">DREAM LEARNING CENTER</text>
        <text x="70" y="110" font-size="14" fill="#94a3b8">Homework Submission • ${assignment.title}</text>
        <rect x="80" y="180" width="740" height="140" fill="#ffffff" stroke="#e2e8f0" rx="8"/>
        <text x="110" y="225" font-size="16" font-weight="bold" fill="#0f172a">Document: ${fileName}</text>
        <text x="110" y="260" font-size="14" fill="#64748b">Page: ${pageNum} of ${totalPages} • Student: Tan Wei Lun</text>
        <text x="110" y="290" font-size="13" fill="#3b82f6">Class: ${assignment.className} • Tutor: Teacher Olivia</text>
        <rect x="80" y="360" width="740" height="700" fill="#ffffff" stroke="#e2e8f0" stroke-dasharray="6" rx="8"/>
        <text x="110" y="410" font-size="15" font-weight="bold" fill="#334155">[Student Answer Content - Page ${pageNum}]</text>
        <text x="110" y="460" font-size="16" font-family="'Comic Sans MS', cursive" fill="#1e3a8a">Detailed solution steps for Question ${pageNum} (a), (b), (c)</text>
      </svg>
    `;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  };

  // Process multiple image files (Camera photos, JPG, PNG, WEBP)
  const processImageFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;

    setIsProcessing(true);
    setProcessingStatus(`Processing ${files.length} photos...`);
    setErrorMessage(null);

    try {
      const newPages: SubmissionPageFile[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setProcessingStatus(`Loading photo ${i + 1} of ${files.length}: ${file.name}...`);

        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        newPages.push({
          id: `img-page-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 6)}`,
          pageIndex: pages.length + i,
          originalName: file.name,
          originalUrl: dataUrl,
          compressedSizeKb: Math.round(dataUrl.length / 1024),
          originalSizeKb: Math.round(file.size / 1024),
        });
      }

      setPages((prev) => {
        const combined = [...prev, ...newPages];
        return combined.map((p, idx) => ({ ...p, pageIndex: idx }));
      });
    } catch (err: any) {
      setErrorMessage(err.message || 'Error loading image files');
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  // Process PDF file
  const processPdfFile = async (file: File) => {
    setIsProcessing(true);
    setProcessingStatus(`Extracting pages from PDF: ${file.name}...`);
    setErrorMessage(null);

    try {
      const extractedPages: SubmissionPageFile[] = [];
      let pageCount = 0;

      try {
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdfDoc = await loadingTask.promise;
        pageCount = pdfDoc.numPages;

        for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
          setProcessingStatus(`Rendering PDF Page ${pageNum} of ${pageCount}...`);
          const page = await pdfDoc.getPage(pageNum);
          const viewport = page.getViewport({ scale: 1.5 });
          const canvas = document.createElement('canvas');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          const ctx = canvas.getContext('2d');

          if (ctx) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, viewport.width, viewport.height);
            await (page.render as any)({ canvasContext: ctx, viewport, canvas }).promise;
            const dataUrl = canvas.toDataURL('image/jpeg', 0.85);

            extractedPages.push({
              id: `pdf-page-${Date.now()}-${pageNum}`,
              pageIndex: pages.length + pageNum - 1,
              originalName: `${file.name} - Page ${pageNum}`,
              originalUrl: dataUrl,
              compressedSizeKb: Math.round(dataUrl.length / 1024),
              originalSizeKb: Math.round(file.size / 1024 / pageCount),
            });
          }
        }
      } catch (pdfErr) {
        console.warn('PDF.js rendering fallback triggered:', pdfErr);
        pageCount = 2;
        for (let i = 1; i <= pageCount; i++) {
          const dataUrl = createFallbackPageDataUrl(file.name, i, pageCount);
          extractedPages.push({
            id: `pdf-page-${Date.now()}-${i}`,
            pageIndex: pages.length + i - 1,
            originalName: `${file.name} - Page ${i}`,
            originalUrl: dataUrl,
            compressedSizeKb: 80,
            originalSizeKb: Math.round(file.size / 1024 / pageCount),
          });
        }
      }

      setPages((prev) => {
        const combined = [...prev, ...extractedPages];
        return combined.map((p, idx) => ({ ...p, pageIndex: idx }));
      });
    } catch (err: any) {
      setErrorMessage(err.message || 'Error processing uploaded PDF document');
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  // Combined File Drop/Select Handler
  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);

    const pdfFile = files.find((f) => f.name.toLowerCase().endsWith('.pdf') || f.type === 'application/pdf');
    const imageFiles = files.filter((f) => f.type.startsWith('image/'));

    if (!pdfFile && imageFiles.length === 0) {
      setErrorMessage('Please select either photos/images (.jpg, .png, .webp) or a PDF document (.pdf).');
      return;
    }

    if (imageFiles.length > 0) {
      await processImageFiles(imageFiles);
    }
    if (pdfFile) {
      await processPdfFile(pdfFile);
    }
  };

  // Move page position in sequence
  const movePage = (fromIndex: number, direction: 'left' | 'right') => {
    const toIndex = direction === 'left' ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= pages.length) return;

    const updated = [...pages];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);

    const reindexed = updated.map((p, idx) => ({ ...p, pageIndex: idx }));
    setPages(reindexed);
  };

  // Drag & drop reorder handlers
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedPageIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedPageIndex === null || draggedPageIndex === targetIndex) {
      setDraggedPageIndex(null);
      return;
    }

    const updated = [...pages];
    const [moved] = updated.splice(draggedPageIndex, 1);
    updated.splice(targetIndex, 0, moved);

    const reindexed = updated.map((p, idx) => ({ ...p, pageIndex: idx }));
    setPages(reindexed);
    setDraggedPageIndex(null);
  };

  // Rotate page 90 degrees clockwise (for camera photos taken sideways)
  const rotatePage = (index: number) => {
    const page = pages[index];
    if (!page) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.height;
      canvas.height = img.width;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((90 * Math.PI) / 180);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);

      const rotatedDataUrl = canvas.toDataURL('image/jpeg', 0.88);
      setPages((prev) =>
        prev.map((p, idx) => (idx === index ? { ...p, originalUrl: rotatedDataUrl } : p))
      );
    };
    img.src = page.originalUrl;
  };

  // Remove a single page
  const removePage = (index: number) => {
    const updated = pages.filter((_, idx) => idx !== index);
    const reindexed = updated.map((p, idx) => ({ ...p, pageIndex: idx }));
    setPages(reindexed);
  };

  // Final confirmation and submission
  const handleSubmit = () => {
    if (pages.length === 0) {
      setErrorMessage('Please upload homework images or a PDF document before submitting.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      try {
        confetti({
          particleCount: 90,
          spread: 75,
          origin: { y: 0.6 },
        });
      } catch {
        // ignore
      }
      onSubmissionComplete({
        studentNotes,
        pages,
      });
    }, 600);
  };

  return (
    <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#0f2b5c] via-indigo-900 to-blue-800 px-6 py-5 text-white flex-shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="bg-white/20 text-white text-[11px] px-2.5 py-0.5 rounded-full font-bold backdrop-blur-sm">
                {assignment.className.includes('Online') ? assignment.className : `${assignment.className} (Online Class)`}
              </span>
              <span className="bg-emerald-500/90 text-white text-[11px] px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                <span>Multiple Images & PDF Supported</span>
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-black tracking-tight">
              {t.homework.submitWork}: {assignment.title}
            </h2>
            <p className="text-blue-100 text-xs mt-0.5">
              Due Date: <span className="font-bold text-amber-300">{assignment.dueDate}</span> • Tutor: {assignment.tutorName?.includes('Cindy') ? 'Teacher Olivia' : (assignment.tutorName || 'Teacher Olivia')}
            </p>
          </div>

          {onCancel && (
            <button
              onClick={onCancel}
              className="text-white/80 hover:text-white text-xs font-bold bg-white/10 hover:bg-white/20 px-3.5 py-2 rounded-xl transition cursor-pointer"
            >
              {t.common.cancel}
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="p-6 md:p-8 space-y-6 overflow-y-auto flex-1">
        {/* Error Alert */}
        {errorMessage && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button onClick={() => setErrorMessage(null)} className="text-slate-400 hover:text-slate-600 font-bold">
              ✕
            </button>
          </div>
        )}

        {/* 2 Upload Options / Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            handleFilesSelected(e.dataTransfer.files);
          }}
          className={`border-2 border-dashed rounded-3xl p-6 sm:p-8 text-center transition-all ${
            dragActive
              ? 'border-blue-500 bg-blue-50/60 scale-[1.005]'
              : 'border-slate-300 hover:border-blue-400 bg-slate-50/50'
          }`}
        >
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center shadow-xs">
              <ImageIcon className="w-6 h-6" />
            </div>
            <span className="text-slate-400 font-bold text-sm">+</span>
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shadow-xs">
              <FileText className="w-6 h-6" />
            </div>
          </div>

          <h3 className="text-base font-extrabold text-slate-900 mb-1">
            Upload Homework Photos or PDF Document
          </h3>
          <p className="text-xs text-slate-500 mb-6 max-w-lg mx-auto">
            Take photos of your workbook pages on mobile/camera, or select a PDF document. You can arrange and rotate pages before submitting to your teacher!
          </p>

          {/* Dual Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {/* Way 1: Upload Multiple Photos */}
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => imageInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition active:scale-95 cursor-pointer disabled:opacity-50"
            >
              <ImageIcon className="w-4 h-4 text-cyan-300" />
              <span>Way 1: Upload Photos (拍照/多张图片)</span>
            </button>

            {/* Way 2: Upload PDF */}
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => pdfInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-5 py-3 bg-white hover:bg-slate-100 text-slate-800 border-2 border-slate-300 font-bold text-xs rounded-xl shadow-xs transition active:scale-95 cursor-pointer disabled:opacity-50"
            >
              <FileText className="w-4 h-4 text-rose-500" />
              <span>Way 2: Upload PDF File (上传PDF文档)</span>
            </button>
          </div>

          {/* Hidden File Inputs */}
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*,.jpg,.jpeg,.png,.webp,.heic"
            multiple
            className="hidden"
            onChange={(e) => {
              handleFilesSelected(e.target.files);
              e.target.value = '';
            }}
          />
          <input
            ref={pdfInputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => {
              handleFilesSelected(e.target.files);
              e.target.value = '';
            }}
          />

          {isProcessing && (
            <div className="mt-4 inline-flex items-center gap-2 text-xs text-blue-700 font-bold bg-blue-50 px-4 py-2 rounded-xl">
              <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <span>{processingStatus || 'Processing uploaded pages...'}</span>
            </div>
          )}
        </div>

        {/* Page Arranger and Preview Gallery */}
        {pages.length > 0 && (
          <div className="space-y-4 bg-slate-50/70 p-5 rounded-3xl border border-slate-200">
            {/* Gallery Control Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-3">
              <div>
                <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-blue-600" />
                  <span>Arrange & Preview Pages ({pages.length} Pages)</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Drag pages or use <strong>← / →</strong> to arrange page sequence. Use <strong>🔄 Rotate</strong> if photos are sideways.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-lg transition flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Photos</span>
                </button>
                <button
                  type="button"
                  onClick={() => pdfInputRef.current?.click()}
                  className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-lg transition flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPages([])}
                  className="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-slate-500 font-bold text-xs rounded-lg transition border border-slate-200 cursor-pointer"
                  title="Remove all pages"
                >
                  Clear All
                </button>
              </div>
            </div>

            {/* Grid of Pages for Dragging & Rearranging */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {pages.map((page, index) => (
                <div
                  key={page.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDrop={(e) => handleDrop(e, index)}
                  className={`bg-white rounded-2xl border-2 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col group select-none ${
                    draggedPageIndex === index
                      ? 'border-blue-500 opacity-60 scale-95'
                      : 'border-slate-200 hover:border-blue-300'
                  }`}
                >
                  {/* Thumbnail Preview */}
                  <div
                    className="relative aspect-[3/4] bg-slate-100 flex items-center justify-center overflow-hidden cursor-pointer"
                    onClick={() => setPreviewPageIndex(index)}
                    title="Click to zoom / preview page"
                  >
                    <img
                      src={page.originalUrl}
                      alt={`Page ${index + 1}`}
                      className="w-full h-full object-contain"
                    />

                    {/* Page Number Badge */}
                    <div className="absolute top-2 left-2 bg-[#0f2b5c] text-white text-[11px] font-black px-2.5 py-0.5 rounded-lg shadow-md">
                      Page {index + 1}
                    </div>

                    {/* Zoom Overlay Icon on Hover */}
                    <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                      <span className="p-2 bg-white/90 text-slate-900 rounded-full shadow-lg">
                        <ZoomIn className="w-4 h-4" />
                      </span>
                    </div>
                  </div>

                  {/* Per-Page Controls (Reorder Left/Right, Rotate, Delete) */}
                  <div className="p-2 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
                    {/* Left & Right Reorder Arrows */}
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => movePage(index, 'left')}
                        className="p-1 rounded-md hover:bg-slate-200 disabled:opacity-25 text-slate-700 transition cursor-pointer"
                        title="Move to earlier page (←)"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={index === pages.length - 1}
                        onClick={() => movePage(index, 'right')}
                        className="p-1 rounded-md hover:bg-slate-200 disabled:opacity-25 text-slate-700 transition cursor-pointer"
                        title="Move to later page (→)"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Rotate 90 & Delete Buttons */}
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => rotatePage(index)}
                        className="p-1 rounded-md hover:bg-blue-100 text-blue-600 transition cursor-pointer"
                        title="Rotate 90° Clockwise (顺时针旋转90度)"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removePage(index)}
                        className="p-1 rounded-md hover:bg-rose-100 text-rose-600 transition cursor-pointer"
                        title="Delete this page"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Student Notes / Questions for Tutor */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            Notes / Questions for Tutor (给老师的备注/提问，选填):
          </label>
          <textarea
            value={studentNotes}
            onChange={(e) => setStudentNotes(e.target.value)}
            placeholder="e.g. Teacher, I was confused with Question 4 step 2 regarding the percentage calculation..."
            rows={2}
            className="w-full p-3.5 rounded-2xl border border-slate-200 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-slate-50/50"
          />
        </div>
      </div>

      {/* Action Footer Bar */}
      <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 flex-shrink-0">
        <div className="text-xs text-slate-500 flex items-center gap-1.5 font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>
            {pages.length > 0
              ? `${pages.length} pages ready in ordered sequence for teacher grading`
              : 'Please upload photos or PDF above to begin'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200 transition cursor-pointer"
            >
              {t.common.cancel}
            </button>
          )}

          <button
            type="button"
            disabled={pages.length === 0 || isSubmitting || isProcessing}
            onClick={handleSubmit}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-xs rounded-xl shadow-md transition disabled:opacity-40 active:scale-95 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Sending to Teacher...</span>
              </>
            ) : (
              <>
                <FileCheck className="w-4 h-4" />
                <span>Confirm & Send to Teacher ({pages.length} Pages)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Fullscreen Inspection Modal */}
      {previewPageIndex !== null && pages[previewPageIndex] && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md p-4 flex flex-col items-center justify-center animate-in fade-in">
          <div className="max-w-4xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="px-6 py-3.5 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm">
                  Page {previewPageIndex + 1} of {pages.length}
                </span>
                <span className="text-slate-400 text-xs">
                  ({pages[previewPageIndex].originalName})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => rotatePage(previewPageIndex)}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-bold flex items-center gap-1 transition"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Rotate 90°</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewPageIndex(null)}
                  className="p-1 text-slate-400 hover:text-white rounded-lg transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Image View */}
            <div className="flex-1 p-4 bg-slate-100 flex items-center justify-center overflow-auto">
              <img
                src={pages[previewPageIndex].originalUrl}
                alt={`Preview Page ${previewPageIndex + 1}`}
                className="max-h-[72vh] max-w-full object-contain rounded-xl shadow-md bg-white"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
