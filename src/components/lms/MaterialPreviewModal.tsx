import React, { useState } from 'react';
import {
  FileText,
  Presentation,
  Video,
  Download,
  X,
  Users,
  Eye,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Sparkles,
  School,
  CheckCircle2,
  Phone,
  Building,
  Globe,
  Search,
  BookOpen,
} from 'lucide-react';
import type { MaterialItem, StudentProfile, ClassItem } from '../../types';
import { getTuitionMode } from '../crm/StudentRecordsManagementView';

interface MaterialPreviewModalProps {
  material: MaterialItem;
  students: StudentProfile[];
  classes: ClassItem[];
  initialTab?: 'document' | 'students';
  onClose: () => void;
  onDownload: (material: MaterialItem) => void;
}

export const MaterialPreviewModal: React.FC<MaterialPreviewModalProps> = ({
  material,
  students,
  classes,
  initialTab = 'document',
  onClose,
  onDownload,
}) => {
  const [activeTab, setActiveTab] = useState<'document' | 'students'>(initialTab);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [studentSearch, setStudentSearch] = useState<string>('');
  const [studentCohortFilter, setStudentCohortFilter] = useState<'ALL' | 'PHYSICAL' | 'ONLINE'>('ALL');

  const totalPages = material.type === 'SLIDES_PPT' ? 4 : 3;

  // Find eligible students who can view this material
  const eligibleStudents = students.filter((st) => {
    // 1. Direct class enrollment match
    if (st.enrolledClasses?.includes(material.classId)) {
      return true;
    }

    // 2. Class name matching student's enrolled classes
    const enrolledClassObjects = classes.filter((c) => st.enrolledClasses?.includes(c.id));
    if (enrolledClassObjects.some((c) => c.name.toLowerCase() === material.className.toLowerCase())) {
      return true;
    }

    // 3. Subject and Grade/Level matching
    const matSub = (material.subject || '').toLowerCase();
    const matGrd = (material.grade || '').toLowerCase();
    const stLevel = (st.level || '').toLowerCase().replace('_', ' ');

    const gradeMatches =
      (matGrd.includes('primary 1') && stLevel.includes('primary 1')) ||
      (matGrd.includes('primary 2') && stLevel.includes('primary 2')) ||
      (matGrd.includes('primary 3') && stLevel.includes('primary 3')) ||
      (matGrd.includes('primary 4') && stLevel.includes('primary 4')) ||
      (matGrd.includes('primary 5') && stLevel.includes('primary 5')) ||
      (matGrd.includes('primary 6') && stLevel.includes('primary 6')) ||
      (matGrd.includes('tadika') && stLevel.includes('tadika'));

    if (gradeMatches) {
      if (matSub.includes('chinese') || matSub.includes('华文') || matSub.includes('bc')) {
        return st.enrolledSubjects?.includes('bc') || st.syllabus === 'SJKC';
      }
      if (matSub.includes('melayu') || matSub.includes('bm')) {
        return st.enrolledSubjects?.includes('bm') || st.syllabus === 'SK';
      }
      if (matSub.includes('math')) {
        return st.enrolledSubjects?.includes('math');
      }
      if (matSub.includes('science') || matSub.includes('sc')) {
        return st.enrolledSubjects?.includes('sci');
      }
      if (matSub.includes('english') || matSub.includes('bi')) {
        return st.enrolledSubjects?.includes('bi');
      }
      return true;
    }

    return false;
  });

  // Filter students by search and cohort
  const filteredStudents = eligibleStudents.filter((st) => {
    const q = studentSearch.toLowerCase();
    const matchesSearch =
      st.user.firstName.toLowerCase().includes(q) ||
      st.user.lastName.toLowerCase().includes(q) ||
      st.studentCode.toLowerCase().includes(q) ||
      (st.schoolName && st.schoolName.toLowerCase().includes(q));

    const mode = getTuitionMode(st);
    const matchesCohort =
      studentCohortFilter === 'ALL' || mode === studentCohortFilter;

    return matchesSearch && matchesCohort;
  });

  // Generate realistic SVG preview pages based on subject & type
  const renderPreviewPageSvg = (pageNum: number) => {
    const title = material.title;
    const chapter = material.chapter;
    const subject = material.subject;
    const grade = material.grade || 'Primary Level';

    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 900 1200"
        className="w-full h-auto bg-white shadow-xl rounded-xl border border-slate-200 select-none"
        style={{
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          transform: `scale(${zoomLevel / 100})`,
          transformOrigin: 'top center',
          transition: 'transform 0.2s ease',
        }}
      >
        {/* Document Border & Page Background */}
        <rect width="900" height="1200" fill="#ffffff" />
        <rect x="40" y="40" width="820" height="1120" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" rx="8" />

        {/* DLC Centre Header Banner */}
        <rect x="40" y="40" width="820" height="115" fill="#0f2b5c" rx="8 8 0 0" />
        <text x="70" y="80" fontSize="22" fontWeight="bold" fill="#ffffff" letterSpacing="1">
          DREAM LEARNING CENTER • 梦想补习中心
        </text>
        <text x="70" y="108" fontSize="13" fill="#93c5fd">
          Official Courseware &amp; Revision Material • Syllabus: KSSR Semakan / UASA Standard
        </text>
        <text x="70" y="132" fontSize="11" fill="#cbd5e1">
          Class: {material.className} | Subject: {subject} | {grade} | Week {material.weekNumber}
        </text>

        {/* Watermark / Header Rule */}
        <line x1="40" y1="155" x2="860" y2="155" stroke="#e2e8f0" strokeWidth="2" />

        {/* Title & Chapter Block */}
        <rect x="70" y="175" width="760" height="100" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1" rx="8" />
        <text x="95" y="210" fontSize="16" fontWeight="bold" fill="#0f172a">
          {title}
        </text>
        <text x="95" y="238" fontSize="13" fontWeight="600" fill="#2563eb">
          {chapter} • Page {pageNum} of {totalPages}
        </text>
        <text x="95" y="260" fontSize="11" fill="#64748b">
          Release Date: {material.releaseDate} • File Size: {material.fileSize} • Authorized DLC Student Copy
        </text>

        {pageNum === 1 && (
          <>
            {/* Section 1: Lesson Overview */}
            <rect x="70" y="300" width="760" height="180" fill="#eff6ff" stroke="#bfdbfe" rx="8" />
            <text x="95" y="335" fontSize="15" fontWeight="bold" fill="#1e3a8a">
              📌 Lesson Key Objectives &amp; Exam Focus (重点提炼)
            </text>
            <text x="95" y="370" fontSize="13" fill="#1e293b">
              1. Master essential definitions, terminology, and core rules for {chapter}.
            </text>
            <text x="95" y="405" fontSize="13" fill="#1e293b">
              2. Step-by-step problem-solving model questions commonly tested in school assessments.
            </text>
            <text x="95" y="440" fontSize="13" fill="#1e293b">
              3. Avoid common mistakes, tricky phrasing traps, and formatting pitfalls.
            </text>

            {/* Section 2: Core Concept Notes */}
            <text x="70" y="520" fontSize="16" fontWeight="bold" fill="#0f172a">
              PART 1: CORE THEORY &amp; FORMULA FRAMEWORK (核心概念解析)
            </text>
            <rect x="70" y="540" width="760" height="240" fill="#ffffff" stroke="#e2e8f0" rx="8" />
            <text x="95" y="580" fontSize="14" fontWeight="600" fill="#334155">
              • Definition &amp; Conceptual Foundation:
            </text>
            <text x="110" y="615" fontSize="13" fill="#475569">
              This unit covers the foundational principles required for {subject} {grade}.
            </text>
            <text x="110" y="645" fontSize="13" fill="#475569">
              Students must write down all intermediate working steps to obtain full method marks (M1, A1).
            </text>

            <rect x="95" y="670" width="710" height="85" fill="#f8fafc" stroke="#cbd5e1" strokeDasharray="4" rx="6" />
            <text x="115" y="705" fontSize="13" fontWeight="bold" fill="#0f2b5c">
              [KEY FORMULA / 重点公式 / TATABAHASA FORMULA]:
            </text>
            <text x="115" y="735" fontSize="14" fontWeight="bold" fill="#2563eb">
              Standard Approach: (Base Quantity × Rate) + Application Factor = Final Result
            </text>

            {/* Section 3: Model Example */}
            <text x="70" y="820" fontSize="16" fontWeight="bold" fill="#0f172a">
              PART 2: WORKED MODEL QUESTION 1 (典型例题精讲与解题思路)
            </text>
            <rect x="70" y="840" width="760" height="260" fill="#fdfcfb" stroke="#fed7aa" rx="8" />
            <text x="95" y="880" fontSize="14" fontWeight="bold" fill="#9a3412">
              Question 1 (Demonstration Problem):
            </text>
            <text x="95" y="915" fontSize="13" fill="#334155">
              Analyze the given situation, formulate the corresponding equation, and calculate the solution.
            </text>
            <text x="95" y="955" fontSize="13" fontWeight="600" fill="#0f172a">
              Solution Steps (标准解题步骤):
            </text>
            <text x="110" y="990" fontSize="13" fill="#047857">
              Step 1: Identify given variables and required targets.
            </text>
            <text x="110" y="1020" fontSize="13" fill="#047857">
              Step 2: Apply the designated formula accurately.
            </text>
            <text x="110" y="1050" fontSize="13" fill="#047857">
              Step 3: State the final unit clearly with complete conclusion.
            </text>
          </>
        )}

        {pageNum === 2 && (
          <>
            {/* Page 2: Practice Exercises */}
            <text x="70" y="320" fontSize="17" fontWeight="bold" fill="#0f172a">
              SECTION B: STUDENT PRACTICE &amp; DRILL WORKSHEET (课堂实战演练)
            </text>
            <text x="70" y="348" fontSize="12" fill="#64748b">
              Instructions: Attempt all questions below independently. Verify your workings against tutor explanations.
            </text>

            {/* Drill 1 */}
            <rect x="70" y="375" width="760" height="200" fill="#ffffff" stroke="#e2e8f0" rx="8" />
            <text x="95" y="415" fontSize="14" fontWeight="bold" fill="#1e293b">
              Question 1 (Standard Level - 5 Marks)
            </text>
            <text x="95" y="445" fontSize="13" fill="#334155">
              Read the question prompt carefully and complete the exercises according to the rubric.
            </text>
            <rect x="95" y="465" width="710" height="90" fill="#f8fafc" stroke="#cbd5e1" strokeDasharray="4" rx="6" />
            <text x="115" y="515" fontSize="13" fill="#94a3b8" fontStyle="italic">
              [Working Space / 学生解答区 - Write your solution here]
            </text>

            {/* Drill 2 */}
            <rect x="70" y="600" width="760" height="220" fill="#ffffff" stroke="#e2e8f0" rx="8" />
            <text x="95" y="640" fontSize="14" fontWeight="bold" fill="#1e293b">
              Question 2 (HOTS / KBAT Higher Order Thinking - 8 Marks)
            </text>
            <text x="95" y="670" fontSize="13" fill="#334155">
              Examine the chart/diagram provided and evaluate the trend over the consecutive periods.
            </text>
            <rect x="95" y="695" width="710" height="105" fill="#f8fafc" stroke="#cbd5e1" strokeDasharray="4" rx="6" />
            <text x="115" y="750" fontSize="13" fill="#94a3b8" fontStyle="italic">
              [Working Space / 学生解答区 - Show full mathematical or grammatical justification]
            </text>

            {/* Drill 3 */}
            <rect x="70" y="845" width="760" height="240" fill="#ffffff" stroke="#e2e8f0" rx="8" />
            <text x="95" y="885" fontSize="14" fontWeight="bold" fill="#1e293b">
              Question 3 (Speed &amp; Accuracy Drill - 6 Marks)
            </text>
            <text x="95" y="915" fontSize="13" fill="#334155">
              Fill in the missing blanks with appropriate terms and complete the structured table.
            </text>
            <rect x="95" y="935" width="710" height="130" fill="#f8fafc" stroke="#cbd5e1" strokeDasharray="4" rx="6" />
            <text x="115" y="1005" fontSize="13" fill="#94a3b8" fontStyle="italic">
              [Working Space / 学生解答区]
            </text>
          </>
        )}

        {pageNum >= 3 && (
          <>
            {/* Page 3: Summary & Answer Keys */}
            <text x="70" y="320" fontSize="17" fontWeight="bold" fill="#0f172a">
              SECTION C: COMPREHENSIVE RECAP &amp; SELF-CHECK (单元小结与自测)
            </text>

            <rect x="70" y="355" width="760" height="280" fill="#f0fdf4" stroke="#bbf7d0" rx="8" />
            <text x="95" y="395" fontSize="15" fontWeight="bold" fill="#166534">
              ✅ Weekly Mastery Checklist (每周学习自测表)
            </text>
            <text x="95" y="435" fontSize="13" fill="#14532d">
              ☑ Understand all fundamental definitions introduced in {chapter}.
            </text>
            <text x="95" y="475" fontSize="13" fill="#14532d">
              ☑ Completed all Questions 1 to 3 with verified step-by-step solutions.
            </text>
            <text x="95" y="515" fontSize="13" fill="#14532d">
              ☑ Able to explain the solution logic clearly to the tutor or classmates.
            </text>
            <text x="95" y="555" fontSize="13" fill="#14532d">
              ☑ Ready for the upcoming weekly diagnostic review quiz.
            </text>

            {/* Tutor Feedback Note */}
            <rect x="70" y="660" width="760" height="200" fill="#f8fafc" stroke="#cbd5e1" rx="8" />
            <text x="95" y="700" fontSize="15" fontWeight="bold" fill="#0f2b5c">
              💬 Tutor Teaching Note (教师备课寄语):
            </text>
            <text x="95" y="735" fontSize="13" fill="#334155">
              "Diligent practice and systematic review are the golden keys to academic confidence."
            </text>
            <text x="95" y="765" fontSize="13" fill="#64748b">
              For any questions regarding this worksheet, please consult your tutor during class sessions
            </text>
            <text x="95" y="790" fontSize="13" fill="#64748b">
              or post in the Student Discussion Hub.
            </text>

            {/* DLC Quality Stamp */}
            <circle cx="740" cy="980" r="55" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3" />
            <text x="740" y="975" fontSize="10" fontWeight="bold" fill="#475569" textAnchor="middle">
              DREAM LEARNING
            </text>
            <text x="740" y="990" fontSize="9" fontWeight="bold" fill="#2563eb" textAnchor="middle">
              CURRICULUM
            </text>
            <text x="740" y="1005" fontSize="8" fill="#64748b" textAnchor="middle">
              VERIFIED ✓
            </text>
          </>
        )}

        {/* Footer */}
        <text x="70" y="1135" fontSize="10" fill="#94a3b8">
          © 2026 Dream Learning Centre. All Rights Reserved. Strictly for registered enrolled students.
        </text>
        <text x="830" y="1135" fontSize="10" fill="#94a3b8" textAnchor="end">
          Page {pageNum} of {totalPages}
        </text>
      </svg>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto flex items-center justify-center animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-5xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto flex flex-col max-h-[94vh]">
        {/* Header Bar */}
        <div className="bg-gradient-to-r from-[#0f2b5c] via-indigo-900 to-blue-900 text-white p-5 sm:p-6 flex-shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-bold">
                  {material.subject}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-white text-[10px] font-semibold">
                  Week {material.weekNumber}
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-amber-400 text-amber-950 text-[10px] font-black">
                  {material.grade || 'Primary'}
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/90 text-white text-[10px] font-bold">
                  {material.fileSize}
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-black tracking-tight">
                {material.title}
              </h2>
              <p className="text-blue-200 text-xs mt-0.5">
                {material.chapter} • Class: {material.className}
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onDownload(material)}
                className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-xs rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download ({material.fileSize})</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 mt-5 border-t border-white/10 pt-3">
            <button
              type="button"
              onClick={() => setActiveTab('document')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'document'
                  ? 'bg-white text-[#0f2b5c] shadow-sm'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Document Viewer (课件预览)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('students')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'students'
                  ? 'bg-white text-[#0f2b5c] shadow-sm'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Eligible Students with Access (权限学员名单)</span>
              <span
                className={`px-2 py-0.2 rounded-full text-[10px] font-extrabold ${
                  activeTab === 'students'
                    ? 'bg-[#0f2b5c] text-white'
                    : 'bg-white/20 text-white'
                }`}
              >
                {eligibleStudents.length}
              </span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50">
          {activeTab === 'document' ? (
            /* TAB 1: DOCUMENT VIEWER */
            <div className="space-y-4 max-w-3xl mx-auto">
              {/* Document Toolbar */}
              <div className="bg-white p-3 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-3 sticky top-0 z-10 backdrop-blur-md">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                    title="Previous Page"
                  >
                    <ChevronLeft className="w-4 h-4 text-slate-700" />
                  </button>

                  <span className="text-xs font-bold text-slate-700 font-mono px-2">
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                    title="Next Page"
                  >
                    <ChevronRight className="w-4 h-4 text-slate-700" />
                  </button>
                </div>

                {/* Zoom Controls */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setZoomLevel((z) => Math.max(70, z - 10))}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                    title="Zoom Out"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-bold text-slate-600 font-mono w-12 text-center">
                    {zoomLevel}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoomLevel((z) => Math.min(140, z + 10))}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                    title="Zoom In"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoomLevel(100)}
                    className="text-[10px] font-bold text-blue-600 hover:bg-blue-50 px-2 py-1.5 rounded-lg ml-1 cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>

              {/* Rendered Page Preview */}
              <div className="overflow-x-auto pb-4 flex justify-center">
                <div className="w-full max-w-2xl transition-all">
                  {renderPreviewPageSvg(currentPage)}
                </div>
              </div>

              {/* Download CTA Ribbon */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
                <div>
                  <h4 className="text-xs font-extrabold text-blue-950 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>Ready to distribute or study offline?</span>
                  </h4>
                  <p className="text-[11px] text-blue-800/80 mt-0.5">
                    Download the complete {material.fileSize} PDF document with full vector clarity.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onDownload(material)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Document Now</span>
                </button>
              </div>
            </div>
          ) : (
            /* TAB 2: ELIGIBLE STUDENTS WITH ACCESS ROSTER */
            <div className="space-y-4 max-w-4xl mx-auto">
              {/* Access Description & Stat Cards */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-blue-600" />
                      <span>Student Access Permissions for "{material.title}"</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      The following students have permission to access and view this courseware based on their enrolled subjects, grade ({material.grade || 'All Grades'}), and cohort class ({material.className}).
                    </p>
                  </div>

                  <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-black">
                    {eligibleStudents.length} Students Permitted
                  </span>
                </div>

                {/* Filter & Search Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <div className="relative flex-1 min-w-[220px]">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      placeholder="Search student by name, school, IC..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setStudentCohortFilter('ALL')}
                      className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                        studentCohortFilter === 'ALL'
                          ? 'bg-[#0f2b5c] text-white shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      All ({eligibleStudents.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setStudentCohortFilter('PHYSICAL')}
                      className={`px-3 py-1 rounded-lg transition flex items-center gap-1 cursor-pointer ${
                        studentCohortFilter === 'PHYSICAL'
                          ? 'bg-[#0f2b5c] text-white shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Building className="w-3 h-3" />
                      <span>Physical ({eligibleStudents.filter((s) => getTuitionMode(s) === 'PHYSICAL').length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStudentCohortFilter('ONLINE')}
                      className={`px-3 py-1 rounded-lg transition flex items-center gap-1 cursor-pointer ${
                        studentCohortFilter === 'ONLINE'
                          ? 'bg-[#0f2b5c] text-white shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Globe className="w-3 h-3" />
                      <span>Online ({eligibleStudents.filter((s) => getTuitionMode(s) === 'ONLINE').length})</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Student Roster Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-black uppercase text-slate-500 tracking-wider">
                      <th className="py-3 px-4">Student Name (学员姓名)</th>
                      <th className="py-3 px-4">Level &amp; School</th>
                      <th className="py-3 px-4">Tuition Cohort</th>
                      <th className="py-3 px-4">Parent WhatsApp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.length > 0 ? (
                      filteredStudents.map((st) => {
                        const mode = getTuitionMode(st);
                        const cleanPhone = (st.parentPhone || st.user.phoneNumber || '').replace(/[^0-9]/g, '');
                        const formattedPhone = cleanPhone.startsWith('60')
                          ? cleanPhone
                          : cleanPhone.startsWith('0')
                          ? `6${cleanPhone}`
                          : cleanPhone;

                        const waLink = cleanPhone
                          ? `https://wa.me/${formattedPhone}?text=${encodeURIComponent(
                              `Hello ${st.parentName || 'Parent'}, here is the course material update for ${st.user.firstName}: "${material.title}".`
                            )}`
                          : null;

                        return (
                          <tr key={st.id} className="hover:bg-slate-50/60 transition">
                            <td className="py-3 px-4 font-bold text-slate-900">
                              <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 font-extrabold text-[10px] flex items-center justify-center">
                                  {st.user.firstName?.[0]?.toUpperCase()}
                                </div>
                                <div>
                                  <div className="uppercase tracking-wide">
                                    {st.user.firstName} {st.user.lastName || ''}
                                  </div>
                                  <div className="text-[10px] text-slate-400 font-mono font-normal">
                                    {st.studentCode}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="py-3 px-4">
                              <span className="font-semibold text-slate-700 block">
                                {st.level.replace('_', ' ')} • {st.syllabus}
                              </span>
                              <span className="text-[10px] text-slate-400 truncate block max-w-[200px]">
                                {st.schoolName}
                              </span>
                            </td>

                            <td className="py-3 px-4">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  mode === 'ONLINE'
                                    ? 'bg-purple-100 text-purple-700'
                                    : 'bg-blue-100 text-blue-700'
                                }`}
                              >
                                {mode === 'ONLINE' ? <Globe className="w-3 h-3" /> : <Building className="w-3 h-3" />}
                                <span>{mode === 'ONLINE' ? 'Online (网课班)' : 'Physical (实体班)'}</span>
                              </span>
                            </td>

                            <td className="py-3 px-4">
                              {waLink ? (
                                <a
                                  href={waLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-[11px] font-bold transition"
                                >
                                  <Phone className="w-3 h-3 text-emerald-600" />
                                  <span>{st.parentPhone || st.user.phoneNumber}</span>
                                </a>
                              ) : (
                                <span className="text-slate-400 italic text-[11px]">No contact</span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-slate-400 text-xs italic">
                          No students found matching your search criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
