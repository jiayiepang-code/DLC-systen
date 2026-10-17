import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  GraduationCap,
  MapPin,
  MessageSquare,
  PlayCircle,
  Share2,
  User as UserIcon,
  Users,
  Video,
  ChevronRight,
  ExternalLink,
  Sparkles,
  Send,
  X,
} from 'lucide-react';
import type { ClassItem, MaterialItem, HomeworkSubmissionItem, User, StudentProfile } from '../../types';

interface StudentClassesViewProps {
  currentUser?: User | null;
  studentProfile?: StudentProfile | null;
  classes: ClassItem[];
  materials?: MaterialItem[];
  submissions?: HomeworkSubmissionItem[];
  onNavigate: (module: string) => void;
}

export const StudentClassesView: React.FC<StudentClassesViewProps> = ({
  currentUser,
  studentProfile,
  classes,
  materials = [],
  submissions = [],
  onNavigate,
}) => {
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || '');
  const [activeTab, setActiveTab] = useState<'overview' | 'schedule' | 'attendance' | 'materials' | 'homework' | 'replays'>('overview');
  const [isAskTeacherOpen, setIsAskTeacherOpen] = useState(false);
  const [askTeacherMsg, setAskTeacherMsg] = useState('');
  const [askTeacherToast, setAskTeacherToast] = useState(false);

  const studentName = currentUser?.firstName || studentProfile?.user.firstName || 'Student';
  const hasEnrolledClasses = classes.length > 0;

  const activeClass = classes.find((c) => c.id === selectedClassId) || classes[0];

  const handleSendTeacherMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!askTeacherMsg.trim()) return;
    setIsAskTeacherOpen(false);
    setAskTeacherMsg('');
    setAskTeacherToast(true);
    setTimeout(() => setAskTeacherToast(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* ========================================================
          1. HEADER BANNER (SimTrain Eco Style with DLC Navy & Gold)
          ======================================================== */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0f2b5c] via-[#163b7c] to-[#1e40af] text-white p-6 sm:p-8 shadow-xl border border-blue-900/40">
        <div className="absolute right-0 top-0 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2.5 py-0.5 rounded-full">
                Your Learning
              </span>
              <span className="text-xs text-blue-200">
                Official Tuition Enrolments 2026
              </span>
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              My Classes
            </h1>
            <p className="text-blue-100 text-xs sm:text-sm">
              See every enrolment, centre location, and the learning syllabus attached to it.
            </p>
          </div>

          {/* 3 Stats Chips */}
          <div className="flex flex-wrap items-center gap-2.5 bg-white/10 backdrop-blur-md p-2 rounded-2xl border border-white/15">
            <div className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>{classes.length} Active Classes</span>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-400" />
              <span>1 DLC Centre HQ</span>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sky-400" />
              <span>Digital LMS Sync</span>
            </div>
          </div>
        </div>
      </div>

      {/* Toast */}
      {askTeacherToast && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-4 py-3 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-sm animate-in fade-in">
          <span>Message successfully sent to {activeClass.tutorName}! They will reply during office hours.</span>
          <button onClick={() => setAskTeacherToast(false)}>✕</button>
        </div>
      )}

      {/* ========================================================
          2. TWO-COLUMN LAYOUT: ENROLMENTS LIST + SELECTED CLASS
          ======================================================== */}
      {!hasEnrolledClasses ? (
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/90 shadow-sm text-center max-w-2xl mx-auto space-y-6 animate-in fade-in">
          <div className="w-20 h-20 rounded-3xl bg-amber-50 border-2 border-amber-200 text-[#0D2D63] flex items-center justify-center mx-auto shadow-inner">
            <GraduationCap className="w-10 h-10 text-amber-500" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold">
              <Clock className="w-3.5 h-3.5" />
              <span>Timetable & Classes Pending Admin Enrolment</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0D2D63]">
              Welcome to Dream Learning Centre, {studentName}!
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed max-w-lg mx-auto">
              Your student account has been created. The DLC Administration team is currently reviewing your registration and setting up your enrolled subjects, schedule matrix, and learning materials.
            </p>
          </div>

          {/* Student Profile Card */}
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 text-left grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-400 block font-semibold text-[11px]">STUDENT NAME</span>
              <span className="font-extrabold text-slate-800 text-sm">{studentName}</span>
            </div>
            <div>
              <span className="text-slate-400 block font-semibold text-[11px]">STUDENT ID CODE</span>
              <span className="font-extrabold text-slate-800 font-mono text-sm">
                {studentProfile?.studentCode || 'DLC-2026-PENDING'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block font-semibold text-[11px]">REGISTERED EMAIL</span>
              <span className="font-extrabold text-slate-800 font-mono">
                {currentUser?.email || studentProfile?.user.email || 'Registered Email'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block font-semibold text-[11px]">ACADEMIC LEVEL</span>
              <span className="font-extrabold text-slate-800">
                {studentProfile?.level?.replace('_', ' ') || 'Primary 6'}
              </span>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => onNavigate('dashboard')}
              className="px-6 py-3 rounded-xl bg-[#0D2D63] hover:bg-[#0a234d] text-white text-xs font-bold shadow-md transition cursor-pointer"
            >
              Go to Student Dashboard
            </button>
            <button
              onClick={() => onNavigate('discussion')}
              className="px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-200 transition cursor-pointer"
            >
              Contact DLC Office / Discussion
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: List of Enrolments (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="text-xs font-black uppercase tracking-wider text-slate-400 px-1">
            Your Enrolments ({classes.length})
          </div>

          <div className="space-y-2">
            {classes.map((cls) => {
              const isSelected = cls.id === activeClass.id;
              return (
                <div
                  key={cls.id}
                  onClick={() => setSelectedClassId(cls.id)}
                  className={`p-4 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-white border-[#0f2b5c] ring-2 ring-[#0f2b5c]/10 shadow-md'
                      : 'bg-white border-slate-200/80 hover:border-blue-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2.5 rounded-xl ${
                        isSelected
                          ? 'bg-[#0f2b5c] text-white shadow-2xs'
                          : 'bg-blue-50 text-blue-600'
                      }`}
                    >
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-slate-900 leading-snug line-clamp-1">
                        {cls.name}
                      </h4>
                      <p className="text-[11px] text-slate-500 font-medium">
                        {cls.meetingUrl ? 'VooV Meeting • Online' : 'DLC HQ'} • {cls.dayName}
                      </p>
                    </div>
                  </div>

                  <ChevronRight
                    className={`w-4 h-4 transition-transform ${
                      isSelected ? 'text-[#0f2b5c] translate-x-1' : 'text-slate-300'
                    }`}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Selected Class Detailed Dashboard (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-6">
            {/* Top Bar of Class: Badges, Title, Progress Ring & Quick Actions */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 pb-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md">
                    Whole Year 2026
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md">
                    Active
                  </span>
                </div>

                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  {activeClass.name}
                </h2>
                <p className="text-xs text-slate-500">
                  Enrolled on 1 Sep 2026 • Code: <strong className="font-mono text-slate-700">{activeClass.code}</strong>
                </p>
              </div>

              {/* Progress Ring & Buttons */}
              <div className="flex flex-wrap items-center gap-3">
                {/* 20% Progress Ring */}
                <div className="flex items-center gap-2.5 bg-slate-50 px-3 py-2 rounded-2xl border border-slate-200">
                  <div className="relative w-10 h-10 flex items-center justify-center">
                    <svg className="w-10 h-10 transform -rotate-90">
                      <circle
                        cx="20"
                        cy="20"
                        r="16"
                        stroke="#e2e8f0"
                        strokeWidth="3.5"
                        fill="transparent"
                      />
                      <circle
                        cx="20"
                        cy="20"
                        r="16"
                        stroke="#0f2b5c"
                        strokeWidth="3.5"
                        fill="transparent"
                        strokeDasharray={100}
                        strokeDashoffset={80}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute text-[10px] font-black text-[#0f2b5c]">20%</span>
                  </div>
                  <div className="text-left">
                    <span className="text-[10px] text-slate-400 font-bold block">Syllabus</span>
                    <span className="text-xs font-black text-slate-800">In Progress</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsAskTeacherOpen(true)}
                    className="px-3.5 py-2 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                    <span>Ask Teacher</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Teacher, Usual Time & Venue Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80 text-xs">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-100/80 text-blue-700 rounded-xl">
                  <UserIcon className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Teacher</span>
                  <span className="font-extrabold text-slate-900">{activeClass.tutorName}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-amber-100/80 text-amber-700 rounded-xl">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Usual Time</span>
                  <span className="font-extrabold text-slate-900">
                    {activeClass.dayName}, {activeClass.startTime} - {activeClass.endTime}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-100/80 text-emerald-700 rounded-xl">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Class Location</span>
                  <span className="font-extrabold text-slate-900">{activeClass.classroom}</span>
                </div>
              </div>
            </div>

            {/* VooV Meeting Callout Card if Online Class */}
            {activeClass.meetingUrl && (
              <div className="bg-gradient-to-r from-[#0f2b5c] via-[#163b7c] to-[#1e40af] text-white p-5 rounded-2xl border border-blue-800 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center flex-shrink-0 shadow-inner">
                    <Video className="w-6 h-6 text-amber-300" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded-md">
                        Live Classroom
                      </span>
                      <span className="text-xs font-extrabold text-white">
                        VooV Meeting (腾讯会议)
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-blue-100">
                      <span>Meeting ID: <strong className="text-white font-bold select-all bg-white/10 px-1.5 py-0.5 rounded">{activeClass.meetingId || '454-099-4938'}</strong></span>
                      <span>Password: <strong className="text-white font-bold select-all bg-white/10 px-1.5 py-0.5 rounded">{activeClass.meetingPassword || '816933'}</strong></span>
                    </div>
                  </div>
                </div>

                <a
                  href={activeClass.meetingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2.5 bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-black text-xs rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer whitespace-nowrap self-stretch sm:self-auto justify-center"
                >
                  <Video className="w-4 h-4 text-slate-950" />
                  <span>Join Live Class (进入腾讯会议)</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-950" />
                </a>
              </div>
            )}

            {/* Inner Sub-Navigation Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2 text-xs font-bold">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'schedule', label: 'Schedule (88)' },
                { id: 'attendance', label: 'Attendance' },
                { id: 'materials', label: `Materials (${materials.length || 1})` },
                { id: 'homework', label: 'Homework (1)' },
                { id: 'replays', label: 'Replays (1)' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#0f2b5c] text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Course Pulse Overview Box */}
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
                Course Pulse
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-blue-50/60 border border-blue-200/80 rounded-2xl p-3.5 space-y-1">
                  <span className="text-lg font-black text-[#0f2b5c] block">18 / 88</span>
                  <span className="text-[11px] text-slate-600 font-medium">Lessons Completed</span>
                </div>

                <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-3.5 space-y-1">
                  <span className="text-lg font-black text-amber-700 block">1</span>
                  <span className="text-[11px] text-slate-600 font-medium">Homework To Do</span>
                </div>

                <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-3.5 space-y-1">
                  <span className="text-lg font-black text-emerald-700 block">{materials.length || 1}</span>
                  <span className="text-[11px] text-slate-600 font-medium">New Materials</span>
                </div>

                <div className="bg-purple-50/60 border border-purple-200/80 rounded-2xl p-3.5 space-y-1">
                  <span className="text-lg font-black text-purple-700 block">100%</span>
                  <span className="text-[11px] text-slate-600 font-medium">Attendance Rate</span>
                </div>
              </div>
            </div>

            {/* Up Next Card */}
            <div className="rounded-2xl p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-blue-700 block">
                  Up Next Session
                </span>
                <div className="font-extrabold text-slate-900 mt-0.5">
                  {activeClass.dayName}, {activeClass.startTime} - {activeClass.endTime}
                </div>
                <div className="text-[11px] text-slate-500">
                  Topic: Unit 4 Advanced Vocabulary & Comprehension Skills
                </div>
              </div>

              <button
                onClick={() => onNavigate('timetable')}
                className="px-4 py-2 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold rounded-xl transition flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
              >
                <span>View Full Timetable</span>
                <ChevronRight className="w-3.5 h-3.5 text-amber-400" />
              </button>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* ========================================================
          ASK TEACHER MODAL
          ======================================================== */}
      {isAskTeacherOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm p-4 flex items-center justify-center animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in zoom-in-95">
            <div className="bg-[#0f2b5c] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-amber-400" />
                <h3 className="font-bold text-sm">Ask Teacher ({activeClass.tutorName})</h3>
              </div>
              <button
                onClick={() => setIsAskTeacherOpen(false)}
                className="p-1 text-white/80 hover:text-white rounded-lg hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendTeacherMessage} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Subject / Question Topic:
                </label>
                <input
                  type="text"
                  defaultValue={`Question regarding ${activeClass.name}`}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-800 font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Your Message to {activeClass.tutorName}:
                </label>
                <textarea
                  rows={4}
                  required
                  value={askTeacherMsg}
                  onChange={(e) => setAskTeacherMsg(e.target.value)}
                  placeholder="Teacher, I have a question about Question 4 in Unit 4 worksheet..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-800 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAskTeacherOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold rounded-xl transition flex items-center gap-1.5 shadow-sm"
                >
                  <Send className="w-3.5 h-3.5 text-amber-400" />
                  <span>Send Message</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
