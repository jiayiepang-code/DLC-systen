import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Search,
  Filter,
  Plus,
  User,
  GraduationCap,
  Calendar,
  CreditCard,
  Phone,
  Mail,
  MapPin,
  School,
  Edit3,
  Trash2,
  CheckCircle2,
  Clock,
  ChevronRight,
  ChevronLeft,
  Shield,
  Layers,
  Sparkles,
  Award,
  AlertCircle,
  FileText,
  DollarSign,
  ArrowRight,
  BookOpen,
  Building,
  Globe,
  Monitor,
  Video,
  ExternalLink,
  Copy,
} from 'lucide-react';
import type { StudentProfile, ClassItem, InvoiceRecord } from '../../types';
import { deduplicateStudents } from '../../services/storeService';

export const getTuitionMode = (st: StudentProfile): 'PHYSICAL' | 'ONLINE' => {
  if (st.tuitionMode) return st.tuitionMode;
  const str = `${st.packageId || ''} ${st.user.firstName || ''} ${st.user.lastName || ''} ${st.preferredTimeSlot || ''}`.toLowerCase();
  if (str.includes('online') || str.includes('网课') || str.includes('zoom') || str.includes('voov')) {
    return 'ONLINE';
  }
  if (['std-onl-ara', 'std-onl-maryam', 'std-onl-logan'].includes(st.id)) {
    return 'ONLINE';
  }
  const fullName = `${st.user.firstName || ''} ${st.user.lastName || ''}`.toLowerCase();
  if (fullName.includes('ara marjorie') || fullName.includes('maryam medina') || fullName.includes('logan david')) {
    return 'ONLINE';
  }
  return 'PHYSICAL';
};

export const isInvoiceForStudent = (inv: InvoiceRecord, st?: StudentProfile | null): boolean => {
  if (!st || !inv) return false;
  // 1. Direct ID / Code match
  if (inv.studentId && (inv.studentId === st.id || inv.studentId === st.studentCode || inv.studentId === st.userId)) {
    return true;
  }

  // Normalize strings for matching (removes spaces, symbols, lowercase)
  const norm = (str?: string) => (str || '').toLowerCase().replace(/[^a-z0-9]/g, '');

  const invName = norm(inv.studentName);
  const stFullName = norm(`${st.user.firstName || ''} ${st.user.lastName || ''}`);
  const stFirstName = norm(st.user.firstName);
  const stCode = norm(st.studentCode);

  if (stCode && invName.includes(stCode)) return true;

  if (invName && stFullName) {
    if (invName === stFullName || invName.includes(stFullName) || stFullName.includes(invName)) {
      return true;
    }
  }

  if (invName && stFirstName && stFirstName.length >= 4) {
    if (invName.includes(stFirstName) || stFirstName.includes(invName)) {
      return true;
    }
  }

  // Phone number match (last 8 digits)
  const normPhone = (p?: string) => (p || '').replace(/[^0-9]/g, '').slice(-8);
  const invPhone = normPhone(inv.parentPhone);
  const stParentPhone = normPhone(st.parentPhone);
  const stUserPhone = normPhone(st.user.phoneNumber);

  if (invPhone && (invPhone === stParentPhone || invPhone === stUserPhone)) {
    return true;
  }

  return false;
};

interface StudentRecordsManagementViewProps {
  students: StudentProfile[];
  classes: ClassItem[];
  invoices?: InvoiceRecord[];
  activeStudent: StudentProfile | null;
  onSelectStudent: (student: StudentProfile) => void;
  onAddStudentClick: () => void;
  onEditStudentClick: (student: StudentProfile) => void;
  onDeleteStudentClick: (student: StudentProfile) => void;
  onUpdateStudent: (student: StudentProfile) => void;
  onNavigateToBilling?: (studentId: string) => void;
  onOpenTimetable?: (student: StudentProfile) => void;
  onEnrollClassesClick?: (student: StudentProfile) => void;
}

export const StudentRecordsManagementView: React.FC<StudentRecordsManagementViewProps> = ({
  students,
  classes,
  invoices = [],
  activeStudent,
  onSelectStudent,
  onAddStudentClick,
  onEditStudentClick,
  onDeleteStudentClick,
  onUpdateStudent,
  onNavigateToBilling,
  onOpenTimetable,
  onEnrollClassesClick,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [syllabusFilter, setSyllabusFilter] = useState<'ALL' | 'TADIKA' | 'SJKC' | 'SK' | 'SMK'>('ALL');
  const [tuitionModeFilter, setTuitionModeFilter] = useState<'ALL' | 'PHYSICAL' | 'ONLINE'>('ALL');
  const [detailTab, setDetailTab] = useState<'profile' | 'enrolment' | 'billing' | 'timetable'>('profile');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Guarantee every student only appears ONCE in directory
  const uniqueStudents = useMemo(() => deduplicateStudents(students), [students]);

  // Counts across all students
  const totalPhysical = uniqueStudents.filter((s) => getTuitionMode(s) === 'PHYSICAL').length;
  const totalOnline = uniqueStudents.filter((s) => getTuitionMode(s) === 'ONLINE').length;

  // Grade / Syllabus counts
  const totalTadika = uniqueStudents.filter((s) => s.syllabus === 'TADIKA').length;
  const totalSjkc = uniqueStudents.filter((s) => s.syllabus === 'SJKC').length;
  const totalSk = uniqueStudents.filter((s) => s.syllabus === 'SK').length;
  const totalSmk = uniqueStudents.filter((s) => s.syllabus === 'SMK').length;

  // Scroll state & arrow navigation for syllabus tabs (e.g. to reveal SMK)
  const syllabusScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkSyllabusScroll = () => {
    if (syllabusScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = syllabusScrollRef.current;
      setCanScrollLeft(scrollLeft > 4);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 4);
    }
  };

  useEffect(() => {
    checkSyllabusScroll();
    window.addEventListener('resize', checkSyllabusScroll);
    return () => window.removeEventListener('resize', checkSyllabusScroll);
  }, [uniqueStudents]);

  const handleScrollSyllabus = (direction: 'left' | 'right') => {
    if (syllabusScrollRef.current) {
      const offset = direction === 'left' ? -120 : 120;
      syllabusScrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
      setTimeout(checkSyllabusScroll, 220);
    }
  };

  // Filter students
  const filteredStudents = uniqueStudents.filter((st) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      st.user.firstName.toLowerCase().includes(q) ||
      st.user.lastName.toLowerCase().includes(q) ||
      (st.studentCode && st.studentCode !== '-' && st.studentCode.toLowerCase().includes(q)) ||
      (st.alternateName && st.alternateName.toLowerCase().includes(q)) ||
      (st.parentPhone && st.parentPhone.includes(q)) ||
      st.schoolName.toLowerCase().includes(q);

    const matchesSyllabus = syllabusFilter === 'ALL' || st.syllabus === syllabusFilter;
    const mode = getTuitionMode(st);
    const matchesMode = tuitionModeFilter === 'ALL' || mode === tuitionModeFilter;

    return matchesSearch && matchesSyllabus && matchesMode;
  });

  // Strictly sort all students in ascending alphabetical order from A to Z
  filteredStudents.sort((a, b) => {
    const nameA = `${a.user.firstName || ''} ${a.user.lastName || ''}`.trim();
    const nameB = `${b.user.firstName || ''} ${b.user.lastName || ''}`.trim();
    return nameA.localeCompare(nameB, undefined, { sensitivity: 'base' });
  });

  const physicalFiltered = filteredStudents.filter((s) => getTuitionMode(s) === 'PHYSICAL');
  const onlineFiltered = filteredStudents.filter((s) => getTuitionMode(s) === 'ONLINE');

  // Selected student (fallback to first filtered student if activeStudent is null)
  const currentStudent = activeStudent || filteredStudents[0] || uniqueStudents[0];

  // Invoices for current student (synced with Billing Receipts)
  const studentInvoices = invoices.filter((inv) => isInvoiceForStudent(inv, currentStudent));

  const unpaidBalance =
    studentInvoices
      .filter((inv) => inv.status !== 'PAID')
      .reduce((sum, inv) => sum + inv.totalAmount, 0) || (currentStudent?.unpaidTuition ?? 0);

  // Enrolled classes for current student
  const enrolledClassesList = classes.filter((c) => currentStudent?.enrolledClasses.includes(c.id));

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col lg:flex-row min-h-[780px]">
      {/* ========================================================================= */}
      {/* LEFT PANE: STUDENT DIRECTORY LIST                                         */}
      {/* ========================================================================= */}
      {isSidebarCollapsed ? (
        <div className="w-16 flex-shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/80 p-3 flex flex-col items-center gap-4 transition-all duration-300">
          {/* Expand Button with Arrow */}
          <button
            type="button"
            onClick={() => setIsSidebarCollapsed(false)}
            className="w-10 h-10 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 text-slate-700 hover:text-blue-700 flex items-center justify-center transition shadow-2xs cursor-pointer active:scale-95"
            title="Expand Student Sidebar (展开学员列表)"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* DLC Favicon Logo in collapsed sidebar */}
          <div
            onClick={() => setIsSidebarCollapsed(false)}
            className="w-10 h-10 rounded-xl bg-white border border-blue-200 shadow-2xs overflow-hidden p-0.5 cursor-pointer hover:scale-105 transition group"
            title="Click to expand student directory (点击展开学员列表)"
          >
            <img
              src="/logo.jpeg"
              alt="DLC Favicon"
              className="w-full h-full object-cover rounded-lg group-hover:scale-110 transition"
            />
          </div>

          {/* Student count indicator */}
          <div className="flex flex-col items-center gap-1">
            <span className="text-[10px] font-extrabold text-[#0f2b5c] bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
              {uniqueStudents.length}
            </span>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">
              Students
            </span>
          </div>

          {/* Quick Active Student Avatar */}
          {currentStudent && (
            <div
              onClick={() => setIsSidebarCollapsed(false)}
              className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0f2b5c] to-blue-700 text-white font-black text-xs flex items-center justify-center shadow-xs cursor-pointer hover:ring-2 hover:ring-blue-400 transition"
              title={`Current: ${currentStudent.user.firstName}`}
            >
              {(currentStudent.user.firstName || 'S').charAt(0).toUpperCase()}
            </div>
          )}
        </div>
      ) : (
        <div className="w-full lg:w-96 flex-shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/50 flex flex-col transition-all duration-300">
          {/* Top Controls: Search, Filter, New Button & Collapse Arrow */}
          <div className="p-4 border-b border-slate-200/80 bg-white space-y-3">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search students (A-Z)..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 placeholder-slate-400 outline-none focus:ring-2 focus:ring-[#0f2b5c]/20 focus:border-[#0f2b5c] transition"
                />
              </div>

              {/* Collapse Sidebar Arrow Button */}
              <button
                type="button"
                onClick={() => setIsSidebarCollapsed(true)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition cursor-pointer border border-slate-200/80 active:scale-95"
                title="Hide Student Sidebar (收起学员列表)"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

          {/* Exact Grade / Syllabus Filter Tabs (Tadika, SJKC, SK, SMK) */}
          <div className="relative flex items-center">
            {canScrollLeft && (
              <button
                type="button"
                onClick={() => handleScrollSyllabus('left')}
                className="absolute -left-1 z-10 w-6 h-6 flex items-center justify-center bg-white hover:bg-slate-50 text-slate-700 rounded-full shadow-md border border-slate-200 transition cursor-pointer active:scale-95"
                title="Scroll left"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            )}

            <div
              ref={syllabusScrollRef}
              onScroll={checkSyllabusScroll}
              className="flex bg-slate-100 p-1 rounded-xl text-[11px] font-bold overflow-x-auto scrollbar-none gap-1 scroll-smooth w-full px-0.5"
            >
              <button
                type="button"
                onClick={() => setSyllabusFilter('ALL')}
                className={`px-2 py-1.5 rounded-lg transition text-center whitespace-nowrap cursor-pointer shrink-0 ${
                  syllabusFilter === 'ALL'
                    ? 'bg-[#0f2b5c] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                All ({students.length})
              </button>
              <button
                type="button"
                onClick={() => setSyllabusFilter('TADIKA')}
                className={`px-2 py-1.5 rounded-lg transition text-center whitespace-nowrap flex items-center gap-1 cursor-pointer shrink-0 ${
                  syllabusFilter === 'TADIKA'
                    ? 'bg-[#0f2b5c] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-pink-500" />
                <span>Tadika</span>
                <span className={`text-[9px] px-1 rounded-full font-extrabold ${syllabusFilter === 'TADIKA' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>
                  {totalTadika}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSyllabusFilter('SJKC')}
                className={`px-2 py-1.5 rounded-lg transition text-center whitespace-nowrap flex items-center gap-1 cursor-pointer shrink-0 ${
                  syllabusFilter === 'SJKC'
                    ? 'bg-[#0f2b5c] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <Building className="w-3.5 h-3.5 text-amber-500" />
                <span>SJKC</span>
                <span className={`text-[9px] px-1 rounded-full font-extrabold ${syllabusFilter === 'SJKC' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>
                  {totalSjkc}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSyllabusFilter('SK')}
                className={`px-2 py-1.5 rounded-lg transition text-center whitespace-nowrap flex items-center gap-1 cursor-pointer shrink-0 ${
                  syllabusFilter === 'SK'
                    ? 'bg-[#0f2b5c] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <School className="w-3.5 h-3.5 text-emerald-500" />
                <span>SK</span>
                <span className={`text-[9px] px-1 rounded-full font-extrabold ${syllabusFilter === 'SK' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>
                  {totalSk}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSyllabusFilter('SMK')}
                className={`px-2 py-1.5 rounded-lg transition text-center whitespace-nowrap flex items-center gap-1 cursor-pointer shrink-0 ${
                  syllabusFilter === 'SMK'
                    ? 'bg-[#0f2b5c] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5 text-indigo-500" />
                <span>SMK</span>
                <span className={`text-[9px] px-1 rounded-full font-extrabold ${syllabusFilter === 'SMK' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>
                  {totalSmk}
                </span>
              </button>
            </div>

            {canScrollRight && (
              <button
                type="button"
                onClick={() => handleScrollSyllabus('right')}
                className="absolute -right-1 z-10 w-6 h-6 flex items-center justify-center bg-white hover:bg-slate-50 text-[#0f2b5c] rounded-full shadow-md border border-slate-200 transition cursor-pointer active:scale-95"
                title="Scroll right to view SMK"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* 2-Part Tuition Mode Segmented Tabs */}
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold gap-1">
            <button
              type="button"
              onClick={() => setTuitionModeFilter('PHYSICAL')}
              className={`flex-1 py-1.5 px-2 rounded-lg transition text-center flex items-center justify-center gap-1 cursor-pointer ${
                tuitionModeFilter === 'PHYSICAL'
                  ? 'bg-[#0f2b5c] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <Building className="w-3.5 h-3.5" />
              <span>Physical ({totalPhysical})</span>
            </button>
            <button
              type="button"
              onClick={() => setTuitionModeFilter('ONLINE')}
              className={`flex-1 py-1.5 px-2 rounded-lg transition text-center flex items-center justify-center gap-1 cursor-pointer ${
                tuitionModeFilter === 'ONLINE'
                  ? 'bg-[#0f2b5c] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Online ({totalOnline})</span>
            </button>
            <button
              type="button"
              onClick={() => setTuitionModeFilter('ALL')}
              className={`py-1.5 px-2.5 rounded-lg transition text-center cursor-pointer ${
                tuitionModeFilter === 'ALL'
                  ? 'bg-[#0f2b5c] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              All ({uniqueStudents.length})
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold px-1">
            <span>
              Showing: <strong className="text-slate-800">{filteredStudents.length}</strong> students
            </span>
            <span className="text-slate-400">Click to inspect</span>
          </div>
        </div>

        {/* Students Scrollable List (Organized into 2 Distinct Parts) */}
        <div className="flex-1 overflow-y-auto p-2 space-y-3 max-h-[750px] scrollbar-thin">
          {(() => {
            const renderStudentItem = (st: StudentProfile) => {
              const isSelected = currentStudent?.id === st.id;
              const mode = getTuitionMode(st);
              const matchedInvoices = invoices.filter((i) => isInvoiceForStudent(i, st));
              const studentDue =
                st.unpaidTuition !== undefined
                  ? st.unpaidTuition
                  : matchedInvoices
                      .filter((i) => i.status !== 'PAID')
                      .reduce((sum, i) => sum + i.totalAmount, 0);

              return (
                <div
                  key={st.id}
                  onClick={() => onSelectStudent(st)}
                  className={`p-3 rounded-2xl transition cursor-pointer flex items-center justify-between gap-3 relative select-none ${
                    isSelected
                      ? 'bg-cyan-50/70 border-2 border-cyan-400/80 shadow-xs'
                      : 'bg-white hover:bg-slate-100/80 border border-slate-200/60'
                  }`}
                >
                  {/* Active Indicator Bar on Left */}
                  {isSelected && (
                    <div className="absolute left-0 top-3 bottom-3 w-1 bg-cyan-600 rounded-r-full" />
                  )}

                  <div className="flex items-center gap-3 min-w-0">
                    {/* Avatar / Photo Frame */}
                    <div className="relative flex-shrink-0">
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center font-black text-xs text-white shadow-xs ${
                          st.gender === 'FEMALE'
                            ? 'bg-gradient-to-br from-pink-500 to-rose-600'
                            : 'bg-gradient-to-br from-[#0f2b5c] to-blue-600'
                        }`}
                      >
                        {st.user.firstName.charAt(0)}
                        {st.user.lastName ? st.user.lastName.charAt(0) : ''}
                      </div>
                      {/* Gender badge */}
                      <span
                        className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-black border border-white text-white ${
                          st.gender === 'FEMALE' ? 'bg-pink-500' : 'bg-blue-600'
                        }`}
                      >
                        {st.gender === 'FEMALE' ? '♀' : '♂'}
                      </span>
                    </div>

                    {/* Student Info */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h4
                          className={`text-xs font-black truncate leading-tight uppercase ${
                            isSelected ? 'text-slate-900' : 'text-slate-800'
                          }`}
                        >
                          {(`${st.user.firstName || ''} ${st.user.lastName || ''}`).trim().toUpperCase()}
                        </h4>
                        {st.alternateName && (
                          <span className="text-[10px] text-slate-500 font-normal truncate uppercase">
                            ({st.alternateName.toUpperCase()})
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 uppercase">
                          {st.level.startsWith('TADIKA_')
                            ? 'K1'
                            : st.level.replace('PRIMARY_', 'P').replace('FORM_', 'F')}
                        </span>
                        {/* Tuition Mode Badge */}
                        <span
                          className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded flex items-center gap-0.5 ${
                            mode === 'ONLINE'
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          {mode === 'ONLINE' ? 'Online' : 'Physical'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Badges: Outstanding Tuition */}
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    {studentDue > 0 ? (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200 whitespace-nowrap shadow-2xs">
                        MYR {studentDue.toFixed(2)}
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 whitespace-nowrap">
                        Paid
                      </span>
                    )}
                    <ChevronRight
                      className={`w-3.5 h-3.5 transition ${
                        isSelected ? 'text-cyan-600 translate-x-0.5' : 'text-slate-300'
                      }`}
                    />
                  </div>
                </div>
              );
            };

            if (tuitionModeFilter === 'ALL') {
              return (
                <div className="space-y-4">
                  {/* PART 1: PHYSICAL TUITION */}
                  {physicalFiltered.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="px-2 pt-1 pb-1 text-[11px] font-black text-blue-900 uppercase tracking-wider flex items-center justify-between bg-blue-50/70 p-2 rounded-xl border border-blue-200">
                        <span className="flex items-center gap-1.5">
                          <Building className="w-4 h-4 text-blue-600" />
                          <span>Part 1: Physical Tuition (实体班)</span>
                        </span>
                        <span className="bg-blue-600 text-white px-2 py-0.5 rounded-full text-[10px] font-extrabold">
                          {physicalFiltered.length}
                        </span>
                      </div>
                      <div className="space-y-1">{physicalFiltered.map(renderStudentItem)}</div>
                    </div>
                  )}

                  {/* PART 2: ONLINE TUITION */}
                  {onlineFiltered.length > 0 && (
                    <div className="space-y-1.5 pt-2">
                      <div className="px-2 pt-1 pb-1 text-[11px] font-black text-purple-900 uppercase tracking-wider flex items-center justify-between bg-purple-50/70 p-2 rounded-xl border border-purple-200">
                        <span className="flex items-center gap-1.5">
                          <Globe className="w-4 h-4 text-purple-600" />
                          <span>Part 2: Online Tuition (网课班)</span>
                        </span>
                        <span className="bg-purple-600 text-white px-2 py-0.5 rounded-full text-[10px] font-extrabold">
                          {onlineFiltered.length}
                        </span>
                      </div>
                      <div className="space-y-1">{onlineFiltered.map(renderStudentItem)}</div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <div className="space-y-1.5">
                <div className="px-2 pt-1 pb-1 text-[11px] font-black uppercase tracking-wider flex items-center justify-between p-2 rounded-xl border bg-slate-50 border-slate-200 text-slate-800">
                  <span className="flex items-center gap-1.5">
                    {tuitionModeFilter === 'PHYSICAL' ? (
                      <>
                        <Building className="w-4 h-4 text-blue-600" />
                        <span>Physical Tuition Students (实体线下班)</span>
                      </>
                    ) : (
                      <>
                        <Globe className="w-4 h-4 text-purple-600" />
                        <span>Online Tuition Students (网课线上班)</span>
                      </>
                    )}
                  </span>
                  <span className="bg-slate-700 text-white px-2 py-0.5 rounded-full text-[10px] font-extrabold">
                    {filteredStudents.length}
                  </span>
                </div>
                <div className="space-y-1">{filteredStudents.map(renderStudentItem)}</div>
              </div>
            );
          })()}

          {filteredStudents.length === 0 && (
            <div className="p-8 text-center text-slate-400 text-xs">
              No students found in this section.
            </div>
          )}
        </div>
      </div>
      )}

      {/* ========================================================================= */}
      {/* RIGHT PANE: MASTER-DETAIL STUDENT RECORD (SIMTRAIN STYLE)                 */}
      {/* ========================================================================= */}
      {currentStudent ? (
        <div className="flex-1 flex flex-col bg-white overflow-hidden">
          {/* Sub Navigation Bar: Profile, Enrolment, Billing, Timetable */}
          <div className="border-b border-slate-200/80 bg-slate-50/70 px-6 flex items-center justify-between overflow-x-auto scrollbar-none">
            <div className="flex items-center gap-2">
              {isSidebarCollapsed && (
                <button
                  type="button"
                  onClick={() => setIsSidebarCollapsed(false)}
                  className="p-1.5 mr-1 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-2xs flex items-center gap-1 text-xs font-bold transition cursor-pointer"
                  title="Expand Student Sidebar (展开学员列表)"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-[#0f2b5c]" />
                  <span className="hidden sm:inline">Students</span>
                </button>
              )}
              <button
                onClick={() => setDetailTab('profile')}
                className={`py-3.5 px-4 text-xs font-black border-b-2 transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                  detailTab === 'profile'
                    ? 'border-[#0f2b5c] text-[#0f2b5c] bg-white rounded-t-xl'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <User className="w-4 h-4 text-blue-600" />
                <span>Profile</span>
              </button>

              <button
                onClick={() => setDetailTab('enrolment')}
                className={`py-3.5 px-4 text-xs font-black border-b-2 transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                  detailTab === 'enrolment'
                    ? 'border-[#0f2b5c] text-[#0f2b5c] bg-white rounded-t-xl'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <Layers className="w-4 h-4 text-emerald-600" />
                <span>Enrolment</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-[#0f2b5c]">
                  {enrolledClassesList.length}
                </span>
              </button>

              <button
                onClick={() => setDetailTab('billing')}
                className={`py-3.5 px-4 text-xs font-black border-b-2 transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                  detailTab === 'billing'
                    ? 'border-[#0f2b5c] text-[#0f2b5c] bg-white rounded-t-xl'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <CreditCard className="w-4 h-4 text-amber-500" />
                <span>Billing</span>
                {unpaidBalance > 0 && (
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200">
                    MYR {unpaidBalance.toFixed(2)}
                  </span>
                )}
              </button>

              <button
                onClick={() => setDetailTab('timetable')}
                className={`py-3.5 px-4 text-xs font-black border-b-2 transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                  detailTab === 'timetable'
                    ? 'border-[#0f2b5c] text-[#0f2b5c] bg-white rounded-t-xl'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <Calendar className="w-4 h-4 text-purple-600" />
                <span>Timetable & Dates</span>
              </button>
            </div>

            {/* Quick Action Buttons on Right */}
            <div className="flex items-center gap-2 py-2">
              <button
                onClick={() => onEditStudentClick(currentStudent)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Edit3 className="w-3.5 h-3.5 text-blue-600" />
                <span>Edit</span>
              </button>
              <button
                onClick={() => onDeleteStudentClick(currentStudent)}
                className="px-3 py-1.5 rounded-xl border border-rose-200 text-xs font-bold text-rose-600 hover:bg-rose-50 transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>

          {/* Tab Content Area */}
          <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
            {/* ================================================================= */}
            {/* 1. PROFILE TAB                                                    */}
            {/* ================================================================= */}
            {detailTab === 'profile' && (
              <div className="space-y-6 animate-in fade-in">
                {/* Top Student Hero Card (Matching SimTrain Callout Illustration) */}
                <div className="relative rounded-3xl bg-gradient-to-r from-slate-50 via-blue-50/40 to-indigo-50/40 border border-slate-200/80 p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 overflow-hidden shadow-xs">
                  {/* Background decoration */}
                  <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-blue-100/40 to-transparent pointer-events-none" />

                  {/* Student Avatar Illustration Frame */}
                  <div className="relative flex-shrink-0">
                    <div className="w-24 h-24 md:w-28 md:h-28 rounded-3xl bg-white border-2 border-slate-200 shadow-md flex items-center justify-center overflow-hidden p-2">
                      <div
                        className={`w-full h-full rounded-2xl flex items-center justify-center text-3xl font-black text-white shadow-inner ${
                          currentStudent.gender === 'FEMALE'
                            ? 'bg-gradient-to-br from-pink-400 via-rose-500 to-pink-600'
                            : 'bg-gradient-to-br from-[#0f2b5c] via-blue-600 to-indigo-600'
                        }`}
                      >
                        {currentStudent.user.firstName.charAt(0)}
                        {currentStudent.user.lastName ? currentStudent.user.lastName.charAt(0) : ''}
                      </div>
                    </div>

                    {/* Gender badge icon */}
                    <div
                      className={`absolute -bottom-2 -right-2 w-7 h-7 rounded-full flex items-center justify-center text-xs font-black border-2 border-white shadow-sm text-white ${
                        currentStudent.gender === 'FEMALE' ? 'bg-pink-500' : 'bg-blue-600'
                      }`}
                    >
                      {currentStudent.gender === 'FEMALE' ? '♀' : '♂'}
                    </div>
                  </div>

                  {/* Hero Information */}
                  <div className="text-center md:text-left flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-slate-200/80 text-slate-700">
                        {currentStudent.level.startsWith('TADIKA_')
                          ? 'K1'
                          : currentStudent.level.replace('_', ' ')}
                      </span>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-200">
                        Active
                      </span>
                      <span
                        className={`text-xs font-extrabold px-2.5 py-0.5 rounded-lg border flex items-center gap-1 ${
                          getTuitionMode(currentStudent) === 'ONLINE'
                            ? 'bg-purple-100 text-purple-800 border-purple-200'
                            : 'bg-blue-100 text-blue-800 border-blue-200'
                        }`}
                      >
                        {getTuitionMode(currentStudent) === 'ONLINE' ? 'Online Tuition (网课班)' : 'Physical Tuition (实体班)'}
                      </span>
                    </div>

                    <h2 className="text-2xl md:text-3xl font-black text-slate-900 mt-2 tracking-tight">
                      {currentStudent.user.firstName} {currentStudent.user.lastName}
                    </h2>
                    {currentStudent.alternateName && (
                      <p className="text-sm font-semibold text-slate-500">
                        Alternate / Chinese: {currentStudent.alternateName}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-slate-600 mt-3 pt-3 border-t border-slate-200/60 font-medium">
                      <div className="flex items-center gap-1.5">
                        <School className="w-3.5 h-3.5 text-blue-600" />
                        <span>{currentStudent.schoolName}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                        <span>
                          Package: <strong>{currentStudent.packageId || 'Tuition Package'}</strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <DollarSign className="w-3.5 h-3.5 text-amber-600" />
                        <span>
                          Monthly Tuition: <strong>RM {currentStudent.monthlyFee}</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recreated Profile Cards: Exactly Matched to Google Form Data (No Address) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* CARD 1: Student Information (学生基本资料) */}
                  <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                      <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm text-slate-900">Student Information (学生资料)</h3>
                        <p className="text-[11px] text-slate-400">Verified from Google Form Registration</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3.5 text-xs">
                      <div>
                        <span className="text-[11px] text-slate-400 block font-medium">Student Name (学生姓名)</span>
                        <span className="font-bold text-slate-900 block text-sm">
                          {currentStudent.user.firstName}
                        </span>
                      </div>

                      <div>
                        <span className="text-[11px] text-slate-400 block font-medium">Chinese Name (中文名)</span>
                        <span className="font-bold text-slate-900 block text-sm">
                          {currentStudent.user.lastName || currentStudent.alternateName || '-'}
                        </span>
                      </div>

                      <div>
                        <span className="text-[11px] text-slate-400 block font-medium">IC / Passport No (身份证号)</span>
                        <span className="font-bold text-slate-900 font-mono block">
                          {currentStudent.icOrPassport || '-'}
                        </span>
                      </div>

                      <div>
                        <span className="text-[11px] text-slate-400 block font-medium">Student Code (学号)</span>
                        <span className="font-bold text-slate-900 font-mono block">
                          {currentStudent.studentCode && currentStudent.studentCode !== '-'
                            ? currentStudent.studentCode
                            : '- (No Code / Online)'}
                        </span>
                      </div>

                      <div>
                        <span className="text-[11px] text-slate-400 block font-medium">Gender (性别)</span>
                        <span className="font-bold text-slate-900 block">
                          {currentStudent.gender === 'FEMALE' ? 'Female (女 ♀)' : 'Male (男 ♂)'}
                        </span>
                      </div>

                      <div className="col-span-2">
                        <span className="text-[11px] text-slate-400 block font-medium">School Name (就读学校)</span>
                        <span className="font-bold text-slate-900 flex items-center gap-1.5 mt-0.5">
                          <School className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                          <span>{currentStudent.schoolName}</span>
                        </span>
                      </div>

                      <div>
                        <span className="text-[11px] text-slate-400 block font-medium">Grade / Standard (年级)</span>
                        <span className="font-bold text-slate-900 block">
                          {currentStudent.level.replace('PRIMARY_', 'Primary ').replace('FORM_', 'Form ').replace('TADIKA_', 'Tadika ')}
                        </span>
                      </div>

                      <div>
                        <span className="text-[11px] text-slate-400 block font-medium">Syllabus (体系)</span>
                        <span className="font-bold text-slate-900 block">
                          {currentStudent.syllabus === 'SJKC'
                            ? 'SJKC (华小体系)'
                            : currentStudent.syllabus === 'SK'
                            ? 'SK (国小体系)'
                            : currentStudent.syllabus === 'SMK'
                            ? 'SMK (国中体系)'
                            : 'Tadika (幼教启蒙)'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* CARD 2: Tuition Package & Schedule (补习配套与时间) */}
                  <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                      <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                        <GraduationCap className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm text-slate-900">Tuition Package & Schedule (补习课程)</h3>
                        <p className="text-[11px] text-slate-400">Class Enrolment & Schedule Details</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3.5 text-xs">
                      <div>
                        <span className="text-[11px] text-slate-400 block font-medium">Tuition Mode (补习模式)</span>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold mt-0.5 ${
                            getTuitionMode(currentStudent) === 'ONLINE'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {getTuitionMode(currentStudent) === 'ONLINE' ? (
                            <>
                              <Globe className="w-3 h-3 text-purple-600" />
                              <span>Online (网课班)</span>
                            </>
                          ) : (
                            <>
                              <Building className="w-3 h-3 text-blue-600" />
                              <span>Physical (实体班)</span>
                            </>
                          )}
                        </span>
                      </div>

                      <div>
                        <span className="text-[11px] text-slate-400 block font-medium">Monthly Tuition (每月学费)</span>
                        <span className="font-black text-emerald-700 text-sm block">
                          RM {currentStudent.monthlyFee}.00 / month
                        </span>
                      </div>

                      <div className="col-span-2">
                        <span className="text-[11px] text-slate-400 block font-medium">Enrolled Package (所选配套)</span>
                        <span className="font-bold text-slate-900 block mt-0.5">
                          {currentStudent.packageId || 'Single / Full Subject Package'}
                        </span>
                      </div>

                      <div className="col-span-2">
                        <span className="text-[11px] text-slate-400 block font-medium">Tuition Schedule (上课时间)</span>
                        <span className="font-bold text-slate-900 flex items-center gap-1.5 mt-0.5">
                          <Calendar className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" />
                          <span>{currentStudent.preferredTimeSlot || 'Standard Class Hours (1PM-3PM / 3PM-5PM)'}</span>
                        </span>
                      </div>

                      <div className="col-span-2">
                        <span className="text-[11px] text-slate-400 block font-medium">Enrolled Classes ({enrolledClassesList.length})</span>
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          {enrolledClassesList.length > 0 ? (
                            enrolledClassesList.map((cls) => (
                              <span
                                key={cls.id}
                                className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-md font-semibold text-[11px] border border-blue-200"
                              >
                                {cls.name}
                              </span>
                            ))
                          ) : (
                            <span className="text-slate-600 font-semibold text-[11px]">
                              {currentStudent.packageId?.includes('Full')
                                ? 'BC, BM, BI, MATHS, SC (全科辅导)'
                                : 'Active Enrolled Subject'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CARD 3: Parent & Contact Details (家长与联络资料) */}
                  <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4 md:col-span-2">
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                      <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                        <Phone className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm text-slate-900">Parent & Contact Information (家长与联络)</h3>
                        <p className="text-[11px] text-slate-400">Emergency Contact & Automated Billing WhatsApp Alerts</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-[11px] text-slate-400 block font-medium">Parent / Guardian Name (家长姓名)</span>
                        <span className="font-bold text-slate-900 text-sm block mt-0.5">
                          {currentStudent.parentName || '-'}
                        </span>
                      </div>

                      <div>
                        <span className="text-[11px] text-slate-400 block font-medium">Parent Phone / WhatsApp (联络电话)</span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="font-bold text-slate-900 font-mono text-sm">
                            {currentStudent.parentPhone || currentStudent.user.phoneNumber || '-'}
                          </span>
                          {currentStudent.parentPhone && (
                            <a
                              href={`https://wa.me/${currentStudent.parentPhone.replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2 py-0.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[10px] font-bold rounded-md transition"
                            >
                              WhatsApp
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ================================================================= */}
            {/* 2. ENROLMENT TAB                                                  */}
            {/* ================================================================= */}
            {detailTab === 'enrolment' && (
              <div className="space-y-6 animate-in fade-in">
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Enrolled Classes ({enrolledClassesList.length})
                    </h3>
                    <p className="text-xs text-slate-500">
                      Total Monthly Tuition: <strong className="text-blue-700 font-mono">RM {currentStudent.monthlyFee}</strong>
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      onEnrollClassesClick
                        ? onEnrollClassesClick(currentStudent)
                        : onEditStudentClick(currentStudent)
                    }
                    className="px-3.5 py-2 bg-[#0f2b5c] text-white rounded-xl text-xs font-bold hover:bg-blue-900 transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Manage Classes</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {enrolledClassesList.map((cls) => (
                    <div
                      key={cls.id}
                      className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-xs space-y-2 relative overflow-hidden"
                    >
                      <div
                        className="absolute left-0 top-0 bottom-0 w-1.5"
                        style={{ backgroundColor: cls.colorCode || '#2563eb' }}
                      />
                      <div className="pl-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                            {cls.code}
                          </span>
                          <span className="text-xs font-bold text-slate-900 font-mono">
                            RM {cls.monthlyFeeMYR}/mo
                          </span>
                        </div>

                        <h4 className="text-sm font-black text-slate-900 mt-1">{cls.name}</h4>

                        <div className="text-xs text-slate-500 space-y-1 mt-2">
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>
                              {cls.dayName} {cls.startTime} - {cls.endTime}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <School className="w-3.5 h-3.5 text-slate-400" />
                            <span>
                              {cls.classroom} • {cls.tutorName}
                            </span>
                          </div>

                          {cls.meetingUrl && (
                            <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-col gap-2">
                              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/80 rounded-xl p-2.5 space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-black uppercase text-blue-900 flex items-center gap-1">
                                    <Video className="w-3.5 h-3.5 text-blue-600" />
                                    <span>VooV Meeting (腾讯会议)</span>
                                  </span>
                                  <a
                                    href={cls.meetingUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="px-2.5 py-1 rounded-lg bg-[#0f2b5c] hover:bg-blue-800 text-white font-extrabold text-[10px] flex items-center gap-1 shadow-2xs transition cursor-pointer"
                                  >
                                    <span>Join VooV Live</span>
                                    <ExternalLink className="w-2.5 h-2.5 text-amber-300" />
                                  </a>
                                </div>
                                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                                  <div className="bg-white px-2 py-1 rounded-md border border-blue-100 flex items-center justify-between shadow-2xs">
                                    <span className="text-slate-500 font-sans font-medium">Meeting ID:</span>
                                    <strong className="text-blue-950 font-bold select-all">{cls.meetingId || '454-099-4938'}</strong>
                                  </div>
                                  <div className="bg-white px-2 py-1 rounded-md border border-blue-100 flex items-center justify-between shadow-2xs">
                                    <span className="text-slate-500 font-sans font-medium">Password:</span>
                                    <strong className="text-blue-950 font-bold select-all">{cls.meetingPassword || '816933'}</strong>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                  {enrolledClassesList.length === 0 && (
                    <div className="col-span-2 p-8 text-center text-slate-400 text-xs bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                      No classes currently enrolled. Click "Manage Classes" to enroll this student.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ================================================================= */}
            {/* 3. BILLING TAB                                                    */}
            {/* ================================================================= */}
            {detailTab === 'billing' && (
              <div className="space-y-6 animate-in fade-in">
                {/* Billing Summary Banner */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4">
                    <span className="text-xs font-bold text-rose-700 uppercase tracking-wider block">
                      Outstanding Balance
                    </span>
                    <span className="text-2xl font-black text-rose-900 font-mono mt-1 block">
                      MYR {unpaidBalance.toFixed(2)}
                    </span>
                    <span className="text-[10px] text-rose-600 font-medium">
                      {unpaidBalance > 0 ? 'Pending payment' : 'All clear!'}
                    </span>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
                    <span className="text-xs font-bold text-blue-700 uppercase tracking-wider block">
                      Monthly Tuition Rate
                    </span>
                    <span className="text-2xl font-black text-blue-900 font-mono mt-1 block">
                      RM {currentStudent.monthlyFee.toFixed(2)}
                    </span>
                    <span className="text-[10px] text-blue-600 font-medium">Recurring tuition</span>
                  </div>

                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
                    <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider block">
                      Total Invoices
                    </span>
                    <span className="text-2xl font-black text-emerald-900 font-mono mt-1 block">
                      {studentInvoices.length}
                    </span>
                    <span className="text-[10px] text-emerald-600 font-medium">Recorded in system</span>
                  </div>
                </div>

                {/* Invoices List */}
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                  <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Invoices & Tuition Receipts
                    </h3>
                    {onNavigateToBilling && (
                      <button
                        onClick={() => onNavigateToBilling(currentStudent.id)}
                        className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
                      >
                        <span>Open Billing Module</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="divide-y divide-slate-100">
                    {studentInvoices.map((inv) => (
                      <div
                        key={inv.id}
                        className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50 transition"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-slate-900 font-mono">
                              {inv.invoiceNumber}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                inv.status === 'PAID'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-rose-100 text-rose-700'
                              }`}
                            >
                              {inv.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Issued: {inv.issueDate} • Due: {inv.dueDate}
                          </p>
                        </div>

                        <div className="text-right">
                          <span className="text-sm font-black text-slate-900 font-mono block">
                            RM {inv.totalAmount.toFixed(2)}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {inv.receiptNumber ? `RCP: ${inv.receiptNumber}` : 'Unpaid'}
                          </span>
                        </div>
                      </div>
                    ))}

                    {studentInvoices.length === 0 && (
                      <div className="p-6 text-center text-slate-400 text-xs">
                        No invoices generated for this student yet.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ================================================================= */}
            {/* 4. TIMETABLE TAB                                                  */}
            {/* ================================================================= */}
            {detailTab === 'timetable' && (
              <div className="space-y-6 animate-in fade-in">
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Weekly Timetable & Schedule Sessions
                    </h3>
                    <p className="text-xs text-slate-500">
                      Time slot: {currentStudent.preferredTimeSlot || '09:00 - 11:00'}
                    </p>
                  </div>
                  {onOpenTimetable && (
                    <button
                      onClick={() => onOpenTimetable(currentStudent)}
                      className="px-3.5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-xs font-bold hover:shadow-md transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Full Schedule Calendar</span>
                    </button>
                  )}
                </div>

                {/* Day sessions */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day, idx) => {
                    const dayClasses = enrolledClassesList.filter((c) => c.dayOfWeek === idx + 1);

                    return (
                      <div
                        key={day}
                        className="bg-white rounded-2xl p-3 border border-slate-200/90 shadow-2xs space-y-2"
                      >
                        <div className="text-xs font-black text-slate-900 border-b border-slate-100 pb-1.5">
                          {day}
                        </div>

                        {dayClasses.map((c) => (
                          <div
                            key={c.id}
                            className="p-2 rounded-xl text-[11px] font-bold text-white shadow-2xs space-y-1"
                            style={{ backgroundColor: c.colorCode || '#2563eb' }}
                          >
                            <div className="truncate">{c.name}</div>
                            <div className="text-[10px] font-normal opacity-90">
                              {c.startTime} - {c.endTime}
                            </div>
                            <div className="text-[9px] opacity-75 truncate">{c.classroom}</div>
                            {c.meetingUrl && (
                              <a
                                href={c.meetingUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-1 inline-flex items-center gap-1 text-[9px] font-extrabold px-2 py-0.5 rounded-md bg-white/25 hover:bg-white/40 text-white transition shadow-2xs"
                              >
                                <Video className="w-2.5 h-2.5" />
                                <span>Join VooV</span>
                                <ExternalLink className="w-2 h-2" />
                              </a>
                            )}
                          </div>
                        ))}

                        {dayClasses.length === 0 && (
                          <div className="text-[10px] text-slate-300 italic text-center py-4">
                            No class
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center p-12 text-slate-400 text-xs">
          Select a student from the directory to inspect their full record.
        </div>
      )}
    </div>
  );
};
