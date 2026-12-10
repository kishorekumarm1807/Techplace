import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  Circle,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  Lightbulb,
  Check,
  Search
} from 'lucide-react';
import { api } from '../api/client';
import ToastBanner from '../components/ToastBanner';

export default function CoreCSPage({ onStartQuiz, onScoreChange }) {
  const [subjects, setSubjects] = useState([]);
  const [coreScore, setCoreScore] = useState(0);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [expandedSubjects, setExpandedSubjects] = useState({});
  const [toast, setToast] = useState(null);

  // Filter & Search
  const [search, setSearch] = useState('');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState('ALL');
  const [completionFilter, setCompletionFilter] = useState('ALL');

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.getCoreCs();
      setSubjects(res.subjects || []);
      setCoreScore(res.coreCsScore || 0);
      setStats(res.coreStats || {});
      if (res.subjects && res.subjects.length > 0 && Object.keys(expandedSubjects).length === 0) {
        setExpandedSubjects({
          [res.subjects[0].id]: true,
          [res.subjects[1].id]: true,
        });
      }
      if (onScoreChange) onScoreChange();
    } catch (err) {
      console.error('Failed to load Core CS subjects', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleSubject = (subId) => {
    setExpandedSubjects((prev) => ({
      ...prev,
      [subId]: !prev[subId],
    }));
  };

  const expandAll = () => {
    const all = {};
    subjects.forEach((s) => { all[s.id] = true; });
    setExpandedSubjects(all);
  };

  const collapseAll = () => {
    setExpandedSubjects({});
  };

  const handleToggleTopic = async (topicId, currentStatus) => {
    try {
      const res = await api.toggleCoreTopic(topicId, !currentStatus);
      if (res.subjects) {
        setSubjects(res.subjects);
        setCoreScore(res.coreCsScore || 0);
      }
      if (onScoreChange) onScoreChange();
    } catch (err) {
      setToast({ type: 'error', text: err.message || 'Error updating topic status' });
    }
  };

  // Filtered Subjects & Topics
  const filteredSubjects = useMemo(() => {
    return subjects
      .filter((sub) => {
        if (selectedSubjectFilter !== 'ALL' && sub.id !== selectedSubjectFilter) {
          return false;
        }
        return true;
      })
      .map((sub) => {
        const matchingTopics = (sub.topics || []).filter((t) => {
          const matchesSearch = !search ||
            t.name.toLowerCase().includes(search.toLowerCase()) ||
            t.description.toLowerCase().includes(search.toLowerCase()) ||
            (t.whyItMatters && t.whyItMatters.toLowerCase().includes(search.toLowerCase()));

          const matchesCompletion =
            completionFilter === 'ALL' ||
            (completionFilter === 'COMPLETED' && t.completed) ||
            (completionFilter === 'PENDING' && !t.completed);

          return matchesSearch && matchesCompletion;
        });

        return {
          ...sub,
          filteredTopics: matchingTopics,
        };
      })
      .filter((sub) => sub.filteredTopics.length > 0 || !search);
  }, [subjects, selectedSubjectFilter, completionFilter, search]);

  const totalTopics = stats.totalTopics ?? subjects.reduce((sum, s) => sum + s.totalTopics, 0);
  const completedTopics = stats.completedTopics ?? subjects.reduce((sum, s) => sum + s.completedTopics, 0);
  const pendingTopics = totalTopics - completedTopics;

  return (
    <div className="space-y-8 pb-14 max-w-7xl mx-auto">
      <ToastBanner notification={toast} onDismiss={() => setToast(null)} />
      {/* Header Banner */}
      <section className="bg-[#1C2927] border border-[#344540] rounded-xl p-6 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 border-b border-[#344540]">
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#16211F] border border-[#344540] flex items-center justify-center text-[#5EEAD4] font-bold">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#E5F5F1]">
                Core Computer Science Curriculum
              </h1>
              <p className="text-xs text-[#A7B8B3] mt-0.5">
                {totalTopics} curated interview topics, programming mastery, and system fundamentals across {subjects.length || 14} subjects.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4 bg-[#16211F] border border-[#344540] px-4 py-2.5 rounded-lg">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#A7B8B3] block">Mastery Score</span>
              <span className="text-2xl font-bold text-[#5EEAD4]">{coreScore}%</span>
            </div>
            <div className="text-xs text-[#A7B8B3] font-medium pl-3 border-l border-[#344540]">
              <div className="text-[#E5F5F1]"><strong className="text-[#E5F5F1]">{completedTopics}</strong> of <strong className="text-[#E5F5F1]">{totalTopics}</strong></div>
              <span className="text-[10px] text-[#5EEAD4] font-medium">Completed ✓</span>
            </div>
          </div>
        </div>

        {/* Aggregate Progress Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 text-center">
          <div className="p-3.5 bg-[#16211F] rounded-lg border border-[#344540]">
            <span className="text-[10px] font-bold text-[#A7B8B3] uppercase tracking-wider block">Curriculum Depth</span>
            <span className="text-2xl font-bold text-[#E5F5F1] mt-0.5 block">{totalTopics} Topics</span>
          </div>

          <div className="p-3.5 bg-[#16211F] rounded-lg border border-[#344540]">
            <span className="text-[10px] font-bold text-[#A7B8B3] uppercase tracking-wider block">Mastered</span>
            <span className="text-2xl font-bold text-[#5EEAD4] mt-0.5 block">{completedTopics}</span>
          </div>

          <div className="p-3.5 bg-[#16211F] rounded-lg border border-[#344540]">
            <span className="text-[10px] font-bold text-[#A7B8B3] uppercase tracking-wider block">Remaining</span>
            <span className="text-2xl font-bold text-[#A7B8B3] mt-0.5 block">{pendingTopics}</span>
          </div>

          <div className="p-3.5 bg-[#16211F] rounded-lg border border-[#344540]">
            <span className="text-[10px] font-bold text-[#A7B8B3] uppercase tracking-wider block">Subject Modules</span>
            <span className="text-2xl font-bold text-[#5EEAD4] mt-0.5 block">{subjects.length} Core Fields</span>
          </div>
        </div>

        {/* Subject Pills & Expansion Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#344540]">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setSelectedSubjectFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                selectedSubjectFilter === 'ALL'
                  ? 'bg-[#0F9F8F] text-[#E5F5F1] font-semibold border border-[#0F9F8F]'
                  : 'bg-[#16211F] text-[#A7B8B3] hover:text-[#E5F5F1] border border-[#344540]'
              }`}
            >
              All Subjects
            </button>
            {subjects.map((sub) => (
              <button
                key={sub.id}
                onClick={() => setSelectedSubjectFilter(sub.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  selectedSubjectFilter === sub.id
                    ? 'bg-[#0F9F8F] text-[#E5F5F1] font-semibold border border-[#0F9F8F]'
                    : 'bg-[#16211F] text-[#A7B8B3] hover:text-[#E5F5F1] border border-[#344540]'
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={expandAll}
              className="px-2.5 py-1 text-[11px] font-medium text-[#A7B8B3] hover:text-[#E5F5F1] bg-[#16211F] hover:bg-[#243532] border border-[#344540] rounded transition-colors cursor-pointer"
            >
              Expand All
            </button>
            <button
              onClick={collapseAll}
              className="px-2.5 py-1 text-[11px] font-medium text-[#A7B8B3] hover:text-[#E5F5F1] bg-[#16211F] hover:bg-[#243532] border border-[#344540] rounded transition-colors cursor-pointer"
            >
              Collapse All
            </button>
          </div>
        </div>
      </section>

      {/* Search and Status Toolbar */}
      <section className="bg-[#1C2927] border border-[#344540] rounded-xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#A7B8B3] absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search theory concepts, ACID, semaphores, TCP..."
            className="w-full pl-9 pr-3.5 py-2 text-xs bg-[#16211F] border border-[#344540] rounded-lg text-[#E5F5F1] placeholder-[#A7B8B3]/60 focus:outline-none focus:border-[#0F9F8F] transition-all"
          />
        </div>

        <div className="flex items-center space-x-2 text-xs">
          <span className="text-[#A7B8B3]">Status:</span>
          <select
            value={completionFilter}
            onChange={(e) => setCompletionFilter(e.target.value)}
            className="px-3 py-2 bg-[#16211F] border border-[#344540] rounded-lg text-[#E5F5F1] focus:outline-none focus:border-[#0F9F8F]"
          >
            <option value="ALL">All Concepts</option>
            <option value="COMPLETED">Completed Only</option>
            <option value="PENDING">Pending Only</option>
          </select>
        </div>
      </section>

      {/* Subjects Accordion */}
      <section className="space-y-4">
        {filteredSubjects.map((sub) => {
          const isExpanded = !!expandedSubjects[sub.id] || !!search;
          const topicsToDisplay = sub.filteredTopics || sub.topics || [];

          return (
            <div
              key={sub.id}
              className="bg-[#1C2927] rounded-xl border border-[#344540] overflow-hidden transition-colors"
            >
              {/* Subject Header */}
              <div
                onClick={() => toggleSubject(sub.id)}
                className="p-5 sm:p-6 flex items-center justify-between cursor-pointer hover:bg-[#243532]/60 select-none transition-colors"
              >
                <div className="flex items-center space-x-3.5">
                  <div className="p-1 rounded text-[#A7B8B3]">
                    {isExpanded ? <ChevronDown className="w-5 h-5 text-[#5EEAD4]" /> : <ChevronRight className="w-5 h-5 text-[#A7B8B3]" />}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#E5F5F1]">{sub.name}</h3>
                    <p className="text-xs text-[#A7B8B3] mt-0.5">{sub.description}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="text-right hidden sm:block">
                    <span className="text-xs font-semibold text-[#E5F5F1]">
                      {sub.completedTopics} / {sub.totalTopics}
                    </span>
                    <span className="text-xs text-[#A7B8B3] ml-1 font-mono">({sub.progressPercentage}%)</span>
                    <div className="w-24 bg-[#16211F] rounded-full h-1.5 mt-1.5 overflow-hidden border border-[#344540]">
                      <div
                        className="bg-[#0F9F8F] h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${sub.progressPercentage}%` }}
                      />
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onStartQuiz(sub.id);
                    }}
                    className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#0F9F8F] hover:bg-[#0D887B] text-[#E5F5F1] text-xs font-medium rounded-lg transition-colors cursor-pointer"
                    title="Take a diagnostic quiz on this subject"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Practice Quiz</span>
                  </button>
                </div>
              </div>

              {/* Topics Container */}
              {isExpanded && (
                <div className="border-t border-[#344540] divide-y divide-[#344540] bg-[#111817]">
                  {topicsToDisplay.map((t) => (
                    <div
                      key={t.id}
                      className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3.5 transition-colors ${
                        t.completed ? 'bg-[#0F9F8F]/5' : 'hover:bg-[#16211F]'
                      }`}
                    >
                      <div className="flex items-start space-x-3.5 flex-1">
                        <button
                          onClick={() => handleToggleTopic(t.id, t.completed)}
                          className={`mt-0.5 p-1 rounded-md transition-colors cursor-pointer ${
                            t.completed
                              ? 'bg-[#0F9F8F] text-[#111817] hover:bg-[#0D887B]'
                              : 'text-[#A7B8B3]/70 hover:text-[#E5F5F1] hover:bg-[#1C2927]'
                          }`}
                          title={t.completed ? 'Mark incomplete' : 'Mark completed'}
                        >
                          {t.completed ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Circle className="w-3.5 h-3.5" />}
                        </button>

                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <span className={`text-xs sm:text-sm font-semibold ${
                              t.completed ? 'text-[#A7B8B3] line-through decoration-[#0F9F8F]/60' : 'text-[#E5F5F1]'
                            }`}>
                              {t.name}
                            </span>
                            {t.completed && (
                              <span className="text-[9px] font-bold text-[#5EEAD4] bg-[#0F9F8F]/15 border border-[#0F9F8F]/35 px-1.5 py-0.2 rounded">
                                Completed ✓
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-[#A7B8B3] mt-1 leading-relaxed">
                            {t.description}
                          </p>

                          {/* Why it matters for placements */}
                          {t.whyItMatters && (
                            <div className="mt-2.5 flex items-start space-x-2 text-xs text-[#A7B8B3] bg-[#16211F] p-3 rounded-lg border border-[#344540]">
                              <Lightbulb className="w-3.5 h-3.5 text-[#5EEAD4] flex-shrink-0 mt-0.5" />
                              <span className="text-[11px] leading-relaxed">
                                <strong className="text-[#E5F5F1]">Interview Rationale:</strong> {t.whyItMatters}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Topic Quiz & Learning Reference Actions */}
                      <div className="sm:text-right flex-shrink-0 pl-7 sm:pl-0 flex flex-wrap items-center gap-2">
                        {onStartQuiz && (
                          <button
                            onClick={() => onStartQuiz(t.id)}
                            className="inline-flex items-center space-x-1 text-[11px] font-medium text-[#5EEAD4] hover:text-[#E5F5F1] bg-[#16211F] hover:bg-[#0F9F8F] px-3 py-1.5 rounded-lg border border-[#344540] hover:border-[#0F9F8F] transition-colors cursor-pointer"
                            title="Take topic quiz (score >= 70% on 5+ questions marks topic completed)"
                          >
                            <HelpCircle className="w-3 h-3" />
                            <span>Topic Quiz</span>
                          </button>
                        )}
                        {t.referenceUrl && (
                          <a
                            href={t.referenceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-1 text-[11px] font-medium text-[#E5F5F1] hover:text-[#5EEAD4] bg-[#16211F] hover:bg-[#1C2927] px-3 py-1.5 rounded-lg border border-[#344540] transition-colors"
                          >
                            <span>{t.referenceTitle || 'Study Reference'}</span>
                            <ExternalLink className="w-3 h-3 ml-0.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}

                  {topicsToDisplay.length === 0 && (
                    <div className="p-6 text-center text-xs text-[#A7B8B3]">
                      No concepts matched your filter.
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
