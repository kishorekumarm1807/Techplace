import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Code2,
  Plus,
  Search,
  Trash2,
  Edit2,
  BookOpen,
  X,
  ArrowUpDown,
  CheckCircle2,
  AlertCircle,
  Layers,
  ChevronDown,
  ChevronRight,
  Check
} from 'lucide-react';
import { api, getLocalDateString } from '../api/client';
import { getDifficultyStyle } from '../constants/academics';
import ToastBanner from '../components/ToastBanner';
import HardPracticePrompt from '../components/HardPracticePrompt';

export const CATEGORY_GROUPS = [
  {
    label: 'Programming Fundamentals',
    items: [
      'Basic Programming',
      'Mathematics',
      'Number and Digit Problems',
      'Pattern Problems',
      'Recursion',
      'Time and Space Complexity'
    ]
  },
  {
    label: 'Core DSA and Coding Patterns',
    items: [
      'Arrays',
      'Strings',
      'Hashing',
      'Sorting',
      'Searching and Binary Search',
      'Two Pointers',
      'Sliding Window',
      'Prefix Sum',
      'Matrix',
      'Intervals'
    ]
  },
  {
    label: 'Data Structures',
    items: [
      'Linked Lists',
      'Stack',
      'Queue and Deque',
      'Trees and Binary Trees',
      'Binary Search Trees',
      'Heap and Priority Queue',
      'Trie',
      'Graphs',
      'Union Find (DSU)'
    ]
  },
  {
    label: 'Algorithms',
    items: [
      'Greedy Algorithms',
      'Backtracking',
      'Dynamic Programming',
      'Bit Manipulation',
      'Advanced Graph Algorithms',
      'Advanced String Algorithms',
      'Advanced Data Structures'
    ]
  }
];

export const CATEGORIES = CATEGORY_GROUPS.flatMap((g) => g.items);
const EXACT_CATEGORY_SET = new Map(CATEGORIES.map((c) => [c.toLowerCase(), c]));

function toCanonicalCategory(cat, dynamicLookup = null) {
  if (!cat) return 'Arrays';
  const norm = cat.trim().toLowerCase();
  if (dynamicLookup && dynamicLookup.has(norm)) return dynamicLookup.get(norm);
  if (EXACT_CATEGORY_SET.has(norm)) return EXACT_CATEGORY_SET.get(norm);

  if (
    norm.includes('variable') || norm.includes('data type') ||
    (norm.includes('input') && norm.includes('output')) || norm === 'i/o' ||
    norm.includes('operator') || norm.includes('expression') ||
    norm.includes('conditional') || norm.includes('if-else') || norm.includes('if else') ||
    norm.includes('nested condition') || norm.includes('switch') ||
    norm.includes('for loop') || norm.includes('while') || norm.includes('nested loop') ||
    norm === 'loops' || norm === 'loop' ||
    norm.includes('function') || norm.includes('method') ||
    norm.includes('pass by value') || norm.includes('pass by reference') ||
    norm.includes('parameter') || norm.includes('return value') ||
    norm.includes('logic building') || norm.includes('syntax') ||
    norm === 'basic programming'
  ) return 'Basic Programming';

  if (norm.includes('digit') || norm.includes('number-based') || norm.includes('number based') || norm.includes('number and digit')) {
    return 'Number and Digit Problems';
  }
  if (norm.includes('basic math') || norm.includes('number theory') || norm === 'math' || norm.includes('mathematics')) {
    return 'Mathematics';
  }
  if (norm.includes('pattern print') || norm.includes('star pattern') || norm.includes('pattern problem')) {
    return 'Pattern Problems';
  }
  if ((norm.includes('time') && norm.includes('complexity')) || norm.includes('space complexity') || norm.includes('big-o')) {
    return 'Time and Space Complexity';
  }
  if (norm.includes('recur')) return 'Recursion';

  if (
    norm.includes('kmp') || norm.includes('rabin') || norm.includes('z-algorithm') ||
    norm.includes('z algorithm') || norm.includes('manacher') || norm.includes('rolling hash') ||
    norm.includes('string hashing') || norm.includes('pattern match') || norm.includes('advanced string')
  ) return 'Advanced String Algorithms';

  if (norm.includes('segment tree') || norm.includes('fenwick') || norm.includes('binary indexed') || norm.includes('sparse table') || norm.includes('advanced data structure')) {
    return 'Advanced Data Structures';
  }
  if (norm.includes('dijkstra') || norm.includes('bellman') || norm.includes('floyd') || norm.includes('prim') || norm.includes('kruskal') || norm.includes('strongly connected') || norm.includes('kosaraju') || norm.includes('advanced graph')) {
    return 'Advanced Graph Algorithms';
  }
  if (norm.includes('union find') || norm.includes('dsu') || norm.includes('disjoint set')) return 'Union Find (DSU)';

  if (norm.includes('sliding window')) return 'Sliding Window';
  if (norm.includes('two pointer')) return 'Two Pointers';
  if (norm.includes('prefix sum')) return 'Prefix Sum';
  if (norm.includes('interval')) return 'Intervals';
  if (norm.includes('matrix') || norm.includes('2d grid')) return 'Matrix';
  if (norm.includes('trie') || norm.includes('prefix tree')) return 'Trie';
  if (norm.includes('binary search tree') || norm.includes('bst')) return 'Binary Search Trees';
  if (norm.includes('binary search') || norm.includes('search')) return 'Searching and Binary Search';
  if (norm.includes('heap') || norm.includes('priority queue')) return 'Heap and Priority Queue';
  if (norm.includes('backtrack')) return 'Backtracking';
  if (norm.includes('bit') || norm.includes('xor')) return 'Bit Manipulation';
  if (norm.includes('array')) return 'Arrays';
  if (norm.includes('string')) return 'Strings';
  if (norm.includes('hash') || norm.includes('map') || norm.includes('set')) return 'Hashing';
  if (norm.includes('sort')) return 'Sorting';
  if (norm.includes('linked') || norm.includes('list')) return 'Linked Lists';
  if (norm.includes('stack')) return 'Stack';
  if (norm.includes('queue') || norm.includes('deque')) return 'Queue and Deque';
  if (norm.includes('tree')) return 'Trees and Binary Trees';
  if (norm.includes('greedy')) return 'Greedy Algorithms';
  if (norm.includes('graph')) return 'Graphs';
  if (norm.includes('dynamic') || norm === 'dp') return 'Dynamic Programming';

  return 'Arrays';
}

const PLATFORMS = ['LeetCode', 'GeeksforGeeks', 'HackerRank', 'CodeChef', 'Codeforces', 'Other'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const STATUSES = ['Completed', 'In Progress'];

export default function DSATrackerPage({ initialOpenAdd = false, initialCategory = 'ALL', dashboardData = null, onScoreChange }) {
  const [activeTab, setActiveTab] = useState('problems'); // 'problems' | 'curriculum'
  const [problems, setProblems] = useState([]);
  const [stats, setStats] = useState({});
  const [curriculum, setCurriculum] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quickLoggingId, setQuickLoggingId] = useState(null);
  const [feedbackMsg, setFeedbackMsg] = useState(null);
  const [savingChoice, setSavingChoice] = useState(false);

  const codingRecommendation = useMemo(() => {
    const recs = dashboardData?.recommendations || dashboardData?.scores?.recommendations || [];
    return recs.find((r) => r.type === 'coding' || r.category?.includes('Coding')) || null;
  }, [dashboardData]);

  const handleHardChoice = async (item, choice) => {
    if (!item || savingChoice) return;
    setSavingChoice(true);
    try {
      await api.saveHardChoice('coding', item, choice);
      if (onScoreChange) await onScoreChange();
      setFeedbackMsg({
        type: 'success',
        text: choice === 'practice_hard'
          ? `Practising optional Hard problems in ${item}.`
          : `Saved preference — advancing past ${item}. You can revisit Hard practice anytime.`,
      });
      if (choice === 'practice_hard') {
        setSelectedCategory(item);
        setActiveTab('curriculum');
        setExpandedCategories((prev) => new Set([...prev, item]));
      }
    } catch (err) {
      setFeedbackMsg({ type: 'error', text: err.message || 'Could not update preference' });
    } finally {
      setSavingChoice(false);
    }
  };

  // Filters & Search
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || 'ALL');
  const [selectedDifficulty, setSelectedDifficulty] = useState('ALL');
  const [selectedPlatform, setSelectedPlatform] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [sortOrder, setSortOrder] = useState('newest');

  // Expanded categories in Curriculum tab
  const [expandedCategories, setExpandedCategories] = useState(() => new Set(['Basic Programming', 'Arrays', 'Strings']));

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProblem, setEditingProblem] = useState(null);
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formDifficulty, setFormDifficulty] = useState('');
  const [formPlatform, setFormPlatform] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formStatus, setFormStatus] = useState('');
  const [formDate, setFormDate] = useState(getLocalDateString());
  const [formErrors, setFormErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  // Searchable Category Dropdown State (Modal)
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState('');
  const categoryMenuRef = useRef(null);

  // Revision Note View Modal
  const [activeNotesView, setActiveNotesView] = useState(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (categoryMenuRef.current && !categoryMenuRef.current.contains(e.target)) {
        setIsCategoryMenuOpen(false);
      }
    };
    if (isCategoryMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isCategoryMenuOpen]);

  const activeCategoryGroups = useMemo(() => {
    if (!curriculum || curriculum.length === 0) return CATEGORY_GROUPS;
    const grouped = new Map();
    curriculum.forEach((topic) => {
      const tierLabel = topic.tier || 'General';
      if (!grouped.has(tierLabel)) grouped.set(tierLabel, []);
      grouped.get(tierLabel).push(topic.category);
    });
    return Array.from(grouped.entries()).map(([label, items]) => ({ label, items }));
  }, [curriculum]);

  const activeCategories = useMemo(
    () => activeCategoryGroups.flatMap((g) => g.items),
    [activeCategoryGroups]
  );

  const dynamicExactLookup = useMemo(
    () => new Map(activeCategories.map((c) => [c.toLowerCase(), c])),
    [activeCategories]
  );

  const filteredCategoryGroups = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    return activeCategoryGroups
      .map((group) => ({
        label: group.label,
        items: q ? group.items.filter((item) => item.toLowerCase().includes(q)) : group.items,
      }))
      .filter((g) => g.items.length > 0);
  }, [categorySearch, activeCategoryGroups]);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.getDsa();
      setProblems(res.problems || []);
      setStats(res.stats || {});
      setCurriculum(res.curriculum || []);
      if (onScoreChange) onScoreChange();
    } catch (err) {
      console.error('Failed to load DSA data', err);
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

  useEffect(() => {
    if (initialCategory && initialCategory !== 'ALL') {
      const canonical = toCanonicalCategory(initialCategory, dynamicExactLookup);
      setSelectedCategory(canonical);
      setActiveTab('curriculum');
      setExpandedCategories((prev) => new Set([...prev, canonical]));
    }
  }, [initialCategory, dynamicExactLookup]);

  const toggleCategoryExpand = (cat) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  const openAddModal = (presetCategory = null, presetProblem = null) => {
    const targetCat = presetCategory && presetCategory !== 'ALL'
      ? toCanonicalCategory(presetCategory, dynamicExactLookup)
      : '';
    setEditingProblem(null);
    setFormName(presetProblem?.name || '');
    setFormCategory(targetCat);
    setFormDifficulty(presetProblem?.difficulty || '');
    setFormPlatform(presetProblem?.platform || '');
    setFormNotes('');
    setFormStatus('');
    setFormDate(getLocalDateString());
    setFormErrors({});
    setServerError('');
    setIsCategoryMenuOpen(false);
    setCategorySearch('');
    setIsModalOpen(true);
  };

  const openEditModal = (problem) => {
    setEditingProblem(problem);
    setFormName(problem.name || problem.title || '');
    setFormCategory(toCanonicalCategory(problem.category || 'Arrays', dynamicExactLookup));
    setFormDifficulty(problem.difficulty || 'Medium');
    setFormPlatform(problem.platform || 'LeetCode');
    setFormNotes(problem.notes || '');
    setFormStatus(problem.status || 'Completed');
    setFormDate(problem.datePracticed || getLocalDateString());
    setFormErrors({});
    setServerError('');
    setIsCategoryMenuOpen(false);
    setCategorySearch('');
    setIsModalOpen(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!formName.trim()) errors.name = 'Problem Name is required.';
    if (!formCategory.trim()) errors.category = 'Category is required.';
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
        name: formName.trim(),
        category: formCategory.trim(),
        difficulty: formDifficulty.trim(),
        platform: formPlatform.trim(),
        notes: formNotes,
        status: formStatus.trim(),
        datePracticed: formDate.trim(),
      };
      if (editingProblem) {
        await api.updateDsaProblem({ id: editingProblem.id, ...payload });
        setFeedbackMsg({ type: 'success', text: `Problem '${payload.name}' successfully updated under ${payload.category}.` });
      } else {
        await api.addDsaProblem(payload);
        setFeedbackMsg({ type: 'success', text: `Problem '${payload.name}' successfully completed and saved under ${payload.category}.` });
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err) {
      const errMsg = err.message || 'Error saving problem. Please check all required fields.';
      setServerError(errMsg);
      setFeedbackMsg({ type: 'error', text: errMsg });
    } finally {
      setSaving(false);
    }
  };

  const handleQuickMarkSolved = async (curatedProb) => {
    if (!curatedProb || quickLoggingId) return;
    setQuickLoggingId(curatedProb.id);
    try {
      await api.addDsaProblem({
        name: curatedProb.name,
        category: curatedProb.category,
        difficulty: curatedProb.difficulty || 'Medium',
        platform: curatedProb.platform || 'LeetCode',
        notes: '',
        status: 'Completed',
        datePracticed: getLocalDateString(),
      });
      setFeedbackMsg({ type: 'success', text: `Problem '${curatedProb.name}' successfully completed and saved under ${curatedProb.category}.` });
      await loadData();
    } catch (err) {
      setFeedbackMsg({ type: 'error', text: err.message || 'Error logging curriculum problem' });
    } finally {
      setQuickLoggingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this problem from your tracking log?')) return;
    try {
      await api.deleteDsaProblem(id);
      setFeedbackMsg({ type: 'success', text: 'Problem entry deleted.' });
      await loadData();
    } catch (err) {
      setFeedbackMsg({ type: 'error', text: err.message || 'Error deleting problem' });
    }
  };

  const topicBreakdown = useMemo(() => {
    const map = {};
    activeCategories.forEach((cat) => {
      map[cat] = { total: 0, easy: 0, medium: 0, hard: 0 };
    });

    problems.forEach((p) => {
      if ((p.status || 'Completed') !== 'Completed') return;
      const cat = toCanonicalCategory(p.category || 'Arrays', dynamicExactLookup);
      if (!map[cat]) {
        map[cat] = { total: 0, easy: 0, medium: 0, hard: 0 };
      }
      map[cat].total += 1;
      const diff = (p.difficulty || '').toLowerCase();
      if (diff === 'easy') map[cat].easy += 1;
      else if (diff === 'medium') map[cat].medium += 1;
      else if (diff === 'hard') map[cat].hard += 1;
    });

    return map;
  }, [problems, activeCategories, dynamicExactLookup]);

  const filteredProblems = useMemo(() => {
    return problems
      .filter((p) => {
        const q = search.toLowerCase();
        const titleMatch = (p.name || p.title || '').toLowerCase().includes(q);
        const notesMatch = (p.notes || '').toLowerCase().includes(q);
        const matchesSearch = titleMatch || notesMatch;
        const matchesCat = selectedCategory === 'ALL' || toCanonicalCategory(p.category, dynamicExactLookup) === selectedCategory;
        const matchesDiff = selectedDifficulty === 'ALL' || p.difficulty === selectedDifficulty;
        const matchesPlat = selectedPlatform === 'ALL' || p.platform === selectedPlatform;
        const matchesStat = selectedStatus === 'ALL' || (p.status || 'Completed') === selectedStatus;
        return matchesSearch && matchesCat && matchesDiff && matchesPlat && matchesStat;
      })
      .sort((a, b) => {
        const dateA = a.datePracticed || a.solvedAt || '';
        const dateB = b.datePracticed || b.solvedAt || '';
        return sortOrder === 'newest'
          ? String(dateB).localeCompare(String(dateA))
          : String(dateA).localeCompare(String(dateB));
      });
  }, [problems, search, selectedCategory, selectedDifficulty, selectedPlatform, selectedStatus, sortOrder, dynamicExactLookup]);

  const totalCategoriesCount = stats.totalCategories ?? activeCategories.length;
  const completedProblemsOnly = problems.filter((p) => (p.status || 'Completed') === 'Completed');
  const totalEasy = completedProblemsOnly.filter((p) => p.difficulty === 'Easy').length;
  const totalMed = completedProblemsOnly.filter((p) => p.difficulty === 'Medium').length;
  const totalHard = completedProblemsOnly.filter((p) => p.difficulty === 'Hard').length;
  const categoriesCovered = Object.values(topicBreakdown).filter((b) => b.total > 0).length;

  const filteredCurriculum = useMemo(() => {
    return curriculum.filter((topic) => {
      const matchesCat = selectedCategory === 'ALL' || topic.category === selectedCategory;
      if (!matchesCat) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      if (topic.category.toLowerCase().includes(q) || (topic.description || '').toLowerCase().includes(q)) {
        return true;
      }
      return (topic.problems || []).some((p) => p.name.toLowerCase().includes(q));
    });
  }, [curriculum, selectedCategory, search]);

  const curriculumTopicsPracticed = curriculum.filter((t) => t.practiced).length;

  return (
    <div className="space-y-7 pb-14 max-w-7xl mx-auto">
      <ToastBanner notification={feedbackMsg} onDismiss={() => setFeedbackMsg(null)} />

      {/* Header Banner */}
      <section className="bg-[#1C2927] border border-[#344540] rounded-xl p-6 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 border-b border-[#344540]">
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#16211F] border border-[#344540] flex items-center justify-center text-[#5EEAD4] font-bold">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#E5F5F1]">
                DSA &amp; Coding Tracker
              </h1>
              <p className="text-xs text-[#A7B8B3] mt-0.5">
                Standardized {totalCategoriesCount}-category placement curriculum &bull; Target per category: Easy 3 &amp; Medium 3 compulsory (Hard 2 optional).
              </p>
            </div>
          </div>

          <button
            onClick={() => openAddModal()}
            className="flex items-center space-x-1.5 px-4 py-2.5 bg-[#0F9F8F] hover:bg-[#0D887B] text-[#E5F5F1] text-xs font-semibold rounded-lg transition-colors cursor-pointer self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Solved Problem</span>
          </button>
        </div>

        {/* Aggregate Numbers Strip — 3-Dimension Balanced DSA Readiness */}
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#344540] pt-5 text-center">
          <div className="py-2 lg:px-4">
            <span className="text-[11px] font-medium text-[#5EEAD4] block">DSA Readiness Score</span>
            <span className="text-2xl font-bold text-[#5EEAD4] font-mono mt-0.5 block">{stats.finalDsaScore ?? stats.dsaScore ?? 0}%</span>
            <span className="text-[11px] text-[#A7B8B3] block mt-0.5">3-Dimension Composite</span>
          </div>

          <div className="py-2 lg:px-4">
            <span className="text-[11px] font-medium text-[#A7B8B3] block">Category Coverage (35%)</span>
            <span className="text-xl font-bold text-[#E5F5F1] font-mono mt-0.5 block">{stats.topicCoverageScore ?? 0}%</span>
            <span className="text-[11px] text-[#A7B8B3] block mt-0.5">{stats.categoriesCoveredCount ?? categoriesCovered} / {totalCategoriesCount} Categories Practiced</span>
          </div>

          <div className="py-2 lg:px-4">
            <span className="text-[11px] font-medium text-[#A7B8B3] block">Difficulty Balance (35%)</span>
            <span className="text-xl font-bold text-[#E5F5F1] font-mono mt-0.5 block">{stats.difficultyBalanceScore ?? 0}%</span>
            <div className="text-[11px] text-[#A7B8B3] mt-0.5 font-mono">
              <span className="text-[#22C55E] font-semibold">{stats.easyCount ?? totalEasy}E</span>
              {' / '}
              <span className="text-[#F59E0B] font-semibold">{stats.mediumCount ?? totalMed}M</span>
              {' / '}
              <span className="text-[#EF4444] font-semibold">{stats.hardCount ?? totalHard}H</span>
              <span className="ml-1 text-[10px] text-[#A7B8B3]">(25/50/25%)</span>
            </div>
          </div>

          <div className="py-2 lg:px-4">
            <span className="text-[11px] font-medium text-[#A7B8B3] block">Practice Volume (30%)</span>
            <span className="text-xl font-bold text-[#E5F5F1] font-mono mt-0.5 block">{stats.problemVolumeScore ?? 0}%</span>
            <span className="text-[11px] text-[#A7B8B3] block mt-0.5">{stats.uniqueSolved ?? problems.length} / {stats.targetBenchmark ?? 60} Target Benchmark</span>
          </div>
        </div>

        {/* Formula Summary */}
        <div className="mt-5 pt-4 border-t border-[#344540] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#A7B8B3]">
          <span className="font-mono text-[11px]">
            <strong className="text-[#E5F5F1]">Formula:</strong> {stats.formula || 'DSA Score = (Category Coverage × 0.35) + (Difficulty Balance × 0.35) + (Problem Volume × 0.30)'}
          </span>
          <span className="text-[11px] font-mono whitespace-nowrap">
            {stats.categoriesCoveredCount ?? categoriesCovered}/{totalCategoriesCount} Categories &bull; Benchmark: {stats.targetBenchmark ?? 60} Problems
          </span>
        </div>
      </section>

      {/* Optional Hard Decision & Revisit Prompt */}
      {codingRecommendation && (
        codingRecommendation.needsHardDecision ||
        codingRecommendation.practicingOptionalHard ||
        (codingRecommendation.optionalHardAvailableItems && codingRecommendation.optionalHardAvailableItems.length > 0)
      ) && (
        <section className="bg-[#1C2927] border border-[#344540] rounded-xl p-5">
          <HardPracticePrompt
            scope="coding"
            recommendation={codingRecommendation}
            savingChoice={savingChoice}
            onSelectChoice={handleHardChoice}
            onFocusItem={(cat) => {
              setSelectedCategory(cat);
              setActiveTab('curriculum');
              setExpandedCategories((prev) => new Set([...prev, cat]));
            }}
          />
        </section>
      )}

      {/* SECTION: 32-CATEGORY OVERVIEW MATRIX */}
      <section className="bg-[#1C2927] border border-[#344540] rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#344540]">
          <div>
            <h2 className="text-sm font-bold text-[#E5F5F1]">
              DSA Curriculum Breakdown ({totalCategoriesCount} Categories)
            </h2>
            <p className="text-xs text-[#A7B8B3] mt-0.5">
              Core completion requires <strong className="text-[#22C55E]">Easy 3/3</strong> &amp; <strong className="text-[#F59E0B]">Medium 3/3</strong>. <strong className="text-[#EF4444]">Hard 2/2</strong> is optional. Click any category to filter.
            </p>
          </div>

          {selectedCategory !== 'ALL' && (
            <button
              onClick={() => setSelectedCategory('ALL')}
              className="text-xs text-[#5EEAD4] hover:text-[#E5F5F1] font-medium cursor-pointer"
            >
              Clear filter (Show All)
            </button>
          )}
        </div>

        {/* 4 Grouped Category Grids */}
        <div className="space-y-5">
          {activeCategoryGroups.map((group) => (
            <div key={group.label} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-[#5EEAD4]">
                  {group.label} ({group.items.length})
                </h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5">
                {group.items.map((cat) => {
                  const data = topicBreakdown[cat] || { total: 0, easy: 0, medium: 0, hard: 0 };
                  const isSelected = selectedCategory === cat;
                  const isCoreDone = data.easy >= 3 && data.medium >= 3;

                  return (
                    <div
                      key={cat}
                      onClick={() => {
                        const next = isSelected ? 'ALL' : cat;
                        setSelectedCategory(next);
                        if (next !== 'ALL') {
                          setExpandedCategories((prev) => new Set([...prev, next]));
                        }
                      }}
                      className={`p-3 rounded-lg border transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? 'bg-[#243532] border-[#0F9F8F]'
                          : isCoreDone
                          ? 'bg-[#16211F] border-[#5EEAD4]/40 hover:border-[#5EEAD4]/70'
                          : 'bg-[#16211F] border-[#344540] hover:border-[#0F9F8F]/60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className={`text-xs font-semibold leading-snug ${isSelected ? 'text-[#5EEAD4]' : 'text-[#E5F5F1]'}`} title={cat}>
                          {cat}
                        </span>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          {isCoreDone && <CheckCircle2 className="w-3.5 h-3.5 text-[#5EEAD4]" title="Core Complete (Easy 3/3 & Medium 3/3)" />}
                          <span className="text-xs font-mono font-bold text-[#E5F5F1]">
                            {data.total}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-mono pt-1.5 border-t border-[#344540]/80">
                        <span className="text-[#22C55E] font-semibold">E:{data.easy}/3</span>
                        <span className="text-[#F59E0B] font-semibold">M:{data.medium}/3</span>
                        <span className="text-[#EF4444] font-semibold">H:{data.hard}/2</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TAB SWITCHER & TOOLBAR */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#344540]">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveTab('problems')}
              className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center space-x-2 cursor-pointer ${
                activeTab === 'problems'
                  ? 'border-[#0F9F8F] text-[#5EEAD4]'
                  : 'border-transparent text-[#A7B8B3] hover:text-[#E5F5F1]'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Problem Log ({filteredProblems.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('curriculum')}
              className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center space-x-2 cursor-pointer ${
                activeTab === 'curriculum'
                  ? 'border-[#0F9F8F] text-[#5EEAD4]'
                  : 'border-transparent text-[#A7B8B3] hover:text-[#E5F5F1]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Curriculum &amp; Trackable Problems ({curriculumTopicsPracticed}/{curriculum.length || totalCategoriesCount} Categories Practiced)</span>
            </button>
          </div>
        </div>

        {/* Filters Toolbar */}
        <div className="bg-[#1C2927] border border-[#344540] rounded-xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#A7B8B3] absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={activeTab === 'curriculum' ? 'Search categories or practice problems...' : 'Search problem name or notes...'}
              className="w-full pl-9 pr-3.5 py-2 text-xs bg-[#16211F] border border-[#344540] rounded-lg text-[#E5F5F1] placeholder-[#A7B8B3]/60 focus:outline-none focus:border-[#0F9F8F] transition-all"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 bg-[#16211F] border border-[#344540] rounded-lg text-[#E5F5F1] focus:outline-none focus:border-[#0F9F8F]"
            >
              <option value="ALL">All Categories ({totalCategoriesCount})</option>
              {activeCategoryGroups.map((group) => (
                <optgroup key={group.label} label={group.label}>
                  {group.items.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </optgroup>
              ))}
            </select>

            {activeTab === 'problems' && (
              <>
                <select
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value)}
                  className="px-3 py-2 bg-[#16211F] border border-[#344540] rounded-lg text-[#E5F5F1] focus:outline-none focus:border-[#0F9F8F]"
                >
                  <option value="ALL">All Difficulties</option>
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>

                <select
                  value={selectedPlatform}
                  onChange={(e) => setSelectedPlatform(e.target.value)}
                  className="px-3 py-2 bg-[#16211F] border border-[#344540] rounded-lg text-[#E5F5F1] focus:outline-none focus:border-[#0F9F8F]"
                >
                  <option value="ALL">All Platforms</option>
                  {PLATFORMS.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>

                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="px-3 py-2 bg-[#16211F] border border-[#344540] rounded-lg text-[#E5F5F1] focus:outline-none focus:border-[#0F9F8F]"
                >
                  <option value="ALL">All Status</option>
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>

                <button
                  onClick={() => setSortOrder(sortOrder === 'newest' ? 'oldest' : 'newest')}
                  className="flex items-center space-x-1 px-3 py-2 bg-[#16211F] border border-[#344540] hover:border-[#0F9F8F] rounded-lg text-[#A7B8B3] hover:text-[#E5F5F1] transition-colors cursor-pointer"
                >
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  <span>{sortOrder === 'newest' ? 'Newest' : 'Oldest'}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* TAB 1: PROBLEM LOG TABLE */}
        {activeTab === 'problems' && (
          <div className="bg-[#1C2927] border border-[#344540] rounded-xl overflow-hidden">
            {filteredProblems.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#344540] bg-[#16211F] text-[10px] font-bold text-[#A7B8B3] uppercase tracking-wider">
                      <th className="py-3 px-4">Problem Name</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Difficulty</th>
                      <th className="py-3 px-4">Platform</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Date Solved</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#344540]">
                    {filteredProblems.map((prob) => {
                      const diffStyle = getDifficultyStyle(prob.difficulty);
                      return (
                        <tr key={prob.id} className="hover:bg-[#243532]/50 transition-colors">
                          <td className="py-3 px-4 max-w-xs font-semibold text-[#E5F5F1]">
                            {prob.name || prob.title}
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-medium text-[#A7B8B3] bg-[#16211F] px-2 py-0.5 rounded border border-[#344540]">
                              {toCanonicalCategory(prob.category, dynamicExactLookup)}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded border ${diffStyle.badge}`}>
                              {prob.difficulty}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-[#A7B8B3] font-mono text-[11px]">
                            {prob.platform || 'LeetCode'}
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#16211F] text-[#E5F5F1] border border-[#344540]">
                              {prob.status || 'Completed'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-[#A7B8B3] font-mono text-[11px]">
                            {prob.datePracticed || '—'}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end space-x-1">
                              {prob.notes && (
                                <button
                                  onClick={() => setActiveNotesView(prob)}
                                  className="p-1 text-[#A7B8B3] hover:text-[#5EEAD4] rounded cursor-pointer"
                                  title="View Notes"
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
                <Code2 className="w-8 h-8 text-[#A7B8B3]/60 mx-auto mb-3" />
                <p className="font-semibold text-[#E5F5F1] text-sm">No problem entries found</p>
                <p className="mt-1">
                  {search || selectedCategory !== 'ALL'
                    ? 'Try modifying your search or clearing active filters.'
                    : 'Click "+ Add Solved Problem" above or explore the Curriculum & Trackable Problems tab.'}
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: 32-CATEGORY CURRICULUM & TRACKABLE PROBLEMS */}
        {activeTab === 'curriculum' && (
          <div className="space-y-3">
            {filteredCurriculum.map((topic) => {
              const forceOpen = selectedCategory !== 'ALL' || search.trim().length > 0;
              const isCatExpanded = forceOpen || expandedCategories.has(topic.category);
              const problemsList = topic.problems || [];
              const catCoreDone = (topic.easyCompleted || 0) >= 3 && (topic.mediumCompleted || 0) >= 3;

              return (
                <div
                  key={topic.category}
                  className="bg-[#1C2927] border border-[#344540] rounded-xl overflow-hidden transition-colors"
                >
                  {/* Collapsible Main Category Header */}
                  <div
                    onClick={() => toggleCategoryExpand(topic.category)}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-[#243532]/60 transition-colors"
                  >
                    <div className="flex items-start space-x-3">
                      <div className="mt-0.5 text-[#A7B8B3]">
                        {isCatExpanded ? <ChevronDown className="w-4 h-4 text-[#5EEAD4]" /> : <ChevronRight className="w-4 h-4" />}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#16211F] border border-[#344540] text-[#5EEAD4]">
                            #{topic.order}
                          </span>
                          <h3 className="text-sm sm:text-base font-bold text-[#E5F5F1]">{topic.category}</h3>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#16211F] border border-[#344540] text-[#A7B8B3]">
                            {topic.tier}
                          </span>
                          {catCoreDone && (
                            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-[#0F9F8F]/15 text-[#5EEAD4] border border-[#5EEAD4]/35">
                              Core Complete
                            </span>
                          )}
                          <span className="text-[11px] font-mono text-[#A7B8B3]">
                            {topic.totalCompleted} solved (
                            <span className="text-[#22C55E]">Easy {topic.easyCompleted}/3</span>
                            {' • '}
                            <span className="text-[#F59E0B]">Med {topic.mediumCompleted}/3</span>
                            {' • '}
                            <span className="text-[#EF4444]">Hard {topic.hardCompleted}/2 Opt</span>)
                          </span>
                          <span className="text-[10px] font-mono text-[#A7B8B3]/70">
                            {problemsList.length} available
                          </span>
                        </div>
                        <p className="text-xs text-[#A7B8B3] mt-1">{topic.description}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openAddModal(topic.category);
                      }}
                      className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#16211F] hover:bg-[#0F9F8F] border border-[#344540] hover:border-[#0F9F8F] text-[11px] font-semibold text-[#5EEAD4] hover:text-[#E5F5F1] transition-colors cursor-pointer self-start sm:self-auto flex-shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Log Custom</span>
                    </button>
                  </div>

                  {/* Expanded Curated Trackable Problems inside Main Category */}
                  {isCatExpanded && (
                    <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-[#344540] grid grid-cols-1 md:grid-cols-2 gap-2.5 bg-[#111817]/60">
                      {problemsList.map((cp) => {
                        const cpStyle = getDifficultyStyle(cp.difficulty);
                        return (
                          <div
                            key={cp.id}
                            className={`p-3 rounded-lg border flex items-center justify-between gap-2.5 text-xs ${
                              cp.isCompleted
                                ? 'bg-[#1C2927]/75 border-[#0F9F8F]/40'
                                : 'bg-[#16211F] border-[#344540]'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className={`font-medium ${cp.isCompleted ? 'text-[#A7B8B3] line-through' : 'text-[#E5F5F1]'}`}>
                                  {cp.name}
                                </span>
                                <span className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded border ${cpStyle.badge}`}>
                                  {cp.difficulty}
                                </span>
                                {cp.optional && (
                                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#1C2927] text-[#A7B8B3] border border-[#344540]">
                                    Optional
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex-shrink-0">
                              {cp.isCompleted ? (
                                <span className="inline-flex items-center space-x-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-[#0F9F8F]/15 text-[#5EEAD4] border border-[#0F9F8F]/35">
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>Solved</span>
                                </span>
                              ) : (
                                <button
                                  onClick={() => handleQuickMarkSolved(cp)}
                                  disabled={quickLoggingId === cp.id}
                                  className="px-2.5 py-1 rounded bg-[#0F9F8F]/15 hover:bg-[#0F9F8F] text-[#5EEAD4] hover:text-[#E5F5F1] border border-[#0F9F8F]/40 text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50"
                                >
                                  {quickLoggingId === cp.id ? 'Logging...' : 'Mark Solved'}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Add / Edit Problem Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              if (isCategoryMenuOpen) setIsCategoryMenuOpen(false);
              else setIsModalOpen(false);
            }
          }}
        >
          <div className="bg-[#1C2927] rounded-xl shadow-2xl border border-[#344540] w-full max-w-lg max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#344540] flex-shrink-0">
              <div className="flex items-center space-x-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#16211F] border border-[#344540] text-[#5EEAD4] flex items-center justify-center font-bold">
                  <Code2 className="w-3.5 h-3.5" />
                </div>
                <h3 className="font-bold text-[#E5F5F1] text-sm">
                  {editingProblem ? 'Edit DSA Problem' : 'Log Solved Problem'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-[#A7B8B3] hover:text-[#E5F5F1] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form noValidate onSubmit={handleSave} className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
              {serverError && (
                <div className="p-3 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/35 text-xs text-[#EF4444] flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{serverError}</span>
                </div>
              )}

              {/* 1. Problem Name (Required) */}
              <div>
                <label className="block text-xs font-semibold text-[#E5F5F1] mb-1.5">
                  Problem Name <span className="text-[#5EEAD4]">*</span>
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={formName}
                  onChange={(e) => {
                    setFormName(e.target.value);
                    if (formErrors.name) setFormErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  placeholder="e.g. Two Sum, Reverse Linked List, Binary Search"
                  className={`w-full px-3.5 py-2 text-xs bg-[#16211F] border rounded-lg text-[#E5F5F1] placeholder-[#A7B8B3]/60 focus:outline-none transition-all ${
                    formErrors.name ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                  }`}
                />
                {formErrors.name && <p className="text-[11px] text-[#EF4444] mt-1">{formErrors.name}</p>}
              </div>

              {/* 2. Category (Required) & 3. Difficulty (Required) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative" ref={categoryMenuRef}>
                  <label className="block text-xs font-semibold text-[#E5F5F1] mb-1.5">
                    Category <span className="text-[#5EEAD4]">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCategoryMenuOpen((prev) => !prev);
                      setCategorySearch('');
                    }}
                    className={`w-full px-3 py-2 text-xs bg-[#16211F] border rounded-lg flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                      formCategory ? 'text-[#E5F5F1]' : 'text-[#A7B8B3]'
                    } ${
                      formErrors.category ? 'border-[#EF4444]' : 'border-[#344540] hover:border-[#0F9F8F] focus:border-[#0F9F8F]'
                    }`}
                    aria-expanded={isCategoryMenuOpen}
                  >
                    <span className="truncate">{formCategory || 'Select Category'}</span>
                    <ChevronDown className={`w-3.5 h-3.5 text-[#A7B8B3] flex-shrink-0 transition-transform ${isCategoryMenuOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {formErrors.category && <p className="text-[11px] text-[#EF4444] mt-1">{formErrors.category}</p>}

                  {isCategoryMenuOpen && (
                    <div className="absolute left-0 top-full mt-1.5 w-full sm:w-72 z-50 rounded-lg bg-[#16211F] border border-[#344540] shadow-xl overflow-hidden">
                      <div className="p-2 border-b border-[#344540] bg-[#1C2927]">
                        <div className="relative">
                          <Search className="w-3.5 h-3.5 text-[#A7B8B3] absolute left-2.5 top-2 pointer-events-none" />
                          <input
                            type="text"
                            autoFocus
                            value={categorySearch}
                            onChange={(e) => setCategorySearch(e.target.value)}
                            placeholder="Search 32 categories..."
                            className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-[#111817] border border-[#344540] rounded-md text-[#E5F5F1] placeholder-[#A7B8B3]/60 focus:outline-none focus:border-[#0F9F8F]"
                          />
                        </div>
                      </div>

                      <div className="max-h-52 overflow-y-auto p-1.5 space-y-2">
                        {filteredCategoryGroups.length > 0 ? (
                          filteredCategoryGroups.map((group) => (
                            <div key={group.label}>
                              <div className="px-2 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-[#5EEAD4]">
                                {group.label}
                              </div>
                              <div className="space-y-0.5">
                                {group.items.map((item) => {
                                  const selected = formCategory === item;
                                  return (
                                    <button
                                      key={item}
                                      type="button"
                                      onClick={() => {
                                        setFormCategory(item);
                                        if (formErrors.category) setFormErrors((prev) => ({ ...prev, category: '' }));
                                        setIsCategoryMenuOpen(false);
                                        setCategorySearch('');
                                      }}
                                      className={`w-full px-2.5 py-1.5 rounded-md text-xs flex items-center justify-between text-left transition-colors cursor-pointer ${
                                        selected
                                          ? 'bg-[#0F9F8F]/20 text-[#5EEAD4] font-semibold'
                                          : 'text-[#E5F5F1] hover:bg-[#1C2927]'
                                      }`}
                                    >
                                      <span className="truncate">{item}</span>
                                      {selected && <Check className="w-3.5 h-3.5 text-[#5EEAD4] flex-shrink-0" />}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="py-4 text-center text-xs text-[#A7B8B3]">
                            No categories match "{categorySearch}"
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#E5F5F1] mb-1.5">
                    Difficulty <span className="text-[#5EEAD4]">*</span>
                  </label>
                  <select
                    required
                    value={formDifficulty}
                    onChange={(e) => {
                      setFormDifficulty(e.target.value);
                      if (formErrors.difficulty) setFormErrors((prev) => ({ ...prev, difficulty: '' }));
                    }}
                    className={`w-full px-3 py-2 text-xs bg-[#16211F] border rounded-lg focus:outline-none ${
                      formDifficulty ? `${getDifficultyStyle(formDifficulty).text} font-semibold` : 'text-[#A7B8B3]'
                    } ${
                      formErrors.difficulty ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                    }`}
                  >
                    <option value="" disabled hidden>Select Difficulty</option>
                    {DIFFICULTIES.map((d) => (
                      <option key={d} value={d} className="text-[#E5F5F1] bg-[#16211F] font-normal">{d}</option>
                    ))}
                  </select>
                  {formErrors.difficulty && <p className="text-[11px] text-[#EF4444] mt-1">{formErrors.difficulty}</p>}
                </div>
              </div>

              {/* 4. Platform (Required), 5. Status (Required), 6. Date Solved (Required) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#E5F5F1] mb-1.5">
                    Platform <span className="text-[#5EEAD4]">*</span>
                  </label>
                  <select
                    required
                    value={formPlatform}
                    onChange={(e) => {
                      setFormPlatform(e.target.value);
                      if (formErrors.platform) setFormErrors((prev) => ({ ...prev, platform: '' }));
                    }}
                    className={`w-full px-3 py-2 text-xs bg-[#16211F] border rounded-lg focus:outline-none ${
                      formPlatform ? 'text-[#E5F5F1]' : 'text-[#A7B8B3]'
                    } ${
                      formErrors.platform ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                    }`}
                  >
                    <option value="" disabled hidden>Select Platform</option>
                    {PLATFORMS.map((p) => (
                      <option key={p} value={p} className="text-[#E5F5F1] bg-[#16211F]">{p}</option>
                    ))}
                  </select>
                  {formErrors.platform && <p className="text-[11px] text-[#EF4444] mt-1">{formErrors.platform}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#E5F5F1] mb-1.5">
                    Status <span className="text-[#5EEAD4]">*</span>
                  </label>
                  <select
                    required
                    value={formStatus}
                    onChange={(e) => {
                      setFormStatus(e.target.value);
                      if (formErrors.status) setFormErrors((prev) => ({ ...prev, status: '' }));
                    }}
                    className={`w-full px-3 py-2 text-xs bg-[#16211F] border rounded-lg focus:outline-none ${
                      formStatus ? 'text-[#E5F5F1]' : 'text-[#A7B8B3]'
                    } ${
                      formErrors.status ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                    }`}
                  >
                    <option value="" disabled hidden>Select Status</option>
                    {STATUSES.map((s) => (
                      <option key={s} value={s} className="text-[#E5F5F1] bg-[#16211F]">{s}</option>
                    ))}
                  </select>
                  {formErrors.status && <p className="text-[11px] text-[#EF4444] mt-1">{formErrors.status}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#E5F5F1] mb-1.5">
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
                    className={`w-full px-3 py-2 text-xs bg-[#16211F] border rounded-lg text-[#E5F5F1] focus:outline-none ${
                      formErrors.date ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                    }`}
                  />
                  {formErrors.date && <p className="text-[11px] text-[#EF4444] mt-1">{formErrors.date}</p>}
                </div>
              </div>

              {/* 7. Notes (Optional) */}
              <div>
                <label className="block text-xs font-semibold text-[#E5F5F1] mb-1.5">
                  Notes <span className="text-[#A7B8B3] font-normal">(Optional)</span>
                </label>
                <textarea
                  rows={3}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Optional time/space complexity notes or key insights..."
                  className="w-full px-3.5 py-2 text-xs bg-[#16211F] border border-[#344540] rounded-lg text-[#E5F5F1] placeholder-[#A7B8B3]/60 focus:outline-none focus:border-[#0F9F8F] font-mono transition-all"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#A7B8B3] hover:text-[#E5F5F1] rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-xs font-semibold text-[#E5F5F1] bg-[#0F9F8F] hover:bg-[#0D887B] rounded-lg transition-all disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saving...' : editingProblem ? 'Save Changes' : 'Complete & Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Revision Notes Modal */}
      {activeNotesView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div
            className="bg-[#1C2927] rounded-xl shadow-2xl border border-[#344540] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            onKeyDown={(e) => { if (e.key === 'Escape') setActiveNotesView(null); }}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#344540]">
              <div className="flex items-center space-x-2">
                <BookOpen className="w-4 h-4 text-[#5EEAD4]" />
                <h3 className="font-bold text-[#E5F5F1] text-sm">Problem Notes</h3>
              </div>
              <button
                onClick={() => setActiveNotesView(null)}
                className="p-1 rounded-lg text-[#A7B8B3] hover:text-[#E5F5F1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6">
              <h4 className="text-xs font-bold text-[#E5F5F1] mb-1">{activeNotesView.name || activeNotesView.title}</h4>
              <span className="text-[10px] text-[#A7B8B3] font-mono block mb-3">
                {toCanonicalCategory(activeNotesView.category, dynamicExactLookup)} &bull;{' '}
                <span className={getDifficultyStyle(activeNotesView.difficulty).text}>{activeNotesView.difficulty}</span>
              </span>
              <div className="p-3 bg-[#16211F] rounded-lg border border-[#344540] text-xs text-[#E5F5F1] font-mono whitespace-pre-wrap leading-relaxed">
                {activeNotesView.notes}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
