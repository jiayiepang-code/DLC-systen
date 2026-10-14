import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Filter,
  CheckCircle,
  X,
  Sparkles,
} from 'lucide-react';
import type { ClassItem } from '../../types';

interface StudentCalendarViewProps {
  classes: ClassItem[];
  onNavigate: (module: string) => void;
}

export const StudentCalendarView: React.FC<StudentCalendarViewProps> = ({
  classes,
  onNavigate,
}) => {
  const [viewType, setViewType] = useState<'week' | 'month' | 'year'>('week');
  const [searchQuery, setSearchQuery] = useState('');
  const [isApplyLeaveOpen, setIsApplyLeaveOpen] = useState(false);
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveSuccess, setLeaveSuccess] = useState(false);

  // Active Week: e.g. 12 Oct 2026 - 18 Oct 2026
  const weekDays = [
    { name: 'Monday', date: '12 Oct 2026', dayOfWeek: 1, isToday: true },
    { name: 'Tuesday', date: '13 Oct 2026', dayOfWeek: 2, isToday: false },
    { name: 'Wednesday', date: '14 Oct 2026', dayOfWeek: 3, isToday: false },
    { name: 'Thursday', date: '15 Oct 2026', dayOfWeek: 4, isToday: false },
    { name: 'Friday', date: '16 Oct 2026', dayOfWeek: 5, isToday: false },
    { name: 'Saturday', date: '17 Oct 2026', dayOfWeek: 6, isToday: false },
    { name: 'Sunday', date: '18 Oct 2026', dayOfWeek: 7, isToday: false },
  ];

  const handleApplyLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsApplyLeaveOpen(false);
    setLeaveReason('');
    setLeaveSuccess(true);
    setTimeout(() => setLeaveSuccess(false), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner (SimTrain Style with DLC Navy & Gold) */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0f2b5c] via-[#163b7c] to-[#1e40af] text-white p-6 sm:p-8 shadow-xl border border-blue-900/40">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2.5 py-0.5 rounded-full">
                Your Week
              </span>
              <span className="text-xs text-blue-200">
                Personalized Learning Timetable 2026
              </span>
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Learning Calendar
            </h1>
            <p className="text-blue-100 text-xs sm:text-sm">
              Tuition classes and personal revision schedules in one unified view.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setIsApplyLeaveOpen(true)}
              className="px-4 py-2 bg-white/15 hover:bg-white/25 text-white font-bold text-xs rounded-xl border border-white/20 transition cursor-pointer"
            >
              Apply Leave (请假申请)
            </button>
            <button
              onClick={() => onNavigate('timetable')}
              className="px-4 py-2 bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4 text-slate-950" />
              <span>Full Center Timetable</span>
            </button>
          </div>
        </div>
      </div>

      {/* Leave Notification */}
      {leaveSuccess && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-5 py-3 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-sm animate-in fade-in">
          <span>Leave application submitted to Center Administration and Teachers!</span>
          <button onClick={() => setLeaveSuccess(false)}>✕</button>
        </div>
      )}

      {/* Week Navigator & View Toggles */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-black text-slate-900">
            12 Oct 2026 – 18 Oct 2026
          </h3>
          <p className="text-xs text-slate-500 font-medium">Seven-day student class schedule</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Week / Month / Year Toggles */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button
              onClick={() => setViewType('week')}
              className={`px-3 py-1.5 rounded-lg transition ${
                viewType === 'week' ? 'bg-[#0f2b5c] text-white shadow-2xs' : 'text-slate-600'
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setViewType('month')}
              className={`px-3 py-1.5 rounded-lg transition ${
                viewType === 'month' ? 'bg-[#0f2b5c] text-white shadow-2xs' : 'text-slate-600'
              }`}
            >
              Month
            </button>
            <button
              onClick={() => setViewType('year')}
              className={`px-3 py-1.5 rounded-lg transition ${
                viewType === 'year' ? 'bg-[#0f2b5c] text-white shadow-2xs' : 'text-slate-600'
              }`}
            >
              Year
            </button>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button className="p-1 hover:bg-white rounded-lg text-slate-600 transition">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 text-slate-800">Today</span>
            <button className="p-1 hover:bg-white rounded-lg text-slate-600 transition">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 7 Columns Day Grid (SimTrain Calendar Look) */}
      <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
        {weekDays.map((day) => {
          const dayClasses = classes.filter((c) => c.dayOfWeek === day.dayOfWeek);

          return (
            <div
              key={day.dayOfWeek}
              className={`rounded-2xl p-3 border space-y-3 flex flex-col justify-between min-h-[380px] transition ${
                day.isToday
                  ? 'bg-blue-50/40 border-blue-300 ring-2 ring-blue-500/20 shadow-xs'
                  : 'bg-white border-slate-200/80 shadow-2xs'
              }`}
            >
              {/* Day Header */}
              <div className="border-b border-slate-100 pb-2 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-xs text-slate-900">{day.name}</span>
                    {day.isToday && (
                      <span className="text-[9px] font-black uppercase bg-[#0f2b5c] text-white px-1.5 py-0.2 rounded-md">
                        Today
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
                    {day.date.split(' ')[0]} {day.date.split(' ')[1]}
                  </span>
                </div>
                <span className="text-[10px] font-mono font-bold text-slate-400">
                  {dayClasses.length}
                </span>
              </div>

              {/* Day Classes */}
              <div className="space-y-2 flex-1">
                {dayClasses.map((cls) => (
                  <div
                    key={cls.id}
                    onClick={() => onNavigate('classes')}
                    className="p-2.5 rounded-xl border border-slate-200/90 hover:border-blue-400 hover:shadow-xs transition bg-white text-slate-900 space-y-1 cursor-pointer group"
                    style={{ borderLeft: `3px solid ${cls.colorCode || '#3B82F6'}` }}
                  >
                    <span className="text-[9px] font-black uppercase font-mono text-slate-500 block">
                      {cls.startTime} - {cls.endTime}
                    </span>
                    <h5 className="font-extrabold text-xs text-slate-900 leading-snug group-hover:text-blue-700">
                      {cls.name}
                    </h5>
                    <div className="text-[10px] text-slate-500 font-medium">
                      DLC HQ • {cls.classroom.split(' ')[0]}
                    </div>
                  </div>
                ))}

                {dayClasses.length === 0 && (
                  <div className="text-center py-6 text-[11px] text-slate-300 italic">
                    No classes
                  </div>
                )}
              </div>

              {/* Bottom Add Personal Slot */}
              <button
                onClick={() => onNavigate('timetable')}
                className="w-full py-2 border border-dashed border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 rounded-xl text-[10px] font-bold text-slate-400 hover:text-blue-700 transition flex items-center justify-center gap-1"
              >
                <Plus className="w-3 h-3" />
                <span>+ Add Schedule</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Leave Application Modal */}
      {isApplyLeaveOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm p-4 flex items-center justify-center animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in zoom-in-95">
            <div className="bg-[#0f2b5c] text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm">Apply for Tuition Leave (学生请假单)</h3>
              <button onClick={() => setIsApplyLeaveOpen(false)} className="text-white/80 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleApplyLeaveSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Leave Date (请假日期):
                </label>
                <input
                  type="date"
                  required
                  defaultValue="2026-10-14"
                  className="w-full p-2.5 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Reason for Absence (请假事由):
                </label>
                <textarea
                  rows={3}
                  required
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  placeholder="e.g. School co-curriculum activity / Medical leave..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsApplyLeaveOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold rounded-xl shadow-xs"
                >
                  Submit Leave Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
