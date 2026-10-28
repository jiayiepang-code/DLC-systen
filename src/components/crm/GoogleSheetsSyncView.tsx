import React, { useState } from 'react';
import {
  FileSpreadsheet,
  RefreshCw,
  ExternalLink,
  Settings,
  CheckCircle,
  UserCheck,
  Check,
  Copy,
  Sparkles,
  Link2,
  Calendar,
  Layers,
  Monitor,
  GraduationCap,
  AlertCircle,
} from 'lucide-react';
import type { SyllabusType, EducationLevel, StudentProfile } from '../../types';

export interface GoogleFormResponseRow {
  id: string;
  timestamp: string;
  studentName: string;
  chineseName?: string;
  icNumber: string;
  gender: 'MALE' | 'FEMALE';
  schoolName: string;
  syllabus: SyllabusType;
  level: EducationLevel;
  parentName: string;
  parentPhone: string;
  email: string;
  selectedClassIds: string[];
  imported: boolean;
  tuitionPackage?: string;
  subject?: string;
  schedule?: string;
  tuitionMode?: 'PHYSICAL' | 'ONLINE';
}

interface GoogleSheetsSyncViewProps {
  responses: GoogleFormResponseRow[];
  physicalSheetUrl: string;
  onlineSheetUrl: string;
  physicalInputUrl: string;
  onlineInputUrl: string;
  setPhysicalInputUrl: (url: string) => void;
  setOnlineInputUrl: (url: string) => void;
  syncing: boolean;
  onRefresh: () => void;
  onImportSingle: (row: GoogleFormResponseRow) => void;
  onImportAll: () => void;
  onSaveSheetUrls: () => void;
  formUrl: string;
  formEmbedUrl: string;
}

export const GoogleSheetsSyncView: React.FC<GoogleSheetsSyncViewProps> = ({
  responses,
  physicalSheetUrl,
  onlineSheetUrl,
  physicalInputUrl,
  onlineInputUrl,
  setPhysicalInputUrl,
  setOnlineInputUrl,
  syncing,
  onRefresh,
  onImportSingle,
  onImportAll,
  onSaveSheetUrls,
  formUrl,
  formEmbedUrl,
}) => {
  const [showSettings, setShowSettings] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'inbox' | 'form_embed'>('inbox');
  const [modeFilter, setModeFilter] = useState<'ALL' | 'PHYSICAL' | 'ONLINE'>('ALL');

  const filteredResponses = responses.filter((r) => {
    if (modeFilter === 'ALL') return true;
    return r.tuitionMode === modeFilter;
  });

  const physicalCount = responses.filter((r) => r.tuitionMode === 'PHYSICAL').length;
  const onlineCount = responses.filter((r) => r.tuitionMode === 'ONLINE').length;
  const pendingCount = filteredResponses.filter((r) => !r.imported).length;
  const enrolledCount = filteredResponses.filter((r) => r.imported).length;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(formUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Top Banner & Actions */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200/80 flex items-center justify-center flex-shrink-0 shadow-2xs">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-black text-slate-900">
                  Google Sheets Dual Enrollment Sync Center
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border bg-emerald-50 text-emerald-700 border-emerald-200">
                  ● 2 Sheets Active (Physical + Online)
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Synchronizes student enrollments from both <strong>Physical Classes Google Sheet</strong> and <strong>Online Classes Google Sheet</strong>.
              </p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSettings(!showSettings)}
              className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5 text-slate-500" />
              <span>{showSettings ? 'Hide Sheet Links' : 'Configure Google Sheets'}</span>
            </button>

            {pendingCount > 0 && (
              <button
                type="button"
                onClick={onImportAll}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm transition active:scale-95 cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Import All Pending ({pendingCount})</span>
              </button>
            )}

            <button
              type="button"
              onClick={onRefresh}
              disabled={syncing}
              className="px-4 py-2 bg-[#0f2b5c] hover:bg-blue-900 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Syncing Sheets...' : 'Sync Both Sheets Now'}</span>
            </button>
          </div>
        </div>

        {/* Live Connected Sheets Indicators */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          {/* Physical Sheet Card */}
          <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/50 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center flex-shrink-0 font-bold text-xs">
                <GraduationCap className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-xs text-blue-950">🏫 Physical Classes Sheet (实体班)</span>
                  <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded">
                    {physicalCount} Students
                  </span>
                </div>
                <div className="text-[11px] text-blue-700 font-mono truncate max-w-[260px]">
                  gid=1249559511
                </div>
              </div>
            </div>
            {physicalSheetUrl && (
              <a
                href={physicalSheetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 text-[11px] font-bold text-blue-700 hover:text-blue-900 bg-white border border-blue-200 rounded-lg flex items-center gap-1 flex-shrink-0 hover:shadow-2xs transition"
              >
                <span>Open Sheet</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          {/* Online Sheet Card */}
          <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/50 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 font-bold text-xs">
                <Monitor className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-xs text-emerald-950">💻 Online Classes Sheet (网课线上班)</span>
                  <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded">
                    {onlineCount} Students
                  </span>
                </div>
                <div className="text-[11px] text-emerald-700 font-mono truncate max-w-[260px]">
                  gid=1742600006
                </div>
              </div>
            </div>
            {onlineSheetUrl && (
              <a
                href={onlineSheetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-900 bg-white border border-emerald-200 rounded-lg flex items-center gap-1 flex-shrink-0 hover:shadow-2xs transition"
              >
                <span>Open Sheet</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>

        {/* Expandable Live Google Sheet Settings Card */}
        {showSettings && (
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-300 shadow-sm space-y-4 animate-in fade-in">
            <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <span className="font-extrabold text-slate-900 text-sm block">
                  ⚙️ Configure Google Sheets (Physical &amp; Online)
                </span>
                <p className="text-xs text-slate-600 mt-0.5">
                  Paste the Google Sheet link for each branch. The system will automatically convert them to live CSV feeds.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="text-slate-400 hover:text-slate-600 text-xs cursor-pointer p-1"
              >
                ✕ Close
              </button>
            </div>

            {/* Quick Share Reminder Alert */}
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5 text-xs text-amber-900">
              <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <strong>Google Sheet Access Permission Requirement:</strong>
                <p className="mt-0.5 text-[11px] text-amber-800 leading-relaxed">
                  In both Google Sheets, please click <strong>Share (共享)</strong> in the top-right corner, and change <strong>General Access (常规访问权限)</strong> to <strong>"Anyone with the link can view" (任何知道链接的用户都可以查看 - 查看者)</strong>, or click <strong>File &gt; Share &gt; Publish to web (发布到网络)</strong> as CSV.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {/* Field 1: Physical Sheet */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                  <span>Physical Classes Google Sheet Link (实体班表格链接)</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={physicalInputUrl}
                    onChange={(e) => setPhysicalInputUrl(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/d/1Tvnt9Nw1W6y7_Bd3Ho4QUtE42U9j3VFtSObb2z7GaAc/edit?gid=1249559511"
                    className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white font-mono"
                  />
                  {physicalInputUrl && (
                    <a
                      href={physicalInputUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition flex items-center gap-1 flex-shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Test Open</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Field 2: Online Sheet */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Monitor className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Online Classes Google Sheet Link (网课班表格链接)</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={onlineInputUrl}
                    onChange={(e) => setOnlineInputUrl(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/d/1zj4-jal1LBthelMrvQEZHZvLM98PwXGueIviJOj0te8/edit?gid=1742600006"
                    className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-white font-mono"
                  />
                  {onlineInputUrl && (
                    <a
                      href={onlineInputUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition flex items-center gap-1 flex-shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Test Open</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onSaveSheetUrls}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow-sm active:scale-95"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Save Links &amp; Sync Both Sheets Now</span>
              </button>
            </div>
          </div>
        )}

        {/* View Switcher: Inbox vs Public Form Share Link */}
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2 text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveSubTab('inbox')}
            className={`px-3.5 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
              activeSubTab === 'inbox'
                ? 'bg-[#0f2b5c] text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Responses Inbox ({responses.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('form_embed')}
            className={`px-3.5 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
              activeSubTab === 'form_embed'
                ? 'bg-[#0f2b5c] text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Public Registration Form &amp; QR Link</span>
          </button>
        </div>
      </div>

      {/* SUB-VIEW 1: INBOX */}
      {activeSubTab === 'inbox' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs space-y-0">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-slate-900">
                Incoming Student Responses
              </span>
              <span className="text-[11px] text-slate-500">
                (<strong className="text-emerald-700">{enrolledCount}</strong> Enrolled • <strong className="text-amber-700">{pendingCount}</strong> Pending)
              </span>
            </div>

            {/* Mode Filter Pills: All / Physical / Online */}
            <div className="flex items-center gap-1.5 bg-slate-200/70 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setModeFilter('ALL')}
                className={`px-3 py-1.5 rounded-lg font-bold text-xs transition cursor-pointer ${
                  modeFilter === 'ALL'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All ({responses.length})
              </button>
              <button
                type="button"
                onClick={() => setModeFilter('PHYSICAL')}
                className={`px-3 py-1.5 rounded-lg font-bold text-xs transition cursor-pointer flex items-center gap-1.5 ${
                  modeFilter === 'PHYSICAL'
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-blue-800'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Physical ({physicalCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setModeFilter('ONLINE')}
                className={`px-3 py-1.5 rounded-lg font-bold text-xs transition cursor-pointer flex items-center gap-1.5 ${
                  modeFilter === 'ONLINE'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-emerald-800'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Online ({onlineCount})</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[960px] table-fixed">
              <thead className="bg-slate-50/80 text-slate-600 font-bold border-b border-slate-200">
                <tr>
                  <th className="w-[28%] py-3.5 px-4">Mode &amp; Student</th>
                  <th className="w-[15%] py-3.5 px-4">Level &amp; School</th>
                  <th className="w-[20%] py-3.5 px-4">Package &amp; Subjects</th>
                  <th className="w-[15%] py-3.5 px-4">Schedule / Time</th>
                  <th className="w-[12%] py-3.5 px-4">Parent WhatsApp</th>
                  <th className="w-[10%] py-3.5 px-4 text-right pr-6">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredResponses.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      No responses found for the selected mode filter.
                    </td>
                  </tr>
                ) : (
                  filteredResponses.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-4 align-top">
                        <div className="flex items-start gap-2">
                          <div className="flex items-center gap-1 shrink-0 mt-0.5">
                            <span
                              className={`text-[9px] font-black px-2 py-0.5 rounded tracking-wide uppercase whitespace-nowrap ${
                                row.tuitionMode === 'ONLINE'
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : 'bg-blue-100 text-blue-800 border border-blue-200'
                              }`}
                            >
                              {row.tuitionMode === 'ONLINE' ? 'ONLINE' : 'PHYSICAL'}
                            </span>
                            <span
                              className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-black ${
                                row.gender === 'FEMALE'
                                  ? 'bg-pink-100 text-pink-700'
                                  : 'bg-blue-100 text-blue-700'
                              }`}
                            >
                              {row.gender === 'FEMALE' ? 'F' : 'M'}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-extrabold text-slate-900 uppercase text-xs leading-snug break-words">
                              {row.studentName}
                            </div>
                            {row.chineseName && (
                              <div className="text-[11px] font-medium text-slate-500 mt-0.5">{row.chineseName}</div>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        <div className="font-bold text-slate-800 text-xs">
                          {row.syllabus} • {row.level.replace('PRIMARY_', 'P').replace('FORM_', 'F')}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate mt-0.5" title={row.schoolName}>
                          {row.schoolName || '-'}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        {row.tuitionPackage && (
                          <div className="text-xs font-bold text-blue-900 line-clamp-1" title={row.tuitionPackage}>
                            {row.tuitionPackage}
                          </div>
                        )}
                        {row.subject && (
                          <div className="text-[10px] text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded mt-1 line-clamp-2 leading-relaxed" title={row.subject}>
                            {row.subject}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        <div className="text-xs text-slate-700 line-clamp-2 leading-relaxed" title={row.schedule}>
                          {row.schedule || 'Standard Hours'}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        <div className="font-bold text-slate-800 text-xs truncate" title={row.parentName}>
                          {row.parentName}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono truncate mt-0.5">
                          {row.parentPhone}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 align-top text-right pr-6 whitespace-nowrap">
                        {row.imported ? (
                          <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl shadow-2xs">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>Enrolled</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onImportSingle(row)}
                            className="px-3.5 py-1.5 bg-[#0f2b5c] hover:bg-blue-900 text-white font-bold text-xs rounded-xl transition shadow-2xs active:scale-95 cursor-pointer"
                          >
                            Enroll to CRM
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-VIEW 2: PUBLIC FORM EMBED & QR */}
      {activeSubTab === 'form_embed' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Official Google Registration Form Links
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Share this direct Google Form link with parents to collect registrations. Submissions stream into your connected Google Sheets.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Copied Link!' : 'Copy Form Link'}</span>
              </button>
              <a
                href={formUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-[#0f2b5c] hover:bg-blue-900 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Registration Form</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40">
              <span className="font-bold text-xs text-blue-950 block mb-1">🏫 Physical Registration Form</span>
              <p className="text-[11px] text-blue-800 mb-3">
                Responses link to Google Sheet gid=1249559511
              </p>
              <a
                href={physicalSheetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:underline"
              >
                <span>View Physical Sheet Responses</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40">
              <span className="font-bold text-xs text-emerald-950 block mb-1">💻 Online 1-to-1 Registration Form</span>
              <p className="text-[11px] text-emerald-800 mb-3">
                Responses link to Google Sheet gid=1742600006
              </p>
              <a
                href={onlineSheetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline"
              >
                <span>View Online Sheet Responses</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-50 min-h-[500px]">
            <iframe
              src={formEmbedUrl}
              width="100%"
              height="650"
              frameBorder="0"
              marginHeight={0}
              marginWidth={0}
              title="DLC Student Registration Form"
              className="w-full border-0"
            >
              Loading form...
            </iframe>
          </div>
        </div>
      )}
    </div>
  );
};
