import React, { useState, useEffect } from 'react';
import { History, Award, HelpCircle, BarChart3, CheckCircle2, XCircle, Trophy } from 'lucide-react';
import { api } from '../api/client';
import { getDifficultyStyle } from '../constants/academics';

export default function QuizHistoryPage({ onStartQuiz }) {
  const [history, setHistory] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        setLoading(true);
        const res = await api.getQuizHistory();
        setHistory(res.history || []);
        setAnalytics(res.analytics || null);
      } catch (err) {
        console.error('Failed to load quiz history', err);
      } finally {
        setLoading(false);
      }
    };
    loadHistory();
  }, []);

  const subjectPerf = analytics?.subjectPerformance || [];
  const topicPerf = analytics?.topicPerformance || [];
  const difficultyPerf = analytics?.difficultyPerformance || [];

  return (
    <div className="space-y-6 pb-12 max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-[#1C2927] rounded-xl p-6 sm:p-7 border border-[#344540] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-[#16211F] text-[#5EEAD4] border border-[#344540] flex items-center justify-center font-bold">
            <History className="w-5 h-5 text-[#5EEAD4]" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-semibold text-[#5EEAD4] tracking-wider uppercase">QUIZ TELEMETRY &amp; ARCHIVE</span>
            <h1 className="text-xl font-bold tracking-tight text-[#E5F5F1]">Quiz Performance Analytics &amp; History</h1>
            <p className="text-xs text-[#A7B8B3] mt-0.5">
              Subject-wise, topic-wise, and difficulty-wise quiz accuracy tracked persistently in MySQL.
            </p>
          </div>
        </div>

        <button
          onClick={() => onStartQuiz()}
          className="flex items-center space-x-2 px-4 py-2.5 bg-[#0F9F8F] hover:bg-[#0D887B] text-[#E5F5F1] text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer"
        >
          <HelpCircle className="w-4 h-4" />
          <span>New Quiz Session</span>
        </button>
      </div>

      {/* Aggregate Performance Summary Cards */}
      {analytics && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          <div className="bg-[#1C2927] border border-[#344540] rounded-xl p-4">
            <span className="text-[10px] font-mono uppercase text-[#A7B8B3] block">Questions Attempted</span>
            <span className="text-xl font-bold font-mono text-[#E5F5F1] mt-1 block">{analytics.totalQuestionsAttempted ?? 0}</span>
            <span className="text-[11px] text-[#A7B8B3] font-mono">{analytics.totalAttempts ?? 0} sessions</span>
          </div>

          <div className="bg-[#1C2927] border border-[#344540] rounded-xl p-4">
            <span className="text-[10px] font-mono uppercase text-[#A7B8B3] block">Correct Answers</span>
            <span className="text-xl font-bold font-mono text-[#22C55E] mt-1 flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>{analytics.totalCorrect ?? 0}</span>
            </span>
            <span className="text-[11px] text-[#A7B8B3] font-mono">{analytics.overallAccuracy ?? 0}% overall accuracy</span>
          </div>

          <div className="bg-[#1C2927] border border-[#344540] rounded-xl p-4">
            <span className="text-[10px] font-mono uppercase text-[#A7B8B3] block">Incorrect Answers</span>
            <span className="text-xl font-bold font-mono text-[#EF4444] mt-1 flex items-center space-x-1.5">
              <XCircle className="w-4 h-4" />
              <span>{analytics.totalIncorrect ?? 0}</span>
            </span>
            <span className="text-[11px] text-[#A7B8B3] font-mono">Targeted for revision</span>
          </div>

          <div className="bg-[#1C2927] border border-[#344540] rounded-xl p-4">
            <span className="text-[10px] font-mono uppercase text-[#A7B8B3] block">Best Score</span>
            <span className="text-xl font-bold font-mono text-[#5EEAD4] mt-1 flex items-center space-x-1.5">
              <Trophy className="w-4 h-4" />
              <span>{analytics.bestScorePercent ?? 0}%</span>
            </span>
            <span className="text-[11px] text-[#A7B8B3] font-mono">Personal peak</span>
          </div>

          <div className="bg-[#1C2927] border border-[#344540] rounded-xl p-4 col-span-2 sm:col-span-1">
            <span className="text-[10px] font-mono uppercase text-[#A7B8B3] block">Latest Score</span>
            <span className="text-xl font-bold font-mono text-[#5EEAD4] mt-1 block">{analytics.latestScorePercent ?? 0}%</span>
            <span className="text-[11px] text-[#A7B8B3] font-mono">Most recent attempt</span>
          </div>
        </div>
      )}

      {/* Difficulty-Wise + Subject-Wise Performance */}
      {analytics && (analytics.totalAttempts ?? 0) > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Difficulty Breakdown */}
          <div className="bg-[#1C2927] rounded-xl p-5 border border-[#344540] space-y-4">
            <div className="flex items-center space-x-2">
              <BarChart3 className="w-4 h-4 text-[#5EEAD4]" />
              <h2 className="text-sm font-bold text-[#E5F5F1]">Difficulty-Wise Performance</h2>
            </div>
            <div className="space-y-3">
              {difficultyPerf.map((d) => {
                const diffStyle = getDifficultyStyle(d.difficulty);
                return (
                  <div key={d.difficulty} className="p-3 rounded-lg bg-[#16211F] border border-[#344540] space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className={`font-semibold ${diffStyle.text}`}>{d.difficulty}</span>
                      <span className={`font-mono ${diffStyle.text}`}>{d.correct}/{d.attempted} ({d.accuracy}%)</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#111817] rounded-full overflow-hidden">
                      <div className={`${diffStyle.bar} h-1.5 rounded-full`} style={{ width: `${d.accuracy}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Subject-Wise Breakdown */}
          <div className="lg:col-span-2 bg-[#1C2927] rounded-xl p-5 border border-[#344540] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Award className="w-4 h-4 text-[#5EEAD4]" />
                <h2 className="text-sm font-bold text-[#E5F5F1]">Subject-Wise Performance</h2>
              </div>
              <span className="text-[11px] font-mono text-[#A7B8B3]">{subjectPerf.length} subjects practiced</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
              {subjectPerf.map((sub) => (
                <div key={sub.id} className="p-3.5 rounded-lg bg-[#16211F] border border-[#344540] flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-[#E5F5F1] block truncate">{sub.name}</span>
                    <span className="text-[11px] font-mono text-[#A7B8B3]">
                      {sub.correct}/{sub.questionsAttempted} correct &bull; Best {sub.bestPercent}% &bull; Latest {sub.latestPercent}%
                    </span>
                  </div>
                  <button
                    onClick={() => onStartQuiz(sub.id)}
                    className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-[#1C2927] hover:bg-[#0F9F8F] text-[#5EEAD4] hover:text-[#E5F5F1] border border-[#344540] flex-shrink-0 cursor-pointer transition-colors"
                  >
                    {sub.averagePercent}%
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Topic-Wise Performance */}
      {topicPerf.length > 0 && (
        <div className="bg-[#1C2927] rounded-xl p-5 border border-[#344540] space-y-3">
          <h2 className="text-sm font-bold text-[#E5F5F1]">Topic-Wise Quiz Breakdown</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto pr-1">
            {topicPerf.map((tp) => (
              <div key={tp.id} className="p-3 rounded-lg bg-[#16211F] border border-[#344540] flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <span className="font-semibold text-[#E5F5F1] block truncate">{tp.name}</span>
                  <span className="text-[10px] font-mono text-[#A7B8B3]">
                    {tp.attempts} att &bull; {tp.correct}/{tp.questionsAttempted} &bull; Best {tp.bestPercent}%
                  </span>
                </div>
                <span className={`font-mono font-bold text-xs flex-shrink-0 ${
                  tp.latestPercent >= 70 ? 'text-[#22C55E]' : tp.latestPercent >= 50 ? 'text-[#F59E0B]' : 'text-[#EF4444]'
                }`}>
                  {tp.latestPercent}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* History Table */}
      <div className="bg-[#1C2927] rounded-xl border border-[#344540] overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-xs text-[#A7B8B3] font-medium font-mono">Loading history records from MySQL...</div>
        ) : history.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#16211F] border-b border-[#344540] text-[#A7B8B3] font-mono font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4">Subject / Topic</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Difficulty</th>
                  <th className="py-3.5 px-4">Attempt #</th>
                  <th className="py-3.5 px-4">Score</th>
                  <th className="py-3.5 px-4">Percentage</th>
                  <th className="py-3.5 px-4 text-right">Date &amp; Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#344540]">
                {history.map((a) => {
                  const dateStr = a.timestamp ? new Date(a.timestamp).toLocaleString() : 'Recent';
                  const diffLabel = a.difficulty === 'ALL' || !a.difficulty ? 'Mixed' : a.difficulty;
                  const diffStyle = getDifficultyStyle(diffLabel);
                  return (
                    <tr key={a.id} className="hover:bg-[#243532]/50 transition-colors">
                      <td className="py-3 px-4 font-semibold text-[#E5F5F1]">
                        {a.topicName || a.topicId}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold border bg-[#16211F] text-[#5EEAD4] border-[#344540]">
                          {a.type === 'core_cs' ? 'Core CS' : 'Aptitude'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px]">
                        <span className={`px-2 py-0.5 rounded border font-semibold ${diffStyle.badge}`}>
                          {diffLabel}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#A7B8B3] font-mono text-[11px]">
                        Attempt {a.attemptNumber || 1}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-[#E5F5F1]">
                        {a.score} / {a.totalQuestions}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded font-mono font-bold text-xs border ${
                          a.percentage >= 70 ? 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/35' :
                          a.percentage >= 50 ? 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/35' : 'bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/35'
                        }`}>
                          {a.percentage}%
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right text-[#A7B8B3] font-mono text-[11px]">
                        {dateStr}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center">
            <History className="w-8 h-8 text-[#A7B8B3]/40 mx-auto mb-2" />
            <p className="text-sm font-bold text-[#E5F5F1]">No quiz attempts recorded yet</p>
            <p className="text-xs text-[#A7B8B3] mt-0.5">
              Take quizzes across all 14 Core CS subjects or Aptitude to measure your placement readiness.
            </p>
            <button
              onClick={() => onStartQuiz()}
              className="mt-4 inline-flex items-center space-x-1.5 px-4 py-2 bg-[#0F9F8F] hover:bg-[#0D887B] text-[#E5F5F1] text-xs font-semibold rounded-lg cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Start First Quiz</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
