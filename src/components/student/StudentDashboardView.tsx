import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Flame,
  GraduationCap,
  Heart,
  MessageSquare,
  PlayCircle,
  Sparkles,
  Star,
  Trophy,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  Timer,
  AlertCircle,
  X,
  Send,
  Download,
} from 'lucide-react';
import type { ClassItem, HomeworkSubmissionItem, StudentProfile, MaterialItem, User } from '../../types';

interface StudentDashboardViewProps {
  currentUser?: User | null;
  classes: ClassItem[];
  submissions: HomeworkSubmissionItem[];
  materials?: MaterialItem[];
  onNavigate: (module: string) => void;
}

export const StudentDashboardView: React.FC<StudentDashboardViewProps> = ({
  currentUser,
  classes,
  submissions,
  materials = [],
  onNavigate,
}) => {
  const [isInboxOpen, setIsInboxOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<string | null>(null);

  const studentDisplayName = currentUser
    ? (currentUser.firstName || currentUser.lastName || 'Xiaobai')
    : 'Xiaobai';

  // Today's date display formatted (e.g. THURSDAY • 24 SEPTEMBER or local date)
  const today = new Date();
  const dayNames = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  const monthNames = [
    'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
    'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER',
  ];
  const formattedToday = `${dayNames[today.getDay()]} • ${today.getDate()} ${monthNames[today.getMonth()]}`;

  // Priority classes (first available enrolled class)
  const nextClass = classes[0] || null;
  const todayClasses = classes.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* ========================================================
          1. TOP WELCOME HERO BANNER (SimTrain Eco Style with DLC Navy & Gold)
          ======================================================== */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f2b5c] via-[#163b7c] to-[#1e40af] text-white p-6 sm:p-8 shadow-xl border border-blue-900/40">
        {/* Ambient Gold & Blue Glows */}
        <div className="absolute top-0 right-1/4 w-80 h-80 bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -right-10 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Text Area */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-black tracking-widest uppercase text-amber-300 bg-amber-400/15 border border-amber-400/30 px-3 py-1 rounded-full">
                {formattedToday}
              </span>
              <span className="text-[11px] font-bold text-blue-200 bg-white/10 px-2.5 py-1 rounded-full border border-white/15 flex items-center gap-1.5">
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                <span>Learn • Grow • Achieve ⭐</span>
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white leading-tight">
              Good morning, {studentDisplayName} ...
            </h1>

            <p className="text-blue-100 text-sm sm:text-base font-medium flex items-center gap-2">
              <span>Let's finish strong today. You've got this!</span>
              <span className="text-amber-300">⭐</span>
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigate('homework')}
                className="px-5 py-2.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-black text-xs rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <FileText className="w-4 h-4 text-slate-950" />
                <span>Submit Today's Homework</span>
              </button>

              <button
                onClick={() => onNavigate('classes')}
                className="px-4 py-2.5 bg-white/15 hover:bg-white/25 text-white font-bold text-xs rounded-xl border border-white/20 transition flex items-center gap-2 cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-amber-300" />
                <span>My Active Classes</span>
              </button>
            </div>
          </div>

          {/* Right Area: 3D Illustration & Floating Motivation Quote Card */}
          <div className="lg:col-span-5 flex flex-col sm:flex-row items-center justify-end gap-4">
            {/* 3D Student Claymation Graphic */}
            <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-2xl overflow-hidden shadow-2xl border-2 border-white/20 bg-blue-950/40 flex-shrink-0 relative group">
              <img
                src="/student_banner.jpg"
                alt="Student Studying 3D Graphic"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f2b5c]/60 via-transparent to-transparent pointer-events-none" />
            </div>

            {/* Floating Motivational Quote Card */}
            <div className="bg-white/95 backdrop-blur-md text-slate-900 rounded-2xl p-4 shadow-xl border border-white/40 max-w-xs space-y-2 relative">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 uppercase tracking-wide">
                  Daily Motivation
                </span>
                <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
              </div>
              <p className="text-xs text-slate-700 italic font-medium leading-relaxed">
                "Progress begins with one brave attempt. Keep going—you are making progress."
              </p>
              <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[10px] text-slate-500">
                <span className="flex items-center gap-1 font-semibold text-[#0f2b5c]">
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  Dream Learning Centre
                </span>
                <span className="text-amber-600 font-bold">🌱 +5 XP</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================
          2. FOUR QUICK ACTION / STATUS CARDS ROW
          ======================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Homework to do */}
        <div
          onClick={() => onNavigate('homework')}
          className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 hover:shadow-md hover:border-amber-400 transition cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-start gap-3">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl group-hover:bg-amber-100 transition">
              <FileText className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800">Homework to do</h4>
              <p className="text-[11px] text-slate-500 font-medium">1 item to finish</p>
            </div>
          </div>
          <div className="mt-4 pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-amber-700 group-hover:text-amber-800">
            <span>1 Task</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Card 2: Replays to finish */}
        <div
          onClick={() => onNavigate('replays')}
          className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 hover:shadow-md hover:border-blue-400 transition cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-start gap-3">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-100 transition">
              <PlayCircle className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800">Replays to finish</h4>
              <p className="text-[11px] text-slate-500 font-medium">1 lesson to watch</p>
            </div>
          </div>
          <div className="mt-4 pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#0f2b5c] group-hover:text-blue-700">
            <span>1 Replay</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Card 3: Materials unread */}
        <div
          onClick={() => onNavigate('materials')}
          className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 hover:shadow-md hover:border-emerald-400 transition cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-start gap-3">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl group-hover:bg-emerald-100 transition">
              <BookOpen className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800">Materials unread</h4>
              <p className="text-[11px] text-slate-500 font-medium">{materials.length || 1} new file</p>
            </div>
          </div>
          <div className="mt-4 pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-700 group-hover:text-emerald-800">
            <span>{materials.length || 1} File</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Card 4: Messages new */}
        <div
          onClick={() => setIsInboxOpen(true)}
          className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 hover:shadow-md hover:border-purple-400 transition cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-start gap-3">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-xl group-hover:bg-purple-100 transition">
              <MessageSquare className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800">Messages & Notice</h4>
              <p className="text-[11px] text-slate-500 font-medium">All caught up</p>
            </div>
          </div>
          <div className="mt-4 pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-purple-700 group-hover:text-purple-800">
            <span>Open Inbox</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>

      {/* ========================================================
          3. MAIN SECTION: TWO-COLUMN LAYOUT (LEFT 60%, RIGHT 40%)
          ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* ----------------- LEFT COLUMN (7 COLS) ----------------- */}
        <div className="lg:col-span-7 space-y-6">
          {/* Today's Priorities */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <span>Today's Priorities</span>
                  <span className="text-[10px] font-black uppercase tracking-wider bg-rose-50 text-rose-600 border border-rose-200 px-2 py-0.5 rounded-full">
                    1 High Priority
                  </span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Focus on what matters most right now.</p>
              </div>
            </div>

            {!nextClass ? (
              <div className="rounded-2xl p-6 border border-slate-200 bg-slate-50 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto font-bold">
                  <Clock className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-800">No Classes Scheduled Today</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  You are not currently enrolled in any classes. DLC Administration is preparing your class schedule.
                </p>
                <button
                  onClick={() => onNavigate('classes')}
                  className="px-4 py-2 bg-[#0f2b5c] text-white text-xs font-bold rounded-xl shadow-sm transition hover:bg-blue-900 cursor-pointer"
                >
                  View Enrolment Status
                </button>
              </div>
            ) : (
              <>
                {/* Featured Next Class Card */}
                <div className="rounded-2xl p-4 sm:p-5 border-2 border-indigo-200 bg-gradient-to-r from-blue-50/60 via-indigo-50/30 to-amber-50/40 relative overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-black uppercase tracking-wider bg-[#0f2b5c] text-white px-2 py-0.5 rounded-md">
                      NEXT CLASS
                    </span>
                    <span className="text-xs font-bold text-amber-700 bg-amber-100/70 px-2 py-0.5 rounded-full">
                      🍉 Starts Soon
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h4 className="text-base font-black text-slate-900">
                        {nextClass.name}
                      </h4>
                      <div className="text-xs text-slate-600 flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-blue-600" />
                        <span>{nextClass.startTime} - {nextClass.endTime}</span>
                        <span>• {nextClass.classroom}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => onNavigate('classes')}
                      className="px-4 py-2 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer active:scale-95"
                    >
                      <span>Open class</span>
                      <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                    </button>
                  </div>
                </div>

                {/* Sub-classes List */}
                <div className="space-y-2.5 pt-2">
                  {todayClasses.map((cls) => (
                    <div
                      key={cls.id}
                      className="p-3.5 rounded-xl border border-slate-200/70 hover:border-blue-300 hover:bg-slate-50/70 transition flex items-center justify-between gap-3 group"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-2.5 h-8 rounded-full flex-shrink-0"
                          style={{ backgroundColor: cls.colorCode || '#3B82F6' }}
                        />
                        <div>
                          <div className="text-xs font-bold text-slate-900 group-hover:text-blue-700 transition">
                            {cls.name}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {cls.classroom} • {cls.startTime} - {cls.endTime}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => onNavigate('classes')}
                        className="px-3 py-1 bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-xs font-bold rounded-lg transition cursor-pointer"
                      >
                        Open
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Side-by-side Motivational Sticky Note & Pomodoro Tip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Yellow Post-it Sticky Note */}
            <div className="bg-amber-100 text-amber-950 rounded-2xl p-5 shadow-sm border border-amber-200 rotate-[-1deg] hover:rotate-0 transition-transform relative flex flex-col justify-between min-h-[140px]">
              <div className="flex items-center justify-between text-amber-700">
                <span className="text-[10px] font-black uppercase tracking-wider">Note to Self</span>
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              </div>

              <div className="text-center py-2">
                <p className="font-extrabold text-base text-amber-900 font-sans leading-tight">
                  "Focus now, celebrate later." ⭐
                </p>
              </div>

              <div className="flex items-center justify-between text-[10px] text-amber-700 pt-1 border-t border-amber-200/60 font-semibold">
                <span>Dream Learning Centre</span>
                <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
              </div>
            </div>

            {/* Pomodoro Study Tip Card */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/80 flex flex-col justify-between min-h-[140px]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Timer className="w-4 h-4 text-rose-500" />
                  <span>Study Tip</span>
                </span>
                <span className="text-xs">🍅</span>
              </div>

              <p className="text-xs text-slate-600 font-medium leading-relaxed my-2">
                Focus with high energy for <strong>25 minutes</strong>, then reward yourself with a <strong>5-minute restful break</strong>.
              </p>

              <div className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200">
                ⚡ Proven to double memory retention!
              </div>
            </div>
          </div>
        </div>

        {/* ----------------- RIGHT COLUMN (5 COLS) ----------------- */}
        <div className="lg:col-span-5 space-y-6">
          {/* This Week's Progress Card */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span>This Week's Progress</span>
              </h3>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                Week 4
              </span>
            </div>

            <div className="space-y-3.5 text-xs">
              {/* Classes Progress */}
              <div>
                <div className="flex items-center justify-between font-bold text-slate-700 mb-1">
                  <span>Classes Attended</span>
                  <span className="font-mono text-slate-900">4 / 5</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-[#0f2b5c] h-2.5 rounded-full w-4/5" />
                </div>
              </div>

              {/* Assignments Progress */}
              <div>
                <div className="flex items-center justify-between font-bold text-slate-700 mb-1">
                  <span>Assignments Submitted</span>
                  <span className="font-mono text-slate-900">1 / 2</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-amber-400 h-2.5 rounded-full w-1/2" />
                </div>
              </div>

              {/* Study Time */}
              <div>
                <div className="flex items-center justify-between font-bold text-slate-700 mb-1">
                  <span>Study Time</span>
                  <span className="font-mono text-slate-900">8.5 / 12 hrs</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-emerald-500 h-2.5 rounded-full w-3/4" />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 text-center">
              <p className="text-xs font-bold text-slate-800 flex items-center justify-center gap-1.5">
                <span>You're doing great, {studentDisplayName}!</span>
                <span className="text-amber-500">🌟</span>
              </p>
              <span className="text-[10px] text-slate-400 block mt-0.5">Keep your 3-day learning streak going</span>
            </div>
          </div>

          {/* Today's Schedule Card with Vertical Timeline */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span>Today's Schedule</span>
              </h3>
              <button
                onClick={() => onNavigate('calendar')}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
              >
                <span>View full</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Timeline */}
            <div className="space-y-4 relative pl-4 border-l-2 border-blue-100">
              {todayClasses.map((cls, idx) => (
                <div key={cls.id} className="relative group">
                  {/* Dot */}
                  <div
                    className="absolute -left-[21px] top-1 w-3 h-3 rounded-full border-2 border-white shadow-2xs"
                    style={{ backgroundColor: cls.colorCode || '#3B82F6' }}
                  />

                  <div className="space-y-0.5">
                    <span className="text-[10px] font-black text-slate-400 font-mono block">
                      {cls.startTime}
                    </span>
                    <h5 className="text-xs font-bold text-slate-900 group-hover:text-blue-700 transition">
                      {cls.name}
                    </h5>
                    <div className="text-[10px] text-slate-500">
                      {cls.classroom} • {cls.tutorName}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================
          INBOX / NOTICES POPUP MODAL
          ======================================================== */}
      {isInboxOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm p-4 flex items-center justify-center animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in zoom-in-95">
            <div className="bg-[#0f2b5c] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-amber-400" />
                <h3 className="font-bold text-sm">Student Inbox & Notices (收件箱)</h3>
              </div>
              <button
                onClick={() => setIsInboxOpen(false)}
                className="p-1 text-white/80 hover:text-white rounded-lg hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto text-xs">
              <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/50 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-[#0f2b5c]">Teacher Cindy Wong (黄老师)</span>
                  <span className="text-[10px] text-slate-400">Today, 8:30 AM</span>
                </div>
                <p className="text-slate-700">
                  Reminder: Please bring your SJKC Unit 4 Exercise Book for today's 9:00 AM class in Room Confucius!
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-900">Dream Learning Centre Admin</span>
                  <span className="text-[10px] text-slate-400">Yesterday</span>
                </div>
                <p className="text-slate-700">
                  New official courseware slides have been uploaded under your Materials module. Read-only downloads available!
                </p>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setIsInboxOpen(false)}
                className="px-4 py-2 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold rounded-xl text-xs transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
