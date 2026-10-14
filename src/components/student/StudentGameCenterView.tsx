import React, { useState } from 'react';
import {
  Gamepad2,
  Sparkles,
  Trophy,
  Star,
  Flame,
  Award,
  Play,
  CheckCircle,
  HelpCircle,
} from 'lucide-react';

export const StudentGameCenterView: React.FC = () => {
  const [activeQuiz, setActiveQuiz] = useState<number | null>(null);
  const [selectedAns, setSelectedAns] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [hasAnswered, setHasAnswered] = useState(false);

  const miniGames = [
    {
      id: 1,
      title: 'Math Speed Sprint (心算速算极限挑战)',
      category: 'Mathematics',
      description: 'Answer mental math arithmetic questions under 60 seconds to earn 10 streak stars!',
      pointsReward: '10 Points',
      color: 'from-blue-600 to-indigo-700',
      question: 'What is 15 × 8 - 35?',
      options: ['85', '95', '75', '105'],
      correctIndex: 0,
    },
    {
      id: 2,
      title: 'Chinese Idioms Master (成语接龙大比拼)',
      category: 'Bahasa Cina',
      description: 'Complete the SJKC standard 4-character idioms and expand your vocabulary.',
      pointsReward: '10 Points',
      color: 'from-amber-500 to-orange-600',
      question: '“持之以__” 中的横线处填入什么字？',
      options: ['恒 (Héng)', '衡 (Héng)', '行 (Xíng)', '形 (Xíng)'],
      correctIndex: 0,
    },
    {
      id: 3,
      title: 'Science Quiz: Solar System Explorer',
      category: 'Science',
      description: 'Discover planets and physics concepts with fun interactive multiple choice questions.',
      pointsReward: '10 Points',
      color: 'from-emerald-600 to-teal-700',
      question: 'Which planet is known as the Red Planet?',
      options: ['Mars (火星)', 'Jupiter (木星)', 'Venus (金星)', 'Saturn (土星)'],
      correctIndex: 0,
    },
  ];

  const handleSelectOption = (idx: number, correctIdx: number) => {
    if (hasAnswered) return;
    setSelectedAns(idx);
    setHasAnswered(true);
    if (idx === correctIdx) {
      setQuizScore((prev) => prev + 10);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0f2b5c] via-[#163b7c] to-[#1e40af] text-white p-6 sm:p-8 shadow-xl border border-blue-900/40">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2.5 py-0.5 rounded-full">
                Interactive Learning
              </span>
              <span className="text-xs text-blue-200">Earn Streak Points & Badges</span>
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
              <Gamepad2 className="w-8 h-8 text-amber-400" />
              <span>Game Center (益智挑战中心)</span>
            </h1>
            <p className="text-blue-100 text-xs sm:text-sm">
              Level up your learning with fun daily quizzes and sharpen your memory.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/15">
            <Flame className="w-5 h-5 text-amber-400 fill-amber-400" />
            <div>
              <span className="text-[10px] text-blue-200 font-bold block">Current Points</span>
              <span className="text-sm font-black text-amber-300">{6 + quizScore} Points 🌟</span>
            </div>
          </div>
        </div>
      </div>

      {/* Game Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {miniGames.map((game) => (
          <div
            key={game.id}
            className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 hover:shadow-md transition flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className={`p-4 rounded-2xl bg-gradient-to-r ${game.color} text-white space-y-1 shadow-sm`}>
                <span className="text-[10px] font-black uppercase tracking-wider bg-black/20 px-2 py-0.5 rounded">
                  {game.category}
                </span>
                <h3 className="text-base font-black leading-snug">{game.title}</h3>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                {game.description}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-black text-amber-700 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200 flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>{game.pointsReward}</span>
              </span>

              <button
                onClick={() => {
                  setActiveQuiz(game.id);
                  setSelectedAns(null);
                  setHasAnswered(false);
                }}
                className="px-4 py-2 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>Play Now</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Quiz Modal */}
      {activeQuiz && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm p-4 flex items-center justify-center animate-in fade-in">
          {(() => {
            const game = miniGames.find((g) => g.id === activeQuiz)!;
            return (
              <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in zoom-in-95">
                <div className="bg-[#0f2b5c] text-white p-5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-amber-400" />
                    <h3 className="font-extrabold text-sm">{game.title}</h3>
                  </div>
                  <button
                    onClick={() => setActiveQuiz(null)}
                    className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
                  >
                    ✕
                  </button>
                </div>

                <div className="p-6 space-y-5 text-xs">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Quick Challenge Question
                    </span>
                    <h4 className="text-base font-black text-slate-900">
                      {game.question}
                    </h4>
                  </div>

                  {/* Options */}
                  <div className="grid grid-cols-2 gap-3">
                    {game.options.map((opt, idx) => {
                      const isSelected = selectedAns === idx;
                      const isCorrect = idx === game.correctIndex;
                      let btnStyle = 'bg-white border-slate-200 hover:border-blue-400 hover:bg-slate-50 text-slate-800';
                      if (hasAnswered) {
                        if (isCorrect) {
                          btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-black';
                        } else if (isSelected && !isCorrect) {
                          btnStyle = 'bg-rose-50 border-rose-500 text-rose-900 font-bold';
                        }
                      }

                      return (
                        <button
                          key={idx}
                          onClick={() => handleSelectOption(idx, game.correctIndex)}
                          className={`p-3.5 rounded-2xl border text-left transition font-semibold flex items-center justify-between ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {hasAnswered && isCorrect && <CheckCircle className="w-4 h-4 text-emerald-600" />}
                        </button>
                      );
                    })}
                  </div>

                  {hasAnswered && (
                    <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-center text-amber-900 font-bold animate-in fade-in">
                      {selectedAns === game.correctIndex
                        ? '🎉 Correct answer! You earned +10 Streak Stars!'
                        : '💡 Good attempt! Keep practicing with your DLC tutors!'}
                    </div>
                  )}

                  <div className="flex justify-end pt-2 border-t border-slate-100">
                    <button
                      onClick={() => setActiveQuiz(null)}
                      className="px-5 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold rounded-xl transition"
                    >
                      Done & Return
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
