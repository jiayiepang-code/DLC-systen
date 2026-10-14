import React, { useState, useEffect, useRef } from 'react';
import {
  Globe,
  GraduationCap,
  Shield,
  UserCheck,
  Users,
  ChevronDown,
  Bell,
  LogOut,
  User as UserIcon,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import type { LanguageCode } from '../i18n/translations';
import type { User, UserRole } from '../types';
import { DEMO_ACCOUNTS } from '../data/mockData';

interface NavbarProps {
  currentRole: UserRole;
  currentUser: User | null;
  onLogout: () => void;
  onSwitchUser?: (user: User) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  currentUser,
  onLogout,
  onSwitchUser,
}) => {
  const { lang, setLanguage, t } = useI18n();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setIsLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const languages: { code: LanguageCode; label: string; flag: string }[] = [
    { code: 'en', label: 'English', flag: '🇬🇧' },
    { code: 'zh-CN', label: '简体中文', flag: '🇨🇳' },
    { code: 'ms', label: 'Bahasa Melayu', flag: '🇲🇾' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="w-full px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-amber-400/50 shadow-md shadow-blue-900/10 bg-white flex items-center justify-center flex-shrink-0 ring-2 ring-blue-600/20">
            <img
              src="/logo.jpeg"
              alt="Dream Learning Centre"
              className="w-full h-full object-cover rounded-full"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg text-slate-900 tracking-tight leading-tight">
                {t.brand.name}
              </span>
              <span
                className={`hidden sm:inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                  currentRole === 'SUPER_ADMIN'
                    ? 'bg-rose-100 text-rose-700 border border-rose-200'
                    : currentRole === 'TUTOR'
                    ? 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                    : 'bg-amber-100 text-amber-800 border border-amber-300'
                }`}
              >
                {currentRole === 'SUPER_ADMIN'
                  ? 'Admin Portal'
                  : currentRole === 'TUTOR'
                  ? 'Teacher Portal'
                  : 'Student Portal'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 hidden sm:block">
              {t.brand.subtitle}
            </p>
          </div>
        </div>

        {/* Right Side Controls: Locked Portal Badge + Language + User Profile + Logout */}
        <div className="flex items-center gap-2.5">
          {/* Active Portal Badge (Strict RBAC - Locked to Authenticated Session) */}
          <div className="hidden lg:flex items-center">
            {currentRole === 'TUTOR' && (
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-bold shadow-2xs">
                <UserCheck className="w-4 h-4 text-indigo-600" />
                <span>👨‍🏫 Teacher Portal</span>
              </div>
            )}
            {currentRole === 'STUDENT' && (
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold shadow-2xs">
                <GraduationCap className="w-4 h-4 text-amber-600" />
                <span>🎓 Student Portal</span>
              </div>
            )}
            {currentRole === 'SUPER_ADMIN' && (
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold shadow-2xs">
                <Shield className="w-4 h-4 text-rose-600" />
                <span>🛡️ Super Admin Suite</span>
              </div>
            )}

            {/* 1-Click Fast Switcher Button */}
            {onSwitchUser && (
              currentRole !== 'STUDENT' ? (
                <button
                  onClick={() => {
                    const studentUser = DEMO_ACCOUNTS.find((a) => a.user.role === 'STUDENT')?.user;
                    if (studentUser) onSwitchUser(studentUser);
                  }}
                  className="ml-2 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 text-xs font-black shadow-xs transition active:scale-95 cursor-pointer"
                  title="Switch to Student Portal view"
                >
                  <GraduationCap className="w-3.5 h-3.5 text-slate-950" />
                  <span>Student Portal (学生端)</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    const adminUser = DEMO_ACCOUNTS.find((a) => a.user.role === 'SUPER_ADMIN')?.user;
                    if (adminUser) onSwitchUser(adminUser);
                  }}
                  className="ml-2 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition active:scale-95 cursor-pointer"
                  title="Switch to Super Admin suite"
                >
                  <Shield className="w-3.5 h-3.5 text-amber-400" />
                  <span>Admin Suite (管理端)</span>
                </button>
              )
            )}
          </div>

          {/* Language Switcher Dropdown */}
          <div className="relative" ref={langRef}>
            <button
              type="button"
              onClick={() => {
                setIsLangOpen(!isLangOpen);
                setIsProfileOpen(false);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100/90 hover:bg-slate-200/90 active:scale-95 rounded-xl text-xs font-bold text-slate-700 border border-slate-200/60 transition cursor-pointer"
            >
              <Globe className="w-4 h-4 text-blue-600" />
              <span>{languages.find((l) => l.code === lang)?.flag}</span>
              <span className="hidden sm:inline">{languages.find((l) => l.code === lang)?.label}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isLangOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {isLangOpen && (
              <div className="absolute right-0 mt-2 w-44 bg-white border border-slate-200 rounded-xl shadow-xl py-1 z-50 animate-in fade-in zoom-in-95">
                <div className="px-3 py-1.5 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Select Language
                </div>
                {languages.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => {
                      setLanguage(l.code);
                      setIsLangOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between transition cursor-pointer ${
                      lang === l.code
                        ? 'bg-blue-50 text-blue-700 font-bold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{l.flag}</span>
                      <span>{l.label}</span>
                    </span>
                    {lang === l.code && <span className="text-blue-600 text-xs font-bold">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* User Profile & Portal Switcher Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setIsProfileOpen(!isProfileOpen);
                setIsLangOpen(false);
              }}
              className="flex items-center gap-2 px-2.5 py-1.5 bg-slate-100/90 hover:bg-slate-200/90 active:scale-95 rounded-xl border border-slate-200/70 transition cursor-pointer select-none"
            >
              <div className="w-7 h-7 rounded-lg bg-[#0f2b5c] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                {currentUser ? currentUser.firstName.charAt(0) : 'U'}
              </div>
              <div className="text-left hidden md:block">
                <div className="text-xs font-bold text-slate-900 leading-none">
                  {currentUser ? `${currentUser.lastName} ${currentUser.firstName}` : 'User'}
                </div>
                <div className="text-[10px] text-slate-500 font-medium mt-0.5">
                  {currentUser ? currentUser.email : 'portal@dlc.edu.my'}
                </div>
              </div>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white border border-slate-200 rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95">
                <div className="p-2.5 border-b border-slate-100 mb-1 bg-slate-50/70 rounded-xl">
                  <div className="font-extrabold text-xs text-slate-900">
                    {currentUser ? `${currentUser.lastName} ${currentUser.firstName}` : 'Account'}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {currentUser?.email}
                  </div>
                  <div className="mt-1.5 inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-[#0f2b5c] uppercase">
                    Role: {currentRole}
                  </div>
                </div>

                {/* Switch Role Quick Links */}
                {onSwitchUser && (
                  <div className="p-1.5 border-b border-slate-100 mb-1 space-y-1">
                    <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider px-2 py-1">
                      Switch Active Portal:
                    </div>
                    {DEMO_ACCOUNTS.map((acc) => {
                      const isCurrent = currentUser?.email === acc.user.email;
                      return (
                        <button
                          key={acc.user.id}
                          type="button"
                          onClick={() => {
                            onSwitchUser(acc.user);
                            setIsProfileOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between transition cursor-pointer active:scale-95 ${
                            isCurrent
                              ? 'bg-[#0f2b5c] text-white shadow-sm'
                              : 'text-slate-700 hover:bg-blue-50 hover:text-blue-900'
                          }`}
                        >
                          <span className="truncate flex items-center gap-2">
                            <span>
                              {acc.user.role === 'STUDENT'
                                ? '🎓 Student Portal'
                                : acc.user.role === 'TUTOR'
                                ? '👨‍🏫 Teacher Desk'
                                : '🛡️ Admin Suite'}
                            </span>
                          </span>
                          {isCurrent && <span className="text-amber-400 text-[10px] font-black">● Active</span>}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Logout Button */}
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out / Log Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
