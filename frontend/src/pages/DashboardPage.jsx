import React, { useState } from 'react';
import {
  Target,
  Code2,
  BookOpen,
  Calculator,
  Flame,
  Plus,
  ArrowUpRight,
  Info,
  Calendar,
  CheckCircle2,
  TrendingUp,
  AlertTriangle,
  Clock,
  X
} from 'lucide-react';
import { api } from '../api/client';
import { FIXED_TARGET_ROLE } from '../constants/academics';
import ToastBanner from '../components/ToastBanner';

export default function DashboardPage({ data, onNavigate, onRefresh }) {
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionNotes, setSessionNotes] = useState('');
  const [recording, setRecording] = useState(false);
  const [toast, setToast] = useState(null);

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <span className="text-[#A7B8B3] text-xs font-medium">Loading placement dashboard...</span>
      </div>
    );
  }

  const { user, scores, streak } = data;
  const overall = scores?.overallReadiness ?? 0;
  const dsaScore = scores?.dsaScore ?? 0;
  const coreCsScore = scores?.coreCsScore ?? 0;
  const aptitudeScore = scores?.aptitudeScore ?? 0;

  const quantScore = scores?.quantScore ?? scores?.aptitudeStats?.quantScore ?? 0;
  const logicalScore = scores?.logicalScore ?? scores?.aptitudeStats?.logicalScore ?? 0;
  const verbalScore = scores?.verbalScore ?? scores?.aptitudeStats?.verbalScore ?? 0;

  const dsaStats = scores?.dsaStats || {};
  const coreStats = scores?.coreStats || {};
  const quizStats = scores?.quizStats || {};

  const currentStreak = streak?.currentStreak ?? scores?.streak?.currentStreak ?? 0;
  const longestStreak = streak?.longestStreak ?? scores?.streak?.longestStreak ?? 0;
  const totalActiveDays = streak?.totalActiveDays ?? scores?.streak?.totalActiveDays ?? 0;
  const todayRecorded = streak?.todayRecorded ?? scores?.streak?.todayRecorded ?? false;
  const recentActivities = streak?.recentActivities ?? scores?.streak?.recentActivities ?? [];

  const isFirstLogin = Boolean(user?.isFirstLogin || (user?.loginCount !== undefined && user?.loginCount <= 1));
  const displayName = user?.name || user?.username || 'Candidate';
  const welcomeText = isFirstLogin ? `Welcome, ${displayName}!` : `Welcome back, ${displayName}!`;

  const handleRecordSession = async (e) => {
    e.preventDefault();
    if (!sessionTitle.trim()) return;
    setRecording(true);
    try {
      await api.recordStudySession({
        title: sessionTitle.trim(),
        description: sessionNotes.trim(),
      });
      setSessionModalOpen(false);
      setSessionTitle('');
      setSessionNotes('');
      setToast({ type: 'success', text: 'Study session recorded to your activity log.' });
      if (onRefresh) onRefresh();
    } catch (err) {
      setToast({ type: 'error', text: err.message || 'Error recording study session' });
    } finally {
      setRecording(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-7xl mx-auto">
      <ToastBanner notification={toast} onDismiss={() => setToast(null)} />

      {/* 1. Welcome Banner & Quick Action Buttons */}
      <div className="bg-[#1C2927] rounded-xl p-6 border border-[#344540] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#E5F5F1] tracking-tight">
            {welcomeText}
          </h1>
          <p className="text-xs text-[#A7B8B3] mt-1">
            Role: <span className="font-medium text-[#E5F5F1]">{FIXED_TARGET_ROLE}</span> &bull; Batch {user?.graduationYear || '2027'} {user?.college ? `• ${user.college}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => onNavigate('coding', { openAdd: true })}
            className="flex items-center space-x-1.5 px-3.5 py-2 bg-[#0F9F8F] hover:bg-[#0D887B] text-[#E5F5F1] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Coding Problem</span>
          </button>

          <button
            onClick={() => onNavigate('aptitude', { openAdd: true })}
            className="flex items-center space-x-1.5 px-3.5 py-2 bg-[#16211F] hover:bg-[#243532] text-[#5EEAD4] border border-[#344540] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Aptitude Problem</span>
          </button>

          <button
            onClick={() => setSessionModalOpen(true)}
            className="flex items-center space-x-1.5 px-3.5 py-2 bg-[#16211F] hover:bg-[#243532] text-[#E5F5F1] border border-[#344540] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5 text-[#5EEAD4]" />
            <span>Record Study Session</span>
          </button>
        </div>
      </div>

      {/* 2. Top Grid: Placement Readiness Score + Daily Study Streak Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#1C2927] rounded-xl p-6 border border-[#344540] flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#344540]">
              <div className="flex items-center space-x-4">
                <div className="w-20 h-20 rounded-xl bg-[#16211F] border border-[#344540] text-[#E5F5F1] flex flex-col items-center justify-center flex-shrink-0">
                  <span className="text-2xl font-black font-mono text-[#5EEAD4]">{overall}</span>
                  <span className="text-[10px] uppercase font-bold text-[#A7B8B3] tracking-wider font-mono">Score</span>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-[#5EEAD4] uppercase tracking-wider flex items-center space-x-1 mb-1">
                    <Target className="w-3 h-3" />
                    <span>Placement Readiness</span>
                  </span>
                  <h2 className="text-lg font-bold text-[#E5F5F1]">Overall Preparation Level</h2>
                  <p className="text-xs text-[#A7B8B3] max-w-md">
                    Deterministic index derived from DSA categories &amp; difficulty balance, Core CS mastery, and Aptitude progress.
                  </p>
                </div>
              </div>

              <button
                onClick={() => onNavigate('readiness')}
                className="self-start sm:self-center text-xs font-semibold text-[#5EEAD4] hover:text-[#E5F5F1] flex items-center space-x-1 whitespace-nowrap cursor-pointer transition-colors"
              >
                <span>View Full Formula</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 3 Pillar Progress Bars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
              <div
                onClick={() => onNavigate('coding')}
                className="p-3.5 rounded-lg bg-[#16211F] border border-[#344540] cursor-pointer hover:border-[#0F9F8F] transition-colors"
              >
                <div className="flex justify-between text-xs font-semibold mb-2">
                  <span className="text-[#E5F5F1] flex items-center space-x-1.5">
                    <Code2 className="w-3.5 h-3.5 text-[#5EEAD4]" />
                    <span>Coding (40%)</span>
                  </span>
                  <span className="font-mono font-bold text-[#5EEAD4]">{dsaScore}%</span>
                </div>
                <div className="w-full bg-[#1C2927] rounded-full h-1.5 overflow-hidden">
                  <div className="bg-[#0F9F8F] h-1.5 rounded-full transition-all duration-500" style={{ width: `${dsaScore}%` }} />
                </div>
                <span className="text-[10px] text-[#A7B8B3] font-mono block mt-2">
                  {dsaStats.uniqueSolved ?? dsaStats.totalSolved ?? 0} solved &bull; {dsaStats.categoriesCoveredCount ?? dsaStats.categoriesCovered ?? 0}/{dsaStats.totalCategories ?? 32} categories
                </span>
              </div>

              <div
                onClick={() => onNavigate('core-cs')}
                className="p-3.5 rounded-lg bg-[#16211F] border border-[#344540] cursor-pointer hover:border-[#0F9F8F] transition-colors"
              >
                <div className="flex justify-between text-xs font-semibold mb-2">
                  <span className="text-[#E5F5F1] flex items-center space-x-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[#5EEAD4]" />
                    <span>Core CS (35%)</span>
                  </span>
                  <span className="font-mono font-bold text-[#5EEAD4]">{coreCsScore}%</span>
                </div>
                <div className="w-full bg-[#1C2927] rounded-full h-1.5 overflow-hidden">
                  <div className="bg-[#0F9F8F] h-1.5 rounded-full transition-all duration-500" style={{ width: `${coreCsScore}%` }} />
                </div>
                <span className="text-[10px] text-[#A7B8B3] font-mono block mt-2">
                  {coreStats.completedTopics ?? 0}/{coreStats.totalTopics ?? 82} topics ({quizStats.coreCsAverageScore ?? 0}% quiz avg)
                </span>
              </div>

              <div
                onClick={() => onNavigate('aptitude')}
                className="p-3.5 rounded-lg bg-[#16211F] border border-[#344540] cursor-pointer hover:border-[#0F9F8F] transition-colors"
              >
                <div className="flex justify-between text-xs font-semibold mb-2">
                  <span className="text-[#E5F5F1] flex items-center space-x-1.5">
                    <Calculator className="w-3.5 h-3.5 text-[#5EEAD4]" />
                    <span>Aptitude (25%)</span>
                  </span>
                  <span className="font-mono font-bold text-[#5EEAD4]">{aptitudeScore}%</span>
                </div>
                <div className="w-full bg-[#1C2927] rounded-full h-1.5 overflow-hidden">
                  <div className="bg-[#5EEAD4] h-1.5 rounded-full transition-all duration-500" style={{ width: `${aptitudeScore}%` }} />
                </div>
                <span className="text-[10px] text-[#A7B8B3] font-mono block mt-2">
                  Quant {quantScore}% &bull; Log {logicalScore}% &bull; Verb {verbalScore}%
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#344540] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#A7B8B3]">
            <div className="flex items-center space-x-2">
              <Info className="w-3.5 h-3.5 text-[#5EEAD4] flex-shrink-0" />
              <span>
                Actual quiz accuracy contributes to <strong className="text-[#E5F5F1]">Core CS (30%)</strong> &amp; <strong className="text-[#E5F5F1]">Aptitude (15%)</strong> readiness alongside topic mastery.
              </span>
            </div>
            {(quizStats.totalAttempts ?? 0) > 0 && (
              <button
                onClick={() => onNavigate('history')}
                className="font-mono text-[#5EEAD4] hover:underline cursor-pointer"
              >
                Quizzes: {quizStats.totalAttempts} ({quizStats.overallAccuracy ?? 0}% acc &bull; Best {quizStats.bestScorePercent ?? 0}%) &rarr;
              </button>
            )}
          </div>
        </div>

        {/* Daily Study Streak Card */}
        <div className="bg-[#1C2927] rounded-xl p-6 border border-[#344540] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#344540]">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-[#0F9F8F]/15 text-[#5EEAD4] flex items-center justify-center">
                  <Flame className="w-4 h-4 fill-[#5EEAD4] text-[#5EEAD4]" />
                </div>
                <h3 className="font-bold text-[#E5F5F1] text-sm">Daily Study Streak</h3>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                todayRecorded
                  ? 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/35'
                  : 'bg-[#0F9F8F]/15 text-[#5EEAD4] border-[#0F9F8F]/35'
              }`}>
                {todayRecorded ? 'Today Active ✓' : 'Study Today Pending'}
              </span>
            </div>

            <div className="text-center py-4">
              <div className="inline-flex items-baseline space-x-1.5">
                <span className="text-4xl font-extrabold text-[#E5F5F1] font-mono">{currentStreak}</span>
                <span className="text-xs font-bold text-[#A7B8B3] uppercase font-mono">days</span>
              </div>
              <p className="text-xs text-[#A7B8B3] mt-1">
                {todayRecorded
                  ? 'Great work! You completed a study session today.'
                  : 'Complete a problem or session to keep your streak going!'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#344540] text-center text-xs">
              <div className="p-2.5 rounded-lg bg-[#16211F] border border-[#344540]">
                <span className="text-[10px] text-[#A7B8B3] uppercase font-mono block">Longest Streak</span>
                <span className="font-bold text-[#E5F5F1] text-sm font-mono">{longestStreak} days</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#16211F] border border-[#344540]">
                <span className="text-[10px] text-[#A7B8B3] uppercase font-mono block">Total Active Days</span>
                <span className="font-bold text-[#E5F5F1] text-sm font-mono">{totalActiveDays} days</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-2">
            <button
              onClick={() => setSessionModalOpen(true)}
              className="w-full py-2 px-3 text-xs font-semibold text-[#5EEAD4] bg-[#16211F] hover:bg-[#243532] border border-[#344540] rounded-lg transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-[#5EEAD4]" />
              <span>Log Today's Study Activity</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Three Preparation Progress Summaries */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Coding Progress Card */}
        <div className="bg-[#1C2927] rounded-xl p-5 border border-[#344540] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 rounded-lg bg-[#0F9F8F]/15 text-[#5EEAD4] flex items-center justify-center font-bold">
                  <Code2 className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-[#E5F5F1] text-sm">Coding Tracker</h3>
              </div>
              <span className="text-xs font-mono font-bold text-[#5EEAD4]">{dsaScore}%</span>
            </div>

            <div className="grid grid-cols-3 gap-2 py-3 border-y border-[#344540] text-center my-1 text-xs">
              <div>
                <span className="text-[10px] text-[#A7B8B3] uppercase font-mono block">Total</span>
                <span className="font-bold text-[#E5F5F1] text-sm font-mono">{dsaStats.totalSolved ?? 0}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#A7B8B3] uppercase font-mono block">Easy/Med/Hard</span>
                <span className="font-semibold text-[11px] font-mono">
                  <span className="text-[#22C55E]">{dsaStats.easyCount ?? 0}</span>
                  <span className="text-[#A7B8B3]"> / </span>
                  <span className="text-[#F59E0B]">{dsaStats.mediumCount ?? 0}</span>
                  <span className="text-[#A7B8B3]"> / </span>
                  <span className="text-[#EF4444]">{dsaStats.hardCount ?? 0}</span>
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#A7B8B3] uppercase font-mono block">Categories</span>
                <span className="font-bold text-[#E5F5F1] text-sm font-mono">{dsaStats.categoriesCovered ?? 0}/{dsaStats.totalCategories ?? 32}</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('coding')}
            className="mt-3 w-full py-1.5 px-3 rounded-lg text-xs font-semibold text-[#5EEAD4] bg-[#16211F] hover:bg-[#243532] border border-[#344540] transition-colors flex items-center justify-center space-x-1 cursor-pointer"
          >
            <span>Manage Problems</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Aptitude Progress Card */}
        <div className="bg-[#1C2927] rounded-xl p-5 border border-[#344540] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 rounded-lg bg-[#0F9F8F]/15 text-[#5EEAD4] flex items-center justify-center font-bold">
                  <Calculator className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-[#E5F5F1] text-sm">Aptitude Practice</h3>
              </div>
              <span className="text-xs font-mono font-bold text-[#5EEAD4]">{aptitudeScore}%</span>
            </div>

            <div className="grid grid-cols-3 gap-2 py-3 border-y border-[#344540] text-center my-1 text-xs">
              <div>
                <span className="text-[10px] text-[#A7B8B3] uppercase font-mono block">Quant (40%)</span>
                <span className="font-bold text-[#5EEAD4] text-sm font-mono">{quantScore}%</span>
              </div>
              <div>
                <span className="text-[10px] text-[#A7B8B3] uppercase font-mono block">Logical (35%)</span>
                <span className="font-bold text-[#E5F5F1] text-sm font-mono">{logicalScore}%</span>
              </div>
              <div>
                <span className="text-[10px] text-[#A7B8B3] uppercase font-mono block">Verbal (25%)</span>
                <span className="font-bold text-[#5EEAD4] text-sm font-mono">{verbalScore}%</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('aptitude')}
            className="mt-3 w-full py-1.5 px-3 rounded-lg text-xs font-semibold text-[#5EEAD4] bg-[#16211F] hover:bg-[#243532] border border-[#344540] transition-colors flex items-center justify-center space-x-1 cursor-pointer"
          >
            <span>Track Aptitude</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Core CS Card */}
        <div className="bg-[#1C2927] rounded-xl p-5 border border-[#344540] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 rounded-lg bg-[#0F9F8F]/15 text-[#5EEAD4] flex items-center justify-center font-bold">
                  <BookOpen className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-[#E5F5F1] text-sm">Core CS Prep</h3>
              </div>
              <span className="text-xs font-mono font-bold text-[#5EEAD4]">{coreCsScore}%</span>
            </div>

            <div className="grid grid-cols-3 gap-2 py-3 border-y border-[#344540] text-center my-1 text-xs">
              <div>
                <span className="text-[10px] text-[#A7B8B3] uppercase font-mono block">Completed</span>
                <span className="font-bold text-[#5EEAD4] text-sm font-mono">{coreStats.completedTopics ?? 0}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#A7B8B3] uppercase font-mono block">Total Topics</span>
                <span className="font-bold text-[#E5F5F1] text-sm font-mono">{coreStats.totalTopics ?? 82}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#A7B8B3] uppercase font-mono block">Pending</span>
                <span className="font-bold text-[#A7B8B3] text-sm font-mono">{coreStats.remainingTopics ?? Math.max(0, (coreStats.totalTopics ?? 82) - (coreStats.completedTopics ?? 0))}</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('core-cs')}
            className="mt-3 w-full py-1.5 px-3 rounded-lg text-xs font-semibold text-[#5EEAD4] bg-[#16211F] hover:bg-[#243532] border border-[#344540] transition-colors flex items-center justify-center space-x-1 cursor-pointer"
          >
            <span>Review Syllabus</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 4. Bottom Grid: Recent Study Activity & Preparation Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#1C2927] rounded-xl p-5 border border-[#344540] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-[#E5F5F1] text-sm flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-[#5EEAD4]" />
              <span>Recent Study Activity</span>
            </h3>
            <span className="text-[11px] text-[#A7B8B3] font-mono">{recentActivities.length} logs recorded</span>
          </div>

          {recentActivities.length > 0 ? (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {recentActivities.map((act) => (
                <div key={act.id} className="p-3 rounded-lg bg-[#16211F] border border-[#344540] flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-[#E5F5F1]">{act.title}</span>
                    {act.description && (
                      <span className="text-[#A7B8B3] block text-[11px] mt-0.5">{act.description}</span>
                    )}
                  </div>
                  <div className="text-right flex-shrink-0 ml-3">
                    <span className="text-[10px] text-[#A7B8B3] font-mono block">{act.date}</span>
                    <span className="text-[10px] uppercase font-bold text-[#5EEAD4] bg-[#0F9F8F]/15 border border-[#0F9F8F]/35 px-1.5 py-0.5 rounded font-mono">
                      {act.type}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-xs text-[#A7B8B3] bg-[#16211F] rounded-lg border border-[#344540]">
              No recent study activity recorded.
              <button
                onClick={() => setSessionModalOpen(true)}
                className="mt-2 block mx-auto text-[#5EEAD4] font-semibold hover:underline cursor-pointer"
              >
                Log a study session to begin your streak &rarr;
              </button>
            </div>
          )}
        </div>

        <div className="bg-[#1C2927] rounded-xl p-5 border border-[#344540] space-y-4">
          <h3 className="font-bold text-[#E5F5F1] text-sm flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-[#5EEAD4]" />
            <span>Preparation Overview &amp; Balance</span>
          </h3>

          <div className="space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#A7B8B3] font-mono">Strengths</div>
            {scores.strongAreas && scores.strongAreas.length > 0 ? (
              <div className="space-y-1.5">
                {scores.strongAreas.map((area, idx) => (
                  <div key={idx} className="flex items-center space-x-2 text-xs text-[#22C55E] bg-[#22C55E]/10 px-3 py-2 rounded-lg border border-[#22C55E]/25 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-[#22C55E] flex-shrink-0" />
                    <span>{area}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-[#A7B8B3] bg-[#16211F] p-3 rounded-lg border border-[#344540]">
                Keep practicing to turn areas into strengths.
              </div>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-[#344540]">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#A7B8B3] font-mono">Focus Areas</div>
            {scores.weakAreas && scores.weakAreas.length > 0 ? (
              <div className="space-y-1.5">
                {scores.weakAreas.map((area, idx) => (
                  <div key={idx} className="flex items-center space-x-2 text-xs text-[#5EEAD4] bg-[#0F9F8F]/10 px-3 py-2 rounded-lg border border-[#0F9F8F]/30 font-medium">
                    <AlertTriangle className="w-4 h-4 text-[#5EEAD4] flex-shrink-0" />
                    <span>{area}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-[#22C55E] bg-[#22C55E]/10 p-3 rounded-lg border border-[#22C55E]/25">
                All pillars well-balanced!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Record Study Session Modal */}
      {sessionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4">
          <div
            className="bg-[#1C2927] rounded-xl shadow-2xl border border-[#344540] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            onKeyDown={(e) => { if (e.key === 'Escape') setSessionModalOpen(false); }}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#344540]">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-[#5EEAD4]" />
                <h3 className="font-bold text-[#E5F5F1] text-sm">Record Study Session</h3>
              </div>
              <button
                onClick={() => setSessionModalOpen(false)}
                className="p-1 rounded text-[#A7B8B3] hover:text-[#E5F5F1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRecordSession} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#E5F5F1] mb-1">
                  Session Topic or Description *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={sessionTitle}
                  onChange={(e) => setSessionTitle(e.target.value)}
                  placeholder="e.g. Practiced Dynamic Programming / Solved Aptitude problems"
                  className="w-full px-3 py-2 text-xs border border-[#344540] bg-[#16211F] rounded-lg text-[#E5F5F1] placeholder-[#A7B8B3]/60 focus:outline-none focus:border-[#0F9F8F]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#E5F5F1] mb-1">
                  Additional Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  value={sessionNotes}
                  onChange={(e) => setSessionNotes(e.target.value)}
                  placeholder="Key concepts revised, hours spent, topics covered..."
                  className="w-full px-3 py-2 text-xs border border-[#344540] bg-[#16211F] rounded-lg text-[#E5F5F1] placeholder-[#A7B8B3]/60 focus:outline-none focus:border-[#0F9F8F]"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setSessionModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-[#A7B8B3] hover:text-[#E5F5F1] hover:bg-[#16211F] rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={recording}
                  className="px-4 py-2 text-xs font-bold text-[#E5F5F1] bg-[#0F9F8F] hover:bg-[#0D887B] rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {recording ? 'Saving...' : 'Record Session'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
