import React, { useState } from 'react';
import {
  Send,
  Lock,
  CheckCheck,
  CheckCircle2,
  HelpCircle,
  MessageSquare,
  Sparkles,
  User,
  X,
  ArrowLeft,
  Paperclip,
  Smile,
} from 'lucide-react';
import { PrivateConversation, ChatMessageItem } from '../../types';
import { INITIAL_CONVERSATIONS } from '../../data/mockData';

interface StudentMessengerViewProps {
  initialTopicTitle?: string;
  initialTeacherName?: string;
  onClose?: () => void;
}

export const StudentMessengerView: React.FC<StudentMessengerViewProps> = ({
  initialTopicTitle,
  initialTeacherName,
  onClose,
}) => {
  const [conversations, setConversations] = useState<PrivateConversation[]>(INITIAL_CONVERSATIONS);
  const [activeConvId, setActiveConvId] = useState<string>(
    initialTeacherName
      ? conversations.find((c) => c.teacherName.includes(initialTeacherName))?.id || conversations[0].id
      : conversations[0].id
  );
  const [inputText, setInputText] = useState('');

  const activeConv = conversations.find((c) => c.id === activeConvId) || conversations[0];

  const handleSendMessage = (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    const newMsg: ChatMessageItem = {
      id: `msg-${Date.now()}`,
      sender: 'STUDENT',
      senderName: 'Hana SIMIT',
      text: text.trim(),
      timestamp: 'Just now',
      read: false,
    };

    const updatedConversations = conversations.map((c) => {
      if (c.id === activeConvId) {
        return {
          ...c,
          messages: [...c.messages, newMsg],
        };
      }
      return c;
    });

    setConversations(updatedConversations);
    setInputText('');

    // Simulated Teacher auto-reply after 1.5s
    setTimeout(() => {
      const teacherReply: ChatMessageItem = {
        id: `msg-rep-${Date.now()}`,
        sender: 'TEACHER',
        senderName: activeConv.teacherName,
        senderAvatar: activeConv.teacherAvatar,
        text: 'Received! Let me review this and get back to you shortly.',
        timestamp: 'Just now',
        read: true,
      };

      setConversations((prev) =>
        prev.map((c) => (c.id === activeConvId ? { ...c, messages: [...c.messages, teacherReply] } : c))
      );
    }, 1500);
  };

  const quickChips = [
    'Thank you!',
    'That helps a lot!',
    'Can you give another example?',
    'I will revise Chapter 8 today!',
  ];

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden flex flex-col min-h-[750px] max-h-[85vh] animate-in fade-in">
      {/* 1. Messenger Header matching Screenshot 2 */}
      <div className="p-4 sm:p-5 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0f2b5c] to-blue-700 text-white flex items-center justify-center font-black text-sm shadow-md">
            {activeConv.teacherAvatar}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-slate-900 text-sm sm:text-base">
                {activeConv.teacherName}
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-blue-100 text-[#0f2b5c] border border-blue-200">
                PRIVATE SUPPORT
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">
              {activeConv.centerName} · {activeConv.subjectClass}
            </p>
          </div>
        </div>

        {/* Conversation Switcher Pills & Close */}
        <div className="flex items-center gap-2">
          {/* Thread switcher buttons */}
          <div className="hidden lg:flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
            {conversations.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveConvId(c.id)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  c.id === activeConvId
                    ? 'bg-[#0f2b5c] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {c.teacherAvatar} - {c.subjectClass.split(' ')[0]}
              </button>
            ))}
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-800 rounded-xl hover:bg-slate-100 transition cursor-pointer"
              title="Close Messenger"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* 2. Main Messenger Grid (Chat Area + Help Panel) */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
        {/* Left/Center Chat Thread */}
        <div className="flex-1 flex flex-col bg-slate-50/50 min-h-0">
          {/* Messages Scroll Area */}
          <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-5">
            {/* Date Pill Divider */}
            <div className="flex items-center justify-center">
              <span className="px-3 py-1 rounded-full bg-slate-200/70 text-slate-600 text-[10px] font-bold">
                Yesterday
              </span>
            </div>

            {/* Message Bubbles */}
            {activeConv.messages.map((msg) => {
              const isStudent = msg.sender === 'STUDENT';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isStudent ? 'items-end' : 'items-start'} space-y-1`}
                >
                  {/* Sender Name if teacher */}
                  {!isStudent && (
                    <div className="flex items-center gap-2 pl-1 text-[11px] font-bold text-slate-700">
                      <div className="w-5 h-5 rounded-md bg-[#0f2b5c] text-white text-[10px] font-black flex items-center justify-center">
                        {msg.senderAvatar || 'T'}
                      </div>
                      <span>{msg.senderName}</span>
                    </div>
                  )}

                  {/* Bubble */}
                  <div
                    className={`max-w-[85%] sm:max-w-md p-3.5 sm:p-4 rounded-2xl text-xs leading-relaxed shadow-2xs ${
                      isStudent
                        ? 'bg-[#0f2b5c] text-white rounded-br-xs'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-bl-xs'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  </div>

                  {/* Meta / Timestamp */}
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 px-1">
                    <span>{msg.timestamp}</span>
                    {isStudent && <CheckCheck className="w-3.5 h-3.5 text-blue-500" />}
                    {!isStudent && (
                      <button
                        onClick={() => setInputText(`Re: ${msg.text.substring(0, 30)}... `)}
                        className="text-blue-600 font-bold hover:underline cursor-pointer ml-1"
                      >
                        Reply
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Response Chips matching Screenshot 2 */}
          <div className="px-4 py-2 bg-white border-t border-slate-100 flex flex-wrap items-center gap-2">
            {quickChips.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(chip)}
                className="px-3 py-1 rounded-full bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-900 border border-slate-200 hover:border-blue-300 text-[11px] font-bold transition shadow-2xs cursor-pointer active:scale-95"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Chat Input Box matching Screenshot 2 */}
          <div className="p-4 bg-white border-t border-slate-200 space-y-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type your private message..."
                className="flex-1 p-3 rounded-2xl border border-slate-200 bg-slate-50/60 text-slate-900 text-xs outline-none focus:ring-2 focus:ring-[#0f2b5c] focus:bg-white transition"
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="p-3 bg-[#0f2b5c] hover:bg-blue-900 disabled:opacity-40 text-white rounded-2xl shadow-md transition cursor-pointer active:scale-95"
                title="Send Message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
              <Lock className="w-3 h-3 text-slate-400" />
              <span>
                Only you and the teaching team can see this conversation. Edit within 24 hours · Delete within 24 hours
              </span>
            </div>
          </div>
        </div>

        {/* Right Info Sidebar matching Screenshot 2 */}
        <div className="w-full md:w-80 bg-white border-t md:border-t-0 md:border-l border-slate-200/80 p-5 space-y-5 flex-shrink-0 overflow-y-auto">
          {/* Card: Your teacher */}
          <div className="space-y-2">
            <h4 className="text-[11px] uppercase tracking-wider font-extrabold text-slate-400">
              Your teacher
            </h4>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#0f2b5c] text-white flex items-center justify-center font-black text-sm">
                {activeConv.teacherAvatar}
              </div>
              <div className="min-w-0">
                <div className="font-extrabold text-slate-900 text-xs truncate">
                  {activeConv.teacherName}
                </div>
                <div className="text-[10px] text-slate-500 font-medium">
                  {activeConv.teacherRole}
                </div>
              </div>
            </div>
          </div>

          {/* Card: Get the best help */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50/50 to-indigo-50/40 border border-blue-100 space-y-2.5">
            <h4 className="font-bold text-slate-800 text-xs">Get the best help</h4>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              A little context helps your teacher reply faster.
            </p>
            <div className="space-y-2 text-[11px]">
              <div className="flex items-start gap-2 text-slate-700">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900">Describe the problem:</strong> Share what you are trying to learn.
                </div>
              </div>
              <div className="flex items-start gap-2 text-slate-700">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900">Show your attempt:</strong> Explain what you have tried so far.
                </div>
              </div>
              <div className="flex items-start gap-2 text-slate-700">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900">Ask one clear question:</strong> Specific questions are easier to answer.
                </div>
              </div>
            </div>
          </div>

          {/* Card: Conversation topic */}
          <div className="space-y-2">
            <h4 className="text-[11px] uppercase tracking-wider font-extrabold text-slate-400">
              Conversation topic
            </h4>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-start gap-2.5">
              <MessageSquare className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-xs font-bold text-slate-800 leading-snug">
                {initialTopicTitle || activeConv.topicTitle}
              </div>
            </div>
          </div>

          {/* Bottom Lock banner */}
          <div className="p-3.5 rounded-2xl bg-purple-50/60 border border-purple-100 flex items-center gap-2.5 text-[10px] text-purple-900 font-semibold">
            <Lock className="w-4 h-4 text-purple-700 flex-shrink-0" />
            <span>This conversation stays between you and the teaching team.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
