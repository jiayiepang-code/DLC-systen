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

const PRESET_TEACHERS = [
  { id: 't-cindy', name: 'Teacher Cindy Wong (黄老师)', subject: 'BC / Primary', avatarColor: 'from-blue-600 to-indigo-700' },
  { id: 't-farah', name: 'Cikgu Farah Nadia', subject: 'BM / SPM', avatarColor: 'from-emerald-600 to-teal-700' },
  { id: 't-lily', name: 'Teacher Lily Ong (王老师)', subject: 'Maths / SJKC', avatarColor: 'from-amber-500 to-orange-600' },
  { id: 't-jennifer', name: 'Teacher Jennifer Smith', subject: 'English (BI)', avatarColor: 'from-purple-600 to-indigo-600' },
  { id: 't-david', name: 'Mr. David Tan (陈老师)', subject: 'Science / Experiments', avatarColor: 'from-cyan-600 to-blue-600' },
  { id: 't-syafiq', name: 'Sir Syafiq', subject: 'Chemistry / Add Maths', avatarColor: 'from-rose-500 to-pink-600' },
  { id: 't-nabila', name: 'Ms Nabila', subject: 'Biology / Science', avatarColor: 'from-teal-600 to-emerald-700' },
  { id: 't-haziq', name: 'Haziq Zikri Bin Zainal', subject: 'Sejarah / BM', avatarColor: 'from-violet-600 to-purple-800' },
];

const PRESET_ROOMS = [
  'Room Confucius (A-101)',
  'Room Hang Tuah (A-102)',
  'Room Shakespeare (B-201)',
  'Room Newton (A-101)',
  'Room Edison (Lab-2)',
  'Room Apollo (A-201)',
  'Room Galileo (B-102)',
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
  const [matrixMode, setMatrixMode] = useState<'teacher' | 'room'>('teacher');
  const [leftTab, setLeftTab] = useState<'calendar' | 'holidays'>('calendar');
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date(2026, 9, 12)); // Oct 12, 2026 default
  const [calendarMonth, setCalendarMonth] = useState<Date>(() => new Date(2026, 9, 1));
  const [searchFilter, setSearchFilter] = useState('');
  const [isCredentialsModalOpen, setIsCredentialsModalOpen] = useState(false);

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

  // Unique list of teachers from classes + presets
  const teacherList = PRESET_TEACHERS.map((pt) => {
    const matchingClasses = classes.filter((c) => {
      if (c.dayOfWeek !== selectedDayOfWeek) return false;
      if (c.tutorId && c.tutorId === pt.id) return true;
      // Extract key name components (e.g. "Cindy", "Farah", "Lily", "Jennifer", "David", "Syafiq", "Nabila", "Haziq")
      const keyToken = pt.id.replace('t-', '').toLowerCase();
      const tutorLower = (c.tutorName || '').toLowerCase();
      return (
        tutorLower.includes(keyToken) ||
        tutorLower.includes(pt.name.toLowerCase()) ||
        pt.name.toLowerCase().includes(tutorLower)
      );
    });
    return {
      ...pt,
      dayClasses: matchingClasses,
      totalClasses: matchingClasses.length,
    };
  });

  // Room list
  const roomList = PRESET_ROOMS.map((rm) => {
    const matchingClasses = classes.filter(
      (c) => c.classroom.includes(rm.split(' ')[0]) && c.dayOfWeek === selectedDayOfWeek
    );
    return {
      name: rm,
      dayClasses: matchingClasses,
      totalClasses: matchingClasses.length,
    };
  });

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col min-h-[780px]">
      {/* Top Main Navigation Bar */}
      <div className="p-4 md:p-5 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {/* Refresh button */}
          <button
            onClick={() => setSelectedDate(new Date(2026, 9, 12))}
            title="Reset to today"
            className="w-9 h-9 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 flex items-center justify-center transition shadow-2xs cursor-pointer active:scale-95"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Teacher / Room Toggle Pill Buttons */}
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/60">
            <button
              onClick={() => setMatrixMode('teacher')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                matrixMode === 'teacher'
                  ? 'bg-[#0f2b5c] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Teacher</span>
            </button>
            <button
              onClick={() => setMatrixMode('room')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                matrixMode === 'room'
                  ? 'bg-[#0f2b5c] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <School className="w-3.5 h-3.5" />
              <span>Room</span>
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

        {/* Right Action Buttons: Filter & + Add Class */}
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

      {/* Main Content Layout: Mini Calendar on Left + Matrix on Right */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* ===================================================================== */}
        {/* LEFT COLUMN: MINI MONTH CALENDAR                                      */}
        {/* ===================================================================== */}
        <div className="w-full lg:w-72 flex-shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/60 p-4 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            {/* Calendar / Holidays Sub Tabs */}
            <div className="flex border-b border-slate-200 text-xs font-bold">
              <button
                onClick={() => setLeftTab('calendar')}
                className={`pb-2 px-3 border-b-2 transition cursor-pointer ${
                  leftTab === 'calendar'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-400 hover:text-slate-700'
                }`}
              >
                Calendar
              </button>
              <button
                onClick={() => setLeftTab('holidays')}
                className={`pb-2 px-3 border-b-2 transition cursor-pointer ${
                  leftTab === 'holidays'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-400 hover:text-slate-700'
                }`}
              >
                Holidays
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
                    const count = getDayClassCount(d.date);

                    return (
                      <button
                        key={idx}
                        onClick={() => setSelectedDate(d.date)}
                        className={`h-9 rounded-xl flex flex-col items-center justify-center transition relative cursor-pointer ${
                          isSelected
                            ? 'bg-blue-600 text-white font-black shadow-xs ring-2 ring-blue-400/40'
                            : d.isCurrentMonth
                            ? 'hover:bg-slate-100 text-slate-700 font-semibold'
                            : 'text-slate-300'
                        }`}
                      >
                        <span className="text-[11px] leading-none">{d.date.getDate()}</span>
                        {/* Blue count pill matching screenshot */}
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
                    onClick={() => {
                      const today = new Date(2026, 9, 12);
                      setSelectedDate(today);
                      setCalendarMonth(new Date(2026, 9, 1));
                    }}
                    className="px-3 py-1 bg-cyan-500 hover:bg-cyan-600 text-white font-bold text-[11px] rounded-lg shadow-2xs transition cursor-pointer"
                  >
                    Today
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
            Dream Learning Center Timetable Engine
          </div>
        </div>

        {/* ===================================================================== */}
        {/* RIGHT COLUMN: MATRIX CALENDAR (TEACHERS OR ROOMS)                     */}
        {/* ===================================================================== */}
        <div className="flex-1 overflow-x-auto overflow-y-auto max-h-[750px]">
          <table className="w-full border-collapse min-w-[900px]">
            {/* Header Columns for Teachers or Rooms */}
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 sticky top-0 z-20">
                <th className="w-20 p-3 text-center text-xs font-bold text-slate-400 border-r border-slate-200 bg-slate-50">
                  Help
                </th>

                {matrixMode === 'teacher'
                  ? teacherList.map((t) => (
                      <th
                        key={t.id}
                        className="p-3 text-center border-r border-slate-200 min-w-[150px] max-w-[200px]"
                      >
                        <div className="space-y-1.5 flex flex-col items-center">
                          <span className="text-xs font-black text-slate-900 block truncate max-w-[170px]">
                            {t.name}
                          </span>

                          {/* Center Favicon / Brand Logo */}
                          <div className="w-9 h-9 rounded-xl bg-white border border-blue-200/90 flex items-center justify-center shadow-2xs overflow-hidden p-0.5">
                            <img src="/logo.jpeg" alt={t.name} className="w-full h-full object-cover rounded-lg" />
                          </div>

                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                            Total Class: {t.totalClasses}
                          </span>
                        </div>
                      </th>
                    ))
                  : roomList.map((rm, idx) => (
                      <th
                        key={idx}
                        className="p-3 text-center border-r border-slate-200 min-w-[160px] max-w-[210px]"
                      >
                        <div className="space-y-1.5 flex flex-col items-center">
                          <span className="text-xs font-black text-slate-900 block truncate max-w-[170px]">
                            {rm.name}
                          </span>
                          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shadow-2xs">
                            <School className="w-4 h-4 text-emerald-600" />
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                            Total Class: {rm.totalClasses}
                          </span>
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

                  {/* Columns */}
                  {matrixMode === 'teacher'
                    ? teacherList.map((t) => {
                        // Find matching classes for this teacher at this hour
                        const cellClasses = t.dayClasses.filter((c) => {
                          if (timeLabel === 'all-day') return false;
                          const hourPrefix = timeLabel.split(':')[0];
                          const classHour = c.startTime.split(':')[0];
                          return (
                            classHour === hourPrefix &&
                            (!searchFilter ||
                              c.name.toLowerCase().includes(searchFilter.toLowerCase()))
                          );
                        });

                        return (
                          <td
                            key={t.id}
                            className="p-1.5 border-r border-slate-200 align-top min-w-[150px] relative"
                          >
                            {cellClasses.map((cls) => (
                              <div
                                key={cls.id}
                                onClick={() => onSelectClass && onSelectClass(cls)}
                                className="p-2 rounded-xl text-slate-900 font-bold border border-blue-200/90 bg-blue-50/70 hover:bg-blue-100/90 hover:border-blue-300 shadow-2xs transition cursor-pointer space-y-1 mb-1 group"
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
                      })
                    : roomList.map((rm, idx) => {
                        const cellClasses = rm.dayClasses.filter((c) => {
                          if (timeLabel === 'all-day') return false;
                          const hourPrefix = timeLabel.split(':')[0];
                          const classHour = c.startTime.split(':')[0];
                          return (
                            classHour === hourPrefix &&
                            (!searchFilter ||
                              c.name.toLowerCase().includes(searchFilter.toLowerCase()))
                          );
                        });

                        return (
                          <td
                            key={idx}
                            className="p-1.5 border-r border-slate-200 align-top min-w-[160px] relative"
                          >
                            {cellClasses.map((cls) => (
                              <div
                                key={cls.id}
                                onClick={() => onSelectClass && onSelectClass(cls)}
                                className="p-2 rounded-xl text-slate-900 font-bold border border-emerald-300 bg-emerald-50/90 hover:bg-emerald-100 hover:border-emerald-400 shadow-xs transition cursor-pointer space-y-1 mb-1 group"
                              >
                                <div className="flex items-center justify-between text-[10px]">
                                  <span className="font-mono text-emerald-700 font-extrabold">
                                    #{cls.code}
                                  </span>
                                  <span className="text-[9px] text-slate-500 font-medium">
                                    {cls.startTime} - {cls.endTime}
                                  </span>
                                </div>
                                <div className="text-xs font-black truncate text-slate-900 group-hover:text-emerald-800">
                                  {cls.name}
                                </div>
                                <div className="text-[10px] text-slate-500 flex items-center justify-between font-normal">
                                  <span className="truncate">{cls.tutorName}</span>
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

      <TeacherCredentialsModal
        isOpen={isCredentialsModalOpen}
        onClose={() => setIsCredentialsModalOpen(false)}
      />
    </div>
  );
};
