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
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import type { MaterialItem, MaterialType, UserRole, ClassItem, StudentProfile } from '../../types';

interface MaterialsModuleProps {
  currentRole: UserRole;
  materials: MaterialItem[];
  classes?: ClassItem[];
  studentProfile?: StudentProfile | null;
  onAddMaterial?: (material: MaterialItem) => void;
  onNavigateHomework?: () => void;
}

export const MaterialsModule: React.FC<MaterialsModuleProps> = ({
  currentRole,
  materials,
  classes = [],
  studentProfile,
  onAddMaterial,
  onNavigateHomework,
}) => {
  const { t } = useI18n();
  const [selectedSubject, setSelectedSubject] = useState<string>('ALL');
  const [showUploadModal, setShowUploadModal] = useState(false);

  // New Material form state for Tutors/Admins
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('Mathematics');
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

  // Filter materials for enrolled students
  const enrolledClassIds = studentProfile?.enrolledClasses || [];
  const visibleMaterials =
    currentRole === 'STUDENT'
      ? materials.filter((m) => enrolledClassIds.includes(m.classId))
      : materials;

  const filtered = visibleMaterials.filter(
    (m) => selectedSubject === 'ALL' || m.subject === selectedSubject
  );

  const handlePdfFileSelect = (file: File) => {
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      alert('Please upload a valid PDF document (.pdf only).');
      return;
    }
    setUploadedPdfFile(file);
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    setUploadedPdfSize(`${sizeMb} MB`);
    const objUrl = URL.createObjectURL(file);
    setUploadedPdfUrl(objUrl);

    // Auto-populate title if empty
    if (!newTitle.trim()) {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      setNewTitle(cleanName);
    }
    setNewType('PDF_WORKSHEET');
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const chosenClass = classes.find((c) => c.id === newClassId);

    const newMat: MaterialItem = {
      id: `mat-${Date.now()}`,
      classId: newClassId,
      className: chosenClass ? chosenClass.name : `${newSubject} Standard Session`,
      subject: chosenClass ? chosenClass.subject : newSubject,
      title: newTitle.trim(),
      chapter: newChapter.trim() || 'Unit 5 Special Topics',
      weekNumber: Number(newWeek),
      type: newType,
      fileSize: uploadedPdfSize || '3.8 MB',
      downloadUrl: uploadedPdfUrl || '#',
      releaseDate: releaseDate,
      isLocked: isLocked,
    };

    if (onAddMaterial) {
      onAddMaterial(newMat);
    }
    setShowUploadModal(false);
    setNewTitle('');
    setNewChapter('');
    setUploadedPdfFile(null);
    setUploadedPdfUrl(null);
  };

  const handleDownload = (mat: MaterialItem) => {
    if (mat.downloadUrl && mat.downloadUrl.startsWith('blob:')) {
      const link = document.createElement('a');
      link.href = mat.downloadUrl;
      link.download = `${mat.title}.pdf`;
      document.body.appendChild(link);
      link.click();
      setTimeout(() => document.body.removeChild(link), 1000);
      setDownloadNotice(`Downloading PDF "${mat.title}.pdf" (${mat.fileSize})...`);
    } else {
      setDownloadNotice(`Downloading "${mat.title}" (${mat.fileSize})...`);
    }
    setTimeout(() => setDownloadNotice(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg">
              <FolderOpen className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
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
          <p className="text-slate-500 text-sm mt-1">
            {currentRole === 'STUDENT'
              ? 'View and download lesson slides, worksheets, and video recordings. Courseware is view-only for students.'
              : t.materials.subtitle}
          </p>
        </div>

        {/* Header Action Button: Upload Doc for Student, Upload Courseware for Staff */}
        {currentRole === 'STUDENT' ? (
          <button
            onClick={() => onNavigateHomework && onNavigateHomework()}
            className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-2 active:scale-95"
          >
            <UploadCloud className="w-4 h-4 text-yellow-300" />
            <span>Upload Homework Doc (PDF Only)</span>
          </button>
        ) : (
          <button
            onClick={() => setShowUploadModal(true)}
            className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            {t.materials.uploadNew}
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

      {/* Subject Filter Bar */}
      <div className="flex items-center gap-2 bg-white p-2.5 rounded-2xl border border-slate-200/80 shadow-xs overflow-x-auto text-xs font-semibold">
        <span className="text-slate-400 uppercase text-[10px] font-bold px-2">Filter:</span>
        {['ALL', 'Mathematics', 'Science'].map((subj) => (
          <button
            key={subj}
            onClick={() => setSelectedSubject(subj)}
            className={`px-3 py-1.5 rounded-xl transition ${
              selectedSubject === subj
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {subj === 'ALL' ? t.materials.allSubjects : subj}
          </button>
        ))}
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

              {/* PDF Document Upload Area */}
              <div>
                <label className="block font-bold text-slate-700 mb-1 flex items-center justify-between">
                  <span>Upload PDF Document (上传PDF课件讲义) *</span>
                  <span className="text-[10px] text-blue-600 font-semibold">PDF Only (.pdf)</span>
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
                        handlePdfFileSelect(e.dataTransfer.files[0]);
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
                      accept=".pdf,application/pdf"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          handlePdfFileSelect(e.target.files[0]);
                        }
                      }}
                    />
                    <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-1.5">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <div className="font-bold text-xs text-slate-800">
                      Click to upload or drag & drop PDF here
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      Upload worksheets, past year papers, or slides (.pdf up to 50MB)
                    </div>
                  </label>
                ) : (
                  <div className="bg-emerald-50/80 border border-emerald-300 rounded-xl p-3 flex items-center justify-between shadow-2xs">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-xs text-slate-900 truncate max-w-xs sm:max-w-md">
                          {uploadedPdfFile.name}
                        </div>
                        <div className="text-[11px] text-emerald-700 font-mono font-medium">
                          {uploadedPdfSize} • PDF Attached Ready to Publish
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setUploadedPdfFile(null);
                        setUploadedPdfUrl(null);
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-emerald-100/50 transition"
                      title="Remove PDF"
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
                    Subject
                  </label>
                  <select
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white outline-none"
                  >
                    <option value="Mathematics">Mathematics (数理思维)</option>
                    <option value="Science">Science (科学实验)</option>
                    <option value="Bahasa Melayu">Bahasa Melayu</option>
                    <option value="Bahasa Cina">Bahasa Cina</option>
                    <option value="English">English</option>
                  </select>
                </div>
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
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Chapter / Unit
                  </label>
                  <input
                    type="text"
                    value={newChapter}
                    onChange={(e) => setNewChapter(e.target.value)}
                    placeholder="e.g. Chapter 5: Geometry"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none"
                  />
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
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm transition"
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
              : 'Try selecting another subject filter or click "Upload Material" to publish new content.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((mat) => (
            <div
              key={mat.id}
              className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80 hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">
                    {mat.subject} • Week {mat.weekNumber}
                  </span>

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
                    ) : mat.type === 'SLIDES_PPT' ? (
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
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100">
                <button
                  disabled={mat.isLocked}
                  onClick={() => handleDownload(mat)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:hover:bg-slate-100 text-slate-800 text-xs font-bold rounded-xl transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  {mat.isLocked ? 'Scheduled Release Locked' : t.materials.download}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
