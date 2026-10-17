import React, { useState } from 'react';
import {
  FileText,
  UploadCloud,
  CheckCircle2,
  Clock,
  Search,
  ChevronRight,
  Sparkles,
  Download,
  AlertCircle,
  Award,
  Eye,
  X,
} from 'lucide-react';
import type { AssignmentItem, HomeworkSubmissionItem, User, StudentProfile } from '../../types';

interface StudentHomeworkViewProps {
  currentUser?: User | null;
  studentProfile?: StudentProfile | null;
  assignments: AssignmentItem[];
  submissions: HomeworkSubmissionItem[];
  onAddSubmission: (newSub: HomeworkSubmissionItem) => void;
  onUpdateSubmission: (updatedSub: HomeworkSubmissionItem) => void;
}

export const StudentHomeworkView: React.FC<StudentHomeworkViewProps> = ({
  currentUser,
  studentProfile,
  assignments,
  submissions,
  onAddSubmission,
  onUpdateSubmission,
}) => {
  const [activeTab, setActiveTab] = useState<'todo' | 'submitted' | 'feedback' | 'all'>('todo');
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<any | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadToast, setUploadToast] = useState<string | null>(null);

  const studentId = studentProfile?.id || currentUser?.id || 'std-1';
  const studentName = currentUser?.firstName || studentProfile?.user.firstName || 'Student';
  const studentCode = studentProfile?.studentCode || 'DLC-2026-0088';

  // Filter assignments for student's enrolled classes
  const enrolledClassIds = studentProfile?.enrolledClasses || [];
  const relevantAssignments =
    studentProfile
      ? assignments.filter((a) => enrolledClassIds.includes(a.classId))
      : assignments;

  // Map real assignments with their submission status dynamically
  const dynamicTasks = relevantAssignments.map((asg) => {
    const sub = submissions.find(
      (s) =>
        s.assignmentId === asg.id &&
        (s.studentId === studentId || s.studentName.toLowerCase().includes(studentName.toLowerCase()))
    );

    let status = 'NOT_STARTED';
    let scoreText = `Score -- / ${asg.maxScore}`;

    if (sub) {
      status = sub.status;
      if (sub.status === 'GRADED' && sub.gradedScore !== undefined) {
        scoreText = `Score ${sub.gradedScore} / ${asg.maxScore} (Grade A)`;
      } else {
        scoreText = 'Pending Grading';
      }
    }

    return {
      id: asg.id,
      title: asg.title,
      subject: asg.subject,
      status,
      dueDate: `Due ${asg.dueDate}`,
      scoreText,
      teacher: asg.tutorName?.includes('Cindy') ? 'Teacher Olivia' : (asg.tutorName || 'Teacher Olivia'),
      schedule: 'Scheduled Session',
      centre: 'Dream Learning Centre HQ',
      description: asg.description || 'Complete exercises and export as PDF before uploading.',
      submission: sub,
    };
  });

  const handleOpenUpload = (task: any) => {
    setSelectedAssignment(task);
    setUploadFile(null);
    setIsUploadModalOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.name.toLowerCase().endsWith('.pdf')) {
        alert('STRICT RULE: Only PDF files (.pdf) are accepted for student homework submission.');
        return;
      }
      setUploadFile(file);
    }
  };

  const handleConfirmUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      alert('Please select a .pdf homework document to submit.');
      return;
    }

    const newSub: HomeworkSubmissionItem = {
      id: `sub-${Date.now()}`,
      assignmentId: selectedAssignment?.id || 'asg-1',
      assignmentTitle: selectedAssignment?.title || 'Homework Assignment',
      studentId,
      studentName,
      studentCode,
      status: 'SUBMITTED',
      submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
      maxScore: selectedAssignment?.maxScore || 100,
      pages: [
        {
          id: `page-${Date.now()}-1`,
          pageIndex: 0,
          originalName: uploadFile.name,
          originalUrl: URL.createObjectURL(uploadFile),
          compressedSizeKb: Math.round(uploadFile.size / 1024),
          originalSizeKb: Math.round(uploadFile.size / 1024),
        },
      ],
    };

    onAddSubmission(newSub);
    setIsUploadModalOpen(false);
    setUploadToast(`Homework "${uploadFile.name}" successfully uploaded and queued for digital red-pen marking!`);
    setTimeout(() => setUploadToast(null), 4000);
  };

  const filteredTasks = dynamicTasks.filter((t) => {
    if (activeTab === 'todo' && t.status !== 'NOT_STARTED') return false;
    if (activeTab === 'submitted' && t.status !== 'SUBMITTED') return false;
    if (activeTab === 'feedback' && !t.scoreText.includes('Score')) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        t.title.toLowerCase().includes(q) ||
        (t.subject && t.subject.toLowerCase().includes(q)) ||
        t.teacher.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner (SimTrain Style with DLC Navy & Gold) */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0f2b5c] via-[#163b7c] to-[#1e40af] text-white p-6 sm:p-8 shadow-xl border border-blue-900/40">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2.5 py-0.5 rounded-full">
                Learning Tasks
              </span>
              <span className="text-xs text-blue-200">
                Paperless Homework Pipeline 2026
              </span>
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Homework
            </h1>
            <p className="text-blue-100 text-xs sm:text-sm">
              Track work from assignment through submission and teacher digital feedback.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/15 text-xs font-bold text-amber-300">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Strictly .pdf format for canvas red-pen grading</span>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {uploadToast && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-5 py-3 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-sm animate-in fade-in">
          <span>{uploadToast}</span>
          <button onClick={() => setUploadToast(null)}>✕</button>
        </div>
      )}

      {/* Search, Filter & Tabs Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-4">
        {/* Tabs */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-bold">
          <button
            onClick={() => setActiveTab('todo')}
            className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
              activeTab === 'todo'
                ? 'bg-[#0f2b5c] text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            To do ({dynamicTasks.filter((t) => t.status === 'NOT_STARTED').length})
          </button>
          <button
            onClick={() => setActiveTab('submitted')}
            className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
              activeTab === 'submitted'
                ? 'bg-[#0f2b5c] text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Submitted ({dynamicTasks.filter((t) => t.status === 'SUBMITTED').length})
          </button>
          <button
            onClick={() => setActiveTab('feedback')}
            className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
              activeTab === 'feedback'
                ? 'bg-[#0f2b5c] text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Feedback ({dynamicTasks.filter((t) => t.status === 'GRADED').length})
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
              activeTab === 'all'
                ? 'bg-[#0f2b5c] text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All ({dynamicTasks.length})
          </button>
        </div>

        {/* Search */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search homework, lessons or teachers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent font-medium text-slate-700 outline-none w-48 sm:w-64"
          />
        </div>
      </div>

      {/* Task Cards List */}
      <div className="space-y-4">
        {filteredTasks.length === 0 && (
          <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <FileText className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No Homework Assigned Yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {enrolledClassIds.length === 0
                ? 'Your student account is pending class enrolment. Once the DLC administration or teachers assign your classes, your homework tasks will appear here.'
                : 'Your teachers have not assigned any homework yet for your enrolled classes.'}
            </p>
          </div>
        )}
        {filteredTasks.map((task) => (
          <div
            key={task.id}
            className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 hover:shadow-md transition space-y-4"
          >
            {/* Top Row: Status, Due Date, Score */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <span
                  className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md ${
                    task.status === 'NOT_STARTED'
                      ? 'bg-amber-100 text-amber-800 border border-amber-200'
                      : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  }`}
                >
                  {task.status === 'NOT_STARTED' ? 'To Do' : 'Submitted & Graded'}
                </span>
                <span className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{task.dueDate}</span>
                </span>
              </div>

              <span className="text-xs font-mono font-black text-slate-700 bg-slate-100 px-3 py-1 rounded-xl">
                {task.scoreText}
              </span>
            </div>

            {/* Main Content & Buttons */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-3">
                <div className="flex items-start gap-4">
                  <div className="p-3.5 rounded-2xl bg-blue-50 text-[#0f2b5c] flex-shrink-0">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-slate-900">
                      {task.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1">{task.description}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pl-1">
                  <span>Class: <strong className="text-slate-800">{task.subject}</strong></span>
                  <span>•</span>
                  <span>Teacher: <strong className="text-slate-800">{task.teacher}</strong></span>
                  <span>•</span>
                  <span>Centre: <strong className="text-slate-800">{task.centre}</strong></span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
                <button
                  onClick={() => handleOpenUpload(task)}
                  className="px-5 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-black text-xs rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer active:scale-95"
                >
                  <UploadCloud className="w-4 h-4 text-amber-400" />
                  <span>Upload Doc (PDF Only / 上传)</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Upload PDF Modal */}
      {isUploadModalOpen && selectedAssignment && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm p-4 flex items-center justify-center animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in zoom-in-95">
            <div className="bg-[#0f2b5c] text-white p-5 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-sm">Upload Homework Document</h3>
                <p className="text-[11px] text-blue-200 mt-0.5">{selectedAssignment.title}</p>
              </div>
              <button
                onClick={() => setIsUploadModalOpen(false)}
                className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmUpload} className="p-6 space-y-4 text-xs">
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Strict File Type Requirement:</div>
                  <div className="text-[11px] text-amber-800 mt-0.5">
                    Only <strong>.pdf</strong> documents are supported for canvas digital red-pen marking. Word/image files should be exported as PDF before uploading.
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Select Homework PDF File (.pdf) *
                </label>
                <input
                  type="file"
                  accept="application/pdf"
                  required
                  onChange={handleFileChange}
                  className="w-full p-3 rounded-2xl border-2 border-dashed border-slate-300 hover:border-blue-500 bg-slate-50 cursor-pointer"
                />
              </div>

              {uploadFile && (
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900 font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Selected: {uploadFile.name} ({Math.round(uploadFile.size / 1024)} KB)</span>
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold rounded-xl shadow-md transition flex items-center gap-1.5"
                >
                  <UploadCloud className="w-4 h-4 text-amber-400" />
                  <span>Submit to Teacher (确认上传)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
