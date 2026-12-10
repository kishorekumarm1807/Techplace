import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Code2,
  Calculator,
  BookOpen,
  ArrowRight,
  ChevronRight,
  Clock,
  Check
} from 'lucide-react';
import { api, getLocalDateString } from '../api/client';
import { getDifficultyStyle } from '../constants/academics';
import ToastBanner from '../components/ToastBanner';
import HardPracticePrompt from '../components/HardPracticePrompt';

function DifficultyProgressRow({ easySolved = 0, mediumSolved = 0, hardSolved = 0, easyTarget = 3, mediumTarget = 3, hardTarget = 2 }) {
  const eDone = Math.min(easySolved, easyTarget);
  const mDone = Math.min(mediumSolved, mediumTarget);
  const hDone = Math.min(hardSolved, hardTarget);

  const items = [
    { key: 'Easy', label: 'Easy (Compulsory)', done: eDone, target: easyTarget, dashed: false },
    { key: 'Medium', label: 'Medium (Compulsory)', done: mDone, target: mediumTarget, dashed: false },
    { key: 'Hard', label: 'Hard (Optional)', done: hDone, target: hardTarget, dashed: true },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
      {items.map((it) => {
        const diffStyle = getDifficultyStyle(it.key);
        return (
          <div
            key={it.label}
            className={`p-3 rounded-lg bg-[#16211F] border border-[#344540] ${it.dashed ? 'border-dashed' : ''} space-y-2`}
          >
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className={`font-semibold ${diffStyle.text}`}>{it.label}</span>
              <span className={`${diffStyle.text} font-bold`}>{it.done}/{it.target}</span>
            </div>
            <div className="w-full bg-[#1C2927] rounded-full h-1.5 overflow-hidden">
              <div
                className={`${diffStyle.bar} h-1.5 rounded-full transition-all duration-300`}
                style={{ width: `${Math.min(100, (it.done / it.target) * 100)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function RecommendationsPage({ data, onNavigate, onRefresh }) {
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'coding' | 'aptitude' | 'core_cs'
  const [savingChoice, setSavingChoice] = useState(false);
  const [completingId, setCompletingId] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (onRefresh) {
      onRefresh();
    }
  }, []);

  const handleMarkCompleted = async (prob) => {
    if (!prob?.id || completingId) return;
    setCompletingId(prob.id);
    try {
      const today = getLocalDateString();
      if (prob.scope === 'aptitude') {
        await api.updateAptitudeProblem({
          id: prob.id,
          title: prob.title || prob.name,
          topic: prob.topic || prob.category,
          difficulty: prob.difficulty || 'Medium',
          platform: prob.platform || 'IndiaBIX',
          notes: prob.notes ?? '',
          status: 'Completed',
          datePracticed: today,
        });
      } else {
        await api.updateDsaProblem({
          id: prob.id,
          name: prob.name || prob.title,
          category: prob.category,
          difficulty: prob.difficulty || 'Medium',
          platform: prob.platform || 'LeetCode',
          notes: prob.notes ?? '',
          status: 'Completed',
          datePracticed: today,
        });
      }
      if (onRefresh) await onRefresh();
      setToast({
        type: 'success',
        text: `Problem '${prob.name || prob.title}' marked as Completed under ${prob.category || prob.topic}.`,
      });
    } catch (err) {
      setToast({ type: 'error', text: err.message || 'Could not update problem status.' });
    } finally {
      setCompletingId(null);
    }
  };

  const handleHardChoice = async (scope, item, choice) => {
    if (!item || savingChoice) return;
    setSavingChoice(true);
    try {
      await api.saveHardChoice(scope, item, choice);
      if (onRefresh) await onRefresh();
      setToast({
        type: 'success',
        text: choice === 'practice_hard'
          ? `Focusing on optional Hard problems in ${item}.`
          : `Saved preference — advancing past ${item}. You can return to Hard practice anytime.`,
      });
    } catch (err) {
      setToast({ type: 'error', text: err.message || 'Could not save practice preference.' });
    } finally {
      setSavingChoice(false);
    }
  };

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <span className="text-[#A7B8B3] text-xs font-medium">
          Generating preparation recommendations...
        </span>
      </div>
    );
  }

  const { scores, recommendations: directRecs } = data;
  const allRecs = (directRecs && directRecs.length > 0) ? directRecs : (scores?.recommendations || []);

  const dsaStats = scores?.dsaStats || {};
  const coreStats = scores?.coreStats || {};
  const aptStats = scores?.aptitudeStats || {};

  const codingRec = allRecs.find(r => r.type === 'coding' || r.category?.includes('Coding') || r.category?.includes('DSA')) || {
    category: 'Coding / DSA Recommendations',
    priorityLabel: 'Step 1 of 32 • Programming Fundamentals',
    title: 'Basic Programming',
    topic: 'Basic Programming',
    suggestedDifficulty: 'Easy',
    availableProblemsCount: 12,
    easySolved: 0,
    mediumSolved: 0,
    hardSolved: 0,
    easyTarget: 3,
    mediumTarget: 3,
    hardTarget: 2,
    reason: 'Begin the 32-category DSA roadmap with Basic Programming (complete 3 Easy and 3 Medium problems).',
    afterCompletion: 'Once Easy (3/3) and Medium (3/3) are completed in Basic Programming, advance to Mathematics.',
    currentStatus: `${dsaStats.categoriesCoveredCount ?? 0}/32 categories practiced • ${dsaStats.totalSolved ?? 0} solved`,
    targetPage: 'coding',
    targetParam: 'Basic Programming',
    actionLabel: 'Practise Basic Programming'
  };

  const aptRec = allRecs.find(r => r.type === 'aptitude' || r.category?.includes('Aptitude')) || {
    category: 'Aptitude Recommendations',
    priorityLabel: 'Track 1: Quantitative Aptitude',
    title: 'Percentage',
    topic: 'Percentage',
    suggestedDifficulty: 'Easy',
    easySolved: 0,
    mediumSolved: 0,
    hardSolved: 0,
    easyTarget: 3,
    mediumTarget: 3,
    hardTarget: 2,
    reason: 'Begin Quantitative Aptitude topic Percentage by solving 3 Easy and 3 Medium problems.',
    currentStatus: `${aptStats.totalProblemsSolved ?? 0} aptitude problems completed`,
    targetPage: 'aptitude',
    targetParam: 'Percentage',
    actionLabel: 'Practice Percentage'
  };

  const coreRec = allRecs.find(r => r.type === 'core_cs' || r.category?.includes('Core CS') || r.category?.includes('Theory')) || {
    category: 'Core CS / Theory Recommendations',
    priorityLabel: 'Next Curriculum Step',
    title: 'Database Management Systems — SQL & Complex Queries',
    reason: 'Master foundational SQL JOINs, indexing, and normalization concepts.',
    tasks: [
      'Database Management Systems — SQL & Complex Queries: Master SELECT, WHERE, and JOINs.',
      'Database Management Systems — Database Keys & ER Model: Primary key, foreign key.',
      'Database Management Systems — Normalization (1NF to BCNF): Functional dependencies.'
    ],
    currentStatus: `${coreStats.completedTopics ?? 0} of ${coreStats.totalTopics ?? 82} topics completed`,
    targetPage: 'core-cs',
    targetParam: 'dbms',
    actionLabel: 'Review Core CS'
  };

  const codingDiffStyle = getDifficultyStyle(codingRec.suggestedDifficulty);
  const aptDiffStyle = getDifficultyStyle(aptRec.suggestedDifficulty);

  const codingInProgress = Array.isArray(codingRec.inProgressProblems) ? codingRec.inProgressProblems : [];
  const aptInProgress = Array.isArray(aptRec.inProgressProblems) ? aptRec.inProgressProblems : [];
  const visibleInProgress = activeFilter === 'coding'
    ? codingInProgress
    : activeFilter === 'aptitude'
    ? aptInProgress
    : activeFilter === 'core_cs'
    ? []
    : [...codingInProgress, ...aptInProgress];

  return (
    <div className="space-y-6 pb-14 max-w-6xl mx-auto">
      <ToastBanner notification={toast} onDismiss={() => setToast(null)} />

      {/* Header & Track Filter */}
      <section className="bg-[#1C2927] border border-[#344540] rounded-xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#344540]">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-[#16211F] border border-[#344540] flex items-center justify-center text-[#5EEAD4]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#E5F5F1]">Preparation Recommendations</h1>
              <p className="text-xs text-[#A7B8B3] mt-0.5">
                Core completion target per category or topic: 3 Easy &amp; 3 Medium compulsory, plus 2 optional Hard problems.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className={`text-xs font-medium px-3 py-1.5 rounded-lg border self-start md:self-auto transition-colors cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-[#0F9F8F] text-[#E5F5F1] border-[#0F9F8F]'
                : 'bg-[#16211F] text-[#A7B8B3] border-[#344540] hover:text-[#E5F5F1]'
            }`}
          >
            All Tracks
          </button>
        </div>

        {/* 3 Filter Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setActiveFilter(activeFilter === 'coding' ? 'all' : 'coding')}
            className={`p-3 rounded-lg border text-left transition-colors cursor-pointer flex items-center justify-between ${
              activeFilter === 'coding'
                ? 'bg-[#16211F] border-[#0F9F8F] text-[#E5F5F1]'
                : 'bg-[#16211F] border-[#344540] text-[#A7B8B3] hover:border-[#0F9F8F]/60'
            }`}
          >
            <span className="flex items-center space-x-2 text-xs font-semibold text-[#E5F5F1]">
              <Code2 className="w-4 h-4 text-[#5EEAD4]" />
              <span>Coding / DSA</span>
            </span>
            <span className="text-[11px] font-mono">{dsaStats.totalSolved ?? 0} solved</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter(activeFilter === 'aptitude' ? 'all' : 'aptitude')}
            className={`p-3 rounded-lg border text-left transition-colors cursor-pointer flex items-center justify-between ${
              activeFilter === 'aptitude'
                ? 'bg-[#16211F] border-[#0F9F8F] text-[#E5F5F1]'
                : 'bg-[#16211F] border-[#344540] text-[#A7B8B3] hover:border-[#0F9F8F]/60'
            }`}
          >
            <span className="flex items-center space-x-2 text-xs font-semibold text-[#E5F5F1]">
              <Calculator className="w-4 h-4 text-[#5EEAD4]" />
              <span>Aptitude</span>
            </span>
            <span className="text-[11px] font-mono">{aptStats.totalProblemsSolved ?? 0} solved</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter(activeFilter === 'core_cs' ? 'all' : 'core_cs')}
            className={`p-3 rounded-lg border text-left transition-colors cursor-pointer flex items-center justify-between ${
              activeFilter === 'core_cs'
                ? 'bg-[#16211F] border-[#0F9F8F] text-[#E5F5F1]'
                : 'bg-[#16211F] border-[#344540] text-[#A7B8B3] hover:border-[#0F9F8F]/60'
            }`}
          >
            <span className="flex items-center space-x-2 text-xs font-semibold text-[#E5F5F1]">
              <BookOpen className="w-4 h-4 text-[#5EEAD4]" />
              <span>Core CS</span>
            </span>
            <span className="text-[11px] font-mono">{coreStats.completedTopics ?? 0}/{coreStats.totalTopics ?? 82}</span>
          </button>
        </div>
      </section>

      {/* PRIORITY REMINDERS: CONTINUE IN PROGRESS */}
      {visibleInProgress.length > 0 && (
        <section className="bg-[#1C2927] border border-[#0F9F8F]/60 rounded-xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#344540]">
            <div className="flex items-center space-x-2.5">
              <Clock className="w-4 h-4 text-[#5EEAD4]" />
              <div>
                <h2 className="text-base font-bold text-[#E5F5F1]">Continue In Progress</h2>
                <p className="text-xs text-[#A7B8B3]">
                  Priority reminders for started problems — mark Completed once solved to update your readiness.
                </p>
              </div>
            </div>
            <span className="text-xs font-mono text-[#5EEAD4] font-semibold">
              {visibleInProgress.length} {visibleInProgress.length === 1 ? 'Problem' : 'Problems'}
            </span>
          </div>

          <div className="divide-y divide-[#344540] rounded-lg border border-[#344540] bg-[#16211F] overflow-hidden">
            {visibleInProgress.map((prob) => {
              const probDiffStyle = getDifficultyStyle(prob.difficulty);
              const isCompleting = completingId === prob.id;
              return (
                <div
                  key={`${prob.scope}-${prob.id}`}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[#E5F5F1] truncate">
                        {prob.name || prob.title}
                      </span>
                      <span className={`text-[11px] font-mono px-2 py-0.5 rounded border font-semibold ${probDiffStyle.badge}`}>
                        {prob.difficulty}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A7B8B3]">
                      <span>Category: <strong className="text-[#E5F5F1] font-medium">{prob.category || prob.topic}</strong></span>
                      <span>Platform: <strong className="text-[#E5F5F1] font-medium">{prob.platform}</strong></span>
                      <span className="text-[11px] font-mono text-[#5EEAD4]">
                        {prob.scope === 'aptitude' ? 'Aptitude' : 'Coding / DSA'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => onNavigate(prob.targetPage || (prob.scope === 'aptitude' ? 'aptitude' : 'coding'), { topic: prob.targetParam || prob.category })}
                      className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#1C2927] border border-[#344540] text-[#E5F5F1] hover:border-[#0F9F8F] transition-colors cursor-pointer flex items-center space-x-1.5"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#5EEAD4]" />
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(completingId)}
                      onClick={() => handleMarkCompleted(prob)}
                      className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#0F9F8F] hover:bg-[#0D887B] disabled:opacity-60 text-[#E5F5F1] transition-colors cursor-pointer flex items-center space-x-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{isCompleting ? 'Saving...' : 'Mark Completed'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 1: CODING / DSA RECOMMENDATIONS */}
      {(activeFilter === 'all' || activeFilter === 'coding') && (
        <section className="bg-[#1C2927] border border-[#344540] rounded-xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#344540]">
            <div className="flex items-center space-x-2.5">
              <Code2 className="w-4 h-4 text-[#5EEAD4]" />
              <div>
                <h2 className="text-base font-bold text-[#E5F5F1]">Coding / DSA Recommendation</h2>
                <p className="text-xs text-[#A7B8B3]">{codingRec.priorityLabel || 'Fixed 32-Category Roadmap'}</p>
              </div>
            </div>
            <span className="text-xs font-mono text-[#A7B8B3]">{codingRec.currentStatus}</span>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] text-[#A7B8B3] block">Recommended Category</span>
                <h3 className="text-lg font-bold text-[#E5F5F1]">{codingRec.title}</h3>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono">
                {codingRec.suggestedDifficulty && (
                  <span className={`px-2.5 py-1 rounded-md border font-semibold ${codingDiffStyle.badge}`}>
                    Difficulty: {codingRec.suggestedDifficulty}
                  </span>
                )}
                {codingRec.availableProblemsCount > 0 && (
                  <span className="px-2.5 py-1 rounded-md bg-[#16211F] border border-[#344540] text-[#A7B8B3]">
                    {codingRec.availableProblemsCount} Problems
                  </span>
                )}
              </div>
            </div>

            {codingRec.reason && (
              <p className="text-xs text-[#A7B8B3] leading-relaxed">{codingRec.reason}</p>
            )}

            <DifficultyProgressRow
              easySolved={codingRec.easySolved ?? 0}
              mediumSolved={codingRec.mediumSolved ?? 0}
              hardSolved={codingRec.hardSolved ?? 0}
              easyTarget={codingRec.easyTarget ?? 3}
              mediumTarget={codingRec.mediumTarget ?? 3}
              hardTarget={codingRec.hardTarget ?? 2}
            />

            <HardPracticePrompt
              scope="coding"
              recommendation={codingRec}
              savingChoice={savingChoice}
              onSelectChoice={(item, choice) => handleHardChoice('coding', item, choice)}
            />

            {codingRec.afterCompletion && (
              <div className="pt-2 border-t border-[#344540] text-xs text-[#A7B8B3] flex items-start space-x-2">
                <ChevronRight className="w-3.5 h-3.5 text-[#5EEAD4] flex-shrink-0 mt-0.5" />
                <span>{codingRec.afterCompletion}</span>
              </div>
            )}
          </div>

          <div className="pt-1 flex justify-end">
            <button
              onClick={() => onNavigate(codingRec.targetPage || 'coding', { topic: codingRec.targetParam })}
              className="flex items-center space-x-2 px-5 py-2.5 bg-[#0F9F8F] hover:bg-[#0D887B] text-[#E5F5F1] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              <span>{codingRec.actionLabel || `Practise ${codingRec.topic}`}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* SECTION 2: APTITUDE RECOMMENDATIONS */}
      {(activeFilter === 'all' || activeFilter === 'aptitude') && (
        <section className="bg-[#1C2927] border border-[#344540] rounded-xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#344540]">
            <div className="flex items-center space-x-2.5">
              <Calculator className="w-4 h-4 text-[#5EEAD4]" />
              <div>
                <h2 className="text-base font-bold text-[#E5F5F1]">Aptitude &amp; Reasoning Recommendation</h2>
                <p className="text-xs text-[#A7B8B3]">{aptRec.priorityLabel || 'Track Progression'}</p>
              </div>
            </div>
            <span className="text-xs font-mono text-[#A7B8B3]">{aptRec.currentStatus}</span>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] text-[#A7B8B3] block">Recommended Topic</span>
                <h3 className="text-lg font-bold text-[#E5F5F1]">{aptRec.title}</h3>
              </div>
              {aptRec.suggestedDifficulty && (
                <span className={`text-xs font-mono px-2.5 py-1 rounded-md border font-semibold ${aptDiffStyle.badge}`}>
                  Difficulty: {aptRec.suggestedDifficulty}
                </span>
              )}
            </div>

            {aptRec.reason && (
              <p className="text-xs text-[#A7B8B3] leading-relaxed">{aptRec.reason}</p>
            )}

            <DifficultyProgressRow
              easySolved={aptRec.easySolved ?? 0}
              mediumSolved={aptRec.mediumSolved ?? 0}
              hardSolved={aptRec.hardSolved ?? 0}
              easyTarget={aptRec.easyTarget ?? 3}
              mediumTarget={aptRec.mediumTarget ?? 3}
              hardTarget={aptRec.hardTarget ?? 2}
            />

            <HardPracticePrompt
              scope="aptitude"
              recommendation={aptRec}
              savingChoice={savingChoice}
              onSelectChoice={(item, choice) => handleHardChoice('aptitude', item, choice)}
            />

            {aptRec.afterCompletion && (
              <div className="pt-2 border-t border-[#344540] text-xs text-[#A7B8B3] flex items-start space-x-2">
                <ChevronRight className="w-3.5 h-3.5 text-[#5EEAD4] flex-shrink-0 mt-0.5" />
                <span>{aptRec.afterCompletion}</span>
              </div>
            )}
          </div>

          <div className="pt-1 flex justify-end">
            <button
              onClick={() => onNavigate(aptRec.targetPage || 'aptitude', { topic: aptRec.targetParam })}
              className="flex items-center space-x-2 px-5 py-2.5 bg-[#0F9F8F] hover:bg-[#0D887B] text-[#E5F5F1] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              <span>{aptRec.actionLabel || 'Open Aptitude Practice'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* SECTION 3: CORE CS / THEORY RECOMMENDATIONS */}
      {(activeFilter === 'all' || activeFilter === 'core_cs') && (
        <section className="bg-[#1C2927] border border-[#344540] rounded-xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#344540]">
            <div className="flex items-center space-x-2.5">
              <BookOpen className="w-4 h-4 text-[#5EEAD4]" />
              <div>
                <h2 className="text-base font-bold text-[#E5F5F1]">Core CS / Theory Recommendation</h2>
                <p className="text-xs text-[#A7B8B3]">{coreRec.priorityLabel || 'Curriculum Step'}</p>
              </div>
            </div>
            <span className="text-xs font-mono text-[#A7B8B3]">{coreRec.currentStatus}</span>
          </div>

          <div className="space-y-3">
            <div>
              <span className="text-[11px] text-[#A7B8B3] block">Next Topic</span>
              <p className="text-base font-bold text-[#E5F5F1]">{coreRec.title}</p>
            </div>

            <div className="divide-y divide-[#344540] rounded-lg border border-[#344540] bg-[#16211F]">
              {(coreRec.tasks && coreRec.tasks.length > 0 ? coreRec.tasks : [
                'Database Management Systems — Master Database Normalization (1NF, 2NF, 3NF, BCNF).',
                'Database Management Systems — Review SQL Indexing (B-Trees, Hash Indexes).',
                'Operating Systems — Complete Process Synchronization and Semaphores.'
              ]).map((task, idx) => {
                const isObj = typeof task === 'object' && task !== null;
                const taskText = isObj ? (task.text || task.title) : task;
                const isCompleted = isObj && task.isCompleted;

                return (
                  <div
                    key={idx}
                    className="p-3.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-start space-x-3 flex-1 min-w-0">
                      <span className="text-[#5EEAD4] font-mono font-bold mt-0.5">
                        {isCompleted ? '✓' : `${idx + 1}.`}
                      </span>
                      <span className={isCompleted ? 'text-[#A7B8B3] line-through' : 'text-[#E5F5F1] font-medium'}>
                        {taskText}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-1 flex justify-end">
            <button
              onClick={() => onNavigate(coreRec.targetPage || 'core-cs', coreRec.targetPage === 'quiz' ? { quizTopic: coreRec.targetParam } : { subject: coreRec.targetParam })}
              className="flex items-center space-x-2 px-5 py-2.5 bg-[#0F9F8F] hover:bg-[#0D887B] text-[#E5F5F1] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              <span>{coreRec.actionLabel || 'Review Syllabus'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
