import React, { useState, useEffect } from 'react';
import {
  FileText,
  UploadCloud,
  CheckCircle,
  Clock,
  RotateCcw,
  Sparkles,
  Award,
  Eye,
  PenTool,
  Calendar,
  User,
  BookOpen,
  ShieldCheck,
  Plus,
  X,
  GraduationCap,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import type {
  AssignmentItem,
  HomeworkSubmissionItem,
  SubmissionPageFile,
  UserRole,
  ClassItem,
} from '../../types';
import { StudentHomeworkUpload } from './StudentHomeworkUpload';
import { TutorGradingCanvas } from './TutorGradingCanvas';

interface HomeworkModuleProps {
  currentRole: UserRole;
  assignments: AssignmentItem[];
  submissions: HomeworkSubmissionItem[];
  classes?: ClassItem[];
  onAddAssignment?: (assignment: AssignmentItem) => void;
  onAddSubmission: (submission: HomeworkSubmissionItem) => void;
  onUpdateSubmission: (submission: HomeworkSubmissionItem) => void;
}

export const HomeworkModule: React.FC<HomeworkModuleProps> = ({
  currentRole,
  assignments,
  submissions,
  classes = [],
  onAddAssignment,
  onAddSubmission,
  onUpdateSubmission,
}) => {
  const { t } = useI18n();

  // Role-enforced view tab
  const [activeTab, setActiveTab] = useState<'student_view' | 'tutor_view'>(() => {
    return currentRole === 'STUDENT' ? 'student_view' : 'tutor_view';
  });

  // Create Assignment Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('Bahasa Cina Chinese (BC)');
  const [newClassId, setNewClassId] = useState(classes[0]?.id || 'cls-1');
  const [newDueDate, setNewDueDate] = useState('2026-10-30');
  const [newMaxScore, setNewMaxScore] = useState(100);
  const [newDescription, setNewDescription] = useState('');

  useEffect(() => {
    if (currentRole === 'STUDENT') {
      setActiveTab('student_view');
    } else if (currentRole === 'TUTOR') {
      setActiveTab('tutor_view');
    }
  }, [currentRole]);

  // Active assignment being submitted by student
  const [uploadingAssignment, setUploadingAssignment] = useState<AssignmentItem | null>(null);

  // Active submission being graded by tutor
  const [gradingSubmission, setGradingSubmission] = useState<HomeworkSubmissionItem | null>(null);

  // Active submission being viewed in read-only modal
  const [viewingSubmission, setViewingSubmission] = useState<HomeworkSubmissionItem | null>(null);

  const handleStudentUploadComplete = (data: {
    studentNotes: string;
    pages: SubmissionPageFile[];
  }) => {
    if (!uploadingAssignment) return;

    const newSub: HomeworkSubmissionItem = {
      id: `sub-${Date.now()}`,
      assignmentId: uploadingAssignment.id,
      assignmentTitle: uploadingAssignment.title,
      studentId: 'std-1',
      studentName: 'Tan Wei Lun (陈伟伦)',
      studentCode: 'DLC-2026-0042',
      submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'SUBMITTED',
      maxScore: uploadingAssignment.maxScore,
      studentNotes: data.studentNotes,
      pages: data.pages,
    };

    onAddSubmission(newSub);
    setUploadingAssignment(null);
  };

  const handleGradingSave = (updated: HomeworkSubmissionItem) => {
    onUpdateSubmission(updated);
    setGradingSubmission(null);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
              <BookOpen className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              {currentRole === 'STUDENT'
                ? 'Student Submission Portal'
                : currentRole === 'TUTOR'
                ? 'Tutor Grading Workspace'
                : 'Principal Academic Overview'}
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            {currentRole === 'STUDENT'
              ? 'My Homework & Upload Hub'
              : currentRole === 'TUTOR'
              ? 'Tutor Digital Homework Grading Hub'
              : t.homework.title}
          </h1>
          <p className="text-slate-500 text-sm mt-1 max-w-2xl">
            {currentRole === 'STUDENT'
              ? 'Homework upload is exclusively for Online Classes (网课班). Upload workbook photos or PDF for Teacher Olivia red-pen grading.'
              : currentRole === 'TUTOR'
              ? 'Mark student online homework submissions using the live red pen, checkmark/cross stamps, and diagnostic feedback.'
              : 'Principal Academic Overview - Online Homework submission portal with Teacher Olivia.'}
          </p>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex items-center gap-2.5">
          {currentRole !== 'STUDENT' && onAddAssignment && (
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="px-4 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Create Homework Assignment</span>
            </button>
          )}

          {currentRole === 'STUDENT' && (
            <button
              id="student-header-upload-doc-btn"
              onClick={() => setUploadingAssignment(assignments[0] || null)}
              className="px-4 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5 active:scale-95 cursor-pointer"
            >
              <UploadCloud className="w-4 h-4 text-amber-400" />
              <span>Upload Homework (Photos / PDF)</span>
            </button>
          )}
        </div>
      </div>

      {/* Consistent View Mode Switcher for Super Admin (SimTrain Eco Style) */}
      {currentRole === 'SUPER_ADMIN' && (
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex bg-slate-200/80 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => setActiveTab('student_view')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
                activeTab === 'student_view'
                  ? 'bg-[#0f2b5c] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>{t.homework.myAssignments}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tutor_view')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
                activeTab === 'tutor_view'
                  ? 'bg-[#0f2b5c] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-4 h-4 text-amber-400" />
              <span>{t.homework.tutorGradingQueue}</span>
              {submissions.filter((s) => s.status === 'SUBMITTED').length > 0 && (
                <span className="bg-amber-400 text-slate-950 text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ml-1">
                  {submissions.filter((s) => s.status === 'SUBMITTED').length}
                </span>
              )}
            </button>
          </div>

          <div className="text-xs text-slate-500 font-semibold">
            {activeTab === 'student_view' ? (
              <span>
                Showing <strong className="text-slate-800">{assignments.length}</strong> active assignments
              </span>
            ) : (
              <span>
                <strong className="text-slate-900">{submissions.filter((s) => s.status === 'SUBMITTED').length}</strong> submissions awaiting grading
              </span>
            )}
          </div>
        </div>
      )}

      {/* Modal / Overlay: Student Upload Flow */}
      {uploadingAssignment && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm p-4 md:p-6 overflow-y-auto flex items-center justify-center">
          <div className="w-full max-w-4xl">
            <StudentHomeworkUpload
              assignment={uploadingAssignment}
              onSubmissionComplete={handleStudentUploadComplete}
              onCancel={() => setUploadingAssignment(null)}
            />
          </div>
        </div>
      )}

      {/* Modal / Overlay: Tutor Grading Canvas */}
      {gradingSubmission && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm p-3 md:p-6 overflow-y-auto flex items-center justify-center animate-in fade-in">
          <div className="w-full max-w-6xl my-auto">
            <TutorGradingCanvas
              submission={gradingSubmission}
              onSaveGrading={handleGradingSave}
              onClose={() => setGradingSubmission(null)}
            />
          </div>
        </div>
      )}

      {/* Modal / Overlay: Read-Only Graded Homework Review */}
      {viewingSubmission && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm p-4 overflow-y-auto flex items-center justify-center">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {viewingSubmission.assignmentTitle}
                </h3>
                <p className="text-xs text-slate-500">
                  Student: {viewingSubmission.studentName} ({viewingSubmission.studentCode})
                </p>
              </div>
              <button
                onClick={() => setViewingSubmission(null)}
                className="text-slate-400 hover:text-slate-600 text-sm p-1.5 rounded-lg hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            {/* Score & Feedback Ribbon */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-emerald-800 uppercase">
                  {t.homework.scoreAchieved}
                </div>
                <div className="text-2xl font-black text-emerald-700">
                  {viewingSubmission.score ?? 'Pending'} / {viewingSubmission.maxScore}
                </div>
              </div>
              {viewingSubmission.tutorFeedback && (
                <div className="text-right max-w-md">
                  <span className="text-xs font-bold text-slate-700">Tutor Feedback:</span>
                  <p className="text-xs text-slate-600 italic mt-0.5">
                    "{viewingSubmission.tutorFeedback}"
                  </p>
                </div>
              )}
            </div>

            {/* Pages Gallery */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Submitted Pages ({viewingSubmission.pages.length}):
              </span>
              <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto p-1">
                {viewingSubmission.pages.map((p, idx) => (
                  <div key={p.id} className="border rounded-xl overflow-hidden shadow-sm">
                    <div className="bg-slate-100 text-slate-700 text-[11px] font-bold px-2 py-1">
                      Page {idx + 1}
                    </div>
                    <img
                      src={p.originalUrl}
                      alt={`Page ${idx + 1}`}
                      className="w-full h-56 object-contain bg-white"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setViewingSubmission(null)}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl"
              >
                {t.common.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      {activeTab === 'student_view' ? (
        /* STUDENT VIEW */
        <div className="space-y-6">
          {/* Dual Image & PDF Upload Station Notice Bar */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/80 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-2xs">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                <FileText className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-extrabold text-slate-900 text-sm">
                    Online Homework Upload Station (网课作业提交中心)
                  </span>
                  <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 text-[10px] font-black rounded-md uppercase tracking-wider">
                    Online Classes Only (网课专享)
                  </span>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-black rounded-md uppercase tracking-wider">
                    Photos &amp; PDF Supported
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  Upload workbook photos or PDF document for online classes. Tutor: <strong>Teacher Olivia</strong> will grade using digital red pen annotations. (Physical students submit hardcopy workbooks directly in center).
                </p>
              </div>
            </div>

            <button
              onClick={() => setUploadingAssignment(assignments[0] || null)}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-2 active:scale-95 cursor-pointer"
            >
              <UploadCloud className="w-4 h-4 text-yellow-300" />
              <span>Upload Homework (Photos / PDF)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {assignments.map((asg) => {
              const mySubmission = submissions.find(
                (s) => s.assignmentId === asg.id && s.studentId === 'std-1'
              );

              return (
                <div
                  key={asg.id}
                  className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80 hover:shadow-md transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full">
                        {asg.className}
                      </span>
                      {mySubmission ? (
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 ${
                            mySubmission.status === 'GRADED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : mySubmission.status === 'SUBMITTED'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {mySubmission.status === 'GRADED' ? (
                            <>
                              <CheckCircle className="w-3.5 h-3.5" />
                              {t.homework.statusGraded} ({mySubmission.score}/100)
                            </>
                          ) : (
                            <>
                              <Clock className="w-3.5 h-3.5" />
                              {t.homework.statusSubmitted}
                            </>
                          )}
                        </span>
                      ) : (
                        <span className="bg-slate-100 text-slate-700 text-xs font-medium px-2.5 py-1 rounded-full">
                          {t.homework.statusPending}
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 mb-2">
                      {asg.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-3 mb-4 leading-relaxed">
                      {asg.instructions}
                    </p>

                    <div className="flex items-center gap-4 text-xs text-slate-500 mb-5">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <span>Due: {asg.dueDate}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <User className="w-4 h-4 text-slate-400" />
                        <span>Tutor: {asg.tutorName?.includes('Cindy') ? 'Teacher Olivia' : (asg.tutorName || 'Teacher Olivia')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center gap-2">
                    {mySubmission ? (
                      <>
                        <button
                          onClick={() => setViewingSubmission(mySubmission)}
                          className="w-full sm:flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{t.homework.viewFeedback}</span>
                        </button>
                        <button
                          onClick={() => setUploadingAssignment(asg)}
                          className="w-full sm:flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-xl transition border border-blue-200 cursor-pointer"
                          title="Upload new photos or PDF document"
                        >
                          <FileText className="w-3.5 h-3.5 text-blue-600" />
                          <span>Re-upload (Photos / PDF)</span>
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => setUploadingAssignment(asg)}
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition active:scale-95 cursor-pointer"
                      >
                        <UploadCloud className="w-4 h-4 text-yellow-300" />
                        <span>Upload Homework (Photos / PDF)</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* TUTOR QUEUE VIEW */
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {t.homework.tutorGradingQueue}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Click "Grade with Red Pen" on any student submission to open the live vector red-pen workspace.
              </p>
            </div>
            <span className="text-xs font-bold bg-amber-50 text-amber-800 px-3 py-1 rounded-full border border-amber-200/80 flex items-center gap-1.5 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              <span>{submissions.filter((s) => s.status === 'SUBMITTED').length} Pending Review</span>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-semibold border-b border-slate-200/60">
                <tr>
                  <th className="py-3.5 px-6 font-bold text-slate-700">Student</th>
                  <th className="py-3.5 px-6 font-bold text-slate-700">Assignment</th>
                  <th className="py-3.5 px-6 font-bold text-slate-700 whitespace-nowrap">Submitted Date</th>
                  <th className="py-3.5 px-4 font-bold text-slate-700 text-center whitespace-nowrap">Pages</th>
                  <th className="py-3.5 px-6 font-bold text-slate-700 text-center whitespace-nowrap min-w-[140px]">Status</th>
                  <th className="py-3.5 px-4 font-bold text-slate-700 text-center whitespace-nowrap min-w-[90px]">Score</th>
                  <th className="py-3.5 px-6 font-bold text-slate-700 text-right whitespace-nowrap min-w-[170px]">Grading Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {submissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-4 px-6 font-semibold text-slate-900">
                      <div>{sub.studentName}</div>
                      <div className="text-[11px] text-slate-400 font-normal">
                        {sub.studentCode}
                      </div>
                    </td>
                    <td className="py-4 px-6 font-medium text-slate-800">
                      {sub.assignmentTitle}
                    </td>
                    <td className="py-4 px-6 text-slate-500">{sub.submittedAt}</td>
                    <td className="py-4 px-6 font-semibold">
                      {sub.pages.length} pages
                    </td>
                    <td className="py-4 px-6 text-center whitespace-nowrap">
                      <span
                        className={`inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full font-bold text-xs whitespace-nowrap ${
                          sub.status === 'GRADED'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : sub.status === 'SUBMITTED'
                            ? 'bg-amber-100 text-amber-900 border border-amber-200'
                            : 'bg-rose-100 text-rose-800 border border-rose-200'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${sub.status === 'GRADED' ? 'bg-emerald-600' : 'bg-amber-500'}`} />
                        <span>{sub.status === 'GRADED' ? 'Graded' : 'Awaiting Grading'}</span>
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center font-extrabold text-sm whitespace-nowrap">
                      {sub.score !== undefined ? (
                        <span className="text-emerald-700 font-mono">{sub.score} / {sub.maxScore}</span>
                      ) : (
                        <span className="text-slate-400 font-normal font-mono">-</span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <button
                        onClick={() => setGradingSubmission(sub)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 font-bold text-xs rounded-xl shadow-xs transition active:scale-95 cursor-pointer whitespace-nowrap ${
                          sub.status === 'GRADED'
                            ? 'bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/80'
                            : 'bg-[#0f2b5c] hover:bg-[#163b7c] text-white shadow-md'
                        }`}
                      >
                        <PenTool className={`w-3.5 h-3.5 ${sub.status === 'GRADED' ? 'text-blue-600' : 'text-amber-400'}`} />
                        <span>{sub.status === 'GRADED' ? 'Re-grade / Edit' : 'Grade with Red Pen'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Homework Assignment Modal (Admin & Tutor) */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm p-4 flex items-center justify-center animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in zoom-in-95">
            <div className="bg-[#0D2D63] text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-400 text-[#0D2D63] rounded-xl font-bold">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm">Create New Homework Assignment</h3>
                  <p className="text-[11px] text-blue-200 mt-0.5">Assign tasks to tuition classes</p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newTitle.trim() || !onAddAssignment) return;
                const selectedCls = classes.find((c) => c.id === newClassId);
                const asg: AssignmentItem = {
                  id: `asg-${Date.now()}`,
                  classId: newClassId,
                  className: selectedCls?.name || 'Class Assignment',
                  subject: newSubject,
                  title: newTitle.trim(),
                  instructions:
                    newDescription.trim() ||
                    'Please solve all questions and submit PDF on or before the due date.',
                  description:
                    newDescription.trim() ||
                    'Please solve all questions and submit PDF on or before the due date.',
                  dueDate: newDueDate,
                  maxScore: Number(newMaxScore) || 100,
                  tutorName: 'Teacher Olivia',
                  worksheetUrl: '#',
                  submissionsCount: 0,
                  totalStudents: selectedCls?.enrolledCount || 25,
                };
                onAddAssignment(asg);
                setIsCreateModalOpen(false);
                setNewTitle('');
                setNewDescription('');
              }}
              className="p-6 space-y-4 text-xs"
            >
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Assignment Title *
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Unit 5: Karangan Pendek & Tatabahasa"
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-800 font-semibold outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Target Class *
                  </label>
                  <select
                    value={newClassId}
                    onChange={(e) => {
                      setNewClassId(e.target.value);
                      const cls = classes.find((c) => c.id === e.target.value);
                      if (cls) setNewSubject(cls.subject);
                    }}
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-800 font-semibold outline-none focus:border-blue-600"
                  >
                    {classes.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.name} ({cls.dayName})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Due Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-800 font-semibold outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Total Points / Max Score
                </label>
                <input
                  type="number"
                  min={10}
                  max={100}
                  value={newMaxScore}
                  onChange={(e) => setNewMaxScore(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-800 font-semibold outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Instructions & Question Details
                </label>
                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Complete exercise pages 22-25. Show all calculations clearly."
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-800 outline-none focus:border-blue-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#0D2D63] hover:bg-[#163b7c] text-white font-bold rounded-xl transition flex items-center gap-1.5 shadow-md cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-amber-400" />
                  <span>Publish Assignment to Students</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
