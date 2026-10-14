import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  PenTool,
  Check,
  X,
  Type,
  Eraser,
  Undo2,
  Redo2,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Save,
  Download,
  Award,
  Sparkles,
  MessageSquare,
  AlertTriangle,
  Send,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { HomeworkSubmissionItem } from '../../types';
import confetti from 'canvas-confetti';

interface VectorItem {
  type: 'path' | 'tick' | 'cross' | 'text';
  color: string;
  lineWidth?: number;
  points?: { x: number; y: number }[];
  x?: number;
  y?: number;
  text?: string;
  size?: number;
}

interface PageAnnotationState {
  items: VectorItem[];
  undoStack: VectorItem[][];
  redoStack: VectorItem[][];
}

interface TutorGradingCanvasProps {
  submission: HomeworkSubmissionItem;
  onSaveGrading: (updatedSubmission: HomeworkSubmissionItem) => void;
  onClose?: () => void;
}

export const TutorGradingCanvas: React.FC<TutorGradingCanvasProps> = ({
  submission,
  onSaveGrading,
  onClose,
}) => {
  const { t } = useI18n();

  const [activePageIndex, setActivePageIndex] = useState(0);
  const [activeTool, setActiveTool] = useState<
    'pen' | 'tick' | 'cross' | 'text' | 'eraser'
  >('pen');
  const [penColor, setPenColor] = useState('#EF4444'); // Classic teacher red pen
  const [lineWidth, setLineWidth] = useState(3.5);

  // Score & Evaluation state
  const [score, setScore] = useState<number>(submission.score ?? 92);
  const [feedback, setFeedback] = useState<string>(
    submission.tutorFeedback ||
      'Great work! Question 1 and 2 are executed accurately. Please note the perimeter formula on Question 3.'
  );

  // State of annotations per page
  const [annotations, setAnnotations] = useState<Record<number, PageAnnotationState>>(() => {
    const init: Record<number, PageAnnotationState> = {};
    submission.pages.forEach((_, idx) => {
      init[idx] = {
        items: [],
        undoStack: [],
        redoStack: [],
      };
    });
    return init;
  });

  const currentPage = submission.pages[activePageIndex] || submission.pages[0];

  // Canvas Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const currentPathRef = useRef<{ x: number; y: number }[]>([]);

  // Text Comment Input modal state
  const [textModalPos, setTextModalPos] = useState<{ x: number; y: number } | null>(null);
  const [pendingText, setPendingText] = useState('');

  // Re-draw canvas layers (Background student image + vector annotations)
  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const pageState = annotations[activePageIndex];
    if (!pageState) return;

    pageState.items.forEach((item) => {
      ctx.save();
      if (item.type === 'path' && item.points && item.points.length > 1) {
        ctx.strokeStyle = item.color;
        ctx.lineWidth = item.lineWidth || 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(item.points[0].x, item.points[0].y);
        for (let i = 1; i < item.points.length; i++) {
          ctx.lineTo(item.points[i].x, item.points[i].y);
        }
        ctx.stroke();
      } else if (item.type === 'tick' && item.x !== undefined && item.y !== undefined) {
        // Draw crisp green checkmark stamp
        ctx.strokeStyle = item.color || '#10B981';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        const size = item.size || 28;
        ctx.moveTo(item.x - size * 0.4, item.y);
        ctx.lineTo(item.x - size * 0.1, item.y + size * 0.35);
        ctx.lineTo(item.x + size * 0.5, item.y - size * 0.35);
        ctx.stroke();

        // Optional circular seal halo
        ctx.strokeStyle = item.color || '#10B981';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(item.x, item.y, size * 0.7, 0, Math.PI * 2);
        ctx.stroke();
      } else if (item.type === 'cross' && item.x !== undefined && item.y !== undefined) {
        // Draw red cross stamp
        ctx.strokeStyle = item.color || '#EF4444';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        const size = item.size || 22;
        ctx.moveTo(item.x - size * 0.4, item.y - size * 0.4);
        ctx.lineTo(item.x + size * 0.4, item.y + size * 0.4);
        ctx.moveTo(item.x + size * 0.4, item.y - size * 0.4);
        ctx.lineTo(item.x - size * 0.4, item.y + size * 0.4);
        ctx.stroke();

        ctx.strokeStyle = item.color || '#EF4444';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(item.x, item.y, size * 0.7, 0, Math.PI * 2);
        ctx.stroke();
      } else if (item.type === 'text' && item.x !== undefined && item.y !== undefined && item.text) {
        // Teacher callout banner badge
        ctx.font = 'bold 15px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        const textMetrics = ctx.measureText(item.text);
        const padding = 8;
        const boxWidth = textMetrics.width + padding * 2;
        const boxHeight = 28;

        ctx.fillStyle = '#FEF2F2';
        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(item.x, item.y - 20, boxWidth, boxHeight, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#B91C1C';
        ctx.fillText(item.text, item.x + padding, item.y - 1);
      }
      ctx.restore();
    });
  }, [activePageIndex, annotations]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  // Adjust canvas size to match display container
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 900;
    canvas.height = 1200;
    renderCanvas();
  }, [renderCanvas]);

  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = getCanvasCoords(e);

    if (activeTool === 'pen') {
      isDrawingRef.current = true;
      currentPathRef.current = [{ x, y }];
    } else if (activeTool === 'tick') {
      addVectorItem({
        type: 'tick',
        color: '#10B981',
        x,
        y,
        size: 32,
      });
    } else if (activeTool === 'cross') {
      addVectorItem({
        type: 'cross',
        color: '#EF4444',
        x,
        y,
        size: 26,
      });
    } else if (activeTool === 'text') {
      setTextModalPos({ x, y });
    } else if (activeTool === 'eraser') {
      // Find nearest item within 30px to erase
      eraseNear(x, y);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || activeTool !== 'pen') return;
    const { x, y } = getCanvasCoords(e);
    currentPathRef.current.push({ x, y });

    // Live preview stroke
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx && currentPathRef.current.length > 1) {
      const len = currentPathRef.current.length;
      ctx.strokeStyle = penColor;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(currentPathRef.current[len - 2].x, currentPathRef.current[len - 2].y);
      ctx.lineTo(currentPathRef.current[len - 1].x, currentPathRef.current[len - 1].y);
      ctx.stroke();
    }
  };

  const handleMouseUp = () => {
    if (isDrawingRef.current && activeTool === 'pen') {
      isDrawingRef.current = false;
      if (currentPathRef.current.length > 1) {
        addVectorItem({
          type: 'path',
          color: penColor,
          lineWidth,
          points: [...currentPathRef.current],
        });
      }
      currentPathRef.current = [];
    }
  };

  const addVectorItem = (item: VectorItem) => {
    setAnnotations((prev) => {
      const curr = prev[activePageIndex] || { items: [], undoStack: [], redoStack: [] };
      return {
        ...prev,
        [activePageIndex]: {
          items: [...curr.items, item],
          undoStack: [...curr.undoStack, curr.items],
          redoStack: [], // clear redo on new action
        },
      };
    });
  };

  const eraseNear = (x: number, y: number) => {
    setAnnotations((prev) => {
      const curr = prev[activePageIndex] || { items: [], undoStack: [], redoStack: [] };
      const filtered = curr.items.filter((item) => {
        if (item.type === 'tick' || item.type === 'cross' || item.type === 'text') {
          const dx = (item.x || 0) - x;
          const dy = (item.y || 0) - y;
          return Math.sqrt(dx * dx + dy * dy) > 40;
        }
        if (item.type === 'path' && item.points) {
          const close = item.points.some((p) => {
            const dx = p.x - x;
            const dy = p.y - y;
            return Math.sqrt(dx * dx + dy * dy) < 25;
          });
          return !close;
        }
        return true;
      });

      if (filtered.length !== curr.items.length) {
        return {
          ...prev,
          [activePageIndex]: {
            items: filtered,
            undoStack: [...curr.undoStack, curr.items],
            redoStack: [],
          },
        };
      }
      return prev;
    });
  };

  const handleUndo = () => {
    setAnnotations((prev) => {
      const curr = prev[activePageIndex];
      if (!curr || curr.undoStack.length === 0) return prev;
      const previousState = curr.undoStack[curr.undoStack.length - 1];
      const newUndoStack = curr.undoStack.slice(0, -1);
      return {
        ...prev,
        [activePageIndex]: {
          items: previousState,
          undoStack: newUndoStack,
          redoStack: [...curr.redoStack, curr.items],
        },
      };
    });
  };

  const handleRedo = () => {
    setAnnotations((prev) => {
      const curr = prev[activePageIndex];
      if (!curr || curr.redoStack.length === 0) return prev;
      const nextState = curr.redoStack[curr.redoStack.length - 1];
      const newRedoStack = curr.redoStack.slice(0, -1);
      return {
        ...prev,
        [activePageIndex]: {
          items: nextState,
          undoStack: [...curr.undoStack, curr.items],
          redoStack: newRedoStack,
        },
      };
    });
  };

  const handleClearPage = () => {
    setAnnotations((prev) => {
      const curr = prev[activePageIndex];
      if (!curr || curr.items.length === 0) return prev;
      return {
        ...prev,
        [activePageIndex]: {
          items: [],
          undoStack: [...curr.undoStack, curr.items],
          redoStack: [],
        },
      };
    });
  };

  const handleAddTextComment = () => {
    if (!textModalPos || !pendingText.trim()) {
      setTextModalPos(null);
      setPendingText('');
      return;
    }
    addVectorItem({
      type: 'text',
      color: '#EF4444',
      x: textModalPos.x,
      y: textModalPos.y,
      text: pendingText.trim(),
    });
    setTextModalPos(null);
    setPendingText('');
  };

  const handleSaveGrading = () => {
    const updated: HomeworkSubmissionItem = {
      ...submission,
      status: 'GRADED',
      score,
      tutorFeedback: feedback,
      pages: submission.pages.map((p, idx) => ({
        ...p,
        annotationData: annotations[idx]?.items || [],
      })),
    };

    try {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.5 },
      });
    } catch {
      // ignore
    }

    onSaveGrading(updated);
  };

  const handleExportAnnotatedImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Composite background + canvas overlay onto export canvas
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = 900;
    exportCanvas.height = 1200;
    const expCtx = exportCanvas.getContext('2d');
    if (!expCtx) return;

    const bgImg = new Image();
    bgImg.crossOrigin = 'anonymous';
    bgImg.onload = () => {
      expCtx.drawImage(bgImg, 0, 0, 900, 1200);
      expCtx.drawImage(canvas, 0, 0, 900, 1200);

      const link = document.createElement('a');
      link.download = `DLC_Graded_${submission.studentCode}_Page${activePageIndex + 1}.png`;
      link.href = exportCanvas.toDataURL('image/png');
      link.click();
    };
    bgImg.src = currentPage.originalUrl;
  };

  const quickRemarks = [
    { label: t.grading.quickExcellent, text: '🌟 Excellent work! Neat calculation and accurate solution.' },
    { label: t.grading.quickGoodWork, text: '👍 Good attempt! Review question 3 carefully.' },
    { label: t.grading.quickCheckFormula, text: '⚠️ Remember the formula: Area = 1/2 × Base × Height.' },
    { label: t.grading.quickShowSteps, text: '📝 Please write down full intermediate steps for full marks.' },
  ];

  return (
    <div className="bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-800 overflow-hidden flex flex-col max-h-[92vh]">
      {/* Top Bar: Title & Metadata */}
      <div className="bg-slate-950 px-6 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 to-amber-500 flex items-center justify-center font-bold text-lg shadow-md">
            ✍️
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white tracking-wide">
                {t.grading.title}
              </h2>
              <span className="text-xs bg-rose-500/20 text-rose-300 border border-rose-500/30 px-2 py-0.5 rounded-full font-medium">
                Live Red Pen
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Student: <strong className="text-slate-200">{submission.studentName}</strong> ({submission.studentCode}) • Assignment: {submission.assignmentTitle}
            </p>
          </div>
        </div>

        {/* Top Controls: Page Pagination & Export */}
        <div className="flex items-center gap-2.5">
          {/* Pagination */}
          <div className="flex items-center bg-slate-800/80 rounded-xl p-1 border border-slate-700/60 text-xs">
            <button
              onClick={() => setActivePageIndex((prev) => Math.max(0, prev - 1))}
              disabled={activePageIndex === 0}
              className="p-1 rounded-lg hover:bg-slate-700 disabled:opacity-30 disabled:hover:bg-transparent"
              title="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2.5 font-semibold text-slate-200">
              {t.grading.pageOf} {activePageIndex + 1} / {submission.pages.length}
            </span>
            <button
              onClick={() =>
                setActivePageIndex((prev) =>
                  Math.min(submission.pages.length - 1, prev + 1)
                )
              }
              disabled={activePageIndex === submission.pages.length - 1}
              className="p-1 rounded-lg hover:bg-slate-700 disabled:opacity-30 disabled:hover:bg-transparent"
              title="Next Page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={handleExportAnnotatedImage}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition"
          >
            <Download className="w-3.5 h-3.5" />
            {t.grading.exportAnnotatedPdf}
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white text-xs px-2.5 py-1.5 rounded-lg hover:bg-slate-800"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Main Workspace Body */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden bg-slate-900/60">
        {/* Left Toolbar */}
        <div className="lg:col-span-1 bg-slate-950/70 border-r border-slate-800/80 p-3 flex lg:flex-col items-center justify-center lg:justify-start gap-2.5">
          {/* Red Pen */}
          <button
            onClick={() => {
              setActiveTool('pen');
              setPenColor('#EF4444');
            }}
            className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center transition ${
              activeTool === 'pen'
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title={t.grading.tools.redPen}
          >
            <PenTool className="w-5 h-5" />
            <span className="text-[9px] font-bold mt-0.5">Pen</span>
          </button>

          {/* Tick Stamp */}
          <button
            onClick={() => setActiveTool('tick')}
            className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center transition ${
              activeTool === 'tick'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title={t.grading.tools.tickStamp}
          >
            <Check className="w-5 h-5" />
            <span className="text-[9px] font-bold mt-0.5">Tick</span>
          </button>

          {/* Cross Stamp */}
          <button
            onClick={() => setActiveTool('cross')}
            className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center transition ${
              activeTool === 'cross'
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title={t.grading.tools.crossStamp}
          >
            <X className="w-5 h-5" />
            <span className="text-[9px] font-bold mt-0.5">Cross</span>
          </button>

          {/* Text Comment */}
          <button
            onClick={() => setActiveTool('text')}
            className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center transition ${
              activeTool === 'text'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title={t.grading.tools.textComment}
          >
            <Type className="w-5 h-5" />
            <span className="text-[9px] font-bold mt-0.5">Text</span>
          </button>

          {/* Eraser */}
          <button
            onClick={() => setActiveTool('eraser')}
            className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center transition ${
              activeTool === 'eraser'
                ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title={t.grading.tools.eraser}
          >
            <Eraser className="w-5 h-5" />
            <span className="text-[9px] font-bold mt-0.5">Erase</span>
          </button>

          <div className="w-full h-px bg-slate-800 my-1 hidden lg:block" />

          {/* Stroke Size Selector */}
          <div className="hidden lg:flex flex-col items-center gap-1.5">
            <span className="text-[9px] text-slate-500 font-semibold uppercase">Size</span>
            {[2, 3.5, 6].map((sz) => (
              <button
                key={sz}
                onClick={() => setLineWidth(sz)}
                className={`w-7 h-7 rounded-lg flex items-center justify-center transition ${
                  lineWidth === sz ? 'bg-slate-700 border border-slate-500' : 'hover:bg-slate-800'
                }`}
                title={`Stroke ${sz}px`}
              >
                <div
                  className="rounded-full bg-rose-500"
                  style={{ width: sz * 2.2, height: sz * 2.2 }}
                />
              </button>
            ))}
          </div>

          <div className="w-full h-px bg-slate-800 my-1 hidden lg:block" />

          {/* Undo / Redo / Clear */}
          <div className="flex lg:flex-col items-center gap-1">
            <button
              onClick={handleUndo}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
              title={t.grading.tools.undo}
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              onClick={handleRedo}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
              title={t.grading.tools.redo}
            >
              <Redo2 className="w-4 h-4" />
            </button>
            <button
              onClick={handleClearPage}
              className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-lg transition"
              title={t.grading.tools.clearCanvas}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Center: Layered Interactive Canvas Workspace */}
        <div
          ref={containerRef}
          className="lg:col-span-8 p-4 md:p-6 overflow-auto flex items-center justify-center bg-slate-950 relative"
          style={{ minHeight: '520px' }}
        >
          {/* Layered Canvas Container */}
          <div
            className="relative shadow-2xl rounded-lg overflow-hidden border border-slate-700 bg-white"
            style={{ width: '100%', maxWidth: '750px', aspectRatio: '3 / 4' }}
          >
            {/* Background Layer: Student's original homework page */}
            <img
              src={currentPage.originalUrl}
              alt="Student Homework Work"
              className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none z-0"
            />

            {/* Foreground Vector Annotation Canvas Layer */}
            <canvas
              ref={canvasRef}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              className="absolute inset-0 w-full h-full z-10 cursor-crosshair touch-none"
            />

            {/* Floating Text Comment Modal */}
            {textModalPos && (
              <div
                className="absolute z-30 bg-slate-900 border border-slate-700 shadow-2xl rounded-xl p-3 text-xs w-64 animate-in fade-in zoom-in-95"
                style={{
                  left: `${(textModalPos.x / 900) * 100}%`,
                  top: `${(textModalPos.y / 1200) * 100}%`,
                }}
              >
                <div className="font-semibold text-white mb-1.5 flex items-center gap-1.5">
                  <Type className="w-3.5 h-3.5 text-blue-400" />
                  Add Red-Pen Remark:
                </div>
                <input
                  type="text"
                  autoFocus
                  value={pendingText}
                  onChange={(e) => setPendingText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddTextComment();
                    if (e.key === 'Escape') setTextModalPos(null);
                  }}
                  placeholder="e.g. Check unit: km/h or show formula"
                  className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-600 rounded-lg text-white text-xs outline-none focus:border-rose-500 mb-2"
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    onClick={() => setTextModalPos(null)}
                    className="px-2 py-1 text-slate-400 hover:text-white rounded"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddTextComment}
                    className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded font-medium"
                  >
                    Place Note
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Evaluation Score, Summary Feedback & Presets */}
        <div className="lg:col-span-3 bg-slate-950 border-t lg:border-t-0 lg:border-l border-slate-800 p-5 flex flex-col justify-between gap-6 overflow-y-auto">
          <div className="space-y-5">
            {/* Numeric Score Box */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-400" />
                  {t.grading.evaluationScore}
                </span>
                <span className="text-xs text-slate-400">Max: 100</span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={score}
                  onChange={(e) => setScore(Number(e.target.value))}
                  className="w-24 text-3xl font-extrabold text-white bg-slate-950 border-2 border-rose-500/60 focus:border-rose-500 rounded-xl px-3 py-1.5 text-center outline-none"
                />
                <div className="text-xs text-slate-400">
                  Grade:{' '}
                  <strong className="text-emerald-400 text-sm">
                    {score >= 85 ? 'A (Excellent)' : score >= 70 ? 'B (Good)' : 'C (Satisfactory)'}
                  </strong>
                </div>
              </div>
            </div>

            {/* Student Note Reference */}
            {submission.studentNotes && (
              <div className="bg-blue-950/30 border border-blue-900/40 rounded-xl p-3 text-xs text-blue-200">
                <span className="font-bold text-blue-400 block mb-0.5">
                  Student's Question:
                </span>
                "{submission.studentNotes}"
              </div>
            )}

            {/* Written Summary Evaluation */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-blue-400" />
                {t.grading.teacherFeedback}
              </label>
              <textarea
                rows={4}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder={t.grading.feedbackPlaceholder}
                className="w-full bg-slate-900 border border-slate-700/80 rounded-xl p-3 text-xs text-slate-200 outline-none focus:border-rose-500 transition resize-none"
              />
            </div>

            {/* Quick Remarks Presets */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                {t.grading.quickRemarks}
              </span>
              <div className="space-y-1.5">
                {quickRemarks.map((qr, index) => (
                  <button
                    key={index}
                    onClick={() =>
                      setFeedback((prev) => (prev ? `${prev}\n${qr.text}` : qr.text))
                    }
                    className="w-full text-left text-[11px] p-2 rounded-lg bg-slate-900/60 hover:bg-slate-800 text-slate-300 border border-slate-800/80 hover:border-slate-700 transition"
                  >
                    {qr.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="space-y-2.5 pt-4 border-t border-slate-800">
            <button
              onClick={handleSaveGrading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-rose-600 via-red-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-rose-900/40 transition active:scale-98"
            >
              <Save className="w-4 h-4" />
              {t.grading.saveGrading}
            </button>

            <button
              onClick={() => {
                const updated: HomeworkSubmissionItem = {
                  ...submission,
                  status: 'RETURNED_FOR_REVISION',
                  tutorFeedback: feedback || 'Please review mistakes and re-submit page 1.',
                };
                onSaveGrading(updated);
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-amber-300 font-semibold text-xs rounded-xl border border-amber-500/30 transition"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              {t.grading.returnForRevision}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
