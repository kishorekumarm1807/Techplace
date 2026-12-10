import React, { useState, useEffect, useMemo } from 'react';
import {
  Calculator,
  Plus,
  Search,
  Filter,
  Trash2,
  Edit2,
  BookOpen,
  X,
  Layers,
  ArrowUpDown,
  ListFilter,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { api, getLocalDateString } from '../api/client';
import { getDifficultyStyle } from '../constants/academics';
import ToastBanner from '../components/ToastBanner';
import HardPracticePrompt from '../components/HardPracticePrompt';

export const APT_CATEGORIES = [
  'All Categories',
  'Quantitative Aptitude',
  'Logical and Analytical Reasoning',
  'Verbal Ability'
];

export const CATEGORY_TOPICS = {
  'Quantitative Aptitude': [
    'Numbers',
    'Divisibility',
    'HCF and LCM',
    'Simplification',
    'Percentage',
    'Profit and Loss',
    'Simple Interest',
    'Compound Interest',
    'Ratio and Proportion',
    'Averages',
    'Mixture and Allegation',
    'Time and Work',
    'Pipes and Cisterns',
    'Time, Speed and Distance',
    'Problems on Trains',
    'Boats and Streams',
    'Permutation and Combination',
    'Probability',
    'Mensuration',
    'Data Interpretation',
    'Series and Progression',
    'Relations and Functions'
  ],
  'Logical and Analytical Reasoning': [
    'Number and Letter Series',
    'Coding and Decoding',
    'Blood Relations',
    'Direction Sense',
    'Seating Arrangement',
    'Puzzles',
    'Syllogisms',
    'Statement and Conclusion',
    'Ranking and Order',
    'Analogy',
    'Classification'
  ],
  'Verbal Ability': [
    'Grammar & Sentence Correction',
    'Vocabulary & Synonyms/Antonyms',
    'Sentence Completion',
    'Reading Comprehension',
    'Para Jumbles',
    'Error Detection'
  ]
};

const PLATFORMS = [
  'IndiaBIX',
  'GeeksforGeeks',
  'HackerRank',
  'RS Aggarwal',
  'Face Prep',
  'Custom',
  'Other'
];

export default function AptitudePage({ initialOpenAdd, dashboardData = null, onScoreChange }) {
  const [activeTab, setActiveTab] = useState('problems'); // 'problems' | 'syllabus'
  const [problems, setProblems] = useState([]);
  const [topics, setTopics] = useState([]);
  const [stats, setStats] = useState({});
  const [aptitudeScore, setAptitudeScore] = useState(0);
  const [trackScores, setTrackScores] = useState({ quant: 0, logical: 0, verbal: 0 });
  const [loading, setLoading] = useState(true);
  const [savingChoice, setSavingChoice] = useState(false);

  const aptitudeRecommendation = useMemo(() => {
    const recs = dashboardData?.recommendations || dashboardData?.scores?.recommendations || [];
    return recs.find((r) => r.type === 'aptitude' || r.category?.includes('Aptitude')) || null;
  }, [dashboardData]);

  const handleHardChoice = async (item, choice) => {
    if (!item || savingChoice) return;
    setSavingChoice(true);
    try {
      await api.saveHardChoice('aptitude', item, choice);
      if (onScoreChange) await onScoreChange();
      setFeedbackMsg({
        type: 'success',
        text: choice === 'practice_hard'
          ? `Practising optional Hard problems in ${item}.`
          : `Saved preference — advancing past ${item}. You can revisit Hard practice anytime.`,
      });
      if (choice === 'practice_hard') {
        setFilterTopic(item);
      }
    } catch (err) {
      setFeedbackMsg({ type: 'error', text: err.message || 'Could not update preference' });
    } finally {
      setSavingChoice(false);
    }
  };

  // Filters & Search
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [filterTopic, setFilterTopic] = useState('ALL');
  const [filterDifficulty, setFilterDifficulty] = useState('ALL');
  const [filterPlatform, setFilterPlatform] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [sortOrder, setSortOrder] = useState('newest');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProblem, setEditingProblem] = useState(null);
  const [formCategory, setFormCategory] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formTopic, setFormTopic] = useState('');
  const [formDifficulty, setFormDifficulty] = useState('');
  const [formPlatform, setFormPlatform] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formDate, setFormDate] = useState(getLocalDateString());
  const [formStatus, setFormStatus] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState(null);
  const [saving, setSaving] = useState(false);

  // Notes View Modal
  const [viewingNotes, setViewingNotes] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.getAptitude();
      setProblems(res.problems || []);
      setTopics(res.topics || []);
      const aptStats = res.aptitudeStats || res.stats || {};
      setStats(aptStats);
      setAptitudeScore(res.aptitudeScore ?? aptStats.finalAptitudeScore ?? aptStats.aptitudeScore ?? 0);
      setTrackScores({
        quant: aptStats.quantScore ?? 0,
        logical: aptStats.logicalScore ?? 0,
        verbal: aptStats.verbalScore ?? 0,
      });
      if (onScoreChange) onScoreChange();
    } catch (err) {
      console.error('Failed to load Aptitude data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    if (initialOpenAdd) {
      openAddModal();
    }
  }, [initialOpenAdd]);

  const findCategoryForTopic = (topicName) => {
    for (const [cat, topList] of Object.entries(CATEGORY_TOPICS)) {
      if (topList.some((t) => t.toLowerCase() === (topicName || '').toLowerCase())) {
        return cat;
      }
    }
    const found = topics.find((t) => t.name.toLowerCase() === (topicName || '').toLowerCase());
    return found?.category || 'Quantitative Aptitude';
  };

  const openAddModal = (presetTopic = null, presetCategory = null) => {
    const cat = presetCategory || (presetTopic ? findCategoryForTopic(presetTopic) : '');
    setEditingProblem(null);
    setFormTitle('');
    setFormCategory(cat);
    setFormTopic(presetTopic || '');
    setFormDifficulty('');
    setFormPlatform('');
    setFormNotes('');
    setFormDate(getLocalDateString());
    setFormStatus('');
    setFormErrors({});
    setServerError('');
    setIsModalOpen(true);
  };

  const openEditModal = (p) => {
    setEditingProblem(p);
    setFormTitle(p.title || '');
    setFormCategory(findCategoryForTopic(p.topic));
    setFormTopic(p.topic || '');
    setFormDifficulty(p.difficulty || 'Medium');
    setFormPlatform(p.platform || 'IndiaBIX');
    setFormNotes(p.notes || '');
    setFormDate(p.datePracticed || getLocalDateString());
    setFormStatus(p.status || 'Completed');
    setFormErrors({});
    setServerError('');
    setIsModalOpen(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!formTitle.trim()) errors.title = 'Problem Name is required.';
    if (!formCategory.trim()) errors.category = 'Category is required.';
    if (!formTopic.trim()) errors.topic = 'Topic is required.';
    if (!formDifficulty.trim()) errors.difficulty = 'Difficulty is required.';
    if (!formPlatform.trim()) errors.platform = 'Platform is required.';
    if (!formStatus.trim()) errors.status = 'Status is required.';
    if (!formDate.trim()) errors.date = 'Date Solved is required.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setServerError('');
    if (!validateForm()) return;

    setSaving(true);
    try {
      const payload = {
        title: formTitle.trim(),
        category: formCategory.trim(),
        topic: formTopic.trim(),
        difficulty: formDifficulty.trim(),
        platform: formPlatform.trim(),
        notes: formNotes,
        datePracticed: formDate.trim(),
        status: formStatus.trim(),
      };
      if (editingProblem) {
        await api.updateAptitudeProblem({ id: editingProblem.id, ...payload });
        setFeedbackMsg({ type: 'success', text: `Problem '${payload.title}' successfully updated under ${payload.topic}.` });
      } else {
        await api.addAptitudeProblem(payload);
        setFeedbackMsg({ type: 'success', text: `Problem '${payload.title}' successfully completed and saved under ${payload.topic}.` });
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err) {
      const errMsg = err.message || 'Error saving aptitude problem. Please check all required fields.';
      setServerError(errMsg);
      setFeedbackMsg({ type: 'error', text: errMsg });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this aptitude problem record?')) return;
    try {
      await api.deleteAptitudeProblem(id);
      setFeedbackMsg({ type: 'success', text: 'Aptitude problem deleted.' });
      await loadData();
    } catch (err) {
      setFeedbackMsg({ type: 'error', text: err.message || 'Error deleting problem' });
    }
  };

  // Filter topics based on active category
  const availableFilterTopics = useMemo(() => {
    if (selectedCategory === 'All Categories') {
      const all = [];
      Object.values(CATEGORY_TOPICS).forEach((list) => all.push(...list));
      return Array.from(new Set(all));
    }
    return CATEGORY_TOPICS[selectedCategory] || [];
  }, [selectedCategory]);

  // Filtered Problem Entries
  const filteredProblems = useMemo(() => {
    return problems
      .filter((p) => {
        const pCat = findCategoryForTopic(p.topic);
        const matchesCategory = selectedCategory === 'All Categories' || pCat === selectedCategory;
        const matchesSearch =
          p.title.toLowerCase().includes(search.toLowerCase()) ||
          p.topic.toLowerCase().includes(search.toLowerCase()) ||
          (p.notes && p.notes.toLowerCase().includes(search.toLowerCase()));
        const matchesTopic = filterTopic === 'ALL' || p.topic === filterTopic;
        const matchesDifficulty = filterDifficulty === 'ALL' || p.difficulty === filterDifficulty;
        const matchesPlatform = filterPlatform === 'ALL' || p.platform === filterPlatform;
        const matchesStatus = filterStatus === 'ALL' || (p.status || 'Completed') === filterStatus;
        return matchesCategory && matchesSearch && matchesTopic && matchesDifficulty && matchesPlatform && matchesStatus;
      })
      .sort((a, b) => {
        const dateA = a.datePracticed || a.createdAt || '';
        const dateB = b.datePracticed || b.createdAt || '';
        return sortOrder === 'newest'
          ? String(dateB).localeCompare(String(dateA))
          : String(dateA).localeCompare(String(dateB));
      });
  }, [problems, selectedCategory, search, filterTopic, filterDifficulty, filterPlatform, filterStatus, sortOrder, topics]);

  // Filtered Syllabus Topics
  const syllabusTopics = useMemo(() => {
    if (topics.length > 0) {
      if (selectedCategory === 'All Categories') return topics;
      return topics.filter((t) => t.category === selectedCategory);
    }
    const currentList =
      selectedCategory === 'All Categories'
        ? Object.entries(CATEGORY_TOPICS).flatMap(([cat, list]) =>
            list.map((name) => ({ id: name, name, category: cat, solvedCount: 0 }))
          )
        : (CATEGORY_TOPICS[selectedCategory] || []).map((name) => ({
            id: name,
            name,
            category: selectedCategory,
            solvedCount: 0,
          }));
    return currentList;
  }, [topics, selectedCategory]);

  return (
    <div className="space-y-6 pb-12 max-w-7xl mx-auto">
      <ToastBanner notification={feedbackMsg} onDismiss={() => setFeedbackMsg(null)} />

      {/* Header Banner */}
      <section className="bg-[#1C2927] border border-[#344540] rounded-xl p-6 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 border-b border-[#344540]">
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#16211F] border border-[#344540] flex items-center justify-center text-[#5EEAD4] font-bold">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#E5F5F1]">
                Aptitude &amp; Analytical Reasoning Tracker
              </h1>
              <p className="text-xs text-[#A7B8B3] mt-0.5">
                3-track syllabus coverage &bull; Core topic target: Easy 3 &amp; Medium 3 compulsory (Hard 2 optional).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => openAddModal()}
              className="flex items-center space-x-1.5 px-4 py-2.5 bg-[#0F9F8F] hover:bg-[#0D887B] text-[#E5F5F1] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Log Practiced Problem</span>
            </button>
          </div>
        </div>

        {/* Aggregate 3-Track Readiness & Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#344540] pt-5 text-center">
          <div className="py-2 sm:px-3">
            <span className="text-[11px] font-medium text-[#5EEAD4] block">Overall Aptitude</span>
            <span className="text-2xl font-bold font-mono text-[#5EEAD4] mt-0.5 block">{aptitudeScore}%</span>
            <span className="text-[11px] text-[#A7B8B3] font-mono block mt-0.5">{stats.uniqueSolved ?? problems.length} Solved</span>
          </div>

          <div className="py-2 sm:px-3">
            <span className="text-[11px] font-medium text-[#A7B8B3] block">Quantitative (40%)</span>
            <span className="text-2xl font-bold font-mono text-[#E5F5F1] mt-0.5 block">
              {trackScores.quant}%
            </span>
            <span className="text-[11px] text-[#A7B8B3] font-mono block mt-0.5">Target: 30 Probs &bull; 22 Topics</span>
          </div>

          <div className="py-2 sm:px-3">
            <span className="text-[11px] font-medium text-[#A7B8B3] block">Logical (35%)</span>
            <span className="text-2xl font-bold font-mono text-[#E5F5F1] mt-0.5 block">
              {trackScores.logical}%
            </span>
            <span className="text-[11px] text-[#A7B8B3] font-mono block mt-0.5">Target: 20 Probs &bull; 11 Topics</span>
          </div>

          <div className="py-2 sm:px-3">
            <span className="text-[11px] font-medium text-[#A7B8B3] block">Verbal Ability (25%)</span>
            <span className="text-2xl font-bold font-mono text-[#E5F5F1] mt-0.5 block">
              {trackScores.verbal}%
            </span>
            <span className="text-[11px] text-[#A7B8B3] font-mono block mt-0.5">Target: 15 Probs &bull; 6 Topics</span>
          </div>
        </div>

        {/* 3-Track Independent Model Summary */}
        <div className="mt-5 pt-4 border-t border-[#344540] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#A7B8B3]">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-[#5EEAD4] flex-shrink-0" />
            <div className="text-[11px]">
              <strong className="text-[#E5F5F1]">Balanced 3-Track Model:</strong> Aptitude Readiness = (Quant &times; 0.40) + (Logical &times; 0.35) + (Verbal &times; 0.25).
            </div>
          </div>
          <div className="flex items-center space-x-2 font-mono text-[11px] self-end sm:self-auto flex-shrink-0">
            <span className="text-[#22C55E] font-semibold">Easy: {stats.easyCount ?? 0}</span>
            <span className="text-[#344540]">&bull;</span>
            <span className="text-[#F59E0B] font-semibold">Med: {stats.mediumCount ?? 0}</span>
            <span className="text-[#344540]">&bull;</span>
            <span className="text-[#EF4444] font-semibold">Hard: {stats.hardCount ?? 0}</span>
          </div>
        </div>

        {/* Category Pills Strip */}
        <div className="mt-5 flex flex-wrap items-center gap-2 pt-4 border-t border-[#344540]">
          <span className="text-xs text-[#A7B8B3] mr-2 font-mono flex items-center space-x-1">
            <Filter className="w-3.5 h-3.5 text-[#5EEAD4]" />
            <span>Track:</span>
          </span>
          {APT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setFilterTopic('ALL');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#0F9F8F] text-[#E5F5F1] font-semibold border border-[#0F9F8F]'
                  : 'bg-[#16211F] text-[#A7B8B3] hover:text-[#E5F5F1] border border-[#344540]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Tab Switcher: Problem Log vs Syllabus Guides */}
        <div className="mt-6 flex border-b border-[#344540]">
          <button
            onClick={() => setActiveTab('problems')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center space-x-2 cursor-pointer ${
              activeTab === 'problems'
                ? 'border-[#0F9F8F] text-[#5EEAD4]'
                : 'border-transparent text-[#A7B8B3] hover:text-[#E5F5F1]'
            }`}
          >
            <ListFilter className="w-3.5 h-3.5" />
            <span>Problem Log ({filteredProblems.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('syllabus')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center space-x-2 cursor-pointer ${
              activeTab === 'syllabus'
                ? 'border-[#0F9F8F] text-[#5EEAD4]'
                : 'border-transparent text-[#A7B8B3] hover:text-[#E5F5F1]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Syllabus &amp; Topic Guides ({syllabusTopics.length})</span>
          </button>
        </div>
      </section>

      {/* Optional Hard Decision & Revisit Prompt */}
      {aptitudeRecommendation && (
        aptitudeRecommendation.needsHardDecision ||
        aptitudeRecommendation.practicingOptionalHard ||
        (aptitudeRecommendation.optionalHardAvailableItems && aptitudeRecommendation.optionalHardAvailableItems.length > 0)
      ) && (
        <section className="bg-[#1C2927] border border-[#344540] rounded-xl p-5">
          <HardPracticePrompt
            scope="aptitude"
            recommendation={aptitudeRecommendation}
            savingChoice={savingChoice}
            onSelectChoice={handleHardChoice}
            onFocusItem={(topicName) => {
              setFilterTopic(topicName);
              setActiveTab('problems');
            }}
          />
        </section>
      )}

      {/* TAB 1: INDIVIDUAL PROBLEMS LOGGED VIEW */}
      {activeTab === 'problems' && (
        <section className="space-y-4">
          {/* Controls Bar */}
          <div className="bg-[#1C2927] border border-[#344540] rounded-xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-[#A7B8B3] absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search problem title or formulas..."
                className="w-full pl-9 pr-3.5 py-2 text-xs bg-[#16211F] border border-[#344540] rounded-lg text-[#E5F5F1] placeholder-[#A7B8B3]/60 focus:outline-none focus:border-[#0F9F8F] transition-all font-mono"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={filterTopic}
                onChange={(e) => setFilterTopic(e.target.value)}
                className="px-3 py-2 bg-[#16211F] border border-[#344540] rounded-lg text-[#E5F5F1] focus:outline-none focus:border-[#0F9F8F] font-mono text-xs"
              >
                <option value="ALL">All Topics</option>
                {availableFilterTopics.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>

              <select
                value={filterDifficulty}
                onChange={(e) => setFilterDifficulty(e.target.value)}
                className="px-3 py-2 bg-[#16211F] border border-[#344540] rounded-lg text-[#E5F5F1] focus:outline-none focus:border-[#0F9F8F] font-mono text-xs"
              >
                <option value="ALL">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 bg-[#16211F] border border-[#344540] rounded-lg text-[#E5F5F1] focus:outline-none focus:border-[#0F9F8F] font-mono text-xs"
              >
                <option value="ALL">All Status</option>
                <option value="Completed">Completed</option>
                <option value="In Progress">In Progress</option>
              </select>

              <button
                onClick={() => setSortOrder(sortOrder === 'newest' ? 'oldest' : 'newest')}
                className="flex items-center space-x-1 px-3 py-2 bg-[#16211F] border border-[#344540] hover:border-[#0F9F8F] rounded-lg text-[#A7B8B3] hover:text-[#E5F5F1] transition-colors cursor-pointer"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                <span>{sortOrder === 'newest' ? 'Newest' : 'Oldest'}</span>
              </button>
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-[#1C2927] border border-[#344540] rounded-xl overflow-hidden">
            {filteredProblems.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#344540] bg-[#16211F] text-[10px] font-bold text-[#A7B8B3] uppercase tracking-wider font-mono">
                      <th className="py-3 px-4">Problem Name</th>
                      <th className="py-3 px-4">Topic</th>
                      <th className="py-3 px-4">Difficulty</th>
                      <th className="py-3 px-4">Platform</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#344540]">
                    {filteredProblems.map((prob) => {
                      const diffStyle = getDifficultyStyle(prob.difficulty);
                      return (
                        <tr key={prob.id} className="hover:bg-[#243532]/50 transition-colors">
                          <td className="py-3 px-4 max-w-xs font-semibold text-[#E5F5F1]">
                            {prob.title}
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-medium text-[#A7B8B3] bg-[#16211F] px-2 py-0.5 rounded border border-[#344540]">
                              {prob.topic}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded border ${diffStyle.badge}`}>
                              {prob.difficulty}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-[#A7B8B3] font-mono text-[11px]">
                            {prob.platform || 'IndiaBIX'}
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-[#16211F] text-[#E5F5F1] border border-[#344540]">
                              {prob.status || 'Completed'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-[#A7B8B3] font-mono text-[11px]">
                            {prob.datePracticed || '—'}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end space-x-1.5">
                              {prob.notes && (
                                <button
                                  onClick={() => setViewingNotes(prob)}
                                  className="p-1 text-[#A7B8B3] hover:text-[#5EEAD4] rounded cursor-pointer"
                                  title="View Formulas"
                                >
                                  <BookOpen className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                onClick={() => openEditModal(prob)}
                                className="p-1 text-[#A7B8B3] hover:text-[#E5F5F1] rounded cursor-pointer"
                                title="Edit"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDelete(prob.id)}
                                className="p-1 text-[#A7B8B3] hover:text-[#EF4444] rounded cursor-pointer"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-12 text-center text-xs text-[#A7B8B3]">
                <Calculator className="w-8 h-8 text-[#A7B8B3]/50 mx-auto mb-3" />
                <p className="font-semibold text-[#E5F5F1] text-sm">No aptitude problem records</p>
                <p className="mt-1">
                  Click "+ Log Practiced Problem" above to add your practice problems.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB 2: CURRICULUM & TOPIC GUIDES */}
      {activeTab === 'syllabus' && (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {syllabusTopics.map((top) => {
            const completedTopicProbs = problems.filter(
              (p) => (p.topic || '').toLowerCase() === (top.name || '').toLowerCase() && (p.status || 'Completed') === 'Completed'
            );
            const easySolved = top.easySolved ?? completedTopicProbs.filter((p) => p.difficulty === 'Easy').length;
            const mediumSolved = top.mediumSolved ?? completedTopicProbs.filter((p) => p.difficulty === 'Medium').length;
            const hardSolved = top.hardSolved ?? completedTopicProbs.filter((p) => p.difficulty === 'Hard').length;
            const solvedCount = top.solvedCount ?? completedTopicProbs.length;
            const isCoreCompleted = top.coreCompleted ?? (easySolved >= 3 && mediumSolved >= 3);

            return (
              <div
                key={top.id || top.name}
                className={`bg-[#1C2927] rounded-xl p-5 border transition-colors flex flex-col justify-between ${
                  isCoreCompleted ? 'border-[#5EEAD4]/45' : 'border-[#344540] hover:border-[#0F9F8F]/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold text-[#5EEAD4] bg-[#0F9F8F]/15 border border-[#0F9F8F]/35 px-2 py-0.5 rounded font-mono truncate">
                      {top.category || 'Quantitative Aptitude'}
                    </span>
                    {isCoreCompleted ? (
                      <span className="text-[10px] font-semibold text-[#5EEAD4] bg-[#0F9F8F]/15 border border-[#5EEAD4]/35 px-2 py-0.5 rounded font-mono flex-shrink-0">
                        Core Complete
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-[#A7B8B3] font-mono flex-shrink-0">
                        <strong className="text-[#E5F5F1]">{solvedCount}</strong> solved
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-[#E5F5F1] mt-1">
                    {top.name}
                  </h3>
                  <p className="text-xs text-[#A7B8B3] mt-1 leading-relaxed">
                    {top.description || 'Core placement aptitude module tested in initial online screening rounds.'}
                  </p>

                  {/* Separate Easy / Medium / Hard Progress Targets */}
                  <div className="mt-3 mb-3 grid grid-cols-3 gap-2">
                    <div className="p-2 rounded-lg bg-[#16211F] border border-[#344540]">
                      <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                        <span className="text-[#22C55E] font-semibold">Easy</span>
                        <span className="text-[#22C55E] font-bold">{easySolved}/3</span>
                      </div>
                      <div className="w-full bg-[#111817] rounded-full h-1 overflow-hidden">
                        <div className="bg-[#22C55E] h-1 rounded-full transition-all" style={{ width: `${Math.min(100, (easySolved / 3) * 100)}%` }} />
                      </div>
                    </div>
                    <div className="p-2 rounded-lg bg-[#16211F] border border-[#344540]">
                      <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                        <span className="text-[#F59E0B] font-semibold">Med</span>
                        <span className="text-[#F59E0B] font-bold">{mediumSolved}/3</span>
                      </div>
                      <div className="w-full bg-[#111817] rounded-full h-1 overflow-hidden">
                        <div className="bg-[#F59E0B] h-1 rounded-full transition-all" style={{ width: `${Math.min(100, (mediumSolved / 3) * 100)}%` }} />
                      </div>
                    </div>
                    <div className="p-2 rounded-lg bg-[#16211F] border border-[#344540] border-dashed">
                      <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                        <span className="text-[#EF4444] font-semibold">Hard</span>
                        <span className="text-[#EF4444] font-bold">{hardSolved}/2</span>
                      </div>
                      <div className="w-full bg-[#111817] rounded-full h-1 overflow-hidden">
                        <div className="bg-[#EF4444] h-1 rounded-full transition-all" style={{ width: `${Math.min(100, (hardSolved / 2) * 100)}%` }} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#344540] text-xs">
                  <button
                    onClick={() => openAddModal(top.name, top.category)}
                    className="text-xs font-semibold text-[#5EEAD4] hover:underline flex items-center space-x-1 cursor-pointer"
                  >
                    <span>+ Log Problem</span>
                  </button>
                  <span className="text-[10px] text-[#A7B8B3] font-mono">Req: 3E + 3M (2H Opt)</span>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Add / Edit Problem Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="bg-[#1C2927] border border-[#344540] rounded-xl w-full max-w-lg max-h-[90vh] flex flex-col p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#344540] flex-shrink-0">
              <h2 className="text-base font-bold text-[#E5F5F1]">
                {editingProblem ? 'Edit Practiced Problem' : 'Log Aptitude Problem'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded text-[#A7B8B3] hover:text-[#E5F5F1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form noValidate onSubmit={handleSave} className="space-y-3.5 text-xs overflow-y-auto flex-1 pr-1">
              {serverError && (
                <div className="p-3 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/35 text-xs text-[#EF4444] flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{serverError}</span>
                </div>
              )}

              <div>
                <label className="block text-[#E5F5F1] mb-1 font-semibold">
                  Problem Name <span className="text-[#5EEAD4]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => {
                    setFormTitle(e.target.value);
                    if (formErrors.title) setFormErrors((prev) => ({ ...prev, title: '' }));
                  }}
                  placeholder="e.g. Train crossing platform in 18s at 72km/h"
                  className={`w-full px-3 py-2 bg-[#16211F] border rounded-lg text-[#E5F5F1] placeholder-[#A7B8B3]/60 focus:outline-none ${
                    formErrors.title ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                  }`}
                />
                {formErrors.title && <p className="text-[11px] text-[#EF4444] mt-1">{formErrors.title}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#E5F5F1] mb-1 font-semibold">
                    Category / Track <span className="text-[#5EEAD4]">*</span>
                  </label>
                  <select
                    required
                    value={formCategory}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormCategory(val);
                      if (formErrors.category) setFormErrors((prev) => ({ ...prev, category: '' }));
                      setFormTopic('');
                      if (formErrors.topic) setFormErrors((prev) => ({ ...prev, topic: '' }));
                    }}
                    className={`w-full px-3 py-2 bg-[#16211F] border rounded-lg focus:outline-none ${
                      formCategory ? 'text-[#E5F5F1]' : 'text-[#A7B8B3]'
                    } ${
                      formErrors.category ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                    }`}
                  >
                    <option value="" disabled hidden>Select Category / Track</option>
                    <option value="Quantitative Aptitude" className="text-[#E5F5F1] bg-[#16211F]">Quantitative Aptitude</option>
                    <option value="Logical and Analytical Reasoning" className="text-[#E5F5F1] bg-[#16211F]">Logical Reasoning</option>
                    <option value="Verbal Ability" className="text-[#E5F5F1] bg-[#16211F]">Verbal Ability</option>
                  </select>
                  {formErrors.category && <p className="text-[11px] text-[#EF4444] mt-1">{formErrors.category}</p>}
                </div>

                <div>
                  <label className="block text-[#E5F5F1] mb-1 font-semibold">
                    Topic <span className="text-[#5EEAD4]">*</span>
                  </label>
                  <select
                    required
                    value={formTopic}
                    onChange={(e) => {
                      setFormTopic(e.target.value);
                      if (formErrors.topic) setFormErrors((prev) => ({ ...prev, topic: '' }));
                    }}
                    className={`w-full px-3 py-2 bg-[#16211F] border rounded-lg focus:outline-none ${
                      formTopic ? 'text-[#E5F5F1]' : 'text-[#A7B8B3]'
                    } ${
                      formErrors.topic ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                    }`}
                  >
                    <option value="" disabled hidden>Select Topic</option>
                    {(CATEGORY_TOPICS[formCategory] || []).map((t) => (
                      <option key={t} value={t} className="text-[#E5F5F1] bg-[#16211F]">{t}</option>
                    ))}
                  </select>
                  {formErrors.topic && <p className="text-[11px] text-[#EF4444] mt-1">{formErrors.topic}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#E5F5F1] mb-1 font-semibold">
                    Difficulty <span className="text-[#5EEAD4]">*</span>
                  </label>
                  <select
                    required
                    value={formDifficulty}
                    onChange={(e) => {
                      setFormDifficulty(e.target.value);
                      if (formErrors.difficulty) setFormErrors((prev) => ({ ...prev, difficulty: '' }));
                    }}
                    className={`w-full px-3 py-2 bg-[#16211F] border rounded-lg focus:outline-none ${
                      formDifficulty ? `${getDifficultyStyle(formDifficulty).text} font-semibold` : 'text-[#A7B8B3]'
                    } ${
                      formErrors.difficulty ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                    }`}
                  >
                    <option value="" disabled hidden>Select Difficulty</option>
                    <option value="Easy" className="text-[#E5F5F1] bg-[#16211F] font-normal">Easy</option>
                    <option value="Medium" className="text-[#E5F5F1] bg-[#16211F] font-normal">Medium</option>
                    <option value="Hard" className="text-[#E5F5F1] bg-[#16211F] font-normal">Hard</option>
                  </select>
                  {formErrors.difficulty && <p className="text-[11px] text-[#EF4444] mt-1">{formErrors.difficulty}</p>}
                </div>

                <div>
                  <label className="block text-[#E5F5F1] mb-1 font-semibold">
                    Platform <span className="text-[#5EEAD4]">*</span>
                  </label>
                  <select
                    required
                    value={formPlatform}
                    onChange={(e) => {
                      setFormPlatform(e.target.value);
                      if (formErrors.platform) setFormErrors((prev) => ({ ...prev, platform: '' }));
                    }}
                    className={`w-full px-3 py-2 bg-[#16211F] border rounded-lg focus:outline-none ${
                      formPlatform ? 'text-[#E5F5F1]' : 'text-[#A7B8B3]'
                    } ${
                      formErrors.platform ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                    }`}
                  >
                    <option value="" disabled hidden>Select Platform</option>
                    {PLATFORMS.map((pl) => (
                      <option key={pl} value={pl} className="text-[#E5F5F1] bg-[#16211F]">{pl}</option>
                    ))}
                  </select>
                  {formErrors.platform && <p className="text-[11px] text-[#EF4444] mt-1">{formErrors.platform}</p>}
                </div>

                <div>
                  <label className="block text-[#E5F5F1] mb-1 font-semibold">
                    Status <span className="text-[#5EEAD4]">*</span>
                  </label>
                  <select
                    required
                    value={formStatus}
                    onChange={(e) => {
                      setFormStatus(e.target.value);
                      if (formErrors.status) setFormErrors((prev) => ({ ...prev, status: '' }));
                    }}
                    className={`w-full px-3 py-2 bg-[#16211F] border rounded-lg focus:outline-none ${
                      formStatus ? 'text-[#E5F5F1]' : 'text-[#A7B8B3]'
                    } ${
                      formErrors.status ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                    }`}
                  >
                    <option value="" disabled hidden>Select Status</option>
                    <option value="Completed" className="text-[#E5F5F1] bg-[#16211F]">Completed</option>
                    <option value="In Progress" className="text-[#E5F5F1] bg-[#16211F]">In Progress</option>
                  </select>
                  {formErrors.status && <p className="text-[11px] text-[#EF4444] mt-1">{formErrors.status}</p>}
                </div>
              </div>

              <div>
                <label className="block text-[#E5F5F1] mb-1 font-semibold">
                  Date Solved <span className="text-[#5EEAD4]">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={formDate}
                  onChange={(e) => {
                    setFormDate(e.target.value);
                    if (formErrors.date) setFormErrors((prev) => ({ ...prev, date: '' }));
                  }}
                  className={`w-full px-3 py-2 bg-[#16211F] border rounded-lg text-[#E5F5F1] focus:outline-none ${
                    formErrors.date ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                  }`}
                />
                {formErrors.date && <p className="text-[11px] text-[#EF4444] mt-1">{formErrors.date}</p>}
              </div>

              <div>
                <label className="block text-[#E5F5F1] mb-1 font-semibold">
                  Notes <span className="text-[#A7B8B3] font-normal">(Optional)</span>
                </label>
                <textarea
                  rows={3}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Optional formulas used, shortcut tricks, or solution steps..."
                  className="w-full px-3 py-2 bg-[#16211F] border border-[#344540] rounded-lg text-[#E5F5F1] placeholder-[#A7B8B3]/60 focus:outline-none focus:border-[#0F9F8F]"
                />
              </div>

              <div className="pt-3 flex justify-end space-x-2 border-t border-[#344540]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-[#A7B8B3] hover:text-[#E5F5F1] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-[#0F9F8F] hover:bg-[#0D887B] text-[#E5F5F1] font-semibold rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saving...' : editingProblem ? 'Update Problem' : 'Complete & Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Revision Notes Modal */}
      {viewingNotes && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="bg-[#1C2927] border border-[#344540] rounded-xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#344540]">
              <div className="flex items-center space-x-2">
                <BookOpen className="w-4 h-4 text-[#5EEAD4]" />
                <h3 className="font-bold text-[#E5F5F1] text-sm">{viewingNotes.title}</h3>
              </div>
              <button
                onClick={() => setViewingNotes(null)}
                className="p-1 rounded text-[#A7B8B3] hover:text-[#E5F5F1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 bg-[#16211F] border border-[#344540] rounded-lg text-xs space-y-2">
              <div className="flex items-center justify-between text-[11px] text-[#A7B8B3] font-mono">
                <span>Topic: {viewingNotes.topic}</span>
                <span className={getDifficultyStyle(viewingNotes.difficulty).text}>{viewingNotes.difficulty}</span>
              </div>
              <p className="text-[#E5F5F1] font-mono whitespace-pre-wrap leading-relaxed text-xs">
                {viewingNotes.notes}
              </p>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setViewingNotes(null)}
                className="px-4 py-2 bg-[#16211F] hover:bg-[#243532] border border-[#344540] text-[#E5F5F1] text-xs font-semibold rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
