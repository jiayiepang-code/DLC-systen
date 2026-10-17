import React, { useState } from 'react';
import {
  FileText,
  Video,
  Presentation,
  Download,
  Lock,
  Unlock,
  Plus,
  FolderOpen,
  Calendar,
  AlertCircle,
  CheckCircle,
  Eye,
  ShieldCheck,
  X,
  Sparkles,
  UploadCloud,
  BookOpen,
  GraduationCap,
  Users,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import type { MaterialItem, MaterialType, UserRole, ClassItem, StudentProfile } from '../../types';
import { MaterialPreviewModal } from './MaterialPreviewModal';
import { triggerMaterialDownload, saveMaterialFile } from '../../services/materialFileStore';

interface MaterialsModuleProps {
  currentRole: UserRole;
  materials: MaterialItem[];
  classes?: ClassItem[];
  students?: StudentProfile[];
  studentProfile?: StudentProfile | null;
  onAddMaterial?: (material: MaterialItem) => void;
  onNavigateHomework?: () => void;
}

const SUBJECT_OPTIONS = [
  { id: 'ALL', label: 'All Subjects' },
  { id: 'Chinese', label: 'Chinese (华文)' },
  { id: 'Bahasa Melayu', label: 'Bahasa Melayu' },
  { id: 'English', label: 'English' },
  { id: 'Mathematics', label: 'Mathematics' },
  { id: 'Science', label: 'Science' },
];

const GRADE_OPTIONS = [
  { id: 'ALL', label: 'All Grades' },
  { id: 'Tadika', label: 'Tadika' },
  { id: 'Primary 1', label: 'Primary 1' },
  { id: 'Primary 2', label: 'Primary 2' },
  { id: 'Primary 3', label: 'Primary 3' },
  { id: 'Primary 4', label: 'Primary 4' },
  { id: 'Primary 5', label: 'Primary 5' },
  { id: 'Primary 6', label: 'Primary 6' },
];

export const MaterialsModule: React.FC<MaterialsModuleProps> = ({
  currentRole,
  materials,
  classes = [],
  students = [],
  studentProfile,
  onAddMaterial,
  onNavigateHomework,
}) => {
  const { t } = useI18n();
  const [selectedSubject, setSelectedSubject] = useState<string>('ALL');
  const [selectedGrade, setSelectedGrade] = useState<string>('ALL');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [viewingMaterial, setViewingMaterial] = useState<MaterialItem | null>(null);
  const [previewInitialTab, setPreviewInitialTab] = useState<'document' | 'students'>('document');

  // New Material form state for Tutors/Admins
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('Chinese');
  const [newGrade, setNewGrade] = useState('Primary 1');
  const [newClassId, setNewClassId] = useState<string>(classes[0]?.id || 'cls-1');
  const [newChapter, setNewChapter] = useState('');
  const [newWeek, setNewWeek] = useState(42);
  const [newType, setNewType] = useState<MaterialType>('PDF_WORKSHEET');
  const [isLocked, setIsLocked] = useState(false);
  const [releaseDate, setReleaseDate] = useState('2026-10-15');
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  // PDF Document Upload State
  const [uploadedPdfFile, setUploadedPdfFile] = useState<File | null>(null);
  const [uploadedPdfUrl, setUploadedPdfUrl] = useState<string | null>(null);
  const [uploadedPdfSize, setUploadedPdfSize] = useState<string>('2.4 MB');
  const [isDraggingPdf, setIsDraggingPdf] = useState(false);

  // Helper matchers for 5 subjects and grades
  const matchesSubject = (itemSubject: string, filterSubj: string): boolean => {
    if (filterSubj === 'ALL') return true;
    const s = (itemSubject || '').toLowerCase();
    if (filterSubj === 'Chinese') {
      return (
        s.includes('chinese') ||
        s.includes('cina') ||
        s.includes('bc') ||
        s.includes('华文') ||
        s.includes('华语')
      );
    }
    if (filterSubj === 'Bahasa Melayu') {
      return s.includes('melayu') || s.includes('bm') || s.includes('malay');
    }
    if (filterSubj === 'English') {
      return s.includes('english') || s.includes('inggeris') || s.includes('bi');
    }
    if (filterSubj === 'Mathematics') {
      return s.includes('math') || s.includes('matematik') || s.includes('数');
    }
    if (filterSubj === 'Science') {
      return s.includes('scien') || s.includes('sains') || s.includes('科');
    }
    return s.includes(filterSubj.toLowerCase());
  };

  const getMaterialGrade = (m: MaterialItem): string => {
    if (m.grade) return m.grade;
    const linkedClass = classes.find((c) => c.id === m.classId);
    const text = `${m.className || ''} ${m.title || ''} ${linkedClass?.name || ''} ${linkedClass?.level || ''}`.toUpperCase();
    if (text.includes('TADIKA') || text.includes('KINDERGARTEN') || text.includes('6YO') || text.includes('5YO') || text.includes('KDG')) return 'Tadika';
    if (text.includes('PRIMARY_1') || text.includes('PRIMARY 1') || text.includes(' P1 ') || text.includes('P1-') || text.includes('DARJAH 1') || text.includes('一年级')) return 'Primary 1';
    if (text.includes('PRIMARY_2') || text.includes('PRIMARY 2') || text.includes(' P2 ') || text.includes('P2-') || text.includes('DARJAH 2') || text.includes('SK P2') || text.includes('二年级')) return 'Primary 2';
    if (text.includes('PRIMARY_3') || text.includes('PRIMARY 3') || text.includes(' P3 ') || text.includes('P3-') || text.includes('DARJAH 3') || text.includes('三年级')) return 'Primary 3';
    if (text.includes('PRIMARY_4') || text.includes('PRIMARY 4') || text.includes(' P4 ') || text.includes('P4-') || text.includes('DARJAH 4') || text.includes('四年级')) return 'Primary 4';
    if (text.includes('PRIMARY_5') || text.includes('PRIMARY 5') || text.includes(' P5 ') || text.includes('P5-') || text.includes('DARJAH 5') || text.includes('五年级')) return 'Primary 5';
    if (text.includes('PRIMARY_6') || text.includes('PRIMARY 6') || text.includes(' P6 ') || text.includes('P6-') || text.includes('DARJAH 6') || text.includes('六年级')) return 'Primary 6';
    return 'Primary 1';
  };

  const matchesGrade = (m: MaterialItem, filterGrade: string): boolean => {
    if (filterGrade === 'ALL') return true;
    const grade = getMaterialGrade(m);
    return grade.toLowerCase() === filterGrade.toLowerCase();
  };

  const getEligibleStudents = (mat: MaterialItem): StudentProfile[] => {
    return students.filter((st) => {
      if (st.enrolledClasses?.includes(mat.classId)) return true;
      const enrolledClassObjects = classes.filter((c) => st.enrolledClasses?.includes(c.id));
      if (enrolledClassObjects.some((c) => c.name.toLowerCase() === mat.className.toLowerCase())) {
        return true;
      }
      const matSub = (mat.subject || '').toLowerCase();
      const matGrd = (mat.grade || getMaterialGrade(mat) || '').toLowerCase();
      const stLevel = (st.level || '').toLowerCase().replace('_', ' ');

      const gradeMatches =
        (matGrd.includes('primary 1') && stLevel.includes('primary 1')) ||
        (matGrd.includes('primary 2') && stLevel.includes('primary 2')) ||
        (matGrd.includes('primary 3') && stLevel.includes('primary 3')) ||
        (matGrd.includes('primary 4') && stLevel.includes('primary 4')) ||
        (matGrd.includes('primary 5') && stLevel.includes('primary 5')) ||
        (matGrd.includes('primary 6') && stLevel.includes('primary 6')) ||
        (matGrd.includes('tadika') && stLevel.includes('tadika'));

      if (gradeMatches) {
        if (matSub.includes('chinese') || matSub.includes('华文') || matSub.includes('bc')) {
          return st.enrolledSubjects?.includes('bc') || st.syllabus === 'SJKC';
        }
        if (matSub.includes('melayu') || matSub.includes('bm')) {
          return st.enrolledSubjects?.includes('bm') || st.syllabus === 'SK';
        }
        if (matSub.includes('math')) {
          return st.enrolledSubjects?.includes('math');
        }
        if (matSub.includes('science') || matSub.includes('sc')) {
          return st.enrolledSubjects?.includes('sci');
        }
        if (matSub.includes('english') || matSub.includes('bi')) {
          return st.enrolledSubjects?.includes('bi');
        }
        return true;
      }
      return false;
    });
  };

  // Filter materials for enrolled students
  const enrolledClassIds = studentProfile?.enrolledClasses || [];
  const visibleMaterials =
    currentRole === 'STUDENT'
      ? materials.filter((m) => enrolledClassIds.includes(m.classId))
      : materials;

  const filtered = visibleMaterials.filter(
    (m) => matchesSubject(m.subject, selectedSubject) && matchesGrade(m, selectedGrade)
  );

  const handleDocumentFileSelect = (file: File) => {
    if (!file) return;
    const nameLower = file.name.toLowerCase();
    const isValidFormat =
      nameLower.endsWith('.pdf') ||
      nameLower.endsWith('.ppt') ||
      nameLower.endsWith('.pptx') ||
      nameLower.endsWith('.ppsx') ||
      nameLower.endsWith('.doc') ||
      nameLower.endsWith('.docx') ||
      file.type.includes('pdf') ||
      file.type.includes('presentation') ||
      file.type.includes('powerpoint');

    if (!isValidFormat) {
      alert('Please upload a PDF document (.pdf) or PowerPoint presentation slides (.ppt, .pptx).');
      return;
    }

    setUploadedPdfFile(file);
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    setUploadedPdfSize(`${sizeMb} MB`);
    const objUrl = URL.createObjectURL(file);
    setUploadedPdfUrl(objUrl);

    // Auto-detect format type: Slides vs PDF
    const isPpt =
      nameLower.endsWith('.ppt') ||
      nameLower.endsWith('.pptx') ||
      nameLower.endsWith('.ppsx') ||
      nameLower.includes('ppt') ||
      nameLower.includes('slide') ||
      file.type.includes('presentation') ||
      file.type.includes('powerpoint');

    if (isPpt) {
      setNewType('SLIDES_PPT');
    } else {
      setNewType('PDF_WORKSHEET');
    }

    // Auto-populate title if empty, preserving unit/topic naming
    if (!newTitle.trim()) {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      setNewTitle(cleanName);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const chosenClass = classes.find((c) => c.id === newClassId);
    const newId = `mat-${Date.now()}`;

    // Auto-detect type if title explicitly says PPT
    let finalType = newType;
    if (newTitle.toLowerCase().includes('ppt') || newTitle.toLowerCase().includes('slides')) {
      finalType = 'SLIDES_PPT';
    }

    const newMat: MaterialItem = {
      id: newId,
      classId: newClassId,
      className: chosenClass ? chosenClass.name : `${newSubject} (${newGrade}) Session`,
      subject: newSubject,
      grade: newGrade,
      title: newTitle.trim(),
      chapter: newChapter.trim() || 'Unit 5 Special Topics',
      weekNumber: Number(newWeek),
      type: finalType,
      fileSize: uploadedPdfSize || '3.8 MB',
      downloadUrl: uploadedPdfUrl || '#',
      fileName: uploadedPdfFile?.name,
      fileMimeType: uploadedPdfFile?.type,
      releaseDate: releaseDate,
      isLocked: isLocked,
    };

    // Save actual file blob to IndexedDB for persistent viewing & real downloads
    if (uploadedPdfFile) {
      try {
        await saveMaterialFile(newId, uploadedPdfFile, {
          name: uploadedPdfFile.name,
          type: uploadedPdfFile.type,
          size: uploadedPdfFile.size,
        });
      } catch (err) {
        console.warn('Failed saving to IndexedDB:', err);
      }
    }

    if (onAddMaterial) {
      onAddMaterial(newMat);
    }
    setShowUploadModal(false);
    setNewTitle('');
    setNewChapter('');
    setUploadedPdfFile(null);
    setUploadedPdfUrl(null);
  };

  const handleDownload = async (mat: MaterialItem) => {
    setDownloadNotice(`Preparing download for "${mat.title}"...`);
    try {
      const result = await triggerMaterialDownload(mat);
      setDownloadNotice(result.message);
    } catch (err) {
      console.error('Download error:', err);
      setDownloadNotice(`Downloading "${mat.title}" (${mat.fileSize})...`);
    }
    setTimeout(() => setDownloadNotice(null), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
              <FolderOpen className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              {currentRole === 'STUDENT'
                ? 'Student Learning Repository (Read-Only)'
                : currentRole === 'TUTOR'
                ? 'Tutor Courseware Management'
                : 'Center LMS Repository'}
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            {t.materials.title}
          </h1>
          <p className="text-slate-500 text-sm mt-1 max-w-2xl">
            {currentRole === 'STUDENT'
              ? 'View and download lesson slides, worksheets, and video recordings. Courseware is view-only for students.'
              : t.materials.subtitle}
          </p>
        </div>

        {/* Header Action Button: Upload Doc for Student, Upload Courseware for Staff */}
        {currentRole === 'STUDENT' ? (
          <button
            onClick={() => onNavigateHomework && onNavigateHomework()}
            className="px-4 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5 active:scale-95 cursor-pointer"
          >
            <UploadCloud className="w-4 h-4 text-amber-400" />
            <span>Upload Homework Doc (PDF Only)</span>
          </button>
        ) : (
          <button
            onClick={() => setShowUploadModal(true)}
            className="px-4 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5 active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-amber-400" />
            <span>{t.materials.uploadNew}</span>
          </button>
        )}
      </div>

      {/* Download Alert Toast */}
      {downloadNotice && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-5 py-3 rounded-2xl text-xs font-semibold flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>{downloadNotice}</span>
          </div>
        </div>
      )}

      {/* Student View-Only Info Callout Banner */}
      {currentRole === 'STUDENT' && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-xs text-emerald-900 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-bold block text-emerald-950">
              Student View-Only Mode Active
            </span>
            <p className="text-emerald-800">
              You have full access to view and download all released courseware materials for your classes.
              Tutors manage lesson uploads and updates. To submit your completed homework, please head over to the <strong>My Homework & Upload</strong> tab.
            </p>
          </div>
        </div>
      )}

      {/* Subject & Grade Filter Bar */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2.5 text-xs font-semibold">
        {/* Subject Filter Row */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-thin">
          <span className="text-slate-400 uppercase text-[10px] font-bold px-2 flex-shrink-0 flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5 text-slate-400" />
            Subject:
          </span>
          {SUBJECT_OPTIONS.map((subj) => {
            const count = visibleMaterials.filter((m) =>
              subj.id === 'ALL'
                ? matchesGrade(m, selectedGrade)
                : matchesSubject(m.subject, subj.id) && matchesGrade(m, selectedGrade)
            ).length;

            return (
              <button
                key={subj.id}
                onClick={() => setSelectedSubject(subj.id)}
                className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 whitespace-nowrap flex-shrink-0 cursor-pointer ${
                  selectedSubject === subj.id
                    ? 'bg-[#0f2b5c] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>{subj.id === 'ALL' ? t.materials.allSubjects : subj.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    selectedSubject === subj.id
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Grade Filter Row */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-slate-100 scrollbar-thin">
          <span className="text-slate-400 uppercase text-[10px] font-bold px-2 flex-shrink-0 flex items-center gap-1">
            <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
            Grade:
          </span>
          {GRADE_OPTIONS.map((grd) => {
            const count = visibleMaterials.filter((m) =>
              grd.id === 'ALL'
                ? matchesSubject(m.subject, selectedSubject)
                : matchesSubject(m.subject, selectedSubject) && matchesGrade(m, grd.id)
            ).length;

            return (
              <button
                key={grd.id}
                onClick={() => setSelectedGrade(grd.id)}
                className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 whitespace-nowrap flex-shrink-0 cursor-pointer ${
                  selectedGrade === grd.id
                    ? 'bg-[#0f2b5c] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>{grd.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    selectedGrade === grd.id
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tutor/Admin Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto flex items-center justify-center">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
                  <Plus className="w-4 h-4" />
                </span>
                <h3 className="font-bold text-slate-900 text-base">
                  Upload New Courseware Material
                </h3>
              </div>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Material Title (教材讲义标题) *
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Unit 5: Angles and 2D Shapes Step-by-Step"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              {/* Document / Slides Upload Area */}
              <div>
                <label className="block font-bold text-slate-700 mb-1 flex items-center justify-between">
                  <span>Upload Courseware / Slides (上传课件讲义/PPT幻灯片) *</span>
                  <span className="text-[10px] text-blue-600 font-semibold">PDF, PPT, PPTX (.pdf, .pptx)</span>
                </label>

                {!uploadedPdfFile ? (
                  <label
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingPdf(true);
                    }}
                    onDragLeave={() => setIsDraggingPdf(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingPdf(false);
                      if (e.dataTransfer.files?.[0]) {
                        handleDocumentFileSelect(e.dataTransfer.files[0]);
                      }
                    }}
                    className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center text-center cursor-pointer transition ${
                      isDraggingPdf
                        ? 'border-blue-500 bg-blue-50/50'
                        : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50/70'
                    }`}
                  >
                    <input
                      type="file"
                      accept=".pdf,.ppt,.pptx,.ppsx,.doc,.docx,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          handleDocumentFileSelect(e.target.files[0]);
                        }
                      }}
                    />
                    <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-1.5">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <div className="font-bold text-xs text-slate-800">
                      Click to upload or drag &amp; drop PDF or PowerPoint slides
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      Accepts PPTX slides, PDF worksheets, or lecture notes (up to 50MB)
                    </div>
                  </label>
                ) : (
                  <div
                    className={`border rounded-xl p-3 flex items-center justify-between shadow-2xs ${
                      uploadedPdfFile.name.toLowerCase().includes('ppt') ||
                      uploadedPdfFile.name.toLowerCase().endsWith('.pptx') ||
                      uploadedPdfFile.name.toLowerCase().endsWith('.ppt')
                        ? 'bg-amber-50/80 border-amber-300'
                        : 'bg-emerald-50/80 border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`p-2 rounded-lg ${
                          uploadedPdfFile.name.toLowerCase().includes('ppt') ||
                          uploadedPdfFile.name.toLowerCase().endsWith('.pptx') ||
                          uploadedPdfFile.name.toLowerCase().endsWith('.ppt')
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {uploadedPdfFile.name.toLowerCase().includes('ppt') ||
                        uploadedPdfFile.name.toLowerCase().endsWith('.pptx') ||
                        uploadedPdfFile.name.toLowerCase().endsWith('.ppt') ? (
                          <Presentation className="w-4 h-4" />
                        ) : (
                          <FileText className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-xs text-slate-900 truncate max-w-xs sm:max-w-md">
                          {uploadedPdfFile.name}
                        </div>
                        <div
                          className={`text-[11px] font-mono font-medium ${
                            uploadedPdfFile.name.toLowerCase().includes('ppt') ||
                            uploadedPdfFile.name.toLowerCase().endsWith('.pptx') ||
                            uploadedPdfFile.name.toLowerCase().endsWith('.ppt')
                              ? 'text-amber-800'
                              : 'text-emerald-700'
                          }`}
                        >
                          {uploadedPdfSize} •{' '}
                          {uploadedPdfFile.name.toLowerCase().includes('ppt') ||
                          uploadedPdfFile.name.toLowerCase().endsWith('.pptx') ||
                          uploadedPdfFile.name.toLowerCase().endsWith('.ppt')
                            ? 'PowerPoint Slides Attached Ready to Publish'
                            : 'PDF Document Attached Ready to Publish'}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setUploadedPdfFile(null);
                        setUploadedPdfUrl(null);
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-200/50 transition cursor-pointer"
                      title="Remove File"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Assign to Class / Course Session (选择课程班级) *
                </label>
                <select
                  value={newClassId}
                  onChange={(e) => {
                    const cId = e.target.value;
                    setNewClassId(cId);
                    const matched = classes.find((c) => c.id === cId);
                    if (matched) setNewSubject(matched.subject);
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white outline-none"
                >
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name} ({cls.level} • {cls.subject})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Subject (科目)
                  </label>
                  <select
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white outline-none"
                  >
                    <option value="Chinese">Chinese (华文)</option>
                    <option value="Bahasa Melayu">Bahasa Melayu</option>
                    <option value="English">English</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Science">Science</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Grade Level (年级)
                  </label>
                  <select
                    value={newGrade}
                    onChange={(e) => setNewGrade(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white outline-none"
                  >
                    <option value="Tadika">Tadika (Kindergarten)</option>
                    <option value="Primary 1">Primary 1</option>
                    <option value="Primary 2">Primary 2</option>
                    <option value="Primary 3">Primary 3</option>
                    <option value="Primary 4">Primary 4</option>
                    <option value="Primary 5">Primary 5</option>
                    <option value="Primary 6">Primary 6</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Format Type
                  </label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as MaterialType)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white outline-none"
                  >
                    <option value="PDF_WORKSHEET">PDF Worksheet</option>
                    <option value="SLIDES_PPT">Slides (PPT/PPTX)</option>
                    <option value="VIDEO_RECORDING">Video Recording</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Week Number
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="52"
                    value={newWeek}
                    onChange={(e) => setNewWeek(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Chapter / Unit (章节)
                </label>
                <input
                  type="text"
                  value={newChapter}
                  onChange={(e) => setNewChapter(e.target.value)}
                  placeholder="e.g. Chapter 5: Geometry"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={isLocked}
                    onChange={(e) => setIsLocked(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-0"
                  />
                  <span>Schedule Lock (Unlock on specific date)</span>
                </label>
              </div>

              {isLocked && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Release Date
                  </label>
                  <input
                    type="date"
                    value={releaseDate}
                    onChange={(e) => setReleaseDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none"
                  />
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold rounded-xl shadow-sm transition cursor-pointer"
                >
                  Publish Material
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Materials Grid / Empty States */}
      {currentRole === 'STUDENT' && enrolledClassIds.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center space-y-4 max-w-xl mx-auto my-8 animate-in fade-in">
          <div className="w-16 h-16 rounded-3xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
            <FolderOpen className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-slate-900">
              No Learning Materials Assigned Yet
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed max-w-md mx-auto">
              Your student account is pending class enrolment. Once the DLC administration or your tutors assign your classes, all lecture slides, worksheets, and courseware will automatically appear here.
            </p>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center space-y-3 max-w-md mx-auto my-8">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <FolderOpen className="w-7 h-7" />
          </div>
          <h4 className="text-sm font-bold text-slate-800">No Materials Found</h4>
          <p className="text-xs text-slate-400">
            {currentRole === 'STUDENT'
              ? 'No courseware files have been uploaded for your enrolled subjects yet.'
              : 'Try selecting another subject or grade filter or click "Upload Class Material" to publish new content.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((mat) => {
            const eligibleStudents = getEligibleStudents(mat);

            return (
              <div
                key={mat.id}
                className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80 hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">
                        {mat.subject} • Week {mat.weekNumber}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        {getMaterialGrade(mat)}
                      </span>
                      {mat.type === 'SLIDES_PPT' ||
                      mat.title.toLowerCase().includes('ppt') ||
                      mat.title.toLowerCase().includes('slides') ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                          PPT Slides
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                          PDF Doc
                        </span>
                      )}
                    </div>

                    {mat.isLocked ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                        <Lock className="w-3 h-3" />
                        {t.materials.lockedUntil} ({mat.releaseDate})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                        <Unlock className="w-3 h-3" />
                        {t.materials.unlocked}
                      </span>
                    )}
                  </div>

                  <div className="flex items-start gap-3 my-3">
                    <div className="p-3 rounded-xl bg-slate-100 text-slate-700 flex-shrink-0">
                      {mat.type === 'VIDEO_RECORDING' ? (
                        <Video className="w-6 h-6 text-purple-600" />
                      ) : mat.type === 'SLIDES_PPT' ||
                        mat.title.toLowerCase().includes('ppt') ||
                        mat.title.toLowerCase().includes('slides') ? (
                        <Presentation className="w-6 h-6 text-amber-600" />
                      ) : (
                        <FileText className="w-6 h-6 text-blue-600" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm leading-snug">
                        {mat.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">{mat.chapter}</p>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 mt-2">
                    Class: {mat.className} • Size: {mat.fileSize}
                  </div>

                  {/* Which Students Can View This Material */}
                  {currentRole !== 'STUDENT' && (
                    <div className="mt-3.5 pt-3 border-t border-slate-100">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-blue-600" />
                          <span>Can View ({eligibleStudents.length} Students)</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setViewingMaterial(mat);
                            setPreviewInitialTab('students');
                          }}
                          className="text-[10px] text-blue-600 font-bold hover:underline cursor-pointer"
                        >
                          View Students →
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {eligibleStudents.slice(0, 3).map((st) => (
                          <span
                            key={st.id}
                            className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold truncate max-w-[130px]"
                          >
                            {st.user.firstName}
                          </span>
                        ))}
                        {eligibleStudents.length > 3 && (
                          <span className="px-1.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-bold">
                            +{eligibleStudents.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Action Buttons: Preview & View first or Direct Download */}
                <div className="pt-3.5 mt-3.5 border-t border-slate-100 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={mat.isLocked}
                    onClick={() => {
                      setViewingMaterial(mat);
                      setPreviewInitialTab('document');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7c] disabled:opacity-40 text-white text-xs font-bold rounded-xl transition shadow-xs cursor-pointer active:scale-95"
                  >
                    <Eye className="w-3.5 h-3.5 text-yellow-300" />
                    <span>Preview &amp; View</span>
                  </button>

                  <button
                    type="button"
                    disabled={mat.isLocked}
                    onClick={() => handleDownload(mat)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 text-xs font-bold rounded-xl transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-600" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Material Document Preview & Eligible Students Access Modal */}
      {viewingMaterial && (
        <MaterialPreviewModal
          material={viewingMaterial}
          students={students}
          classes={classes}
          initialTab={previewInitialTab}
          onClose={() => setViewingMaterial(null)}
          onDownload={handleDownload}
        />
      )}
    </div>
  );
};
