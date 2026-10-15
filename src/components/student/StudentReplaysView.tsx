import React, { useState } from 'react';
import {
  Play,
  PlayCircle,
  Video,
  Clock,
  Calendar,
  CheckCircle,
  Search,
  Filter,
  X,
  Volume2,
  Maximize2,
  Sparkles,
} from 'lucide-react';
import type { ClassItem } from '../../types';

interface StudentReplaysViewProps {
  classes: ClassItem[];
  onNavigate: (module: string) => void;
}

export const StudentReplaysView: React.FC<StudentReplaysViewProps> = ({
  classes,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'ready' | 'watched'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [watchedMap, setWatchedMap] = useState<Record<string, boolean>>({});
  const [activeVideoModal, setActiveVideoModal] = useState<any | null>(null);

  const sampleReplays = [
    {
      id: 'rep-1',
      title: 'Isnin Monday - Bahasa Cina BC (Morning Slot 1)',
      subject: 'Bahasa Cina Chinese (BC)',
      dayDate: 'Wednesday, 23 September',
      timeRange: '9:00 AM to 11:00 AM',
      durationMinutes: 120,
      tutorName: 'Teacher Cindy Wong (黄老师)',
      classroom: 'Room Confucius (A-101)',
      centre: 'DLC HQ',
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      thumbnailBg: 'from-blue-900 via-indigo-900 to-slate-900',
    },
    {
      id: 'rep-2',
      title: 'Selasa Tuesday - Bahasa Melayu BM (Morning Slot 1)',
      subject: 'Bahasa Melayu Malay (BM)',
      dayDate: 'Tuesday, 22 September',
      timeRange: '9:00 AM to 11:00 AM',
      durationMinutes: 120,
      tutorName: 'Cikgu Farah Nadia',
      classroom: 'Room Hang Tuah (A-102)',
      centre: 'DLC HQ',
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      thumbnailBg: 'from-emerald-900 via-teal-900 to-slate-900',
    },
  ];

  const handleToggleWatched = (id: string) => {
    setWatchedMap((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const filtered = classes.length === 0 ? [] : sampleReplays.filter((rep) => {
    if (activeTab === 'ready' && watchedMap[rep.id]) return false;
    if (activeTab === 'watched' && !watchedMap[rep.id]) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        rep.title.toLowerCase().includes(q) ||
        rep.subject.toLowerCase().includes(q) ||
        rep.tutorName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0f2b5c] via-[#163b7c] to-[#1e40af] text-white p-6 sm:p-8 shadow-xl border border-blue-900/40">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2.5 py-0.5 rounded-full">
                Catch Up
              </span>
              <span className="text-xs text-blue-200">
                Official Lesson Recordings 2026
              </span>
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Lesson Replays (课程回放)
            </h1>
            <p className="text-blue-100 text-xs sm:text-sm">
              Recordings follow your class schedule, even across different sessions and revision weeks.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/15 text-xs font-bold text-amber-300">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Watch anytime at 1x, 1.25x or 1.5x speed</span>
          </div>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-4">
        {/* Tabs */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-bold">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
              activeTab === 'all'
                ? 'bg-[#0f2b5c] text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All ({sampleReplays.length})
          </button>
          <button
            onClick={() => setActiveTab('ready')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
              activeTab === 'ready'
                ? 'bg-[#0f2b5c] text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Ready to Watch
          </button>
          <button
            onClick={() => setActiveTab('watched')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
              activeTab === 'watched'
                ? 'bg-[#0f2b5c] text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Watched ({Object.values(watchedMap).filter(Boolean).length})
          </button>
        </div>

        {/* Search Input */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search classes, lessons or teachers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent font-medium text-slate-700 outline-none w-48 sm:w-64"
          />
        </div>
      </div>

      {/* Replays List / Empty States */}
      <div className="space-y-4">
        {classes.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center space-y-4 max-w-xl mx-auto my-6 animate-in fade-in">
            <div className="w-16 h-16 rounded-3xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
              <PlayCircle className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-extrabold text-slate-900">
                No Lesson Replays Available
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed max-w-md mx-auto">
                Your student account is pending class enrolment. Once DLC administration sets your tuition class schedule, your full video replays and lesson recordings will appear here.
              </p>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center space-y-3 max-w-md mx-auto my-6">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <PlayCircle className="w-7 h-7" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">No Replays Found</h4>
            <p className="text-xs text-slate-400">
              No recorded lesson videos match your current filter or search criteria.
            </p>
          </div>
        ) : (
          filtered.map((rep) => {
            const isWatched = Boolean(watchedMap[rep.id]);

            return (
              <div
                key={rep.id}
                className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 hover:shadow-md transition flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                {/* Time & Duration Column */}
                <div className="sm:border-r border-slate-100 sm:pr-6 space-y-1">
                  <div className="text-base font-black text-slate-900">
                    {rep.timeRange.split(' to ')[0]}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    to {rep.timeRange.split(' to ')[1]}
                  </div>
                  <span className="inline-block text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                    {rep.durationMinutes} mins
                  </span>
                </div>

                {/* Details */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded-md">
                      🏛️ {rep.centre}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      {rep.dayDate}
                    </span>
                  </div>

                  <h3 className="text-base font-black text-slate-900">
                    {rep.title}
                  </h3>

                  <p className="text-xs text-slate-500">
                    HD Classroom Recording • Teacher Cindy Wong • Room Confucius (A-101)
                  </p>
                </div>
              </div>

              {/* Video Thumbnail & Actions */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {/* Video Mini Preview */}
                <div
                  onClick={() => setActiveVideoModal(rep)}
                  className={`w-full sm:w-40 h-24 rounded-2xl bg-gradient-to-br ${rep.thumbnailBg} flex flex-col items-center justify-center text-white relative overflow-hidden shadow-sm group cursor-pointer hover:scale-102 transition`}
                >
                  <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center group-hover:scale-110 group-hover:bg-amber-400 group-hover:text-slate-950 transition">
                    <Play className="w-5 h-5 ml-0.5" />
                  </div>
                  <span className="text-[10px] font-bold text-white/80 mt-1">1080p HD</span>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => setActiveVideoModal(rep)}
                    className="px-4 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                  >
                    <Play className="w-4 h-4 text-amber-400 fill-amber-400" />
                    <span>Watch Replay</span>
                  </button>

                  <button
                    onClick={() => handleToggleWatched(rep.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 border cursor-pointer ${
                      isWatched
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    <CheckCircle className={`w-3.5 h-3.5 ${isWatched ? 'text-emerald-600' : 'text-slate-400'}`} />
                    <span>{isWatched ? "I've Watched This" : "Mark as Watched"}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })
      )}
      </div>

      {/* Video Player Modal */}
      {activeVideoModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md p-4 flex items-center justify-center animate-in fade-in">
          <div className="bg-slate-900 text-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-800 overflow-hidden my-auto animate-in zoom-in-95">
            <div className="p-4 bg-slate-950 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Video className="w-4 h-4 text-amber-400" />
                <h3 className="font-extrabold text-sm">{activeVideoModal.title}</h3>
              </div>
              <button
                onClick={() => setActiveVideoModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Player Area */}
            <div className="relative aspect-video bg-black flex items-center justify-center">
              <div className="text-center space-y-3 p-6">
                <div className="w-16 h-16 rounded-full bg-amber-400 text-slate-950 mx-auto flex items-center justify-center shadow-lg shadow-amber-400/20">
                  <Play className="w-8 h-8 ml-1" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-base text-white">Lesson Video Player</h4>
                  <p className="text-xs text-slate-400">
                    Recorded live from {activeVideoModal.classroom} • {activeVideoModal.tutorName}
                  </p>
                </div>
                <span className="inline-block text-[11px] bg-slate-800 text-amber-300 px-3 py-1 rounded-full border border-slate-700">
                  120 minutes full lesson replay
                </span>
              </div>
            </div>

            <div className="p-4 bg-slate-950 flex items-center justify-between text-xs text-slate-400">
              <span>Dream Learning Centre Paperless Classroom Streaming</span>
              <button
                onClick={() => {
                  handleToggleWatched(activeVideoModal.id);
                  setActiveVideoModal(null);
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition cursor-pointer"
              >
                ✓ Completed Watching
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
