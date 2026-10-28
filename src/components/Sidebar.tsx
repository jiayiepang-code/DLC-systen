import React from 'react';
import {
  LayoutDashboard,
  Users,
  Calendar,
  ClipboardCheck,
  Receipt,
  BookOpen,
  FileCheck,
  Shield,
  GraduationCap,
  Sparkles,
  Gamepad2,
  ShoppingBag,
  PlayCircle,
  FileText,
  Flame,
  Star,
  ChevronRight,
  ChevronDown,
  FileSpreadsheet,
  Phone,
  Plus,
  MessageSquare,
  Send,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import type { UserRole, User } from '../types';

interface SidebarProps {
  currentModule: string;
  onSelectModule: (module: string) => void;
  currentRole: UserRole;
  currentUser?: User | null;
  pendingGradingCount: number;
  crmSubView?: 'directory' | 'sheets_sync' | 'parent_contacts' | 'registration';
  onSelectCrmSubView?: (subView: 'directory' | 'sheets_sync' | 'parent_contacts' | 'registration') => void;
  pendingGoogleCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentModule,
  onSelectModule,
  currentRole,
  currentUser,
  pendingGradingCount,
  crmSubView = 'directory',
  onSelectCrmSubView,
  pendingGoogleCount,
}) => {
  const { t } = useI18n();
  const [isCrmExpanded, setIsCrmExpanded] = React.useState<boolean>(() => currentModule === 'crm');

  React.useEffect(() => {
    if (currentModule === 'crm') {
      setIsCrmExpanded(true);
    }
  }, [currentModule]);

  // -------------------------------------------------------------
  // STUDENT PORTAL SIDEBAR (SimTrain Eco Style with DLC Navy & Gold)
  // -------------------------------------------------------------
  if (currentRole === 'STUDENT') {
    return (
      <aside className="w-64 flex-shrink-0 bg-white border-r border-slate-200/80 p-4 flex flex-col justify-between hidden md:flex min-h-[calc(100vh-4.5rem)] sticky top-18 self-start">
        <div className="space-y-6">
          {/* Main Top Nav */}
          <div className="space-y-1">
            <button
              onClick={() => onSelectModule('dashboard')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition cursor-pointer ${
                currentModule === 'dashboard'
                  ? 'bg-[#0f2b5c] text-white shadow-md shadow-[#0f2b5c]/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => onSelectModule('calendar')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition cursor-pointer ${
                currentModule === 'calendar'
                  ? 'bg-[#0f2b5c] text-white shadow-md shadow-[#0f2b5c]/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Calendar</span>
            </button>

            <button
              onClick={() => onSelectModule('gamecenter')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition cursor-pointer ${
                currentModule === 'gamecenter'
                  ? 'bg-[#0f2b5c] text-white shadow-md shadow-[#0f2b5c]/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <Gamepad2 className="w-4 h-4 text-purple-500" />
              <span>Game Center</span>
            </button>

            <button
              onClick={() => onSelectModule('marketplace')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition cursor-pointer ${
                currentModule === 'marketplace'
                  ? 'bg-[#0f2b5c] text-white shadow-md shadow-[#0f2b5c]/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <ShoppingBag className="w-4 h-4 text-amber-500" />
              <span>Marketplace</span>
            </button>
          </div>

          {/* Section: LEARNING */}
          <div className="space-y-1">
            <div className="px-3.5 py-1 text-[10px] uppercase font-black text-slate-400 tracking-wider">
              Learning
            </div>

            <button
              onClick={() => onSelectModule('classes')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition cursor-pointer ${
                currentModule === 'classes'
                  ? 'bg-[#0f2b5c] text-white shadow-md shadow-[#0f2b5c]/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <div className="flex items-center gap-3">
                <BookOpen className="w-4 h-4 text-blue-500" />
                <span>My Classes</span>
              </div>
            </button>

            <button
              onClick={() => onSelectModule('materials')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition cursor-pointer ${
                currentModule === 'materials'
                  ? 'bg-[#0f2b5c] text-white shadow-md shadow-[#0f2b5c]/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-emerald-500" />
                <span>Materials</span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                1
              </span>
            </button>

            <button
              onClick={() => onSelectModule('homework')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition cursor-pointer ${
                currentModule === 'homework'
                  ? 'bg-[#0f2b5c] text-white shadow-md shadow-[#0f2b5c]/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <div className="flex items-center gap-3">
                <FileCheck className="w-4 h-4 text-indigo-500" />
                <span>Homework</span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                1
              </span>
            </button>

            <button
              onClick={() => onSelectModule('replays')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition cursor-pointer ${
                currentModule === 'replays'
                  ? 'bg-[#0f2b5c] text-white shadow-md shadow-[#0f2b5c]/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <div className="flex items-center gap-3">
                <PlayCircle className="w-4 h-4 text-amber-500" />
                <span>Replays</span>
              </div>
            </button>

            <button
              onClick={() => onSelectModule('discussion')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition cursor-pointer ${
                currentModule === 'discussion'
                  ? 'bg-[#0f2b5c] text-white shadow-md shadow-[#0f2b5c]/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <div className="flex items-center gap-3">
                <MessageSquare className="w-4 h-4 text-blue-600" />
                <span>Discussion</span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                2
              </span>
            </button>

            <button
              onClick={() => onSelectModule('messenger')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition cursor-pointer ${
                currentModule === 'messenger'
                  ? 'bg-[#0f2b5c] text-white shadow-md shadow-[#0f2b5c]/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <div className="flex items-center gap-3">
                <Send className="w-4 h-4 text-emerald-600" />
                <span>Messenger</span>
              </div>
            </button>

            <button
              onClick={() => onSelectModule('billing')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition cursor-pointer ${
                currentModule === 'billing'
                  ? 'bg-[#0f2b5c] text-white shadow-md shadow-[#0f2b5c]/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <div className="flex items-center gap-3">
                <Receipt className="w-4 h-4 text-slate-500" />
                <span>Tuition Receipts</span>
              </div>
            </button>
          </div>
        </div>

        {/* Bottom Student Profile & Learning Streak */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          {/* Student Profile Pill */}
          {(() => {
            const studentDisplayName = currentUser
              ? `${currentUser.lastName || ''} ${currentUser.firstName || ''}`.trim() || 'Xiaobai'
              : 'Xiaobai';
            const initials = (currentUser?.firstName ? currentUser.firstName.slice(0, 2) : 'XB').toUpperCase();
            const subtitle = currentUser?.email || 'Primary 6 SJKC • DLC-0042';

            return (
              <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0f2b5c] to-blue-700 text-white flex items-center justify-center font-black text-xs shadow-sm">
                  {initials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-black text-slate-900 truncate">
                    {studentDisplayName}
                  </div>
                  <div className="text-[10px] text-slate-500 font-semibold truncate">
                    {subtitle}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Learning Streak Card */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50/50 border border-amber-200/80 space-y-2">
            <div className="flex items-center justify-between text-xs font-black text-amber-900">
              <div className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span>Learning Streak</span>
              </div>
              <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                Active
              </span>
            </div>

            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black text-amber-900">3</span>
                <span className="text-[11px] font-bold text-amber-700">days</span>
              </div>
              <span className="text-[10px] font-bold text-slate-500">6 points 🌟</span>
            </div>

            {/* Streak Progress Bar */}
            <div className="w-full bg-amber-200/60 rounded-full h-1.5 overflow-hidden">
              <div className="bg-gradient-to-r from-amber-400 to-orange-500 h-1.5 rounded-full w-3/5" />
            </div>

            <p className="text-[10px] text-amber-800 font-semibold text-center pt-0.5">
              Keep it up! 🎉
            </p>
          </div>
        </div>
      </aside>
    );
  }

  // -------------------------------------------------------------
  // TUTOR & ADMIN SIDEBAR
  // -------------------------------------------------------------
  const getNavItems = () => {
    if (currentRole === 'TUTOR') {
      return [
        {
          id: 'dashboard',
          label: 'Tutor Dashboard',
          icon: <LayoutDashboard className="w-4 h-4" />,
        },
        {
          id: 'attendance',
          label: 'Class Attendance',
          icon: <ClipboardCheck className="w-4 h-4" />,
        },
        {
          id: 'timetable',
          label: 'My Teaching Schedule',
          icon: <Calendar className="w-4 h-4" />,
        },
        {
          id: 'materials',
          label: t.nav.materials,
          icon: <BookOpen className="w-4 h-4" />,
        },
        {
          id: 'homework',
          label: 'Grade Homework',
          icon: <FileCheck className="w-4 h-4" />,
          badge: pendingGradingCount > 0 ? pendingGradingCount : undefined,
        },
      ];
    }

    // Default Super Admin (Full Suite)
    return [
      {
        id: 'dashboard',
        label: t.nav.dashboard,
        icon: <LayoutDashboard className="w-4 h-4" />,
      },
      {
        id: 'attendance',
        label: t.nav.attendance,
        icon: <ClipboardCheck className="w-4 h-4" />,
      },
      {
        id: 'crm',
        label: t.nav.studentsCRM,
        icon: <Users className="w-4 h-4" />,
      },
      {
        id: 'timetable',
        label: t.nav.timetable,
        icon: <Calendar className="w-4 h-4" />,
      },
      {
        id: 'billing',
        label: t.nav.billing,
        icon: <Receipt className="w-4 h-4" />,
      },
      {
        id: 'materials',
        label: t.nav.materials,
        icon: <BookOpen className="w-4 h-4" />,
      },
      {
        id: 'homework',
        label: t.nav.homework,
        icon: <FileCheck className="w-4 h-4" />,
        badge: pendingGradingCount > 0 ? pendingGradingCount : undefined,
      },
    ];
  };

  const navItems = getNavItems();

  return (
    <aside className="w-64 flex-shrink-0 bg-white border-r border-slate-200/80 p-4 flex flex-col justify-between hidden md:flex min-h-[calc(100vh-4.5rem)] sticky top-18 self-start">
      <div className="space-y-1.5">
        <div className="px-3 py-2 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
          <span>
            {currentRole === 'SUPER_ADMIN' ? 'Admin Suite' : 'Tutor Portal'}
          </span>
        </div>

        {navItems.map((item) => {
          const isActive = currentModule === item.id;
          const isCrm = item.id === 'crm';

          return (
            <div key={item.id} className="space-y-1">
              <button
                onClick={() => {
                  if (isCrm) {
                    if (currentModule !== 'crm') {
                      onSelectModule('crm');
                      setIsCrmExpanded(true);
                    } else {
                      setIsCrmExpanded(!isCrmExpanded);
                    }
                  } else {
                    onSelectModule(item.id);
                  }
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer text-left ${
                  isActive
                    ? 'bg-[#0f2b5c] text-white shadow-sm shadow-[#0f2b5c]/20'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
              >
                <div className="flex items-center gap-3 text-left">
                  <span className={isActive ? 'text-white' : 'text-slate-500'}>
                    {item.icon}
                  </span>
                  <span className="text-left">{item.label}</span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {item.badge && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {isCrm && (
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isCrmExpanded ? 'rotate-0 text-cyan-300' : '-rotate-90 text-slate-400'
                      }`}
                    />
                  )}
                </div>
              </button>

              {/* Nested Sub-Menu for Student Records (Option B: Expandable / Nested Sidebar) */}
              {isCrm && isCrmExpanded && (
                <div className="pl-4 pr-1 py-1 space-y-1 ml-3 border-l-2 border-slate-200/90 animate-in fade-in slide-in-from-top-1 duration-150">
                  {/* 1. Students Directory */}
                  <button
                    type="button"
                    onClick={() => {
                      onSelectModule('crm');
                      onSelectCrmSubView?.('directory');
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer text-left ${
                      currentModule === 'crm' && (crmSubView === 'directory' || !crmSubView)
                        ? 'bg-blue-50 text-blue-900 font-bold shadow-2xs'
                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/70 font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-left min-w-0">
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          currentModule === 'crm' && (crmSubView === 'directory' || !crmSubView)
                            ? 'bg-blue-600'
                            : 'bg-slate-300'
                        }`}
                      />
                      <span className="text-left truncate">Students Directory</span>
                    </div>
                  </button>

                  {/* 2. Google Sheet Sync */}
                  <button
                    type="button"
                    onClick={() => {
                      onSelectModule('crm');
                      onSelectCrmSubView?.('sheets_sync');
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer text-left ${
                      currentModule === 'crm' && crmSubView === 'sheets_sync'
                        ? 'bg-blue-50 text-blue-900 font-bold shadow-2xs'
                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/70 font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-left min-w-0">
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          currentModule === 'crm' && crmSubView === 'sheets_sync'
                            ? 'bg-emerald-600'
                            : 'bg-slate-300'
                        }`}
                      />
                      <span className="text-left truncate">Google Sheet Sync</span>
                    </div>
                    {pendingGoogleCount && pendingGoogleCount > 0 ? (
                      <span className="px-1.5 py-0.2 bg-amber-400 text-amber-950 font-black text-[9px] rounded-full shrink-0">
                        {pendingGoogleCount}
                      </span>
                    ) : null}
                  </button>

                  {/* 3. Parent Contacts (WhatsApp) */}
                  <button
                    type="button"
                    onClick={() => {
                      onSelectModule('crm');
                      onSelectCrmSubView?.('parent_contacts');
                    }}
                    className={`w-full flex items-start justify-between px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer text-left ${
                      currentModule === 'crm' && crmSubView === 'parent_contacts'
                        ? 'bg-blue-50 text-blue-900 font-bold shadow-2xs'
                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/70 font-medium'
                    }`}
                  >
                    <div className="flex items-start gap-2 text-left min-w-0">
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 mt-1.5 ${
                          currentModule === 'crm' && crmSubView === 'parent_contacts'
                            ? 'bg-emerald-600'
                            : 'bg-slate-300'
                        }`}
                      />
                      <span className="text-left leading-snug">Parent Contacts (WhatsApp)</span>
                    </div>
                  </button>

                  {/* 4. Register Students */}
                  <button
                    type="button"
                    onClick={() => {
                      onSelectModule('crm');
                      onSelectCrmSubView?.('registration');
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer text-left ${
                      currentModule === 'crm' && crmSubView === 'registration'
                        ? 'bg-blue-50 text-blue-900 font-bold shadow-2xs'
                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/70 font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-left min-w-0">
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          currentModule === 'crm' && crmSubView === 'registration'
                            ? 'bg-amber-500'
                            : 'bg-slate-300'
                        }`}
                      />
                      <span className="text-left truncate">Register Students</span>
                    </div>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Center Status Pill */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50/40 border border-slate-200/60 space-y-2">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[11px] font-bold text-slate-800">
            {currentRole === 'TUTOR'
              ? 'Tutor Workspace Active'
              : 'Principal Admin Active'}
          </span>
        </div>
        <p className="text-[10px] text-slate-500 leading-tight">
          Dream Learning Centre • RBAC Protected
        </p>
      </div>
    </aside>
  );
};
