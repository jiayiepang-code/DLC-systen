import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  User,
  Users,
  ChevronLeft,
  ChevronRight,
  Filter,
  Plus,
  RefreshCw,
  School,
  CheckCircle2,
  Sparkles,
  BookOpen,
  KeyRound,
  Sun,
  GraduationCap,
  Mail,
  Phone,
  Info,
  X,
  ExternalLink,
} from 'lucide-react';
import type { ClassItem, StudentProfile } from '../../types';
import { TeacherCredentialsModal } from '../admin/TeacherCredentialsModal';

interface TeacherScheduleMatrixViewProps {
  classes: ClassItem[];
  students?: StudentProfile[];
  onSelectClass?: (cls: ClassItem) => void;
  onAddClass?: () => void;
  onTakeAttendance?: (classId: string) => void;
}

export interface DLCTeacherInfo {
  id: string;
  name: string;
  role: string;
  roleZh: string;
  mode: 'Physical' | 'Online';
  email: string;
  phone: string;
  specialty: string;
  classroom: string;
  avatar: string;
  badgeClass: string;
}

// Strictly 2 Available Teachers in DLC: Chloe (Physical) and Olivia (Online)
export const DLC_TEACHERS: DLCTeacherInfo[] = [
  {
    id: 't-chloe',
    name: 'Teacher Chloe',
    role: 'Physical Class Teacher',
    roleZh: '实体补习老师',
    mode: 'Physical',
    email: 'chloe@dlc.edu.my',
    phone: '+60 12-888 3321',
    specialty: 'Primary SJKC / SK & Form 3 • Physical Tuition (BC, BM, BI, Maths, Science)',
    classroom: 'DLC Main Classroom & Studios',
    avatar: '/logo.jpeg',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  {
    id: 't-olivia',
    name: 'Teacher Olivia',
    role: 'Online Class Teacher',
    roleZh: '网课补习老师',
    mode: 'Online',
    email: 'olivia@dlc.edu.my',
    phone: '+60 16-999 5543',
    specialty: 'Interactive Live Tuition • Digital LMS, Online Textbook & Live Coaching',
    classroom: 'VooV Meeting (腾讯会议)',
    avatar: '/logo.jpeg',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
];

const TIME_ROWS = [
  'all-day',
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
];

export const TeacherScheduleMatrixView: React.FC<TeacherScheduleMatrixViewProps> = ({
  classes,
  students = [],
  onSelectClass,
  onAddClass,
  onTakeAttendance,
}) => {
  // Teacher View: 'ALL' or individual teacher ('t-chloe' | 't-olivia')
  const [teacherFilter, setTeacherFilter] = useState<'ALL' | 't-chloe' | 't-olivia'>('ALL');
  const [isCalendarCollapsed, setIsCalendarCollapsed] = useState(false);
  const [leftTab, setLeftTab] = useState<'calendar' | 'holidays'>('calendar');

  // Real Current Date
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [calendarMonth, setCalendarMonth] = useState<Date>(() => new Date());
  const [searchFilter, setSearchFilter] = useState('');
  const [isCredentialsModalOpen, setIsCredentialsModalOpen] = useState(false);
  const [viewingTeacherDetail, setViewingTeacherDetail] = useState<DLCTeacherInfo | null>(null);

  // Days of month generator
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const days: { date: Date; isCurrentMonth: boolean }[] = [];

    // Pad leading days from previous month
    const startDayOfWeek = firstDay.getDay(); // 0 is Sun
    for (let i = startDayOfWeek; i > 0; i--) {
      days.push({
        date: new Date(year, month, 1 - i),
        isCurrentMonth: false,
      });
    }

    // Days of current month
    for (let d = 1; d <= lastDay.getDate(); d++) {
      days.push({
        date: new Date(year, month, d),
        isCurrentMonth: true,
      });
    }

    // Pad trailing days
    const totalSlots = Math.ceil(days.length / 7) * 7;
    const remaining = totalSlots - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false,
      });
    }

    return days;
  };

  const monthDays = getDaysInMonth(calendarMonth);

  // Selected Day info
  const selectedDayOfWeek = selectedDate.getDay() === 0 ? 7 : selectedDate.getDay(); // 1=Mon .. 7=Sun
  const formattedSelectedDate = `${String(selectedDate.getDate()).padStart(2, '0')}/${String(
    selectedDate.getMonth() + 1
  ).padStart(2, '0')}/${selectedDate.getFullYear()}`;

  // Month title format
  const monthTitle = calendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Density count for each day (classes running on that day of week)
  const getDayClassCount = (date: Date) => {
    const dow = date.getDay() === 0 ? 7 : date.getDay();
    return classes.filter((c) => c.dayOfWeek === dow).length;
  };

  // Filter teacher list according to teacherFilter selection
  const displayedTeachers = DLC_TEACHERS.filter(
    (t) => teacherFilter === 'ALL' || t.id === teacherFilter
  );

  // Compute day classes and total classes for each displayed teacher
  const teacherList = displayedTeachers.map((t) => {
    const dayClasses = classes.filter((c) => {
      if (c.dayOfWeek !== selectedDayOfWeek) return false;
      const isChloe = t.id === 't-chloe';
      const isOlivia = t.id === 't-olivia';

      // Check tutorId or tutorName
      if (c.tutorId === t.id) return true;
      if (c.tutorName?.toLowerCase().includes(isChloe ? 'chloe' : 'olivia')) return true;

      // Physical classes fall back to Chloe, Online classes to Olivia
      const isOnlineClass = c.classroom?.toLowerCase().includes('online') || c.classroom?.toLowerCase().includes('zoom') || c.name?.toLowerCase().includes('online');
      if (isOlivia && isOnlineClass) return true;
      if (isChloe && !isOnlineClass) return true;

      return false;
    });

    const weeklyClasses = classes.filter((c) => {
      const isChloe = t.id === 't-chloe';
      const isOlivia = t.id === 't-olivia';
      if (c.tutorId === t.id) return true;
      if (c.tutorName?.toLowerCase().includes(isChloe ? 'chloe' : 'olivia')) return true;
      const isOnlineClass = c.classroom?.toLowerCase().includes('online') || c.classroom?.toLowerCase().includes('zoom') || c.name?.toLowerCase().includes('online');
      if (isOlivia && isOnlineClass) return true;
      if (isChloe && !isOnlineClass) return true;
      return false;
    });

    return {
      ...t,
      dayClasses,
      totalClasses: dayClasses.length,
      weeklyTotal: weeklyClasses.length,
    };
  });

  const handleResetToToday = () => {
    const today = new Date();
    setSelectedDate(today);
    setCalendarMonth(new Date(today.getFullYear(), today.getMonth(), 1));
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col min-h-[780px]">
      {/* Top Main Navigation Bar */}
      <div className="p-4 md:p-5 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {/* Refresh to Today button */}
          <button
            onClick={handleResetToToday}
            title="Reset to today (今天)"
            className="w-9 h-9 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 flex items-center justify-center transition shadow-2xs cursor-pointer active:scale-95"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Teacher Selection Filter (No Room View, strictly Teacher Focus) */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setTeacherFilter('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                teacherFilter === 'ALL'
                  ? 'bg-[#0f2b5c] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>All Teachers</span>
            </button>
            <button
              onClick={() => setTeacherFilter('t-chloe')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                teacherFilter === 't-chloe'
                  ? 'bg-[#0f2b5c] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Chloe (Physical)</span>
            </button>
            <button
              onClick={() => setTeacherFilter('t-olivia')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                teacherFilter === 't-olivia'
                  ? 'bg-[#0f2b5c] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Olivia (Online)</span>
            </button>
          </div>
        </div>

        {/* Center: Selected Date Display */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-black text-slate-800 bg-slate-100 px-3.5 py-1.5 rounded-xl border border-slate-200/60 tracking-wider flex items-center gap-1.5">
            <CalendarIcon className="w-3.5 h-3.5 text-slate-500" />
            <span>{formattedSelectedDate}</span>
          </span>
          <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg">
            {selectedDate.toLocaleDateString('en-US', { weekday: 'long' })}
          </span>
        </div>

        {/* Right Action Buttons: Filter & Teacher Credentials & + Add Class */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Filter class..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white outline-none focus:ring-2 focus:ring-blue-500 w-36 sm:w-44"
            />
          </div>

          {/* Pre-set Teacher Credentials Button for Admin */}
          <button
            onClick={() => setIsCredentialsModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100/80 text-amber-900 border border-amber-200 text-xs font-bold transition shadow-2xs cursor-pointer active:scale-95"
            title="View & Pre-Set Teacher Login Credentials"
          >
            <KeyRound className="w-3.5 h-3.5 text-amber-600" />
            <span className="hidden sm:inline">Teacher Credentials</span>
          </button>

          {onAddClass && (
            <button
              onClick={onAddClass}
              className="w-9 h-9 rounded-xl bg-[#0f2b5c] hover:bg-[#163b7c] text-white flex items-center justify-center transition shadow-xs cursor-pointer active:scale-95"
              title="Add New Class"
            >
              <Plus className="w-5 h-5 font-bold" />
            </button>
          )}
        </div>
      </div>

      {/* Timetable Slot Policy Bar */}
      <div className="bg-gradient-to-r from-blue-50/70 via-slate-50 to-amber-50/60 border-b border-slate-200/80 px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="font-extrabold text-slate-800">
            Center Timetable Schedule Policy:
          </span>
          <span className="text-slate-600">
            Weekday (Mon–Fri) is strictly <strong className="text-slate-900">Afternoon Only (1:00 PM – 5:00 PM)</strong>. Only Saturday has <strong className="text-slate-900">Morning Slots (9:00 AM – 11:00 AM)</strong>.
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 text-[11px] font-extrabold border border-amber-300/80 shadow-2xs flex items-center gap-1.5">
            <Sun className="w-3.5 h-3.5 text-amber-600" />
            <span>Saturday: 09:00 - 11:00 AM (Morning)</span>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-blue-100 text-blue-800 text-[11px] font-extrabold border border-blue-300/80 shadow-2xs flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-blue-600" />
            <span>Weekdays: 1:00 - 5:00 PM (Afternoon)</span>
          </span>
        </div>
      </div>

      {/* Teacher Profile Quick Card Banner (when filtered by individual teacher) */}
      {teacherFilter !== 'ALL' && (
        <div className="bg-slate-50/90 border-b border-slate-200 px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white border border-blue-200 p-1 shadow-xs overflow-hidden flex-shrink-0">
              <img src="/logo.jpeg" alt="Teacher" className="w-full h-full object-cover rounded-xl" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-slate-900 text-sm">
                  {teacherFilter === 't-chloe' ? 'Teacher Chloe' : 'Teacher Olivia'}
                </h3>
                <span
                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                    teacherFilter === 't-chloe'
                      ? 'bg-blue-100 text-blue-800 border-blue-300'
                      : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                  }`}
                >
                  {teacherFilter === 't-chloe' ? 'Physical Class Teacher • 实体补习老师' : 'Online Class Teacher • 网课补习老师'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {teacherFilter === 't-chloe'
                  ? 'DLC Main Classroom & Studios • Email: chloe@dlc.edu.my • Tel: +60 12-888 3321'
                  : 'VooV Meeting (腾讯会议) • ID: 454-099-4938 • Pwd: 816933 • Tel: +60 16-999 5543'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                setViewingTeacherDetail(
                  DLC_TEACHERS.find((t) => t.id === teacherFilter) || null
                )
              }
              className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold rounded-xl transition shadow-2xs flex items-center gap-1.5 cursor-pointer"
            >
              <Info className="w-3.5 h-3.5 text-blue-600" />
              <span>Personal Details (个人详情)</span>
            </button>
            <button
              onClick={() => setTeacherFilter('ALL')}
              className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold rounded-xl transition cursor-pointer"
            >
              Show All Teachers
            </button>
          </div>
        </div>
      )}

      {/* Main Content Layout: Mini Calendar on Left + Matrix on Right */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* ===================================================================== */}
        {/* LEFT COLUMN: MINI MONTH CALENDAR (COLLAPSIBLE WITH FAVICON)           */}
        {/* ===================================================================== */}
        {isCalendarCollapsed ? (
          <div className="w-14 flex-shrink-0 border-r border-slate-200 bg-slate-50/80 py-4 flex flex-col items-center justify-between transition-all duration-300">
            {/* Expand Button with Arrow */}
            <button
              onClick={() => setIsCalendarCollapsed(false)}
              className="w-9 h-9 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 text-slate-700 hover:text-blue-700 flex items-center justify-center transition shadow-2xs cursor-pointer active:scale-95"
              title="Expand Calendar (展开日历)"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* DLC Favicon Logo in collapsed sidebar */}
            <div
              onClick={() => setIsCalendarCollapsed(false)}
              className="w-10 h-10 rounded-xl bg-white border border-blue-200 shadow-2xs overflow-hidden p-0.5 cursor-pointer hover:scale-105 transition group"
              title="Click to expand calendar (点击展开日历)"
            >
              <img
                src="/logo.jpeg"
                alt="DLC Favicon"
                className="w-full h-full object-cover rounded-lg group-hover:scale-110 transition"
              />
            </div>

            {/* Date Pill indicator */}
            <div className="flex flex-col items-center gap-1">
              <span className="text-[10px] font-extrabold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                {selectedDate.getDate()}
              </span>
              <span className="text-[9px] font-bold text-slate-400 uppercase">
                {selectedDate.toLocaleDateString('en-US', { weekday: 'short' })}
              </span>
            </div>
          </div>
        ) : (
          <div className="w-full lg:w-72 flex-shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/60 p-4 space-y-4 flex flex-col justify-between transition-all duration-300">
            <div className="space-y-3">
              {/* Header with Sub Tabs and Collapse Arrow */}
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <div className="flex text-xs font-bold gap-3">
                  <button
                    onClick={() => setLeftTab('calendar')}
                    className={`pb-1 border-b-2 transition cursor-pointer ${
                      leftTab === 'calendar'
                        ? 'border-blue-600 text-blue-600'
                        : 'border-transparent text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    Calendar
                  </button>
                  <button
                    onClick={() => setLeftTab('holidays')}
                    className={`pb-1 border-b-2 transition cursor-pointer ${
                      leftTab === 'holidays'
                        ? 'border-blue-600 text-blue-600'
                        : 'border-transparent text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    Holidays
                  </button>
                </div>

                {/* Arrow to Collapse mini calendar */}
                <button
                  onClick={() => setIsCalendarCollapsed(true)}
                  className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition cursor-pointer"
                  title="Hide Calendar Sidebar (收起日历)"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>

              {leftTab === 'calendar' ? (
                <div className="space-y-3 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs">
                  {/* Month Selector */}
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <button
                      onClick={() =>
                        setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))
                      }
                      className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="font-extrabold">{monthTitle}</span>
                    <button
                      onClick={() =>
                        setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))
                      }
                      className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Day of Week Header */}
                  <div className="grid grid-cols-7 text-center text-[10px] font-bold text-slate-400">
                    <span>Su</span>
                    <span>Mo</span>
                    <span>Tu</span>
                    <span>We</span>
                    <span>Th</span>
                    <span>Fr</span>
                    <span>Sa</span>
                  </div>

                  {/* Days Grid */}
                  <div className="grid grid-cols-7 gap-1 text-center text-xs">
                    {monthDays.map((d, idx) => {
                      const isSelected =
                        d.date.toDateString() === selectedDate.toDateString();
                      const isToday =
                        d.date.toDateString() === new Date().toDateString();
                      const count = getDayClassCount(d.date);

                      return (
                        <button
                          key={idx}
                          onClick={() => setSelectedDate(d.date)}
                          className={`h-9 rounded-xl flex flex-col items-center justify-center transition relative cursor-pointer ${
                            isSelected
                              ? 'bg-blue-600 text-white font-black shadow-xs ring-2 ring-blue-400/40'
                              : isToday
                              ? 'bg-blue-50 text-blue-700 font-extrabold border border-blue-300'
                              : d.isCurrentMonth
                              ? 'hover:bg-slate-100 text-slate-700 font-semibold'
                              : 'text-slate-300'
                          }`}
                        >
                          <span className="text-[11px] leading-none">{d.date.getDate()}</span>
                          {count > 0 && d.isCurrentMonth && (
                            <span
                              className={`text-[8px] font-bold px-1 rounded-full leading-tight mt-0.5 ${
                                isSelected
                                  ? 'bg-white text-blue-700'
                                  : 'bg-blue-100 text-blue-700'
                              }`}
                            >
                              {count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Bottom Today Button */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <button
                      onClick={handleResetToToday}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] rounded-lg shadow-2xs transition cursor-pointer"
                    >
                      Today (今天)
                    </button>
                    <span className="text-[10px] font-semibold text-slate-400">
                      {classes.length} Total Records
                    </span>
                  </div>
                </div>
              ) : (
                <div className="bg-white p-3 rounded-2xl border border-slate-200/80 space-y-2 text-xs">
                  <div className="font-extrabold text-slate-900 border-b border-slate-100 pb-1.5">
                    Term Holidays 2026
                  </div>
                  <div className="space-y-1.5 text-slate-600">
                    <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
                      <strong className="block text-[11px]">Deepavali Holiday</strong>
                      <span className="text-[10px] text-amber-700">Oct 20 - Oct 23, 2026</span>
                    </div>
                    <div className="p-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-900">
                      <strong className="block text-[11px]">Mid-Term Revision Week</strong>
                      <span className="text-[10px] text-blue-700">Nov 14 - Nov 20, 2026</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="text-[11px] text-slate-400 text-center">
              Dream Learning Center Timetable
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* RIGHT COLUMN: MATRIX CALENDAR (TEACHER SCHEDULES)                     */}
        {/* ===================================================================== */}
        <div className="flex-1 overflow-x-auto overflow-y-auto max-h-[750px]">
          <table className="w-full border-collapse min-w-[700px]">
            {/* Header Columns for Teachers */}
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 sticky top-0 z-20">
                <th className="w-20 p-3 text-center text-xs font-bold text-slate-400 border-r border-slate-200 bg-slate-50">
                  Time
                </th>

                {teacherList.map((t) => (
                  <th
                    key={t.id}
                    className="p-3 text-center border-r border-slate-200 min-w-[240px]"
                  >
                    <div className="space-y-2 flex flex-col items-center">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black text-slate-900 block truncate">
                          {t.name}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${t.badgeClass}`}
                        >
                          {t.mode}
                        </span>
                      </div>

                      {/* Center Favicon / Brand Logo */}
                      <div
                        onClick={() => setViewingTeacherDetail(t)}
                        className="w-10 h-10 rounded-xl bg-white border border-blue-200/90 flex items-center justify-center shadow-2xs overflow-hidden p-0.5 cursor-pointer hover:scale-105 transition group"
                        title="View Teacher Profile & Details"
                      >
                        <img
                          src={t.avatar}
                          alt={t.name}
                          className="w-full h-full object-cover rounded-lg group-hover:scale-110 transition"
                        />
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                          Today: {t.totalClasses} Class{t.totalClasses === 1 ? '' : 'es'}
                        </span>
                        <button
                          onClick={() => setViewingTeacherDetail(t)}
                          className="text-[10px] font-bold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer flex items-center gap-0.5"
                        >
                          <Info className="w-3 h-3" />
                          <span>Details</span>
                        </button>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            {/* Matrix Time Rows */}
            <tbody className="divide-y divide-slate-100 text-xs">
              {TIME_ROWS.map((timeLabel) => (
                <tr key={timeLabel} className="min-h-[56px] hover:bg-slate-50/40 transition">
                  {/* Time label on left */}
                  <td className="p-2.5 text-center font-mono font-bold text-slate-400 border-r border-slate-200 bg-slate-50/50 sticky left-0 z-10 whitespace-nowrap">
                    {timeLabel}
                  </td>

                  {/* Teacher Columns */}
                  {teacherList.map((t) => {
                    const cellClasses = t.dayClasses.filter((c) => {
                      if (timeLabel === 'all-day') return false;
                      const hourPrefix = timeLabel.split(':')[0];
                      const classHour = c.startTime.split(':')[0];
                      return (
                        classHour === hourPrefix &&
                        (!searchFilter ||
                          c.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
                          c.subject.toLowerCase().includes(searchFilter.toLowerCase()))
                      );
                    });

                    return (
                      <td
                        key={t.id}
                        className="p-1.5 border-r border-slate-200 align-top min-w-[240px] relative"
                      >
                        {cellClasses.map((cls) => (
                          <div
                            key={cls.id}
                            onClick={() => onSelectClass && onSelectClass(cls)}
                            className="p-2.5 rounded-xl text-slate-900 font-bold border border-blue-200/90 bg-blue-50/70 hover:bg-blue-100/90 hover:border-blue-300 shadow-2xs transition cursor-pointer space-y-1 mb-1 group"
                          >
                            <div className="flex items-center justify-between text-[10px]">
                              <span className="font-mono text-blue-700 font-extrabold">
                                #{cls.code}
                              </span>
                              <span className="text-[9px] text-slate-500 font-medium">
                                {cls.startTime} - {cls.endTime}
                              </span>
                            </div>
                            <div className="text-xs font-black truncate text-slate-900 group-hover:text-blue-700">
                              {cls.name}
                            </div>
                            <div className="text-[10px] text-slate-500 flex items-center justify-between font-normal">
                              <span className="truncate">{cls.classroom}</span>
                              {onTakeAttendance && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onTakeAttendance(cls.id);
                                  }}
                                  className="text-[9px] font-bold text-blue-600 hover:underline"
                                >
                                  Attendance
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Teacher Personal Details Modal */}
      {viewingTeacherDetail && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 space-y-5">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-white border border-blue-200 p-1 shadow-xs overflow-hidden flex-shrink-0">
                  <img src={viewingTeacherDetail.avatar} alt={viewingTeacherDetail.name} className="w-full h-full object-cover rounded-xl" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-black text-slate-900">{viewingTeacherDetail.name}</h2>
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${viewingTeacherDetail.badgeClass}`}>
                      {viewingTeacherDetail.mode} Class Teacher
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{viewingTeacherDetail.roleZh}</p>
                </div>
              </div>
              <button
                onClick={() => setViewingTeacherDetail(null)}
                className="p-1 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 space-y-2">
                <div className="flex items-center gap-2 text-slate-700">
                  <Mail className="w-4 h-4 text-blue-600 flex-shrink-0" />
                  <span><strong>Email:</strong> {viewingTeacherDetail.email}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Phone className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span><strong>Phone:</strong> {viewingTeacherDetail.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <School className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <span><strong>Teaching Venue:</strong> {viewingTeacherDetail.classroom}</span>
                </div>
                {viewingTeacherDetail.id === 't-olivia' && (
                  <div className="pt-2 border-t border-slate-200 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-blue-900">VooV Meeting (腾讯会议):</span>
                      <a
                        href="https://voovmeeting.com/p/4540994938"
                        target="_blank"
                        rel="noreferrer"
                        className="px-2 py-0.5 rounded bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px]"
                      >
                        Join Meeting
                      </a>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                      <div className="bg-white p-1 rounded border border-slate-200">
                        <span>ID: </span><strong>454-099-4938</strong>
                      </div>
                      <div className="bg-white p-1 rounded border border-slate-200">
                        <span>Pwd: </span><strong>816933</strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-blue-50/70 p-3.5 rounded-2xl border border-blue-200/80 space-y-1.5">
                <div className="font-extrabold text-blue-900">Teaching Scope & Curriculum</div>
                <p className="text-slate-600 leading-relaxed">{viewingTeacherDetail.specialty}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Classes Today</div>
                  <div className="text-lg font-black text-slate-900 mt-0.5">
                    {classes.filter((c) => c.dayOfWeek === selectedDayOfWeek && (c.tutorId === viewingTeacherDetail.id || (viewingTeacherDetail.id === 't-chloe' ? !c.classroom.includes('Online') : c.classroom.includes('Online')))).length}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Weekly Classes</div>
                  <div className="text-lg font-black text-slate-900 mt-0.5">
                    {classes.filter((c) => (c.tutorId === viewingTeacherDetail.id || (viewingTeacherDetail.id === 't-chloe' ? !c.classroom.includes('Online') : c.classroom.includes('Online')))).length}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => {
                  setTeacherFilter(viewingTeacherDetail.id as any);
                  setViewingTeacherDetail(null);
                }}
                className="px-4 py-2 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer"
              >
                View Teacher's Full Schedule (查看专属课表)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Teacher Credentials Modal */}
      <TeacherCredentialsModal
        isOpen={isCredentialsModalOpen}
        onClose={() => setIsCredentialsModalOpen(false)}
      />
    </div>
  );
};
