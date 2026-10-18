import React, { useState, useEffect } from 'react';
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
  Sparkles,
  School,
  CheckCircle2,
  Phone,
  Building,
  Globe,
  Search,
  BookOpen,
  Maximize2,
  ExternalLink,
  Layers,
  Tv,
} from 'lucide-react';
import type { MaterialItem, StudentProfile, ClassItem } from '../../types';
import { getTuitionMode } from '../crm/StudentRecordsManagementView';
import { getMaterialFile } from '../../services/materialFileStore';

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
  const [storedFile, setStoredFile] = useState<{ blob: Blob; name: string; type: string; url: string } | null>(null);
  const [viewMode, setViewMode] = useState<'slides' | 'file'>('slides');

  // Check if this material is a Slides/PPT presentation
  const isSlides =
    material.type === 'SLIDES_PPT' ||
    material.title.toLowerCase().includes('ppt') ||
    material.title.toLowerCase().includes('slides') ||
    material.title.toLowerCase().includes('课件') ||
    Boolean(material.fileName && (material.fileName.endsWith('.pptx') || material.fileName.endsWith('.ppt')));

  const totalPages = isSlides ? 4 : 3;

  // Retrieve any real uploaded file from IndexedDB
  useEffect(() => {
    let isMounted = true;
    getMaterialFile(material.id).then((result) => {
      if (isMounted && result) {
        setStoredFile(result);
        if (result.type.includes('pdf') || result.name.toLowerCase().endsWith('.pdf')) {
          setViewMode('file');
        }
      }
    });
    return () => {
      isMounted = false;
    };
  }, [material.id]);

  // Determine active document preview URL (either uploaded file or material.downloadUrl)
  const activeDocumentUrl =
    storedFile?.url ||
    (material.downloadUrl && material.downloadUrl !== '#' ? material.downloadUrl : null);

  const isPdfDocument =
    (storedFile && (storedFile.type.includes('pdf') || storedFile.name.toLowerCase().endsWith('.pdf'))) ||
    (activeDocumentUrl && (activeDocumentUrl.startsWith('blob:') || activeDocumentUrl.endsWith('.pdf')));

  // Find eligible students who can view this material
  const eligibleStudents = students.filter((st) => {
    if (st.enrolledClasses?.includes(material.classId)) {
      return true;
    }
    const enrolledClassObjects = classes.filter((c) => st.enrolledClasses?.includes(c.id));
    if (enrolledClassObjects.some((c) => c.name.toLowerCase() === material.className.toLowerCase())) {
      return true;
    }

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

  const filteredStudents = eligibleStudents.filter((st) => {
    const q = studentSearch.toLowerCase();
    const matchesSearch =
      st.user.firstName.toLowerCase().includes(q) ||
      st.user.lastName.toLowerCase().includes(q) ||
      (st.studentCode && st.studentCode !== '-' && st.studentCode.toLowerCase().includes(q)) ||
      (st.schoolName && st.schoolName.toLowerCase().includes(q));

    const mode = getTuitionMode(st);
    const matchesCohort = studentCohortFilter === 'ALL' || mode === studentCohortFilter;

    return matchesSearch && matchesCohort;
  });

  // Render dedicated 16:9 PowerPoint Slide Deck Presentation
  const renderSlideDeck = () => {
    return (
      <div className="space-y-4">
        {/* Slide Canvas 16:9 */}
        <div
          className="w-full bg-[#0b1528] p-3 sm:p-5 rounded-2xl shadow-xl transition-all"
          style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
        >
          <div className="w-full aspect-[16/9] bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col justify-between p-6 sm:p-10 border border-slate-200 relative select-none">
            {/* Slide 1: Cover Slide */}
            {currentPage === 1 && (
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold">
                      {material.subject}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                      Week {material.weekNumber}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                      {material.grade || 'Primary'}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-orange-500 text-white text-[11px] font-extrabold uppercase tracking-wide">
                      PPTX Slides
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-4xl font-black text-[#0f2b5c] tracking-tight leading-tight mt-2">
                    {material.title}
                  </h1>
                  <p className="text-sm sm:text-lg text-slate-500 font-medium mt-3">
                    {material.chapter}
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#0f2b5c] text-white flex items-center justify-center font-bold text-sm shadow-xs">
                      DLC
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm font-extrabold text-[#0f2b5c]">
                        Dream Learning Centre • 梦想补习中心
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Class: {material.className} • Interactive Classroom Slides Deck
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
                    Slide 1 of {totalPages}
                  </span>
                </div>
              </div>
            )}

            {/* Slide 2: Objectives & Vocabulary */}
            {currentPage === 2 && (
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                    <h2 className="text-lg sm:text-2xl font-black text-[#0f2b5c] flex items-center gap-2">
                      <span>🎯 学习目标与单元核心重点 (Key Objectives)</span>
                    </h2>
                    <span className="text-xs font-bold text-slate-400">Slide 2 / {totalPages}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 my-2">
                    <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4">
                      <h4 className="font-bold text-blue-900 text-sm mb-1.5 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-blue-600" />
                        <span>1. 核心字词与概念掌握 (Vocabulary &amp; Concepts)</span>
                      </h4>
                      <p className="text-xs text-blue-800/90 leading-relaxed">
                        准确认读本单元重点字词，掌握标准笔画顺序与部首结构，能够理解词义并在生活情境中准确造句。
                      </p>
                    </div>

                    <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4">
                      <h4 className="font-bold text-emerald-900 text-sm mb-1.5 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>2. 句型应用与语法规范 (Sentence Grammar)</span>
                      </h4>
                      <p className="text-xs text-emerald-800/90 leading-relaxed">
                        学习规范修辞手法与关联词语运用，提升句子连贯性与表达精确度，打好段落书写基础。
                      </p>
                    </div>

                    <div className="bg-purple-50/70 border border-purple-200 rounded-xl p-4">
                      <h4 className="font-bold text-purple-900 text-sm mb-1.5 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-purple-600" />
                        <span>3. 阅读理解与答题策略 (Comprehension Skills)</span>
                      </h4>
                      <p className="text-xs text-purple-800/90 leading-relaxed">
                        从文章段落中迅速锁定关键题眼，学会根据分值组织完整句子规范作答，减少非必要失分。
                      </p>
                    </div>

                    <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4">
                      <h4 className="font-bold text-amber-900 text-sm mb-1.5 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-amber-600" />
                        <span>4. 高阶思维与综合训练 (HOTS / KBAT)</span>
                      </h4>
                      <p className="text-xs text-amber-800/90 leading-relaxed">
                        培养学生独立思考和表达个人观点的能力，结合生活经验给出合情合理的推论与总结。
                      </p>
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 border-t border-slate-100 pt-2 flex justify-between">
                  <span>{material.title} • {material.chapter}</span>
                  <span>Dream Learning Centre Courseware</span>
                </div>
              </div>
            )}

            {/* Slide 3: Concept Deep Dive & Model Examples */}
            {currentPage === 3 && (
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                    <h2 className="text-lg sm:text-2xl font-black text-[#0f2b5c]">
                      📚 重点难点剖析与典型范例 (Deep-Dive &amp; Examples)
                    </h2>
                    <span className="text-xs font-bold text-slate-400">Slide 3 / {totalPages}</span>
                  </div>

                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4 mb-4">
                    <div className="text-xs font-extrabold text-blue-950 mb-1">
                      💡 教师指导重点 (Tutor Focal Guidance):
                    </div>
                    <div className="text-xs text-blue-800 leading-relaxed">
                      "指导学生仔细审题，抓住句意的主干，注意前后主谓搭配及标点符号的准确使用。"
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-2xs">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 mb-2 inline-block">
                        范例一 (Worked Example 1)
                      </span>
                      <h4 className="font-bold text-xs text-slate-900 mb-1">
                        看图填空与关联词搭配练习
                      </h4>
                      <p className="text-xs text-slate-600 mb-2">
                        学生根据图意，选出最恰当的词语填写在横线上，使句子通顺合理。
                      </p>
                      <div className="text-xs font-mono bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-emerald-800">
                        ✓ 解答指引: 先通读全句，判断句子之间的因果或转折关系。
                      </div>
                    </div>

                    <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-2xs">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900 mb-2 inline-block">
                        范例二 (Worked Example 2)
                      </span>
                      <h4 className="font-bold text-xs text-slate-900 mb-1">
                        段落理解问答与主旨提炼
                      </h4>
                      <p className="text-xs text-slate-600 mb-2">
                        回答“为什么文中的人物会做出这个选择？”，要求写出完整原因。
                      </p>
                      <div className="text-xs font-mono bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-blue-800">
                        ✓ 解答指引: 从原文第三自然段提取证据，用自己的话重新组织。
                      </div>
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 border-t border-slate-100 pt-2 flex justify-between">
                  <span>{material.title} • {material.chapter}</span>
                  <span>DLC Verified Curriculum</span>
                </div>
              </div>
            )}

            {/* Slide 4: Interactive Activity & Review */}
            {currentPage === 4 && (
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                    <h2 className="text-lg sm:text-2xl font-black text-[#0f2b5c]">
                      🏆 随堂互动巩固与自测挑战 (Interactive Review)
                    </h2>
                    <span className="text-xs font-bold text-slate-400">Slide 4 / {totalPages}</span>
                  </div>

                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-4">
                    <h4 className="font-extrabold text-xs text-emerald-950 mb-2">
                      ✅ 课后学习自测小结表 (Student Mastery Checklist)
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-xs text-emerald-800">
                      <div className="flex items-center gap-1.5">
                        <span className="text-emerald-600">☑</span> 已掌握本课核心生字词及读音
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-emerald-600">☑</span> 熟练应用重点句型造句
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-emerald-600">☑</span> 完成课堂互动练习与范例分析
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-emerald-600">☑</span> 准备好课后配套作业练习
                      </div>
                    </div>
                  </div>

                  <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-4 text-center">
                    <div className="text-xs font-bold text-indigo-900 mb-1">
                      🌟 教师寄语 (Tutor Note)
                    </div>
                    <div className="text-xs text-indigo-700 font-medium">
                      "课堂上的积极参与和课后的认真复习，是掌握知识最稳固的桥梁。祝愿同学们学有所得、不断进步！"
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 border-t border-slate-100 pt-2 flex justify-between">
                  <span>© 2026 Dream Learning Centre • All Rights Reserved</span>
                  <span>Slide 4 / 4</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Slide Thumbnail Strip */}
        <div className="grid grid-cols-4 gap-2 pt-2">
          {[1, 2, 3, 4].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setCurrentPage(s)}
              className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                currentPage === s
                  ? 'border-blue-600 bg-blue-50/80 shadow-xs'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
              }`}
            >
              <div className="text-[10px] font-bold text-slate-400">Slide {s}</div>
              <div className="text-xs font-extrabold truncate text-slate-800">
                {s === 1
                  ? '封面导读 (Cover)'
                  : s === 2
                  ? '核心重点 (Objectives)'
                  : s === 3
                  ? '精讲范例 (Examples)'
                  : '互动巩固 (Review)'}
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  };

  // Render vector SVG worksheet view for standard documents
  const renderWorksheetSvg = (pageNum: number) => {
    return (
      <svg
        viewBox="0 0 900 1200"
        className="w-full h-auto bg-white rounded-2xl shadow-xl border border-slate-200"
      >
        <rect width="900" height="1200" fill="#ffffff" />
        <rect x="0" y="0" width="900" height="24" fill="#0f2b5c" />
        <rect x="0" y="24" width="900" height="8" fill="#f59e0b" />

        {/* Header */}
        <rect x="70" y="55" width="760" height="95" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" rx="8" />
        <text x="95" y="90" fontSize="18" fontWeight="bold" fill="#0f2b5c">
          DREAM LEARNING CENTRE (梦想补习中心)
        </text>
        <text x="95" y="112" fontSize="11" fill="#64748b">
          Official LMS Courseware &amp; Learning Repository • Class: {material.className}
        </text>
        <text x="95" y="132" fontSize="11" fontWeight="bold" fill="#334155">
          Subject: {material.subject} ({material.grade || 'Primary'}) • Week {material.weekNumber}
        </text>

        {/* Unit Title */}
        <rect x="70" y="170" width="760" height="75" fill="#eff6ff" stroke="#bfdbfe" rx="8" />
        <text x="95" y="202" fontSize="16" fontWeight="bold" fill="#1e40af">
          {material.title}
        </text>
        <text x="95" y="225" fontSize="12" fill="#3b82f6">
          {material.chapter}
        </text>

        {pageNum === 1 && (
          <>
            <text x="70" y="280" fontSize="15" fontWeight="bold" fill="#0f172a">
              SECTION A: 核心知识梳理与单元学习要点 (Core Objectives)
            </text>
            <rect x="70" y="300" width="760" height="230" fill="#ffffff" stroke="#e2e8f0" rx="8" />
            <text x="95" y="335" fontSize="13" fontWeight="bold" fill="#1e293b">
              1. 单元学习目标与词句掌握:
            </text>
            <text x="95" y="365" fontSize="12" fill="#475569">
              • 准确识读并书写本单元重点生字词汇，熟练掌握常用造句搭配法则。
            </text>
            <text x="95" y="395" fontSize="12" fill="#475569">
              • 深入理解课文主要内容，能用规范完整的语句回答阅读理解相关提问。
            </text>
            <text x="95" y="425" fontSize="12" fill="#475569">
              • 掌握修辞及关联词规范，提升语言表达与书面书写的连贯性。
            </text>
            <text x="95" y="455" fontSize="12" fill="#475569">
              • 积极完成随堂范例思考，养成仔细审题和规范书写的良好习惯。
            </text>

            <text x="70" y="570" fontSize="15" fontWeight="bold" fill="#0f172a">
              SECTION B: 重点题型精讲与范例解析 (Worked Examples)
            </text>
            <rect x="70" y="590" width="760" height="230" fill="#ffffff" stroke="#e2e8f0" rx="8" />
            <text x="95" y="625" fontSize="13" fontWeight="bold" fill="#1e293b">
              【范例解析】阅读短文并回答问题:
            </text>
            <text x="95" y="655" fontSize="12" fill="#334155">
              根据文章内容，分析人物的行动原因，并在下方横线上写出完整的作答依据。
            </text>
            <rect x="95" y="675" width="710" height="120" fill="#f8fafc" stroke="#cbd5e1" strokeDasharray="4" rx="6" />
            <text x="115" y="735" fontSize="12" fill="#94a3b8" fontStyle="italic">
              [学生解答区 / Working Space - Write step-by-step solution here]
            </text>
          </>
        )}

        {pageNum >= 2 && (
          <>
            <text x="70" y="280" fontSize="15" fontWeight="bold" fill="#0f172a">
              SECTION C: 综合巩固练习与自测反馈 (Mastery Drills)
            </text>
            <rect x="70" y="300" width="760" height="250" fill="#ffffff" stroke="#e2e8f0" rx="8" />
            <text x="95" y="335" fontSize="13" fontWeight="bold" fill="#1e293b">
              Question 1 (HOTS / 高阶思维题 - 8分)
            </text>
            <text x="95" y="365" fontSize="12" fill="#334155">
              观察题干情景并给出合理解释，结合生活实际写出至少两点建议。
            </text>
            <rect x="95" y="385" width="710" height="140" fill="#f8fafc" stroke="#cbd5e1" strokeDasharray="4" rx="6" />
            <text x="115" y="455" fontSize="12" fill="#94a3b8" fontStyle="italic">
              [学生解答区 / Working Space]
            </text>

            <rect x="70" y="580" width="760" height="200" fill="#f0fdf4" stroke="#bbf7d0" rx="8" />
            <text x="95" y="615" fontSize="14" fontWeight="bold" fill="#166534">
              ✅ Weekly Mastery Checklist (每周自测清单)
            </text>
            <text x="95" y="645" fontSize="12" fill="#14532d">
              ☑ 理解本单元核心知识点与解题技巧
            </text>
            <text x="95" y="675" fontSize="12" fill="#14532d">
              ☑ 独立完成所有随堂范例与思考题
            </text>
            <text x="95" y="705" fontSize="12" fill="#14532d">
              ☑ 订正错题并做好阶段性复习准备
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
                {isSlides ? (
                  <span className="px-2.5 py-0.5 rounded-md bg-orange-500 text-white text-[10px] font-black uppercase">
                    PPT Slides
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-md bg-blue-500 text-white text-[10px] font-black uppercase">
                    PDF Doc
                  </span>
                )}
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
          <div className="flex items-center justify-between mt-5 border-t border-white/10 pt-3 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('document')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === 'document'
                    ? 'bg-white text-[#0f2b5c] shadow-sm'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                {isSlides ? <Tv className="w-3.5 h-3.5 text-amber-500" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{isSlides ? 'Slides Presentation Viewer (PPT课件)' : 'Document Viewer (课件预览)'}</span>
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
                    activeTab === 'students' ? 'bg-[#0f2b5c] text-white' : 'bg-white/20 text-white'
                  }`}
                >
                  {eligibleStudents.length}
                </span>
              </button>
            </div>

            {/* Mode switch if both slide view and real file exist */}
            {activeTab === 'document' && isPdfDocument && (
              <div className="flex items-center gap-1 bg-black/30 p-1 rounded-xl text-[11px]">
                <button
                  type="button"
                  onClick={() => setViewMode('slides')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                    viewMode === 'slides' ? 'bg-white text-[#0f2b5c]' : 'text-white/70 hover:text-white'
                  }`}
                >
                  Presentation Mode
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('file')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                    viewMode === 'file' ? 'bg-white text-[#0f2b5c]' : 'text-white/70 hover:text-white'
                  }`}
                >
                  Original File Embed
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50">
          {activeTab === 'document' ? (
            /* TAB 1: DOCUMENT / SLIDES VIEWER */
            <div className="space-y-4 max-w-4xl mx-auto">
              {/* Toolbar */}
              <div className="bg-white p-3 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-3 sticky top-0 z-10 backdrop-blur-md">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-30 text-slate-700 cursor-pointer"
                    title="Previous Slide"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <span className="text-xs font-bold text-slate-700 px-2 font-mono">
                    {isSlides ? 'Slide' : 'Page'} {currentPage} / {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-30 text-slate-700 cursor-pointer"
                    title="Next Slide"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setZoomLevel((z) => Math.max(75, z - 10))}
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
                    onClick={() => setZoomLevel((z) => Math.min(130, z + 10))}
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

              {/* View Rendering */}
              {viewMode === 'file' && activeDocumentUrl ? (
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                  <div className="p-3 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-blue-600" />
                      <span>Original Uploaded Document: {storedFile?.name || material.title}</span>
                    </span>
                    <a
                      href={activeDocumentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 font-bold hover:underline flex items-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open In New Tab</span>
                    </a>
                  </div>
                  <iframe
                    src={activeDocumentUrl}
                    className="w-full h-[640px] border-0"
                    title="Uploaded Courseware Preview"
                  />
                </div>
              ) : isSlides ? (
                renderSlideDeck()
              ) : (
                <div className="overflow-x-auto pb-4 flex justify-center">
                  <div
                    className="w-full max-w-2xl transition-all"
                    style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
                  >
                    {renderWorksheetSvg(currentPage)}
                  </div>
                </div>
              )}

              {/* Download CTA Ribbon */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
                <div>
                  <h4 className="text-xs font-extrabold text-blue-950 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>Download full courseware for offline classroom use?</span>
                  </h4>
                  <p className="text-[11px] text-blue-800/80 mt-0.5">
                    Instant download of "{material.title}" ({material.fileSize}).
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
            /* TAB 2: ELIGIBLE STUDENTS ACCESS ROSTER */
            <div className="space-y-4 max-w-4xl mx-auto">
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
                      placeholder="Search eligible student by name or code..."
                      className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs">
                    <button
                      type="button"
                      onClick={() => setStudentCohortFilter('ALL')}
                      className={`px-3 py-1 rounded-lg font-bold transition cursor-pointer ${
                        studentCohortFilter === 'ALL'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      All ({eligibleStudents.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setStudentCohortFilter('PHYSICAL')}
                      className={`px-3 py-1 rounded-lg font-bold transition cursor-pointer ${
                        studentCohortFilter === 'PHYSICAL'
                          ? 'bg-white text-blue-700 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      Physical (
                      {eligibleStudents.filter((s) => getTuitionMode(s) === 'PHYSICAL').length}
                      )
                    </button>
                    <button
                      type="button"
                      onClick={() => setStudentCohortFilter('ONLINE')}
                      className={`px-3 py-1 rounded-lg font-bold transition cursor-pointer ${
                        studentCohortFilter === 'ONLINE'
                          ? 'bg-white text-purple-700 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      Online (
                      {eligibleStudents.filter((s) => getTuitionMode(s) === 'ONLINE').length}
                      )
                    </button>
                  </div>
                </div>
              </div>

              {/* Student Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                      <tr>
                        <th className="px-4 py-3">Student Name</th>
                        <th className="px-4 py-3">Code</th>
                        <th className="px-4 py-3">Grade Level</th>
                        <th className="px-4 py-3">School</th>
                        <th className="px-4 py-3">Cohort Type</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {filteredStudents.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                            No students match the selected filter.
                          </td>
                        </tr>
                      ) : (
                        filteredStudents.map((st) => {
                          const mode = getTuitionMode(st);
                          const parentPhone = st.parentPhone || '0123456789';

                          return (
                            <tr key={st.id} className="hover:bg-slate-50/70 transition">
                              <td className="px-4 py-3 font-extrabold text-slate-900 uppercase">
                                {st.user.firstName} {st.user.lastName}
                              </td>
                              <td className="px-4 py-3 font-mono text-slate-500">
                                {st.studentCode && st.studentCode !== '-' ? (
                                  st.studentCode
                                ) : (
                                  <span className="text-slate-400 font-sans text-xs">-</span>
                                )}
                              </td>
                              <td className="px-4 py-3 font-semibold text-slate-700">
                                {st.level.replace('_', ' ')}
                              </td>
                              <td className="px-4 py-3 text-slate-500 truncate max-w-[140px]">
                                {st.schoolName || st.syllabus || 'SJKC'}
                              </td>
                              <td className="px-4 py-3">
                                {mode === 'PHYSICAL' ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-bold">
                                    <Building className="w-3 h-3" />
                                    Physical
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 text-[10px] font-bold">
                                    <Globe className="w-3 h-3" />
                                    Online
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-right">
                                <a
                                  href={`https://wa.me/6${parentPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                                    `Hello Parent of ${st.user.firstName}, we have released new class material "${material.title}" for ${material.subject}. Please check the student portal!`
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-[11px] transition"
                                >
                                  <Phone className="w-3 h-3" />
                                  <span>WhatsApp</span>
                                </a>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
