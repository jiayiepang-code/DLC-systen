import React, { useState } from 'react';
import {
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  Save,
  Users,
  UserCheck,
  Send,
  AlertTriangle,
  Calendar,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Video,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { AttendanceEntry, AttendanceStatus, ClassItem, StudentProfile } from '../../types';
import confetti from 'canvas-confetti';

interface AttendanceModuleProps {
  classes: ClassItem[];
  students: StudentProfile[];
  initialAttendance: AttendanceEntry[];
}

const DAYS_OF_WEEK = [
  { dayOfWeek: 1, label: 'Monday (周一)' },
  { dayOfWeek: 2, label: 'Tuesday (周二)' },
  { dayOfWeek: 3, label: 'Wednesday (周三)' },
  { dayOfWeek: 4, label: 'Thursday (周四)' },
  { dayOfWeek: 5, label: 'Friday (周五)' },
  { dayOfWeek: 6, label: 'Saturday (周六)' },
];

const formatTime12h = (t24?: string): string => {
  if (!t24) return '';
  const [hStr, mStr] = t24.split(':');
  let h = parseInt(hStr, 10);
  if (isNaN(h)) return t24;
  const m = mStr || '00';
  const ampm = h >= 12 ? 'PM' : 'AM';
  if (h === 0) h = 12;
  else if (h > 12) h -= 12;
  return `${h}:${m} ${ampm}`;
};

export const AttendanceModule: React.FC<AttendanceModuleProps> = ({
  classes,
  students,
  initialAttendance,
}) => {
  const { t } = useI18n();

  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [selectedClassId, setSelectedClassId] = useState<string>('ALL_DAY');
  const [records, setRecords] = useState<AttendanceEntry[]>(initialAttendance);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState(false);

  // Compute Day of Week (1=Monday, 7=Sunday) and Academic Week Number
  const dateObj = new Date(selectedDate + 'T00:00:00');
  const dayOfWeekIndex = dateObj.getDay() === 0 ? 7 : dateObj.getDay();
  const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const selectedDayName = dayNames[dayOfWeekIndex - 1] || 'Monday';

  const getWeekNumber = (d: Date): number => {
    const startOfYear = new Date(d.getFullYear(), 0, 1);
    const days = Math.floor((d.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000));
    return Math.ceil((days + startOfYear.getDay() + 1) / 7);
  };
  const weekNumber = getWeekNumber(dateObj);

  // Filter classes strictly to only those scheduled on the chosen day of the week
  const classesOnSelectedDay = classes.filter((c) => c.dayOfWeek === dayOfWeekIndex);
  const currentClass = classes.find((c) => c.id === selectedClassId) || classesOnSelectedDay[0] || classes[0];

  // Helper to jump to a specific day of week within the selected week
  const handleSelectDayOfWeek = (targetDayOfWeek: number) => {
    const current = new Date(selectedDate + 'T00:00:00');
    const currentDay = current.getDay() === 0 ? 7 : current.getDay();
    const diffDays = targetDayOfWeek - currentDay;
    current.setDate(current.getDate() + diffDays);
    setSelectedDate(current.toISOString().split('T')[0]);
    setSelectedClassId('ALL_DAY');
  };

  // Helper to shift full weeks
  const handleShiftWeek = (weeks: number) => {
    const current = new Date(selectedDate + 'T00:00:00');
    current.setDate(current.getDate() + weeks * 7);
    setSelectedDate(current.toISOString().split('T')[0]);
    setSelectedClassId('ALL_DAY');
  };

  // Compute students scheduled for today's classes
  const classStudents = (() => {
    if (selectedClassId === 'ALL_DAY') {
      const dayClassIds = classesOnSelectedDay.map((c) => c.id);
      return students.filter((s) =>
        s.enrolledClasses.some((id) => dayClassIds.includes(id))
      );
    }
    return students.filter((s) => s.enrolledClasses.includes(selectedClassId));
  })();

  const getRecordForStudent = (studentId: string, classId: string): AttendanceStatus => {
    const entry = records.find(
      (r) =>
        r.studentId === studentId &&
        r.lessonDate === selectedDate &&
        (selectedClassId === 'ALL_DAY' ? true : r.classId === classId)
    );
    return entry ? entry.status : 'PRESENT';
  };

  const updateStatus = (studentId: string, classId: string, status: AttendanceStatus) => {
    setRecords((prev) => {
      const idx = prev.findIndex(
        (r) =>
          r.studentId === studentId &&
          r.lessonDate === selectedDate &&
          (selectedClassId === 'ALL_DAY' ? true : r.classId === classId)
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], status };
        return copy;
      } else {
        const student = students.find((s) => s.id === studentId);
        return [
          ...prev,
          {
            id: `att-${Date.now()}-${studentId}`,
            classId,
            studentId,
            studentName: student ? `${student.user.firstName} ${student.user.lastName}` : 'Student',
            studentCode: student?.studentCode || 'DLC-2026',
            lessonDate: selectedDate,
            status,
          },
        ];
      }
    });
  };

  const markAllPresent = () => {
    classStudents.forEach((st) => {
      const stClass = classesOnSelectedDay.find((c) => st.enrolledClasses.includes(c.id)) || currentClass;
      updateStatus(st.id, stClass ? stClass.id : 'cls-1', 'PRESENT');
    });
  };

  const handleSave = () => {
    setSaveSuccessMsg(true);
    try {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
    } catch {
      // ignore
    }
    setTimeout(() => setSaveSuccessMsg(false), 4000);
  };

  const presentCount = classStudents.filter((s) => {
    const stClass = classesOnSelectedDay.find((c) => s.enrolledClasses.includes(c.id)) || currentClass;
    return getRecordForStudent(s.id, stClass ? stClass.id : '') === 'PRESENT';
  }).length;
  const absentCount = classStudents.filter((s) => {
    const stClass = classesOnSelectedDay.find((c) => s.enrolledClasses.includes(c.id)) || currentClass;
    return getRecordForStudent(s.id, stClass ? stClass.id : '') === 'ABSENT';
  }).length;
  const lateCount = classStudents.filter((s) => {
    const stClass = classesOnSelectedDay.find((c) => s.enrolledClasses.includes(c.id)) || currentClass;
    return getRecordForStudent(s.id, stClass ? stClass.id : '') === 'LATE';
  }).length;
  const excusedCount = classStudents.filter((s) => {
    const stClass = classesOnSelectedDay.find((c) => s.enrolledClasses.includes(c.id)) || currentClass;
    return getRecordForStudent(s.id, stClass ? stClass.id : '') === 'EXCUSED';
  }).length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
              <UserCheck className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Student Attendance & Daily Roll Call
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            {t.attendance.title}
          </h1>
          <p className="text-slate-500 text-sm mt-1 max-w-2xl">
            {t.attendance.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={markAllPresent}
            className="px-4 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/80 text-xs font-bold rounded-xl shadow-xs transition flex items-center gap-1.5 active:scale-95 cursor-pointer"
          >
            <CheckCircle className="w-4 h-4 text-blue-600" />
            <span>{t.attendance.markAllPresent}</span>
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7c] text-white text-xs font-bold rounded-xl shadow-md transition flex items-center gap-1.5 active:scale-95 cursor-pointer"
          >
            <Save className="w-4 h-4 text-amber-400" />
            <span>{t.attendance.saveAttendance}</span>
          </button>
        </div>
      </div>

      {saveSuccessMsg && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-5 py-3 rounded-2xl text-sm font-semibold flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
            <span>{t.attendance.savedSuccess}</span>
          </div>
          <span className="text-xs bg-emerald-200/80 px-2.5 py-1 rounded-full font-bold">
            Database Synchronized
          </span>
        </div>
      )}

      {/* Date, Week & Class Filter Card */}
      <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80 space-y-4">
        {/* Tier 1: Day of Week Pills + Week Navigator */}
        <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-thin">
            <span className="text-slate-400 uppercase text-[10px] font-bold px-1.5 flex items-center gap-1 flex-shrink-0">
              <CalendarDays className="w-3.5 h-3.5 text-slate-400" />
              Day:
            </span>
            {DAYS_OF_WEEK.map((d) => (
              <button
                key={d.dayOfWeek}
                type="button"
                onClick={() => handleSelectDayOfWeek(d.dayOfWeek)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex-shrink-0 cursor-pointer ${
                  dayOfWeekIndex === d.dayOfWeek
                    ? 'bg-[#0f2b5c] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          {/* Academic Week Badge and Shift Buttons */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={() => handleShiftWeek(-1)}
              className="p-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              title="Previous Week (上一周)"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-xl border border-blue-200/80">
              Week {weekNumber} • {selectedDayName}
            </span>
            <button
              onClick={() => handleShiftWeek(1)}
              className="p-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              title="Next Week (下一周)"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tier 2: Date Picker + Dynamic Class Session (Only for today's classes!) + Live Status Counts */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              {t.attendance.selectDate} (日期)
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setSelectedClassId('ALL_DAY');
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              {t.attendance.selectClass} ({selectedDayName})
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL_DAY">
                All {selectedDayName} Classes ({classesOnSelectedDay.length} sessions)
              </option>
              {classesOnSelectedDay.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} • {formatTime12h(cls.startTime)} - {formatTime12h(cls.endTime)}
                </option>
              ))}
            </select>
          </div>

          {/* Live Counters */}
          <div className="flex items-center justify-around bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center">
            <div>
              <div className="text-base font-black text-emerald-600">{presentCount}</div>
              <div className="text-[10px] font-bold text-slate-500 uppercase">{t.attendance.present}</div>
            </div>
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <div className="text-base font-black text-rose-600">{absentCount}</div>
              <div className="text-[10px] font-bold text-slate-500 uppercase">{t.attendance.absent}</div>
            </div>
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <div className="text-base font-black text-amber-600">{lateCount}</div>
              <div className="text-[10px] font-bold text-slate-500 uppercase">{t.attendance.late}</div>
            </div>
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <div className="text-base font-black text-indigo-600">{excusedCount}</div>
              <div className="text-[10px] font-bold text-slate-500 uppercase">{t.attendance.excused}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Absence Notification Alert Notice */}
      {absentCount > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-xs text-rose-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>
              <strong>{absentCount} student(s) marked Absent:</strong> {t.attendance.absenceAlertNotice}
            </span>
          </div>
          <button className="flex items-center gap-1 px-3 py-1 bg-rose-600 text-white rounded-lg font-bold text-[11px] shadow-sm hover:bg-rose-700 cursor-pointer">
            <Send className="w-3 h-3" />
            Send WhatsApp Parent Alerts
          </button>
        </div>
      )}

      {/* Roster Roll Call Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-semibold border-b border-slate-200/60">
              <tr>
                <th className="py-3.5 px-6">Student Info</th>
                <th className="py-3.5 px-6">Parent Contact</th>
                <th className="py-3.5 px-6">Overall Attendance</th>
                <th className="py-3.5 px-6 text-center">1-Click Status Selection</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {classStudents.map((st) => {
                const studentClass = classesOnSelectedDay.find((c) => st.enrolledClasses.includes(c.id)) || currentClass;
                const studentClassId = studentClass ? studentClass.id : selectedClassId;
                const currentStatus = getRecordForStudent(st.id, studentClassId);

                return (
                  <tr key={st.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-4 px-6">
                      <div className="font-extrabold text-slate-900 text-sm">
                        {st.user.firstName} {st.user.lastName}
                      </div>
                      {studentClass && (
                        <div className="flex flex-wrap items-center gap-2 mt-0.5">
                          <div className="text-blue-700 font-bold text-xs flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
                            <span>
                              {formatTime12h(studentClass.startTime)} - {formatTime12h(studentClass.endTime)} • {studentClass.subject}
                            </span>
                          </div>
                          {studentClass.meetingUrl && (
                            <a
                              href={studentClass.meetingUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-purple-100 hover:bg-purple-200 text-purple-700 font-extrabold text-[10px] transition cursor-pointer"
                              title={`Join VooV Meeting (${studentClass.meetingId || '454-099-4938'})`}
                            >
                              <Video className="w-2.5 h-2.5" />
                              <span>VooV Live</span>
                            </a>
                          )}
                        </div>
                      )}
                      <div className="text-slate-400 text-[11px] mt-0.5">
                        {st.schoolName}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-slate-600">
                      <div className="font-semibold text-slate-800">{st.parentName || 'Parent'}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{st.parentPhone}</div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-slate-200 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-emerald-500 h-2 rounded-full"
                            style={{ width: `${st.attendanceRate}%` }}
                          />
                        </div>
                        <span className="font-bold text-slate-700">{st.attendanceRate}%</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-center gap-1.5 bg-slate-100/80 p-1 rounded-xl max-w-sm mx-auto">
                        {/* PRESENT */}
                        <button
                          type="button"
                          onClick={() => updateStatus(st.id, studentClassId, 'PRESENT')}
                          className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                            currentStatus === 'PRESENT'
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'text-slate-600 hover:text-emerald-700 hover:bg-white'
                          }`}
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          {t.attendance.present}
                        </button>

                        {/* ABSENT */}
                        <button
                          type="button"
                          onClick={() => updateStatus(st.id, studentClassId, 'ABSENT')}
                          className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                            currentStatus === 'ABSENT'
                              ? 'bg-rose-600 text-white shadow-xs'
                              : 'text-slate-600 hover:text-rose-700 hover:bg-white'
                          }`}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          {t.attendance.absent}
                        </button>

                        {/* LATE */}
                        <button
                          type="button"
                          onClick={() => updateStatus(st.id, studentClassId, 'LATE')}
                          className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                            currentStatus === 'LATE'
                              ? 'bg-amber-500 text-white shadow-xs'
                              : 'text-slate-600 hover:text-amber-700 hover:bg-white'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          {t.attendance.late}
                        </button>

                        {/* EXCUSED */}
                        <button
                          type="button"
                          onClick={() => updateStatus(st.id, studentClassId, 'EXCUSED')}
                          className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                            currentStatus === 'EXCUSED'
                              ? 'bg-purple-600 text-white shadow-xs'
                              : 'text-slate-600 hover:text-purple-700 hover:bg-white'
                          }`}
                        >
                          <FileText className="w-3.5 h-3.5" />
                          {t.attendance.excused}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {classStudents.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-400 text-xs">
                    <div className="max-w-xs mx-auto space-y-2">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                        <Users className="w-5 h-5" />
                      </div>
                      <p className="font-bold text-slate-700">No students scheduled for {selectedDayName}</p>
                      <p className="text-[11px] text-slate-400">
                        Select a different day of the week or pick another date above to view that day's scheduled classes.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
