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
}

interface GoogleSheetsSyncViewProps {
  responses: GoogleFormResponseRow[];
  sheetName: string;
  sheetCsvUrl: string | null;
  sheetInputUrl: string;
  setSheetInputUrl: (url: string) => void;
  syncing: boolean;
  onRefresh: () => void;
  onImportSingle: (row: GoogleFormResponseRow) => void;
  onImportAll: () => void;
  onSaveSheetUrl: () => void;
  formUrl: string;
  formEmbedUrl: string;
}

export const GoogleSheetsSyncView: React.FC<GoogleSheetsSyncViewProps> = ({
  responses,
  sheetName,
  sheetCsvUrl,
  sheetInputUrl,
  setSheetInputUrl,
  syncing,
  onRefresh,
  onImportSingle,
  onImportAll,
  onSaveSheetUrl,
  formUrl,
  formEmbedUrl,
}) => {
  const [showSettings, setShowSettings] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'inbox' | 'form_embed'>('inbox');

  const pendingCount = responses.filter((r) => !r.imported).length;
  const enrolledCount = responses.filter((r) => r.imported).length;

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
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-slate-900">
                  Google Sheets Live Enrollment Center
                </h2>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                    sheetCsvUrl
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  {sheetCsvUrl ? '● Live Sheet Connected' : '○ Standby Mode'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Connected Sheet: <strong className="font-mono text-emerald-900">{sheetName}</strong> • Auto-synchronizes parent submissions into DLC system.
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
              <span>{showSettings ? 'Hide Link Settings' : 'Spreadsheet Link'}</span>
            </button>

            {pendingCount > 0 && (
              <button
                type="button"
                onClick={onImportAll}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm transition active:scale-95 cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Import All ({pendingCount}) to Directory</span>
              </button>
            )}

            <button
              type="button"
              onClick={onRefresh}
              disabled={syncing}
              className="px-4 py-2 bg-[#0f2b5c] hover:bg-blue-900 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Syncing...' : 'Sync Latest Responses'}</span>
            </button>
          </div>
        </div>

        {/* Expandable Live Google Sheet Settings Card */}
        {showSettings && (
          <div className="bg-emerald-50/70 p-4 rounded-xl border border-emerald-300 shadow-2xs space-y-3 animate-in fade-in">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-extrabold text-slate-900 block text-xs">
                  How to Connect / Change Google Sheet Link:
                </span>
                <ol className="list-decimal list-inside text-[11px] text-slate-600 space-y-1 mt-1">
                  <li>Open your Google Sheet containing the student registration responses.</li>
                  <li>Click <strong className="text-slate-800">File &gt; Share &gt; Publish to web (发布到网络)</strong>.</li>
                  <li>Select <strong className="text-slate-800">Comma-separated values (.csv)</strong> and click <strong className="text-emerald-700">Publish</strong>.</li>
                  <li>Paste the published URL below to sync live responses.</li>
                </ol>
              </div>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="url"
                value={sheetInputUrl}
                onChange={(e) => setSheetInputUrl(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/e/.../pub?output=csv"
                className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-white font-mono"
              />
              <button
                type="button"
                onClick={onSaveSheetUrl}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Save &amp; Sync Now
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
            <span>Public Registration Form & QR Link</span>
          </button>
        </div>
      </div>

      {/* SUB-VIEW 1: INBOX */}
      {activeSubTab === 'inbox' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs space-y-0">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
            <span className="font-extrabold text-slate-900">
              Incoming Student Registration Responses
            </span>
            <div className="flex items-center gap-3">
              <span className="text-[11px] text-slate-500">
                <strong className="text-emerald-700">{enrolledCount}</strong> Enrolled • <strong className="text-amber-700">{pendingCount}</strong> Pending
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[750px]">
              <thead className="bg-slate-50/70 text-slate-600 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">Level & School</th>
                  <th className="py-3 px-4">Package & Subjects</th>
                  <th className="py-3 px-4">Schedule / Time</th>
                  <th className="py-3 px-4">Parent WhatsApp</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {responses.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded ${
                            row.gender === 'FEMALE'
                              ? 'bg-pink-100 text-pink-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          {row.gender === 'FEMALE' ? 'F' : 'M'}
                        </span>
                        <span className="font-bold text-slate-900 uppercase">
                          {row.studentName}
                        </span>
                      </div>
                      {row.chineseName && (
                        <div className="text-[11px] text-slate-500 pl-6">{row.chineseName}</div>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800">
                        {row.syllabus} • {row.level.replace('PRIMARY_', 'P').replace('FORM_', 'F')}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate max-w-[180px]">
                        {row.schoolName}
                      </div>
                    </td>

                    <td className="py-3 px-4 max-w-[220px]">
                      {row.tuitionPackage && (
                        <div className="text-[11px] font-bold text-blue-900 truncate">
                          {row.tuitionPackage}
                        </div>
                      )}
                      {row.subject && (
                        <div className="text-[10px] text-slate-600 bg-slate-100 inline-block px-1.5 py-0.2 rounded mt-0.5">
                          {row.subject}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4 text-[11px] text-slate-600">
                      {row.schedule || 'Standard Hours'}
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-800 text-[11px]">{row.parentName}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{row.parentPhone}</div>
                    </td>

                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {row.imported ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Enrolled</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onImportSingle(row)}
                          className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] shadow-2xs transition active:scale-95 cursor-pointer"
                        >
                          Import to CRM
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {responses.length === 0 && (
            <div className="p-12 text-center text-slate-400 text-xs">
              No Google Sheet responses received yet. Click "Sync Latest Responses" to refresh.
            </div>
          )}
        </div>
      )}

      {/* SUB-VIEW 2: PUBLIC FORM SHARE LINK */}
      {activeSubTab === 'form_embed' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  Public Google Registration Form (Parent Share Link)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Send this link to parents via WhatsApp or put it on your center flyer. Submissions auto-sync directly into Google Sheets and this DLC system.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Copied Link!' : 'Copy Form Link'}</span>
                </button>
                <a
                  href={formUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-1.5 bg-[#0f2b5c] hover:bg-blue-900 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
                  <span>Open in Fullscreen</span>
                </a>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 font-mono text-xs text-blue-700 truncate select-all">
              {formUrl}
            </div>

            <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
              <iframe
                src={formEmbedUrl}
                width="100%"
                height="600"
                className="border-0 w-full"
                title="Google Form Embed"
              >
                Loading Google Form...
              </iframe>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
