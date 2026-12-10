import React, { useState, useEffect, useMemo } from 'react';
import {
  HelpCircle,
  CheckCircle,
  XCircle,
  RotateCcw,
  History,
  ArrowRight,
  ArrowLeft,
  Award,
  BookOpen,
  Calculator,
  Sparkles,
  Check,
  Filter
} from 'lucide-react';
import { api } from '../api/client';
import { getDifficultyStyle } from '../constants/academics';
import ToastBanner from '../components/ToastBanner';

const APTITUDE_OPTIONS = [
  { id: 'aptitude', name: 'Full Quantitative, Logical & Verbal Mock (Mixed)', type: 'aptitude' },
  { id: 'apt_numbers', name: 'Aptitude: Numbers, Divisibility & HCF/LCM', type: 'aptitude' },
  { id: 'apt_profit_loss', name: 'Aptitude: Percentage, Profit/Loss & Interest', type: 'aptitude' },
  { id: 'apt_time_work', name: 'Aptitude: Time, Work, Pipes & Cisterns', type: 'aptitude' },
  { id: 'apt_speed_dist', name: 'Aptitude: Time, Speed, Distance & Boats', type: 'aptitude' },
];

const QUIZ_MODES = [
  { id: 'Easy', label: 'Easy Mode', desc: 'Fundamentals & direct definitions', defaultCount: 12 },
  { id: 'Medium', label: 'Medium Mode', desc: 'Concept application, SQL & output tracing', defaultCount: 12 },
  { id: 'Hard', label: 'Hard Mode', desc: 'Edge cases & architecture scenarios', defaultCount: 10 },
  { id: 'Mixed', label: 'Mixed Mode', desc: 'Balanced Easy + Medium + Hard set', defaultCount: 15 },
];

function diffBadgeStyle(diff) {
  return getDifficultyStyle(diff).badge;
}

export default function QuizPage({ initialTopic, onGoHistory, onScoreChange }) {
  const [meta, setMeta] = useState(null);
  const [metaLoading, setMetaLoading] = useState(true);

  const [mode, setMode] = useState('core_subject'); // 'core_subject' | 'core_topic' | 'aptitude'
  const [selectedSubjectId, setSelectedSubjectId] = useState('dbms'); // 'core_cs' or one of 14 subject IDs
  const [selectedTopicId, setSelectedTopicId] = useState('dbms_sql');
  const [selectedAptId, setSelectedAptId] = useState('aptitude');
  const [difficulty, setDifficulty] = useState('Mixed'); // 'Easy' | 'Medium' | 'Hard' | 'Mixed'
  const [sessionMeta, setSessionMeta] = useState(null);

  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [checkedFeedback, setCheckedFeedback] = useState({});
  const [checkingAnswer, setCheckingAnswer] = useState(false);

  const [loading, setLoading] = useState(false);
  const [quizActive, setQuizActive] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [reviewFilter, setReviewFilter] = useState('all'); // 'all' | 'incorrect'
  const [toast, setToast] = useState(null);

  const loadMeta = async () => {
    try {
      setMetaLoading(true);
      const data = await api.getQuizMeta();
      setMeta(data);
    } catch (err) {
      console.error('Failed to load quiz metadata', err);
    } finally {
      setMetaLoading(false);
    }
  };

  useEffect(() => {
    loadMeta();
  }, []);

  const subjects = meta?.subjects || [];

  // Synchronize external navigation (e.g. from CoreCSPage or RecommendationsPage)
  useEffect(() => {
    if (!initialTopic) return;
    if (initialTopic === 'aptitude' || initialTopic.startsWith('apt')) {
      setMode('aptitude');
      const matchedApt = APTITUDE_OPTIONS.find((a) => a.id === initialTopic);
      setSelectedAptId(matchedApt ? matchedApt.id : 'aptitude');
      return;
    }
    if (initialTopic === 'core_cs') {
      setMode('core_subject');
      setSelectedSubjectId('core_cs');
      return;
    }
    if (subjects.length > 0) {
      const asSubject = subjects.find((s) => s.id === initialTopic);
      if (asSubject) {
        setMode('core_subject');
        setSelectedSubjectId(asSubject.id);
        if (asSubject.topics?.length > 0) setSelectedTopicId(asSubject.topics[0].id);
        return;
      }
      for (const s of subjects) {
        const asTopic = (s.topics || []).find((t) => t.id === initialTopic);
        if (asTopic) {
          setMode('core_topic');
          setSelectedSubjectId(s.id);
          setSelectedTopicId(asTopic.id);
          return;
        }
      }
    }
  }, [initialTopic, subjects]);

  const activeSubjectObj = useMemo(() => {
    return subjects.find((s) => s.id === selectedSubjectId) || subjects[0] || null;
  }, [subjects, selectedSubjectId]);

  const activeTopicObj = useMemo(() => {
    if (!activeSubjectObj) return null;
    return (activeSubjectObj.topics || []).find((t) => t.id === selectedTopicId) || activeSubjectObj.topics?.[0] || null;
  }, [activeSubjectObj, selectedTopicId]);

  const effectiveQuizTarget = useMemo(() => {
    if (mode === 'aptitude') {
      const opt = APTITUDE_OPTIONS.find((a) => a.id === selectedAptId) || APTITUDE_OPTIONS[0];
      return { id: opt.id, name: opt.name, type: 'aptitude' };
    }
    if (mode === 'core_topic' && activeTopicObj) {
      return {
        id: activeTopicObj.id,
        name: `${activeSubjectObj?.name || 'Core CS'} — ${activeTopicObj.name}`,
        type: 'core_cs',
      };
    }
    if (selectedSubjectId === 'core_cs') {
      return { id: 'core_cs', name: 'Full Core CS Mock Assessment (All 14 Subjects)', type: 'core_cs' };
    }
    return {
      id: activeSubjectObj?.id || selectedSubjectId,
      name: activeSubjectObj?.name || selectedSubjectId,
      type: 'core_cs',
    };
  }, [mode, selectedSubjectId, selectedAptId, activeSubjectObj, activeTopicObj]);

  const targetBankStats = useMemo(() => {
    const modeDefaults = meta?.modeDefaults || { Easy: 12, Medium: 12, Hard: 10, Mixed: 15 };
    if (mode === 'aptitude') {
      const totalApt = meta?.totalAptitudeQuestions ?? 34;
      const effCount = Math.min(modeDefaults[difficulty] || 15, totalApt);
      return {
        total: totalApt,
        Easy: null,
        Medium: null,
        Hard: null,
        modeAvailable: totalApt,
        attemptCount: effCount,
      };
    }

    let easy = 0;
    let med = 0;
    let hard = 0;
    let total = 0;

    if (mode === 'core_topic' && activeTopicObj) {
      easy = activeTopicObj.easyCount ?? 0;
      med = activeTopicObj.mediumCount ?? 0;
      hard = activeTopicObj.hardCount ?? 0;
      total = activeTopicObj.questionCount ?? (easy + med + hard);
    } else if (selectedSubjectId === 'core_cs') {
      easy = subjects.reduce((s, sub) => s + (sub.easyCount || 0), 0);
      med = subjects.reduce((s, sub) => s + (sub.mediumCount || 0), 0);
      hard = subjects.reduce((s, sub) => s + (sub.hardCount || 0), 0);
      total = meta?.totalCoreQuestions ?? (easy + med + hard);
    } else if (activeSubjectObj) {
      easy = activeSubjectObj.easyCount ?? 0;
      med = activeSubjectObj.mediumCount ?? 0;
      hard = activeSubjectObj.hardCount ?? 0;
      total = activeSubjectObj.questionCount ?? (easy + med + hard);
    }

    const modeAvail =
      difficulty === 'Easy' ? easy :
      difficulty === 'Medium' ? med :
      difficulty === 'Hard' ? hard :
      total;

    const targetDefault = modeDefaults[difficulty] || 15;
    return {
      total,
      Easy: easy,
      Medium: med,
      Hard: hard,
      modeAvailable: modeAvail,
      attemptCount: Math.min(targetDefault, modeAvail),
    };
  }, [meta, mode, selectedSubjectId, activeSubjectObj, activeTopicObj, subjects, difficulty]);

  const startQuiz = async () => {
    setLoading(true);
    setResult(null);
    setUserAnswers({});
    setCheckedFeedback({});
    setCurrentIdx(0);
    setReviewFilter('all');
    try {
      const res = await api.generateQuiz(effectiveQuizTarget.id, difficulty, null);
      const list = res.questions || [];
      if (list.length === 0) {
        setToast({ type: 'error', text: 'No questions matched this topic and difficulty mode. Try Mixed mode.' });
        return;
      }
      setSessionMeta({
        mode: res.mode || difficulty,
        bankTotalAvailable: res.bankTotalAvailable ?? targetBankStats.total,
        modeAvailableCount: res.modeAvailableCount ?? targetBankStats.modeAvailable,
        difficultyBreakdown: res.difficultyBreakdown || null,
      });
      setQuestions(list);
      setQuizActive(true);
    } catch (err) {
      setToast({ type: 'error', text: err.message || 'Error loading assessment questions' });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (qId, optionIdx) => {
    if (checkedFeedback[qId]) return;
    setUserAnswers((prev) => ({
      ...prev,
      [qId]: optionIdx,
    }));
  };

  const handleCheckCurrentAnswer = async () => {
    const q = questions[currentIdx];
    if (!q || userAnswers[q.id] === undefined || checkedFeedback[q.id]) return;
    setCheckingAnswer(true);
    try {
      const res = await api.checkQuizAnswer(q.id, userAnswers[q.id]);
      setCheckedFeedback((prev) => ({
        ...prev,
        [q.id]: res,
      }));
    } catch (err) {
      setToast({ type: 'error', text: err.message || 'Error verifying answer' });
    } finally {
      setCheckingAnswer(false);
    }
  };

  const handleSubmitQuiz = async () => {
    const answeredCount = Object.keys(userAnswers).length;
    if (answeredCount === 0) {
      setToast({ type: 'error', text: 'Please answer at least one question before finishing the assessment.' });
      return;
    }
    if (answeredCount < questions.length) {
      if (!window.confirm(`You have answered ${answeredCount} of ${questions.length} questions. Submit quiz now?`)) {
        return;
      }
    }

    setSubmitting(true);
    try {
      const submittedDifficulty = (sessionMeta?.mode === 'Mixed' || difficulty === 'Mixed') ? 'ALL' : (sessionMeta?.mode || difficulty);
      const res = await api.submitQuiz({
        topicId: effectiveQuizTarget.id,
        topicName: effectiveQuizTarget.name,
        type: effectiveQuizTarget.type,
        difficulty: submittedDifficulty,
        answers: userAnswers,
      });
      setResult(res);
      setQuizActive(false);
      setToast({ type: 'success', text: `Quiz completed! Score ${res.score}/${res.totalQuestions} (${res.percentage}%) saved.` });
      await loadMeta();
      if (onScoreChange) onScoreChange();
    } catch (err) {
      setToast({ type: 'error', text: err.message || 'Error submitting assessment' });
    } finally {
      setSubmitting(false);
    }
  };

  const currentQ = questions[currentIdx];
  const currentFeedback = currentQ ? checkedFeedback[currentQ.id] : null;
  const answeredCount = Object.keys(userAnswers).length;
  const verifiedCorrectCount = Object.values(checkedFeedback).filter((f) => f.isCorrect).length;

  const displayedBreakdown = useMemo(() => {
    const list = result?.breakdown || [];
    if (reviewFilter === 'incorrect') {
      return list.filter((item) => !item.isCorrect);
    }
    return list;
  }, [result, reviewFilter]);

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      <ToastBanner notification={toast} onDismiss={() => setToast(null)} />

      {/* Header */}
      <div className="bg-[#1C2927] rounded-xl p-6 sm:p-7 border border-[#344540]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-[#16211F] text-[#5EEAD4] border border-[#344540] flex items-center justify-center font-bold">
              <HelpCircle className="w-5 h-5 text-[#5EEAD4]" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-semibold text-[#5EEAD4] tracking-wider uppercase">
                14-SUBJECT DIAGNOSTIC ENGINE
              </span>
              <h1 className="text-xl font-bold tracking-tight text-[#E5F5F1]">Core CS &amp; Placement Quiz Center</h1>
              <p className="text-xs text-[#A7B8B3] mt-0.5">
                {meta ? `${meta.totalSubjects || 14} Core CS subjects • ${meta.totalCoreQuestions || 820}+ verified MCQs across Easy, Medium & Hard levels.` : 'Loading verified question bank...'}
              </p>
            </div>
          </div>

          <button
            onClick={onGoHistory}
            className="flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold text-[#E5F5F1] bg-[#16211F] hover:bg-[#243532] border border-[#344540] rounded-lg transition-colors cursor-pointer self-start sm:self-auto"
          >
            <History className="w-3.5 h-3.5 text-[#5EEAD4]" />
            <span>Quiz Analytics &amp; History</span>
          </button>
        </div>

        <div className="mt-4 p-3.5 bg-[#16211F] border border-[#344540] rounded-lg text-xs text-[#A7B8B3] flex items-center space-x-2.5">
          <Award className="w-4 h-4 text-[#5EEAD4] flex-shrink-0" />
          <span>
            <strong className="text-[#E5F5F1]">Untimed &amp; Self-Paced:</strong> Quizzes have <strong className="text-[#E5F5F1]">no time limits or countdowns</strong>. Cards show the complete available question bank while each session draws a balanced, manageable subset. Score <strong className="text-[#5EEAD4]">&ge; 70% on &ge; 5 questions</strong> in a topic quiz to mark that topic mastered.
          </span>
        </div>
      </div>

      {/* State 1: Configure Quiz */}
      {!quizActive && !result && (
        <div className="bg-[#1C2927] rounded-xl p-6 sm:p-7 border border-[#344540] space-y-6">
          {/* Scope Selector Tabs */}
          <div className="flex flex-wrap gap-2 pb-4 border-b border-[#344540]">
            <button
              type="button"
              onClick={() => setMode('core_subject')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center space-x-2 transition-colors cursor-pointer ${
                mode === 'core_subject'
                  ? 'bg-[#0F9F8F] text-[#E5F5F1]'
                  : 'bg-[#16211F] text-[#A7B8B3] border border-[#344540] hover:text-[#E5F5F1]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Core CS: By Subject (14)</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('core_topic')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center space-x-2 transition-colors cursor-pointer ${
                mode === 'core_topic'
                  ? 'bg-[#0F9F8F] text-[#E5F5F1]'
                  : 'bg-[#16211F] text-[#A7B8B3] border border-[#344540] hover:text-[#E5F5F1]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Core CS: By Topic ({subjects.reduce((s, sub) => s + (sub.totalTopics || 0), 0) || 82})</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('aptitude')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center space-x-2 transition-colors cursor-pointer ${
                mode === 'aptitude'
                  ? 'bg-[#0F9F8F] text-[#E5F5F1]'
                  : 'bg-[#16211F] text-[#A7B8B3] border border-[#344540] hover:text-[#E5F5F1]'
              }`}
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>Aptitude &amp; Reasoning</span>
            </button>
          </div>

          {/* Mode A: Subject Grid */}
          {mode === 'core_subject' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-mono font-bold text-[#A7B8B3] uppercase tracking-wider">
                  CHOOSE SUBJECT ASSESSMENT (ALL 14 CORE CS FIELDS)
                </label>
                <button
                  type="button"
                  onClick={() => setSelectedSubjectId('core_cs')}
                  className={`px-3 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                    selectedSubjectId === 'core_cs'
                      ? 'bg-[#0F9F8F]/20 text-[#5EEAD4] border-[#0F9F8F]'
                      : 'bg-[#16211F] text-[#A7B8B3] border-[#344540] hover:text-[#E5F5F1]'
                  }`}
                >
                  Mixed All 14 Subjects ({meta?.totalCoreQuestions || 820} Qs)
                </button>
              </div>

              {metaLoading ? (
                <div className="p-8 text-center text-xs text-[#A7B8B3] font-mono">Loading 14 Core CS subjects...</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {subjects.map((sub) => {
                    const selected = selectedSubjectId === sub.id;
                    return (
                      <button
                        type="button"
                        key={sub.id}
                        onClick={() => {
                          setSelectedSubjectId(sub.id);
                          if (sub.topics?.length > 0) setSelectedTopicId(sub.topics[0].id);
                        }}
                        className={`p-4 rounded-lg border text-left transition-all cursor-pointer flex flex-col justify-between ${
                          selected
                            ? 'border-[#0F9F8F] bg-[#0F9F8F]/15 text-[#E5F5F1]'
                            : 'border-[#344540] hover:border-[#0F9F8F]/60 text-[#A7B8B3] hover:text-[#E5F5F1] bg-[#16211F]'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-bold leading-snug text-[#E5F5F1]">{sub.name}</span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#0F9F8F]/15 text-[#5EEAD4] border border-[#0F9F8F]/30 flex-shrink-0">
                              Bank: {sub.questionCount} Qs
                            </span>
                          </div>
                          <p className="text-[11px] text-[#A7B8B3] mt-1 line-clamp-2">{sub.description}</p>
                        </div>
                        <div className="mt-3 pt-2 border-t border-[#344540]/80 flex items-center justify-between text-[10px] font-mono text-[#A7B8B3]">
                          <span>{sub.completedTopics}/{sub.totalTopics} topics</span>
                          <span>
                            <span className="text-[#22C55E]">E:{sub.easyCount}</span>{' '}
                            <span className="text-[#F59E0B]">M:{sub.mediumCount}</span>{' '}
                            <span className="text-[#EF4444]">H:{sub.hardCount}</span>
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Mode B: Topic Selector */}
          {mode === 'core_topic' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono font-bold text-[#A7B8B3] uppercase tracking-wider mb-2">
                    1. SELECT SUBJECT
                  </label>
                  <select
                    value={activeSubjectObj?.id || ''}
                    onChange={(e) => {
                      const nextSubId = e.target.value;
                      setSelectedSubjectId(nextSubId);
                      const found = subjects.find((s) => s.id === nextSubId);
                      if (found?.topics?.length > 0) setSelectedTopicId(found.topics[0].id);
                    }}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#16211F] border border-[#344540] rounded-lg text-[#E5F5F1] focus:outline-none focus:border-[#0F9F8F]"
                  >
                    {subjects.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name} ({sub.totalTopics} topics)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono font-bold text-[#A7B8B3] uppercase tracking-wider mb-2">
                    2. SELECT TOPIC
                  </label>
                  <select
                    value={activeTopicObj?.id || ''}
                    onChange={(e) => setSelectedTopicId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#16211F] border border-[#344540] rounded-lg text-[#E5F5F1] focus:outline-none focus:border-[#0F9F8F]"
                  >
                    {(activeSubjectObj?.topics || []).map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.questionCount} Qs) {t.completed ? '✓ Mastered' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {activeTopicObj && (
                <div className="p-4 rounded-lg bg-[#16211F] border border-[#344540] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-[#E5F5F1]">{activeTopicObj.name}</span>
                      {activeTopicObj.completed && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#0F9F8F]/15 text-[#5EEAD4] border border-[#0F9F8F]/35">
                          Mastered ✓
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#A7B8B3] mt-1">{activeTopicObj.description}</p>
                  </div>
                  <div className="flex items-center space-x-2 text-[11px] font-mono flex-shrink-0">
                    <span className="px-2 py-1 rounded bg-[#22C55E]/15 border border-[#22C55E]/35 text-[#22C55E] font-semibold">Easy: {activeTopicObj.easyCount}</span>
                    <span className="px-2 py-1 rounded bg-[#F59E0B]/15 border border-[#F59E0B]/35 text-[#F59E0B] font-semibold">Med: {activeTopicObj.mediumCount}</span>
                    <span className="px-2 py-1 rounded bg-[#EF4444]/15 border border-[#EF4444]/35 text-[#EF4444] font-semibold">Hard: {activeTopicObj.hardCount}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Mode C: Aptitude Selector */}
          {mode === 'aptitude' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {APTITUDE_OPTIONS.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setSelectedAptId(t.id)}
                  className={`p-4 rounded-lg border text-left transition-all cursor-pointer flex items-center justify-between ${
                    selectedAptId === t.id
                      ? 'border-[#0F9F8F] bg-[#0F9F8F]/15 text-[#E5F5F1]'
                      : 'border-[#344540] hover:border-[#0F9F8F]/60 text-[#A7B8B3] hover:text-[#E5F5F1] bg-[#16211F]'
                  }`}
                >
                  <span className="text-xs font-bold">{t.name}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#0F9F8F]/15 text-[#5EEAD4] border border-[#0F9F8F]/35">
                    Aptitude
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Four Quiz Modes & Attempt Size Preview */}
          <div className="pt-4 border-t border-[#344540] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Filter className="w-3.5 h-3.5 text-[#5EEAD4]" />
                <span className="text-[11px] font-mono font-bold text-[#A7B8B3] uppercase tracking-wider">
                  SELECT QUIZ MODE (4 DIFFICULTY MODES)
                </span>
              </div>
              <span className="text-[11px] font-mono text-[#A7B8B3]">
                Question Bank: <strong className="text-[#E5F5F1]">{targetBankStats.total} Qs</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {QUIZ_MODES.map((m) => {
                const modeDefaults = meta?.modeDefaults || { Easy: 12, Medium: 12, Hard: 10, Mixed: 15 };
                const availForMode = mode === 'aptitude'
                  ? targetBankStats.total
                  : m.id === 'Easy'
                  ? targetBankStats.Easy
                  : m.id === 'Medium'
                  ? targetBankStats.Medium
                  : m.id === 'Hard'
                  ? targetBankStats.Hard
                  : targetBankStats.total;
                const willSelect = Math.min(modeDefaults[m.id] || m.defaultCount, availForMode || 0);
                const isActive = difficulty === m.id;
                const disabledMode = availForMode === 0;
                const modeDiff = getDifficultyStyle(m.id);

                return (
                  <button
                    key={m.id}
                    type="button"
                    disabled={disabledMode}
                    onClick={() => setDifficulty(m.id)}
                    className={`p-3.5 rounded-lg border text-left transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      isActive
                        ? 'border-[#0F9F8F] bg-[#0F9F8F]/15 text-[#E5F5F1]'
                        : 'border-[#344540] bg-[#16211F] hover:border-[#0F9F8F]/60 text-[#A7B8B3] hover:text-[#E5F5F1]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-bold ${modeDiff.text}`}>{m.id}</span>
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${modeDiff.badge}`}>
                        {willSelect} of {availForMode} Qs
                      </span>
                    </div>
                    <p className="text-[11px] text-[#A7B8B3] mt-1">{m.desc}</p>
                  </button>
                );
              })}
            </div>

            <div className="p-3.5 rounded-lg bg-[#16211F] border border-[#344540] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-[#A7B8B3]">
                <strong className="text-[#E5F5F1]">Ready to Start:</strong>{' '}
                This <strong className={getDifficultyStyle(difficulty).text}>{difficulty}</strong> quiz will present{' '}
                <strong className="text-[#5EEAD4] font-mono">{targetBankStats.attemptCount}</strong> untimed questions
                {mode !== 'aptitude' && (
                  <> out of <strong className="text-[#E5F5F1] font-mono">{targetBankStats.modeAvailable}</strong> available in {difficulty} mode ({targetBankStats.total} total in {effectiveQuizTarget.name}).</>
                )}
              </div>

              <button
                onClick={startQuiz}
                disabled={loading || targetBankStats.attemptCount <= 0}
                className="flex items-center justify-center space-x-2 px-6 py-2.5 bg-[#0F9F8F] hover:bg-[#0D887B] text-[#E5F5F1] text-xs sm:text-sm font-semibold rounded-lg transition-colors disabled:opacity-50 cursor-pointer flex-shrink-0"
              >
                <span>{loading ? 'Preparing Questions...' : `Start ${targetBankStats.attemptCount}-Question ${difficulty} Quiz`}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* State 2: Active Quiz with Immediate Per-Question Feedback */}
      {quizActive && currentQ && (
        <div className="bg-[#1C2927] rounded-xl border border-[#344540] overflow-hidden">
          {/* Progress Header */}
          <div className="bg-[#16211F] px-6 py-4 border-b border-[#344540] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-[#5EEAD4] font-mono">
                Question {currentIdx + 1} of {questions.length}
              </span>
              <span className="text-xs text-[#A7B8B3] ml-2">
                ({answeredCount} answered &bull; {verifiedCorrectCount} checked correct)
              </span>
              <div className="text-[11px] text-[#A7B8B3] mt-0.5">
                {effectiveQuizTarget.name} &bull; Mode: <span className={`${getDifficultyStyle(sessionMeta?.mode || difficulty).text} font-mono font-semibold`}>{sessionMeta?.mode || difficulty}</span> &bull; Untimed (Self-Paced)
              </div>
            </div>
            <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
              {questions.map((q, idx) => {
                const fb = checkedFeedback[q.id];
                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIdx(idx)}
                    className={`w-7 h-7 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                      currentIdx === idx
                        ? 'bg-[#0F9F8F] text-[#E5F5F1]'
                        : fb
                        ? fb.isCorrect
                          ? 'bg-[#22C55E]/20 text-[#22C55E] border border-[#22C55E]/50'
                          : 'bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/50'
                        : userAnswers[q.id] !== undefined
                        ? 'bg-[#5EEAD4]/20 text-[#5EEAD4] border border-[#5EEAD4]/40'
                        : 'bg-[#1C2927] border border-[#344540] text-[#A7B8B3] hover:bg-[#243532]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question Text & Options */}
          <div className="p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${diffBadgeStyle(currentQ.difficulty)}`}>
                {currentQ.difficulty || 'Medium'}
              </span>
              {currentQ.questionType && (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#16211F] text-[#A7B8B3] border border-[#344540] uppercase">
                  {currentQ.questionType}
                </span>
              )}
            </div>

            <h2 className="text-sm sm:text-base font-semibold text-[#E5F5F1] leading-relaxed whitespace-pre-line">
              {currentQ.question}
            </h2>

            <div className="space-y-3">
              {currentQ.options.map((opt, optIdx) => {
                const isSelected = userAnswers[currentQ.id] === optIdx;
                const letter = String.fromCharCode(65 + optIdx);

                let cardStyle = 'border-[#344540] bg-[#16211F] hover:bg-[#243532] text-[#A7B8B3] hover:text-[#E5F5F1]';
                let badgeStyle = 'bg-[#1C2927] border border-[#344540] text-[#A7B8B3]';

                if (currentFeedback) {
                  const isCorrectOpt = currentFeedback.correctOptionIndex === optIdx;
                  if (isCorrectOpt) {
                    cardStyle = 'border-[#22C55E] bg-[#22C55E]/15 text-[#E5F5F1]';
                    badgeStyle = 'bg-[#22C55E] text-[#111817]';
                  } else if (isSelected && !currentFeedback.isCorrect) {
                    cardStyle = 'border-[#EF4444] bg-[#EF4444]/15 text-[#E5F5F1]';
                    badgeStyle = 'bg-[#EF4444] text-white';
                  } else {
                    cardStyle = 'border-[#344540] bg-[#16211F] text-[#A7B8B3]/60 opacity-75';
                  }
                } else if (isSelected) {
                  cardStyle = 'border-[#0F9F8F] bg-[#0F9F8F]/15 text-[#E5F5F1]';
                  badgeStyle = 'bg-[#0F9F8F] text-[#E5F5F1]';
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    disabled={Boolean(currentFeedback)}
                    onClick={() => handleSelectOption(currentQ.id, optIdx)}
                    className={`w-full p-4 rounded-lg border text-left flex items-center justify-between gap-3 transition-colors ${
                      currentFeedback ? 'cursor-default' : 'cursor-pointer'
                    } ${cardStyle}`}
                  >
                    <div className="flex items-center space-x-3.5">
                      <span className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-mono font-bold flex-shrink-0 ${badgeStyle}`}>
                        {letter}
                      </span>
                      <span className="text-xs sm:text-sm font-medium">{opt}</span>
                    </div>
                    {currentFeedback && currentFeedback.correctOptionIndex === optIdx && (
                      <CheckCircle className="w-4 h-4 text-[#22C55E] flex-shrink-0" />
                    )}
                    {currentFeedback && isSelected && !currentFeedback.isCorrect && (
                      <XCircle className="w-4 h-4 text-[#EF4444] flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Submit Answer button (only before answer is verified) */}
            {!currentFeedback && (
              <div className="pt-2">
                <button
                  type="button"
                  disabled={userAnswers[currentQ.id] === undefined || checkingAnswer}
                  onClick={handleCheckCurrentAnswer}
                  className="px-4 py-2 bg-[#16211F] hover:bg-[#243532] text-[#5EEAD4] border border-[#0F9F8F]/60 text-xs font-semibold rounded-lg disabled:opacity-40 cursor-pointer transition-colors"
                >
                  {checkingAnswer ? 'Checking Answer...' : 'Check Selected Answer'}
                </button>
              </div>
            )}

            {/* Revealed Post-Submission Explanation */}
            {currentFeedback && (
              <div
                className={`p-4 rounded-lg border space-y-1.5 text-xs ${
                  currentFeedback.isCorrect
                    ? 'bg-[#22C55E]/10 border-[#22C55E]/35'
                    : 'bg-[#EF4444]/10 border-[#EF4444]/35'
                }`}
              >
                <div className="flex items-center space-x-2 font-bold">
                  {currentFeedback.isCorrect ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-[#22C55E]" />
                      <span className="text-[#22C55E]">Correct Answer!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-[#EF4444]" />
                      <span className="text-[#EF4444]">
                        Incorrect — Correct Option is {String.fromCharCode(65 + currentFeedback.correctOptionIndex)}
                      </span>
                    </>
                  )}
                </div>
                {currentFeedback.explanation && (
                  <p className="text-[#E5F5F1] leading-relaxed pl-6">
                    <strong className="text-[#E5F5F1]">Explanation:</strong> {currentFeedback.explanation}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Footer Controls */}
          <div className="bg-[#16211F] px-6 py-4 border-t border-[#344540] flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
              disabled={currentIdx === 0}
              className="flex items-center space-x-1 px-3 py-2 text-xs font-semibold text-[#A7B8B3] hover:text-[#E5F5F1] disabled:opacity-30 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>

            <div className="flex items-center space-x-2.5">
              {currentIdx < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentIdx((prev) => Math.min(questions.length - 1, prev + 1))}
                  className="flex items-center space-x-1 px-4 py-2 bg-[#1C2927] hover:bg-[#243532] text-[#E5F5F1] border border-[#344540] text-xs font-semibold rounded-lg cursor-pointer"
                >
                  <span>Next Question</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : null}

              <button
                onClick={handleSubmitQuiz}
                disabled={submitting}
                className="flex items-center space-x-1.5 px-5 py-2.5 bg-[#0F9F8F] hover:bg-[#0D887B] text-[#E5F5F1] text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-50"
              >
                <span>{submitting ? 'Saving to MySQL...' : 'Finish & Record Score'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* State 3: Final Score Summary & Review of Incorrect Answers */}
      {result && (
        <div className="space-y-6">
          <div className="bg-[#1C2927] rounded-xl p-6 sm:p-8 border border-[#344540] text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-[#16211F] text-[#5EEAD4] border border-[#344540] mb-3">
              <Award className="w-7 h-7 text-[#5EEAD4]" />
            </div>

            <h2 className="text-xl font-bold text-[#E5F5F1]">{result.topicName || 'Quiz Complete'}</h2>
            <p className="text-xs text-[#A7B8B3] mt-0.5">
              Attempt #{result.attemptNumber} saved to MySQL &bull; Difficulty: {result.difficulty === 'ALL' ? 'Mixed' : result.difficulty}
            </p>

            {result.topicCompleted && (
              <div className="mt-4 inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-[#22C55E]/15 border border-[#22C55E]/40 text-xs font-semibold text-[#22C55E]">
                <Check className="w-4 h-4" />
                <span>Topic Mastered (&ge;70%): "{result.completedTopicName}" marked Completed in Core CS!</span>
              </div>
            )}

            <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-6 bg-[#16211F] px-7 py-4 rounded-xl border border-[#344540]">
              <div>
                <span className="text-[11px] text-[#A7B8B3] block font-mono font-medium uppercase">Correct</span>
                <span className="text-2xl font-bold font-mono text-[#22C55E]">{result.score} / {result.totalQuestions}</span>
              </div>
              <div className="pl-6 border-l border-[#344540]">
                <span className="text-[11px] text-[#A7B8B3] block font-mono font-medium uppercase">Incorrect</span>
                <span className="text-2xl font-bold font-mono text-[#EF4444]">{result.incorrectCount ?? Math.max(0, result.totalQuestions - result.score)}</span>
              </div>
              <div className="pl-6 border-l border-[#344540]">
                <span className="text-[11px] text-[#A7B8B3] block font-mono font-medium uppercase">Score %</span>
                <span className={`text-2xl font-bold font-mono ${
                  result.percentage >= 70 ? 'text-[#22C55E]' :
                  result.percentage >= 50 ? 'text-[#F59E0B]' : 'text-[#EF4444]'
                }`}>
                  {result.percentage}%
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={startQuiz}
                className="flex items-center space-x-1.5 px-5 py-2.5 bg-[#0F9F8F] hover:bg-[#0D887B] text-[#E5F5F1] text-xs font-semibold rounded-lg cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retry Quiz (New Random Questions)</span>
              </button>
              <button
                onClick={() => {
                  setResult(null);
                  setQuizActive(false);
                }}
                className="px-4 py-2.5 text-xs font-semibold text-[#E5F5F1] bg-[#16211F] hover:bg-[#243532] border border-[#344540] rounded-lg cursor-pointer"
              >
                Select Another Subject / Topic
              </button>
              <button
                onClick={onGoHistory}
                className="px-4 py-2.5 text-xs font-semibold text-[#5EEAD4] bg-[#16211F] hover:bg-[#243532] border border-[#344540] rounded-lg cursor-pointer"
              >
                View Analytics &amp; History
              </button>
            </div>
          </div>

          {/* Review Filter + Question Breakdown */}
          <div className="bg-[#1C2927] rounded-xl p-6 sm:p-7 border border-[#344540] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-bold text-[#E5F5F1] text-sm">Detailed Question Review</h3>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setReviewFilter('all')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                    reviewFilter === 'all'
                      ? 'bg-[#0F9F8F] text-[#E5F5F1] border-[#0F9F8F]'
                      : 'bg-[#16211F] text-[#A7B8B3] border-[#344540]'
                  }`}
                >
                  All ({result.totalQuestions})
                </button>
                <button
                  type="button"
                  onClick={() => setReviewFilter('incorrect')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                    reviewFilter === 'incorrect'
                      ? 'bg-[#EF4444] text-white border-[#EF4444]'
                      : 'bg-[#16211F] text-[#A7B8B3] border-[#344540]'
                  }`}
                >
                  Incorrect Only ({result.incorrectCount ?? Math.max(0, result.totalQuestions - result.score)})
                </button>
              </div>
            </div>

            {displayedBreakdown.length === 0 ? (
              <div className="p-6 text-center rounded-lg bg-[#22C55E]/10 border border-[#22C55E]/35 text-xs text-[#22C55E] font-semibold">
                Zero incorrect answers — clean 100% score!
              </div>
            ) : (
              <div className="space-y-3.5">
                {displayedBreakdown.map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-lg border ${
                      item.isCorrect ? 'bg-[#22C55E]/10 border-[#22C55E]/35' : 'bg-[#EF4444]/10 border-[#EF4444]/35'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      {item.isCorrect ? (
                        <CheckCircle className="w-4 h-4 text-[#22C55E] flex-shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-[#EF4444] flex-shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${diffBadgeStyle(item.difficulty)}`}>
                            {item.difficulty || 'Medium'}
                          </span>
                        </div>
                        <span className="text-xs sm:text-sm font-semibold text-[#E5F5F1]">
                          {item.question}
                        </span>

                        <div className="mt-2.5 space-y-1.5 text-xs">
                          {item.options?.map((opt, oIdx) => {
                            const isUserChoice = item.userSelected === oIdx;
                            const isCorrectChoice = item.correctOptionIndex === oIdx;
                            return (
                              <div
                                key={oIdx}
                                className={`px-3 py-1.5 rounded-lg text-[11px] font-medium flex items-center justify-between ${
                                  isCorrectChoice
                                    ? 'bg-[#22C55E]/20 text-[#22C55E] font-bold'
                                    : isUserChoice && !item.isCorrect
                                    ? 'bg-[#EF4444]/20 text-[#EF4444] line-through'
                                    : 'text-[#A7B8B3]'
                                }`}
                              >
                                <span>{String.fromCharCode(65 + oIdx)}. {opt}</span>
                                {isCorrectChoice && <span className="text-[10px] text-[#22C55E] font-mono">Correct Answer ✓</span>}
                                {isUserChoice && !isCorrectChoice && <span className="text-[10px] text-[#EF4444] font-mono">Your Choice ✗</span>}
                              </div>
                            );
                          })}
                        </div>

                        {item.explanation && (
                          <div className="mt-3 p-3 bg-[#16211F] rounded-lg border border-[#344540] text-[11px] text-[#A7B8B3] leading-relaxed">
                            <strong className="text-[#E5F5F1]">Explanation:</strong> {item.explanation}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
