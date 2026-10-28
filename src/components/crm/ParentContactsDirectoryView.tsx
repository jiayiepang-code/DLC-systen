import React, { useState } from 'react';
import {
  Search,
  Phone,
  MessageCircle,
  ExternalLink,
  User,
  Building,
  Globe,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
} from 'lucide-react';
import type { StudentProfile, InvoiceRecord } from '../../types';
import { getTuitionMode } from './StudentRecordsManagementView';
import { useI18n } from '../../i18n/I18nContext';

interface ParentContactsDirectoryViewProps {
  students: StudentProfile[];
  invoices?: InvoiceRecord[];
  onSelectStudent: (student: StudentProfile) => void;
}

export const ParentContactsDirectoryView: React.FC<ParentContactsDirectoryViewProps> = ({
  students,
  invoices = [],
  onSelectStudent,
}) => {
  const { lText } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');
  const [modeFilter, setModeFilter] = useState<'ALL' | 'PHYSICAL' | 'ONLINE'>('ALL');
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);

  const handleCopyPhone = (phone: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(phone);
    setCopiedPhone(phone);
    setTimeout(() => setCopiedPhone(null), 2000);
  };

  // Filter students by search and tuition mode
  const filteredStudents = students.filter((st) => {
    const mode = getTuitionMode(st);
    if (modeFilter !== 'ALL' && mode !== modeFilter) return false;

    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    const parentName = (st.parentName || '').toLowerCase();
    const parentPhone = (st.parentPhone || st.user.phoneNumber || '').toLowerCase();
    const studentName = `${st.user.firstName || ''} ${st.user.lastName || ''}`.toLowerCase();
    const school = (st.schoolName || '').toLowerCase();

    return (
      parentName.includes(query) ||
      parentPhone.includes(query) ||
      studentName.includes(query) ||
      school.includes(query)
    );
  });

  // Calculate unpaid tuition per student
  const getUnpaidAmount = (studentId: string): number => {
    return invoices
      .filter((inv) => inv.studentId === studentId && inv.status !== 'PAID')
      .reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
  };

  // Stats
  const totalParents = students.filter((s) => s.parentName || s.parentPhone).length;
  const physicalParents = students.filter((s) => getTuitionMode(s) === 'PHYSICAL').length;
  const onlineParents = students.filter((s) => getTuitionMode(s) === 'ONLINE').length;
  const totalDue = students.reduce((sum, s) => sum + getUnpaidAmount(s.id), 0);

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Top Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider block">
              Total Parent Contacts
            </span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">
              {totalParents}
            </span>
            <span className="text-[10px] text-slate-500 font-medium">
              Registered in Directory
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
            <Phone className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase text-blue-700 tracking-wider block">
              Physical Class Parents
            </span>
            <span className="text-2xl font-black text-blue-950 mt-1 block">
              {physicalParents}
            </span>
            <span className="text-[10px] text-blue-600 font-medium">
              Centre Tuition (实体班)
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Building className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase text-purple-700 tracking-wider block">
              Online Class Parents
            </span>
            <span className="text-2xl font-black text-purple-950 mt-1 block">
              {onlineParents}
            </span>
            <span className="text-[10px] text-purple-600 font-medium">
              VooV Meeting (网课班)
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Globe className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase text-amber-700 tracking-wider block">
              Total Outstanding Fee
            </span>
            <span className="text-2xl font-black text-amber-950 font-mono mt-1 block">
              MYR {totalDue.toFixed(2)}
            </span>
            <span className="text-[10px] text-amber-600 font-medium">
              Tuition follow-up
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Search & Mode Filter Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[260px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by parent name, phone number (e.g. 017-817), or student name..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50 outline-none focus:ring-2 focus:ring-[#0f2b5c]"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
          <button
            type="button"
            onClick={() => setModeFilter('ALL')}
            className={`py-1.5 px-3 rounded-lg transition cursor-pointer ${
              modeFilter === 'ALL'
                ? 'bg-[#0f2b5c] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Parents ({students.length})
          </button>
          <button
            type="button"
            onClick={() => setModeFilter('PHYSICAL')}
            className={`py-1.5 px-3 rounded-lg transition flex items-center gap-1 cursor-pointer ${
              modeFilter === 'PHYSICAL'
                ? 'bg-[#0f2b5c] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            <span>Physical ({physicalParents})</span>
          </button>
          <button
            type="button"
            onClick={() => setModeFilter('ONLINE')}
            className={`py-1.5 px-3 rounded-lg transition flex items-center gap-1 cursor-pointer ${
              modeFilter === 'ONLINE'
                ? 'bg-[#0f2b5c] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Online ({onlineParents})</span>
          </button>
        </div>
      </div>

      {/* Parents Contact Directory Grid / Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredStudents.map((st) => {
          const mode = getTuitionMode(st);
          const rawPhone = st.parentPhone || st.user.phoneNumber || '';
          const cleanPhone = rawPhone.replace(/[^0-9]/g, '');
          const formattedPhone = cleanPhone.startsWith('60')
            ? cleanPhone
            : cleanPhone.startsWith('0')
            ? `6${cleanPhone}`
            : cleanPhone;

          const studentFullName = `${st.user.firstName || ''} ${st.user.lastName || ''}`.trim().toUpperCase();
          const parentFullName = (st.parentName || `Parent of ${st.user.firstName}`).toUpperCase();
          const unpaid = getUnpaidAmount(st.id);

          const waUrl = cleanPhone
            ? `https://wa.me/${formattedPhone}?text=${encodeURIComponent(
                `Hello ${parentFullName}, this is Dream Learning Centre (DLC). We are following up regarding ${studentFullName}'s class schedule and updates.`
              )}`
            : null;

          return (
            <div
              key={st.id}
              className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs hover:shadow-md transition space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                {/* Header: Parent Name & Mode Badge */}
                <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      {lText('Parent / Guardian', '家长姓名')}
                    </span>
                    <h3 className="font-black text-sm text-slate-900 mt-0.5">
                      {parentFullName}
                    </h3>
                  </div>

                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                      mode === 'ONLINE'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {mode === 'ONLINE' ? <Globe className="w-3 h-3" /> : <Building className="w-3 h-3" />}
                    <span>{mode === 'ONLINE' ? 'Online' : 'Physical'}</span>
                  </span>
                </div>

                {/* Phone & WhatsApp Quick Access Row */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/70 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-blue-600 flex-shrink-0" />
                    <span className="font-mono text-xs font-bold text-slate-900">
                      {rawPhone || 'No Phone Number'}
                    </span>
                  </div>

                  {rawPhone && (
                    <button
                      type="button"
                      onClick={(e) => handleCopyPhone(rawPhone, e)}
                      className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
                      title="Copy Phone Number"
                    >
                      {copiedPhone === rawPhone ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>

                {/* Student Info */}
                <div className="text-xs space-y-1">
                  <div className="text-[10px] font-bold uppercase text-slate-400">
                    {lText('Enrolled Student', '在读学员')}
                  </div>
                  <div className="font-extrabold text-slate-800 text-xs">
                    {studentFullName}
                  </div>
                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-slate-600 bg-slate-100 px-1.5 py-0.2 rounded">
                      {st.level.replace('PRIMARY_', 'P').replace('FORM_', 'F')}
                    </span>
                    <span>•</span>
                    <span className="truncate">{st.schoolName}</span>
                  </div>
                </div>

                {/* Tuition Due Status */}
                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                  <span className="text-[11px] text-slate-500 font-medium">Billing Status:</span>
                  {unpaid > 0 ? (
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200 font-mono">
                      MYR {unpaid.toFixed(2)} Due
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>All Paid</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons: WhatsApp & Call & Inspect Profile */}
              <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                {waUrl ? (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2 px-3 bg-[#25D366] hover:bg-[#20ba59] text-white font-extrabold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 fill-white" />
                    <span>WhatsApp</span>
                  </a>
                ) : (
                  <button
                    disabled
                    className="flex-1 py-2 px-3 bg-slate-100 text-slate-400 font-bold text-xs rounded-xl cursor-not-allowed"
                  >
                    No WhatsApp
                  </button>
                )}

                {cleanPhone && (
                  <a
                    href={`tel:${cleanPhone}`}
                    className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition"
                    title="Direct Call (拨打电话)"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => onSelectStudent(st)}
                  className="px-3 py-2 bg-[#0f2b5c] hover:bg-blue-900 text-white font-bold text-xs rounded-xl transition flex items-center gap-1 cursor-pointer"
                  title="View Student File"
                >
                  <span>Profile</span>
                  <ChevronRight className="w-3.5 h-3.5 text-amber-400" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredStudents.length === 0 && (
        <div className="p-12 text-center text-slate-400 text-xs bg-white rounded-2xl border border-dashed border-slate-200">
          No parent contacts match your search or filter.
        </div>
      )}
    </div>
  );
};
