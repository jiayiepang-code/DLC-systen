import React, { useState } from 'react';
import {
  Search,
  MessageSquare,
  Bookmark,
  ChevronRight,
  RotateCcw,
  Plus,
  ThumbsUp,
  Send,
  X,
  Lock,
  User,
  Sparkles,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { DiscussionTopic, DiscussionReply } from '../../types';
import { INITIAL_DISCUSSIONS } from '../../data/mockData';

interface StudentDiscussionViewProps {
  onOpenMessenger?: (topicTitle?: string, teacherName?: string) => void;
}

export const StudentDiscussionView: React.FC<StudentDiscussionViewProps> = ({
  onOpenMessenger,
}) => {
  const [discussions, setDiscussions] = useState<DiscussionTopic[]>(INITIAL_DISCUSSIONS);
  const [activeTab, setActiveTab] = useState<'all' | 'replied' | 'following'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState<string>('ALL');
  const [selectedTopic, setSelectedTopic] = useState<DiscussionTopic | null>(null);
  const [isNewTopicModalOpen, setIsNewTopicModalOpen] = useState(false);

  // New Topic Form State
  const [newTitle, setNewTitle] = useState('');
  const [newClassroom, setNewClassroom] = useState('SPM FORM 5 BIOLOGY (MON,TUE,WED,THU,FRI)');
  const [newCategory, setNewCategory] = useState('General topic');
  const [newContent, setNewContent] = useState('');

  // Reply Input State
  const [replyText, setReplyText] = useState('');

  const handleToggleBookmark = (topicId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDiscussions((prev) =>
      prev.map((d) => (d.id === topicId ? { ...d, isBookmarked: !d.isBookmarked } : d))
    );
  };

  const handleCreateTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newTopic: DiscussionTopic = {
      id: `disc-${Date.now()}`,
      title: newTitle.trim(),
      classroomName: newClassroom,
      centerName: 'Dream Learning Center HQ',
      category: newCategory,
      authorName: 'Hana SIMIT',
      unreadCount: 0,
      repliesCount: 0,
      createdAt: 'Just now',
      helpfulCount: 0,
      isOpen: true,
      isBookmarked: false,
      replies: newContent.trim()
        ? [
            {
              id: `rep-${Date.now()}`,
              authorName: 'Hana SIMIT',
              authorRole: 'STUDENT',
              content: newContent.trim(),
              createdAt: 'Just now',
              helpfulCount: 0,
            },
          ]
        : [],
    };

    setDiscussions([newTopic, ...discussions]);
    setNewTitle('');
    setNewContent('');
    setIsNewTopicModalOpen(false);
    setSelectedTopic(newTopic);
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTopic || !replyText.trim()) return;

    const newReply: DiscussionReply = {
      id: `rep-${Date.now()}`,
      authorName: 'Hana SIMIT',
      authorRole: 'STUDENT',
      content: replyText.trim(),
      createdAt: 'Just now',
      helpfulCount: 0,
    };

    const updated = {
      ...selectedTopic,
      repliesCount: selectedTopic.repliesCount + 1,
      lastReplyAt: 'Just now',
      lastReplyText: replyText.trim(),
      replies: [...selectedTopic.replies, newReply],
    };

    setSelectedTopic(updated);
    setDiscussions((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    setReplyText('');
  };

  const handleToggleHelpful = (replyId: string) => {
    if (!selectedTopic) return;
    const updatedReplies = selectedTopic.replies.map((r) =>
      r.id === replyId ? { ...r, helpfulCount: r.helpfulCount + 1 } : r
    );
    const updated = { ...selectedTopic, replies: updatedReplies };
    setSelectedTopic(updated);
    setDiscussions((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
  };

  // Filtered discussions
  const filteredDiscussions = discussions.filter((d) => {
    // Tab filter
    if (activeTab === 'replied' && d.repliesCount === 0) return false;
    if (activeTab === 'following' && !d.isBookmarked) return false;

    // Class filter
    if (selectedClass !== 'ALL' && !d.classroomName.includes(selectedClass)) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = d.title.toLowerCase().includes(q);
      const matchClass = d.classroomName.toLowerCase().includes(q);
      const matchAuthor = d.authorName.toLowerCase().includes(q);
      const matchReplies = d.replies.some((r) => r.content.toLowerCase().includes(q));
      if (!matchTitle && !matchClass && !matchAuthor && !matchReplies) return false;
    }

    return true;
  });

  return (
    <div className="space-y-5 animate-in fade-in pb-12">
      <div role="status" className="p-3 bg-amber-50 text-amber-900 text-sm">Demo discussion: posts are not shared with other users.</div>
      {/* 1. Header Banner matching SimTrain Eco with DLC Navy & Blue */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0f2b5c] via-[#1e3a8a] to-[#2563eb] text-white p-6 sm:p-8 shadow-xl">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Discussion</h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wider uppercase bg-blue-400/20 border border-blue-300/30 text-blue-100">
              ALL CLASSROOMS
            </span>
          </div>

          <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed max-w-xl">
            See every classroom topic together, then follow or reply in its original class context.
          </p>

          {/* Search Box inside Banner */}
          <div className="pt-2">
            <div className="relative max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search topics, classes or replies"
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white text-slate-900 placeholder-slate-400 text-xs font-medium shadow-md outline-none focus:ring-2 focus:ring-amber-400 transition"
              />
            </div>
          </div>
        </div>

        {/* Floating 3D Graphic on the Right */}
        <div className="absolute right-4 top-1/2 -translate-y-1/2 hidden md:flex items-center gap-3 opacity-90 pointer-events-none">
          <div className="w-24 h-24 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 p-3 shadow-2xl flex flex-col items-center justify-center text-center transform rotate-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-amber-950 flex items-center justify-center font-black mb-1 shadow-md">
              <MessageSquare className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-black text-amber-200">Active Forum</span>
          </div>
        </div>
      </div>

      {/* 2. Filter & Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs">
        {/* Tab Pills */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              activeTab === 'all'
                ? 'bg-[#0f2b5c] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setActiveTab('replied')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              activeTab === 'replied'
                ? 'bg-[#0f2b5c] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Replied
          </button>
          <button
            onClick={() => setActiveTab('following')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
              activeTab === 'following'
                ? 'bg-[#0f2b5c] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Bookmark className="w-3 h-3" />
            <span>Following</span>
          </button>
        </div>

        {/* Dropdowns & Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Class Filter */}
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none cursor-pointer hover:bg-slate-100"
          >
            <option value="ALL">All classes</option>
            <option value="BIOLOGY">SPM Form 5 Biology</option>
            <option value="Mathematics">P6 SJKC Mathematics</option>
            <option value="Physics">SPM Physics</option>
          </select>

          {/* Discussion count */}
          <span className="text-xs font-bold text-slate-500 px-2.5">
            {filteredDiscussions.length} discussions
          </span>

          {/* Reload button */}
          <button
            onClick={() => setDiscussions(INITIAL_DISCUSSIONS)}
            className="p-2 text-slate-500 hover:text-slate-800 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 transition cursor-pointer"
            title="Reload discussions"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Ask Question / New Topic Button */}
          <button
            onClick={() => setIsNewTopicModalOpen(true)}
            className="px-3.5 py-1.5 bg-[#0f2b5c] hover:bg-blue-900 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ask Question</span>
          </button>
        </div>
      </div>

      {/* 3. Discussion List Cards */}
      <div className="space-y-3">
        {filteredDiscussions.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <MessageSquare className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-800 text-sm">No discussions found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Try adjusting your filter or search query, or start a new question topic!
            </p>
          </div>
        ) : (
          filteredDiscussions.map((topic) => (
            <div
              key={topic.id}
              onClick={() => setSelectedTopic(topic)}
              className="bg-white rounded-2xl border border-slate-200/80 hover:border-blue-400 hover:shadow-md transition p-4 sm:p-5 flex items-start gap-4 cursor-pointer group"
            >
              {/* Left Chat Icon with unread badge */}
              <div className="relative flex-shrink-0 mt-0.5">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 group-hover:bg-[#0f2b5c] group-hover:text-white transition flex items-center justify-center">
                  <MessageSquare className="w-5 h-5" />
                </div>
                {topic.unreadCount && topic.unreadCount > 0 ? (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-purple-600 text-white rounded-full text-[9px] font-black flex items-center justify-center shadow-xs">
                    {topic.unreadCount}
                  </span>
                ) : null}
              </div>

              {/* Center Content */}
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-700 transition line-clamp-1">
                    {topic.title}
                  </h3>
                </div>

                <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>{topic.centerName}</span>
                  <span>•</span>
                  <span className="font-medium text-slate-700 truncate">{topic.classroomName}</span>
                  <span>•</span>
                  <span>{topic.category}</span>
                  <span>•</span>
                  <span className="font-semibold text-slate-800">{topic.authorName}</span>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400 pt-0.5">
                  <span className="font-semibold text-slate-600">
                    ↩ {topic.repliesCount} {topic.repliesCount === 1 ? 'reply' : 'replies'}
                  </span>
                  <span>•</span>
                  <span>
                    {topic.lastReplyAt ? `Last reply ${topic.lastReplyAt}` : `Posted ${topic.createdAt}`}
                  </span>
                  <span>•</span>
                  <span>👍 {topic.helpfulCount} helpful</span>
                  <span>•</span>
                  <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.2 rounded-md">
                    Open
                  </span>
                </div>
              </div>

              {/* Right Action Icons */}
              <div className="flex items-center gap-2 flex-shrink-0 self-center">
                <button
                  type="button"
                  onClick={(e) => handleToggleBookmark(topic.id, e)}
                  className={`p-2 rounded-xl transition cursor-pointer ${
                    topic.isBookmarked
                      ? 'text-amber-500 bg-amber-50'
                      : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
                  }`}
                  title={topic.isBookmarked ? 'Bookmarked' : 'Bookmark topic'}
                >
                  <Bookmark className={`w-4 h-4 ${topic.isBookmarked ? 'fill-amber-500' : ''}`} />
                </button>
                <div className="p-1.5 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition">
                  <ChevronRight className="w-5 h-5" />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 4. Interactive Topic Thread View Modal */}
      {selectedTopic && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto flex items-center justify-center animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto flex flex-col max-h-[85vh]">
            {/* Modal Header */}
            <div className="p-5 sm:p-6 bg-slate-900 text-white flex items-start justify-between gap-4 border-b border-slate-800">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[10px] font-bold text-blue-300 uppercase tracking-wider">
                  <span>{selectedTopic.classroomName}</span>
                  <span>•</span>
                  <span>{selectedTopic.category}</span>
                </div>
                <h2 className="text-base sm:text-lg font-black text-white leading-snug">
                  {selectedTopic.title}
                </h2>
                <div className="text-xs text-slate-400">
                  Posted by <span className="text-slate-200 font-bold">{selectedTopic.authorName}</span> • {selectedTopic.createdAt}
                </div>
              </div>

              <button
                onClick={() => setSelectedTopic(null)}
                className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body - Replies Thread */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1 text-xs">
              {/* Private Support Callout banner */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/80 rounded-2xl p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-blue-600 flex-shrink-0" />
                  <span className="text-slate-700 font-medium">
                    Need private 1-on-1 help from your tutor on this question?
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const topic = selectedTopic;
                    setSelectedTopic(null);
                    onOpenMessenger?.(topic.title, 'Nur Farahana Ramlan SIMIT');
                  }}
                  className="px-3 py-1.5 bg-[#0f2b5c] hover:bg-blue-900 text-white font-bold rounded-xl text-xs transition flex items-center gap-1.5 flex-shrink-0 cursor-pointer shadow-xs active:scale-95"
                >
                  <span>Open Messenger</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Existing Replies */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                  Replies ({selectedTopic.replies.length})
                </h4>

                {selectedTopic.replies.length === 0 ? (
                  <div className="p-6 text-center text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    No replies yet. Be the first to share an answer or explanation!
                  </div>
                ) : (
                  selectedTopic.replies.map((rep) => (
                    <div
                      key={rep.id}
                      className={`p-4 rounded-2xl border transition space-y-2 ${
                        rep.authorRole === 'TUTOR'
                          ? 'bg-blue-50/50 border-blue-200'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs ${
                              rep.authorRole === 'TUTOR'
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {rep.authorRole === 'TUTOR' ? 'T' : 'S'}
                          </div>
                          <div>
                            <span className="font-bold text-slate-900">{rep.authorName}</span>
                            {rep.authorRole === 'TUTOR' && (
                              <span className="ml-2 px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-100 text-blue-800">
                                Teacher Verified
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="text-[10px] text-slate-400">{rep.createdAt}</span>
                      </div>

                      <p className="text-slate-700 leading-relaxed text-xs pl-9">
                        {rep.content}
                      </p>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleToggleHelpful(rep.id)}
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-900 transition flex items-center gap-1.5 text-[10px] font-bold cursor-pointer"
                        >
                          <ThumbsUp className="w-3 h-3 text-blue-600" />
                          <span>Helpful ({rep.helpfulCount})</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Modal Footer - Reply Input */}
            <form onSubmit={handleSendReply} className="p-4 bg-slate-50 border-t border-slate-200 flex items-center gap-2">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a constructive reply..."
                className="flex-1 p-2.5 rounded-xl border border-slate-200 bg-white text-xs outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              />
              <button
                type="submit"
                disabled={!replyText.trim()}
                className="px-4 py-2.5 bg-[#0f2b5c] hover:bg-blue-900 disabled:opacity-40 text-white font-bold rounded-xl text-xs transition flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Reply</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 5. Ask Question / New Topic Modal */}
      {isNewTopicModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto flex items-center justify-center animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-auto">
            <div className="p-6 bg-[#0f2b5c] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-sm">Ask a Question / Post Topic</h3>
              </div>
              <button
                onClick={() => setIsNewTopicModalOpen(false)}
                className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTopic} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Topic Title (问题标题) *
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Differences between Halophytes and Hydrophytes?"
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Classroom (班级) *
                  </label>
                  <select
                    value={newClassroom}
                    onChange={(e) => setNewClassroom(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none font-medium"
                  >
                    <option value="SPM FORM 5 BIOLOGY (MON,TUE,WED,THU,FRI)">SPM Form 5 Biology</option>
                    <option value="P6 SJKC Advanced Mathematics (Alpha)">P6 SJKC Mathematics</option>
                    <option value="Form 3 PT3 Mathematics">Form 3 PT3 Mathematics</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Category (类别)
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none font-medium"
                  >
                    <option value="General topic">General topic</option>
                    <option value="Homework help">Homework help</option>
                    <option value="Exam revision">Exam revision</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Question Details / Context (详细描述)
                </label>
                <textarea
                  rows={3}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Provide any details or what you have tried so far..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsNewTopicModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0f2b5c] hover:bg-blue-900 text-white rounded-xl font-bold shadow-md transition cursor-pointer"
                >
                  Publish Topic
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
