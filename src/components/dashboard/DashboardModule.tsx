import React from 'react';
import {
  Users,
  CreditCard,
  FileCheck2,
  CalendarCheck,
  TrendingUp,
  Clock,
  Sparkles,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  PenTool,
  UploadCloud,
  FileText,
  Download,
  GraduationCap,
  Award,
  UserCheck,
  FolderOpen,
  School,
  Building,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import type { ClassItem, HomeworkSubmissionItem, StudentProfile, UserRole, MaterialItem, User, InvoiceRecord } from '../../types';
import { StudentDashboardView } from '../student/StudentDashboardView';

interface DashboardModuleProps {
  currentRole: UserRole;
  currentUser?: User | null;
  students: StudentProfile[];
  classes: ClassItem[];
  submissions: HomeworkSubmissionItem[];
  materials?: MaterialItem[];
  invoices?: InvoiceRecord[];
  onNavigate: (module: string) => void;
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({
  currentRole,
  currentUser,
  students,
  classes,
  submissions,
  materials = [],
  invoices = [],
  onNavigate,
}) => {
  const { t } = useI18n();

  const totalBilled = invoices.length > 0
    ? invoices.reduce((acc, inv) => acc + inv.totalAmount, 0)
    : 1710;
  const totalCollected = invoices.length > 0
    ? invoices.filter((i) => i.status === 'PAID').reduce((acc, inv) => acc + inv.totalAmount, 0)
    : 1080;
  const collectionPct = totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 0;

  const pendingGradingCount = submissions.filter((s) => s.status === 'SUBMITTED').length;

  // --------------------------------------------------------------------------
  // 1. TUTOR DASHBOARD
  // --------------------------------------------------------------------------
  if (currentRole === 'TUTOR') {
    const tutorClasses = classes.filter((c) => c.tutorId === 'tut-1');

    return (
      <div className="space-y-6">
        {/* Tutor Hero Banner */}
        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
                <Sparkles className="w-5 h-5" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Tutor Workstation • Teacher Chloe / Teacher Olivia
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
              Welcome to Your Teaching & Grading Desk
            </h1>
            <p className="text-slate-500 text-sm mt-1 max-w-2xl">
              Manage your courseware materials, take class roll call, and grade student submissions with the interactive red-pen canvas.
            </p>
          </div>
        </div>

        {/* Tutor KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Pending Homework to Check */}
          <div className="bg-white rounded-2xl p-5 shadow-xs border border-rose-200/80 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Homework To Grade
              </span>
              <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600">
                <FileCheck2 className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-black text-rose-600">{pendingGradingCount}</span>
              <span className="text-xs font-bold text-amber-600">Awaiting Your Review</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Unit 4: Speed & Ratio Practice Paper
            </p>
            <button
              onClick={() => onNavigate('homework')}
              className="mt-4 w-full py-2 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <PenTool className="w-3.5 h-3.5 text-amber-400" />
              <span>Open Red Pen Grading Canvas</span>
            </button>
          </div>

          {/* My Courseware Materials */}
          <div className="bg-white rounded-2xl p-5 shadow-xs border border-indigo-200/80 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                My Courseware Materials
              </span>
              <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
                <BookOpen className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-black text-indigo-600">{materials.length || 3}</span>
              <span className="text-xs font-bold text-emerald-600">Slides & Worksheets</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Organized by Subject, Week & Chapter
            </p>
            <button
              onClick={() => onNavigate('materials')}
              className="mt-4 w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              Manage & Upload Materials
            </button>
          </div>

          {/* Assigned Classes */}
          <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                My Teaching Classes
              </span>
              <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-900">{tutorClasses.length || 2}</span>
              <span className="text-xs font-bold text-purple-600">Active Batches</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              P6 Mathematics Alpha & Form 3 PT3
            </p>
            <button
              onClick={() => onNavigate('attendance')}
              className="mt-4 w-full py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5"
            >
              <CalendarCheck className="w-3.5 h-3.5" />
              Take Class Roll Call
            </button>
          </div>
        </div>

        {/* Tutor Classes Schedule & Pending Homework Quick List */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Submissions Waiting for Review */}
          <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Submissions Ready for Canvas Marking
                </h2>
                <p className="text-xs text-slate-500">Pick up the digital red pen to mark</p>
              </div>
              <button
                onClick={() => onNavigate('homework')}
                className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1"
              >
                Grade All <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {submissions.map((sub) => (
                <div
                  key={sub.id}
                  className="p-3.5 rounded-xl border border-slate-100 hover:border-rose-200 hover:bg-rose-50/20 transition flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-slate-900 text-xs">
                      {sub.studentName} ({sub.studentCode})
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {sub.pages.length} pages uploaded • {sub.submittedAt}
                    </div>
                  </div>
                  <button
                    onClick={() => onNavigate('homework')}
                    className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl transition flex items-center gap-1"
                  >
                    <PenTool className="w-3 h-3" />
                    Grade Now
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Today's Classes for Tutor */}
          <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  My Class Schedule
                </h2>
                <p className="text-xs text-slate-500">Upcoming live sessions</p>
              </div>
              <button
                onClick={() => onNavigate('timetable')}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                View Timetable <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {classes.slice(0, 2).map((cls) => (
                <div
                  key={cls.id}
                  className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-slate-900 text-xs">{cls.name}</div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                      <Clock className="w-3 h-3" />
                      <span>{cls.startTime} - {cls.endTime}</span>
                      <span>• {cls.classroom}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => onNavigate('attendance')}
                    className="px-3 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-xs font-semibold"
                  >
                    Attendance
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 2. STUDENT DASHBOARD (SimTrain Eco Style with DLC Navy & Gold Branding)
  // --------------------------------------------------------------------------
  if (currentRole === 'STUDENT') {
    return (
      <StudentDashboardView
        currentUser={currentUser}
        classes={classes}
        submissions={submissions}
        materials={materials}
        onNavigate={onNavigate}
      />
    );
  }

  // --------------------------------------------------------------------------
  // 3. SUPER ADMIN / PRINCIPAL DASHBOARD
  // --------------------------------------------------------------------------
  return (
    <div className="space-y-6">
      {/* Welcome Hero Banner */}
      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
              <Sparkles className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              DLC Principal & Admin Control Suite
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            {t.dashboard.welcome}
          </h1>
          <p className="text-slate-500 text-sm mt-1 max-w-2xl">
            {t.dashboard.overview}
          </p>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Active Students */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t.dashboard.activeStudents}
            </span>
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{students.length}</span>
            <span className="text-xs font-bold text-emerald-600 flex items-center">
              <TrendingUp className="w-3.5 h-3.5 mr-0.5" /> +12%
            </span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex flex-wrap gap-1 text-[10px] font-bold">
            <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-pink-500" />
              <span>Tadika: {students.filter((s) => s.syllabus === 'TADIKA').length}</span>
            </span>
            <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded flex items-center gap-1">
              <Building className="w-3 h-3 text-amber-500" />
              <span>SJKC: {students.filter((s) => s.syllabus === 'SJKC').length}</span>
            </span>
            <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded flex items-center gap-1">
              <School className="w-3 h-3 text-emerald-500" />
              <span>SK: {students.filter((s) => s.syllabus === 'SK').length}</span>
            </span>
            <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded flex items-center gap-1">
              <GraduationCap className="w-3 h-3 text-indigo-500" />
              <span>SMK: {students.filter((s) => s.syllabus === 'SMK').length}</span>
            </span>
          </div>
        </div>

        {/* Monthly Revenue */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t.dashboard.monthlyRevenue}
            </span>
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900 font-mono">RM {totalCollected.toLocaleString()}</span>
            <span className="text-xs font-bold text-emerald-600 font-mono">{collectionPct}% Collected</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">August 2026 Tuition Cycle (Total Expected: RM {totalBilled.toLocaleString()})</p>
        </div>

        {/* Pending Grading */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t.dashboard.pendingGrading}
            </span>
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600">
              <FileCheck2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{pendingGradingCount}</span>
            <span className="text-xs font-bold text-amber-600">Awaiting Canvas Marking</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Average grading turnaround: 4 hours</p>
        </div>

        {/* Center Attendance Rate */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t.dashboard.attendanceRate}
            </span>
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
              <CalendarCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">97.4%</span>
            <span className="text-xs font-bold text-emerald-600">Optimal</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Auto SMS alerts active</p>
        </div>
      </div>

      {/* Two Column Section: Today's Classes + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Classes */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {t.dashboard.todayClasses}
              </h2>
              <p className="text-xs text-slate-500">Live roster and classroom occupancy</p>
            </div>
            <button
              onClick={() => onNavigate('timetable')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              View Full Timetable <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {classes.slice(0, 3).map((cls) => (
              <div
                key={cls.id}
                className="p-4 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50/20 transition flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-2.5 h-12 rounded-full flex-shrink-0"
                    style={{ backgroundColor: cls.colorCode }}
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{cls.name}</span>
                      <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-semibold">
                        {cls.syllabus}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {cls.startTime} - {cls.endTime}
                      </span>
                      <span>• {cls.classroom}</span>
                      <span>• Tutor: {cls.tutorName}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-slate-600">
                    {cls.enrolledCount} / {cls.maxCapacity} Students
                  </span>
                  <button
                    onClick={() => onNavigate('attendance')}
                    className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-xl transition"
                  >
                    Take Roll Call
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Operations & System Notice */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80 space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              {t.dashboard.quickActions}
            </h2>
            <div className="space-y-2">
              <button
                onClick={() => onNavigate('attendance')}
                className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-blue-50 hover:text-blue-700 text-xs font-semibold text-slate-700 border border-slate-200/60 transition flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-blue-600" />
                  <span>{t.dashboard.markAttendance}</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
              <button
                onClick={() => onNavigate('homework')}
                className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-rose-50 hover:text-rose-700 text-xs font-semibold text-slate-700 border border-slate-200/60 transition flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <PenTool className="w-4 h-4 text-rose-600" />
                  <span>{t.grading.title}</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
              <button
                onClick={() => onNavigate('billing')}
                className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 text-xs font-semibold text-slate-700 border border-slate-200/60 transition flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-emerald-600" />
                  <span>{t.dashboard.createInvoice}</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
              <button
                onClick={() => onNavigate('materials')}
                className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 text-xs font-semibold text-slate-700 border border-slate-200/60 transition flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-indigo-600" />
                  <span>{t.dashboard.uploadMaterial}</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
            </div>
          </div>

          {/* System Notice */}
          <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-5 text-amber-900 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-800">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              <span>Center Official Notice</span>
            </div>
            <p className="text-xs text-amber-800/90 leading-relaxed">
              {t.dashboard.systemNotice}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
