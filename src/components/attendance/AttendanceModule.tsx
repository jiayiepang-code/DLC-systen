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
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { AttendanceEntry, AttendanceStatus, ClassItem, StudentProfile } from '../../types';
import confetti from 'canvas-confetti';

interface AttendanceModuleProps {
  classes: ClassItem[];
  students: StudentProfile[];
  initialAttendance: AttendanceEntry[];
}

export const AttendanceModule: React.FC<AttendanceModuleProps> = ({
  classes,
  students,
  initialAttendance,
}) => {
  const { t } = useI18n();

  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || 'cls-1');
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [records, setRecords] = useState<AttendanceEntry[]>(initialAttendance);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState(false);

  const currentClass = classes.find((c) => c.id === selectedClassId) || classes[0];

  // Students in this class
  const classStudents = students.filter((s) =>
    s.enrolledClasses.includes(selectedClassId)
  );

  const getRecordForStudent = (studentId: string): AttendanceStatus => {
    const entry = records.find(
      (r) =>
        r.studentId === studentId &&
        r.classId === selectedClassId &&
        r.lessonDate === selectedDate
    );
    return entry ? entry.status : 'PRESENT';
  };

  const updateStatus = (studentId: string, status: AttendanceStatus) => {
    setRecords((prev) => {
      const idx = prev.findIndex(
        (r) =>
          r.studentId === studentId &&
          r.classId === selectedClassId &&
          r.lessonDate === selectedDate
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
            classId: selectedClassId,
            studentId,
            studentName: student ? student.user.lastName + ' ' + student.user.firstName : 'Student',
            studentCode: student?.studentCode || 'DLC-2026',
            lessonDate: selectedDate,
            status,
          },
        ];
      }
    });
  };

  const markAllPresent = () => {
    classStudents.forEach((st) => updateStatus(st.id, 'PRESENT'));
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

  const presentCount = classStudents.filter(
    (s) => getRecordForStudent(s.id) === 'PRESENT'
  ).length;
  const absentCount = classStudents.filter(
    (s) => getRecordForStudent(s.id) === 'ABSENT'
  ).length;
  const lateCount = classStudents.filter(
    (s) => getRecordForStudent(s.id) === 'LATE'
  ).length;
  const excusedCount = classStudents.filter(
    (s) => getRecordForStudent(s.id) === 'EXCUSED'
  ).length;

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

      {/* Class & Date Filter Bar */}
      <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
            {t.attendance.selectClass}
          </label>
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"
          >
            {classes.map((cls) => (
              <option key={cls.id} value={cls.id}>
                {cls.name} ({cls.dayName} {cls.startTime})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
            {t.attendance.selectDate}
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"
          />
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

      {/* Absence Notification Alert Notice */}
      {absentCount > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-xs text-rose-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>
              <strong>{absentCount} student(s) marked Absent:</strong> {t.attendance.absenceAlertNotice}
            </span>
          </div>
          <button className="flex items-center gap-1 px-3 py-1 bg-rose-600 text-white rounded-lg font-bold text-[11px] shadow-sm hover:bg-rose-700">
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
                const currentStatus = getRecordForStudent(st.id);

                return (
                  <tr key={st.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-4 px-6">
                      <div className="font-bold text-slate-900 text-sm">
                        {st.user.lastName} {st.user.firstName}
                      </div>
                      <div className="text-slate-400 text-[11px]">
                        {st.studentCode} • {st.schoolName}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-slate-600">
                      <div>{st.parentName}</div>
                      <div className="text-[11px] text-slate-400">{st.parentPhone}</div>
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
                          onClick={() => updateStatus(st.id, 'PRESENT')}
                          className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 ${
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
                          onClick={() => updateStatus(st.id, 'ABSENT')}
                          className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 ${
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
                          onClick={() => updateStatus(st.id, 'LATE')}
                          className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 ${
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
                          onClick={() => updateStatus(st.id, 'EXCUSED')}
                          className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 ${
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
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
