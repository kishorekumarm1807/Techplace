import React from 'react';
import {
  Target,
  Code2,
  BookOpen,
  Calculator,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  BarChart3
} from 'lucide-react';

export default function ReadinessPage({ data, onNavigate }) {
  const scores = data?.scores || {};
  const overall = scores?.overallReadiness ?? 0;
  const dsaScore = scores?.dsaScore ?? 0;
  const coreCsScore = scores?.coreCsScore ?? 0;
  const aptitudeScore = scores?.aptitudeScore ?? 0;

  const quantScore = scores?.quantScore ?? scores?.aptitudeStats?.quantScore ?? 0;
  const logicalScore = scores?.logicalScore ?? scores?.aptitudeStats?.logicalScore ?? 0;
  const verbalScore = scores?.verbalScore ?? scores?.aptitudeStats?.verbalScore ?? 0;

  const dsaStats = scores?.dsaStats || {};
  const coreStats = scores?.coreStats || {};
  const aptStats = scores?.aptitudeStats || {};
  const quantStats = aptStats.quantStats || {};
  const logicalStats = aptStats.logicalStats || {};
  const verbalStats = aptStats.verbalStats || {};

  const coveredTopicsList = dsaStats.topicsCovered || [];
  const notCoveredTopicsList = dsaStats.topicsNotCovered || [];

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      {/* Top Banner Card */}
      <div className="bg-[#1C2927] rounded-xl p-6 sm:p-7 border border-[#344540]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#344540]">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-[#16211F] text-[#5EEAD4] border border-[#344540] flex items-center justify-center font-bold">
              <Target className="w-5 h-5 text-[#5EEAD4]" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-semibold text-[#5EEAD4] tracking-wider uppercase">ANALYTICS DOSSIER</span>
              <h1 className="text-xl font-bold tracking-tight text-[#E5F5F1]">Placement Readiness Index</h1>
              <p className="text-xs text-[#A7B8B3] mt-0.5">
                Deterministic, 3-pillar evaluation calibrated for college campus and off-campus tech placements.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3 px-4 py-2.5 rounded-lg bg-[#16211F] border border-[#0F9F8F]/50">
            <span className="text-xs font-mono text-[#A7B8B3] uppercase tracking-wider">Composite Index:</span>
            <span className="text-2xl font-bold font-mono text-[#5EEAD4]">{overall}%</span>
          </div>
        </div>

        {/* Scoring Formula Display */}
        <div className="mt-5 p-4 rounded-lg bg-[#16211F] border border-[#344540] text-xs text-[#E5F5F1]">
          <div className="font-bold text-[#5EEAD4] mb-1.5 flex items-center space-x-1.5 font-mono text-xs">
            <ShieldCheck className="w-4 h-4 text-[#5EEAD4]" />
            <span>Deterministic Scoring Formula:</span>
          </div>
          <div className="font-mono text-xs sm:text-sm text-[#E5F5F1] font-bold my-1 bg-[#111817] p-3 rounded-lg border border-[#344540] overflow-x-auto">
            Readiness Score = (0.40 &times; DSA Score) + (0.35 &times; Core CS Score) + (0.25 &times; Aptitude Score)
          </div>
          <p className="text-[11px] text-[#A7B8B3] mt-1.5 leading-relaxed">
            Normalized to a strict 0–100 scale. Core CS combines syllabus mastery (70%) with verified Core CS quiz accuracy (30%), and Aptitude blends 3-track practice with Aptitude quiz accuracy (15%).
          </p>
        </div>
      </div>

      {/* 3 Pillars In-Depth Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* DSA Pillar */}
        <div className="bg-[#1C2927] rounded-xl p-5 sm:p-6 border border-[#344540] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-[#16211F] text-[#5EEAD4] border border-[#344540] flex items-center justify-center font-bold">
                  <Code2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-[#E5F5F1] text-sm">1. DSA &amp; Coding</h3>
                  <span className="text-[10px] font-mono font-semibold text-[#5EEAD4] uppercase">40% Weight</span>
                </div>
              </div>
              <span className="text-lg font-bold font-mono text-[#5EEAD4]">{dsaScore}%</span>
            </div>

            <div className="space-y-2 text-xs text-[#A7B8B3] py-2 border-t border-[#344540]">
              <div className="flex justify-between">
                <span>Problems Solved:</span>
                <span className="font-mono font-bold text-[#E5F5F1]">{dsaStats.uniqueSolved ?? dsaStats.totalSolved ?? 0}</span>
              </div>
              <div className="flex justify-between">
                <span>Easy / Med / Hard:</span>
                <span className="font-mono font-semibold">
                  <span className="text-[#22C55E]">{dsaStats.easyCount ?? 0}</span>
                  <span className="text-[#A7B8B3]"> / </span>
                  <span className="text-[#F59E0B]">{dsaStats.mediumCount ?? 0}</span>
                  <span className="text-[#A7B8B3]"> / </span>
                  <span className="text-[#EF4444]">{dsaStats.hardCount ?? 0}</span>
                </span>
              </div>
              <div className="flex justify-between">
                <span>Categories Practiced:</span>
                <span className="font-mono font-bold text-[#E5F5F1]">{dsaStats.categoriesCoveredCount ?? dsaStats.categoriesCovered ?? 0} / {dsaStats.totalCategories ?? 32}</span>
              </div>
              <div className="flex justify-between">
                <span>Campus Benchmark:</span>
                <span className="font-mono font-semibold text-[#A7B8B3]">{dsaStats.targetBenchmark ?? 60} Problems</span>
              </div>
            </div>

            <p className="text-[11px] text-[#A7B8B3] mt-2 leading-relaxed">
              Balanced 3-dimension evaluation: Category Coverage (35%), Difficulty Balance (35%), and Practice Volume (30%).
            </p>
          </div>

          <button
            onClick={() => onNavigate('coding')}
            className="mt-4 w-full py-2 px-3 text-xs font-semibold text-[#E5F5F1] bg-[#0F9F8F] hover:bg-[#0D887B] rounded-lg transition-colors flex items-center justify-center space-x-1 cursor-pointer"
          >
            <span>Open Coding Tracker</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Core CS Pillar */}
        <div className="bg-[#1C2927] rounded-xl p-5 sm:p-6 border border-[#344540] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-[#16211F] text-[#5EEAD4] border border-[#344540] flex items-center justify-center font-bold">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-[#E5F5F1] text-sm">2. Core CS Theory</h3>
                  <span className="text-[10px] font-mono font-semibold text-[#5EEAD4] uppercase">35% Weight</span>
                </div>
              </div>
              <span className="text-lg font-bold font-mono text-[#5EEAD4]">{coreCsScore}%</span>
            </div>

            <div className="space-y-2 text-xs text-[#A7B8B3] py-2 border-t border-[#344540]">
              <div className="flex justify-between">
                <span>Completed Topics:</span>
                <span className="font-mono font-bold text-[#E5F5F1]">{coreStats.completedTopics ?? 0}</span>
              </div>
              <div className="flex justify-between">
                <span>Curriculum Total:</span>
                <span className="font-mono font-bold text-[#E5F5F1]">{coreStats.totalTopics ?? 82}</span>
              </div>
              <div className="flex justify-between">
                <span>Pending Topics:</span>
                <span className="font-mono font-bold text-[#A7B8B3]">{coreStats.remainingTopics ?? 0}</span>
              </div>
              <div className="flex justify-between">
                <span>Core Quiz Accuracy:</span>
                <span className="font-mono font-bold text-[#5EEAD4]">{scores?.quizStats?.coreCsAverageScore ?? 0}%</span>
              </div>
            </div>

            <p className="text-[11px] text-[#A7B8B3] mt-2 leading-relaxed">
              Covers all 14 Core CS subjects (DBMS, OS, CN, OOP, DSA Concepts, COA, SE, Programming, Java, C/C++, SQL Practical, Web Tech, SDE Craft, Problem Solving).
            </p>
          </div>

          <button
            onClick={() => onNavigate('core-cs')}
            className="mt-4 w-full py-2 px-3 text-xs font-semibold text-[#5EEAD4] bg-[#16211F] hover:bg-[#243532] border border-[#344540] rounded-lg transition-colors flex items-center justify-center space-x-1 cursor-pointer"
          >
            <span>Review Core CS Topics</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Aptitude Pillar */}
        <div className="bg-[#1C2927] rounded-xl p-5 sm:p-6 border border-[#344540] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-[#16211F] text-[#5EEAD4] border border-[#344540] flex items-center justify-center font-bold">
                  <Calculator className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-[#E5F5F1] text-sm">3. Aptitude &amp; Reasoning</h3>
                  <span className="text-[10px] font-mono font-semibold text-[#5EEAD4] uppercase">25% Weight</span>
                </div>
              </div>
              <span className="text-lg font-bold font-mono text-[#5EEAD4]">{aptitudeScore}%</span>
            </div>

            <div className="space-y-2 text-xs text-[#A7B8B3] py-2 border-t border-[#344540]">
              <div className="flex justify-between">
                <span>Quantitative Track:</span>
                <span className="font-mono font-bold text-[#5EEAD4]">{quantScore}%</span>
              </div>
              <div className="flex justify-between">
                <span>Logical Reasoning:</span>
                <span className="font-mono font-bold text-[#E5F5F1]">{logicalScore}%</span>
              </div>
              <div className="flex justify-between">
                <span>Verbal Ability:</span>
                <span className="font-mono font-bold text-[#5EEAD4]">{verbalScore}%</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-[#344540]/60">
                <span>Problems Solved:</span>
                <span className="font-mono font-bold text-[#E5F5F1]">{aptStats.totalProblemsSolved ?? 0}</span>
              </div>
            </div>

            <p className="text-[11px] text-[#A7B8B3] mt-2 leading-relaxed">
              Balanced 3-track model: Quant (40%), Logical (35%), and Verbal (25%). Over-practicing in one track cannot compensate for others.
            </p>
          </div>

          <button
            onClick={() => onNavigate('aptitude')}
            className="mt-4 w-full py-2 px-3 text-xs font-semibold text-[#5EEAD4] bg-[#16211F] hover:bg-[#243532] border border-[#344540] rounded-lg transition-colors flex items-center justify-center space-x-1 cursor-pointer"
          >
            <span>Open Aptitude Practice</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* DEDICATED SECTION: BALANCED DSA READINESS MODEL BREAKDOWN */}
      <section className="bg-[#1C2927] rounded-xl p-6 sm:p-7 border border-[#344540] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#344540]">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-[#16211F] text-[#5EEAD4] border border-[#344540] flex items-center justify-center font-bold">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#E5F5F1]">
                DSA &amp; Coding Readiness Architecture (3-Dimension Model)
              </h2>
              <span className="text-xs text-[#A7B8B3]">
                Balanced campus calibration weighing 32 main DSA categories, difficulty balance, and practice volume.
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2 self-start sm:self-auto">
            <span className="text-xs font-mono text-[#A7B8B3]">DSA Readiness:</span>
            <span className="text-lg font-bold font-mono text-[#5EEAD4] px-2.5 py-0.5 rounded-lg bg-[#16211F] border border-[#344540]">
              {dsaScore}%
            </span>
          </div>
        </div>

        {/* Explainable Formula Banner */}
        <div className="p-4 rounded-lg bg-[#16211F] border border-[#344540] space-y-1.5 text-xs">
          <span className="text-[10px] font-mono font-bold uppercase text-[#5EEAD4] tracking-wider block">
            Transparent Mathematical Formula
          </span>
          <div className="font-mono text-xs sm:text-sm text-[#E5F5F1] font-bold p-3 rounded-lg bg-[#111817] border border-[#344540] overflow-x-auto">
            {dsaStats.formula || 'DSA Score = (Category Coverage × 0.35) + (Difficulty Balance × 0.35) + (Problem Volume × 0.30)'}
          </div>
          <div className="flex flex-wrap gap-4 text-[11px] text-[#A7B8B3] pt-1">
            <span>&bull; Category Coverage: <strong className="text-[#E5F5F1]">{dsaStats.topicCoverageScore ?? 0}%</strong></span>
            <span>&bull; Difficulty Balance: <strong className="text-[#E5F5F1]">{dsaStats.difficultyBalanceScore ?? 0}%</strong></span>
            <span>&bull; Practice Volume: <strong className="text-[#E5F5F1]">{dsaStats.problemVolumeScore ?? 0}%</strong></span>
          </div>
        </div>

        {/* 3 Independent Dimensions Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Dimension 1: Category Coverage */}
          <div className="p-4 rounded-lg bg-[#16211F] border border-[#344540] flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-[#E5F5F1]">1. Category Coverage</span>
                <span className="text-xs font-mono font-bold text-[#5EEAD4]">{dsaStats.topicCoverageScore ?? 0}%</span>
              </div>
              <span className="text-[10px] font-mono text-[#A7B8B3] block uppercase tracking-wider mb-2">35% Weight</span>
              <div className="w-full bg-[#111817] rounded-full h-1.5 overflow-hidden mb-3">
                <div
                  className="bg-[#0F9F8F] h-1.5 rounded-full transition-all duration-500"
                  style={{ width: `${dsaStats.topicCoverageScore ?? 0}%` }}
                />
              </div>
              <p className="text-[11px] text-[#A7B8B3] leading-relaxed">
                Breadth across {dsaStats.totalCategories ?? 32} main DSA categories where you have solved problems.
              </p>
            </div>

            <div className="pt-2 border-t border-[#344540] text-[11px] flex justify-between">
              <span className="text-[#A7B8B3]">Categories Covered:</span>
              <span className="font-mono font-bold text-[#5EEAD4]">
                {dsaStats.categoriesCoveredCount ?? 0} / {dsaStats.totalCategories ?? 32}
              </span>
            </div>
          </div>

          {/* Dimension 2: Difficulty Balance */}
          <div className="p-4 rounded-lg bg-[#16211F] border border-[#344540] flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-[#E5F5F1]">2. Difficulty Balance</span>
                <span className="text-xs font-mono font-bold text-[#5EEAD4]">{dsaStats.difficultyBalanceScore ?? 0}%</span>
              </div>
              <span className="text-[10px] font-mono text-[#A7B8B3] block uppercase tracking-wider mb-2">35% Weight</span>
              <div className="w-full bg-[#111817] rounded-full h-1.5 overflow-hidden mb-3">
                <div
                  className="bg-[#0F9F8F] h-1.5 rounded-full transition-all duration-500"
                  style={{ width: `${dsaStats.difficultyBalanceScore ?? 0}%` }}
                />
              </div>
              <p className="text-[11px] text-[#A7B8B3] leading-relaxed">
                Target mix: 25% Easy, 50% Medium, 25% Hard. Hard problems contribute fully only when Easy &amp; Medium bases exist.
              </p>
            </div>

            <div className="pt-2 border-t border-[#344540] text-[11px] flex justify-between">
              <span className="text-[#A7B8B3]">Solved Distribution:</span>
              <span className="font-mono font-semibold">
                <span className="text-[#22C55E]">{dsaStats.easyCount ?? 0}E</span>
                <span className="text-[#A7B8B3]"> / </span>
                <span className="text-[#F59E0B]">{dsaStats.mediumCount ?? 0}M</span>
                <span className="text-[#A7B8B3]"> / </span>
                <span className="text-[#EF4444]">{dsaStats.hardCount ?? 0}H</span>
              </span>
            </div>
          </div>

          {/* Dimension 3: Problem Volume */}
          <div className="p-4 rounded-lg bg-[#16211F] border border-[#344540] flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-[#E5F5F1]">3. Practice Volume</span>
                <span className="text-xs font-mono font-bold text-[#5EEAD4]">{dsaStats.problemVolumeScore ?? 0}%</span>
              </div>
              <span className="text-[10px] font-mono text-[#A7B8B3] block uppercase tracking-wider mb-2">30% Weight</span>
              <div className="w-full bg-[#111817] rounded-full h-1.5 overflow-hidden mb-3">
                <div
                  className="bg-[#0F9F8F] h-1.5 rounded-full transition-all duration-500"
                  style={{ width: `${dsaStats.problemVolumeScore ?? 0}%` }}
                />
              </div>
              <p className="text-[11px] text-[#A7B8B3] leading-relaxed">
                Normalized against campus benchmark of {dsaStats.targetBenchmark ?? 60} unique solved problems.
              </p>
            </div>

            <div className="pt-2 border-t border-[#344540] text-[11px] flex justify-between">
              <span className="text-[#A7B8B3]">Progress:</span>
              <span className="font-mono font-bold text-[#E5F5F1]">
                {dsaStats.uniqueSolved ?? dsaStats.totalSolved ?? 0} / {dsaStats.targetBenchmark ?? 60} Solved
              </span>
            </div>
          </div>
        </div>

        {/* Topics Practiced vs Yet to Practice Lists */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {/* Practiced Topics */}
          <div className="p-4 rounded-lg bg-[#16211F] border border-[#344540] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#E5F5F1] flex items-center space-x-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#5EEAD4]" />
                <span>Topics Practiced ({coveredTopicsList.length} of {dsaStats.totalCategories ?? 32})</span>
              </span>
              <span className="text-[10px] font-mono text-[#5EEAD4] bg-[#0F9F8F]/15 px-2 py-0.5 rounded font-bold">
                Practiced
              </span>
            </div>
            {coveredTopicsList.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {coveredTopicsList.map((t, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-[#0F9F8F]/15 border border-[#0F9F8F]/35 text-[#5EEAD4]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#A7B8B3] italic pt-1">
                No categories practiced yet.
              </p>
            )}
          </div>

          {/* Topics Not Yet Practiced */}
          <div className="p-4 rounded-lg bg-[#16211F] border border-[#344540] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#E5F5F1] flex items-center space-x-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-[#EF4444]" />
                <span>Topics Yet to Practice ({notCoveredTopicsList.length} of {dsaStats.totalCategories ?? 32})</span>
              </span>
              <span className="text-[10px] font-mono text-[#EF4444] bg-[#EF4444]/10 px-2 py-0.5 rounded font-bold">
                0 Solved
              </span>
            </div>
            {notCoveredTopicsList.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {notCoveredTopicsList.map((t, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-[#1C2927] border border-[#344540] text-[#A7B8B3]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#5EEAD4] font-semibold pt-1">
                All {dsaStats.totalCategories ?? 32} categories practiced!
              </p>
            )}
          </div>
        </div>
      </section>

      {/* DEDICATED SECTION: BALANCED 3-TRACK APTITUDE READINESS MODEL BREAKDOWN */}
      <section className="bg-[#1C2927] rounded-xl p-6 sm:p-7 border border-[#344540] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#344540]">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-[#16211F] text-[#5EEAD4] border border-[#344540] flex items-center justify-center font-bold">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#E5F5F1]">
                Aptitude Readiness Architecture (3-Track Independent Model)
              </h2>
              <span className="text-xs text-[#A7B8B3]">
                Independent track evaluation ensures proficiency across Quantitative, Logical, and Verbal screening rounds.
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2 self-start sm:self-auto">
            <span className="text-xs font-mono text-[#A7B8B3]">Aptitude Readiness:</span>
            <span className="text-lg font-bold font-mono text-[#5EEAD4] px-2.5 py-0.5 rounded-lg bg-[#16211F] border border-[#344540]">
              {aptitudeScore}%
            </span>
          </div>
        </div>

        {/* Explainable Formula Banner */}
        <div className="p-4 rounded-lg bg-[#16211F] border border-[#344540] space-y-1.5 text-xs">
          <span className="text-[10px] font-mono font-bold uppercase text-[#5EEAD4] tracking-wider block">
            Composite Track Weighting Formula
          </span>
          <div className="font-mono text-xs sm:text-sm text-[#E5F5F1] font-bold p-3 rounded-lg bg-[#111817] border border-[#344540] overflow-x-auto">
            Aptitude Score = (Quant Score &times; 0.40) + (Logical Score &times; 0.35) + (Verbal Score &times; 0.25)
          </div>
          <div className="flex flex-wrap gap-4 text-[11px] text-[#A7B8B3] pt-1">
            <span>&bull; Quantitative Track (40% Weight): <strong className="text-[#5EEAD4]">{quantScore}%</strong></span>
            <span>&bull; Logical Reasoning (35% Weight): <strong className="text-[#E5F5F1]">{logicalScore}%</strong></span>
            <span>&bull; Verbal Ability (25% Weight): <strong className="text-[#5EEAD4]">{verbalScore}%</strong></span>
          </div>
        </div>

        {/* 3 Tracks Detail Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Track 1: Quantitative Aptitude */}
          <div className="p-4 rounded-lg bg-[#16211F] border border-[#344540] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#E5F5F1] flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-[#0F9F8F]" />
                <span>Track 1: Quantitative</span>
              </span>
              <span className="text-xs font-mono font-bold text-[#5EEAD4]">{quantScore}%</span>
            </div>
            <div className="w-full bg-[#111817] rounded-full h-1.5 overflow-hidden">
              <div className="bg-[#0F9F8F] h-1.5 rounded-full transition-all duration-500" style={{ width: `${quantScore}%` }} />
            </div>
            <div className="space-y-1.5 text-[11px] text-[#A7B8B3]">
              <div className="flex justify-between">
                <span>Weight in Aptitude:</span>
                <span className="font-mono font-semibold text-[#E5F5F1]">40%</span>
              </div>
              <div className="flex justify-between">
                <span>Topics Mastered:</span>
                <span className="font-mono font-semibold text-[#E5F5F1]">{quantStats.coveredCount ?? 0} / 22 topics</span>
              </div>
              <div className="flex justify-between">
                <span>Practice Volume:</span>
                <span className="font-mono font-semibold text-[#E5F5F1]">{quantStats.uniqueCount ?? 0} / 30 benchmark</span>
              </div>
              <div className="flex justify-between">
                <span>Easy / Med / Hard:</span>
                <span className="font-mono font-semibold">
                  <span className="text-[#22C55E]">{quantStats.easyCount ?? 0}</span>
                  <span className="text-[#A7B8B3]"> / </span>
                  <span className="text-[#F59E0B]">{quantStats.mediumCount ?? 0}</span>
                  <span className="text-[#A7B8B3]"> / </span>
                  <span className="text-[#EF4444]">{quantStats.hardCount ?? 0}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Track 2: Logical Reasoning */}
          <div className="p-4 rounded-lg bg-[#16211F] border border-[#344540] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#E5F5F1] flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-[#5EEAD4]" />
                <span>Track 2: Logical Reasoning</span>
              </span>
              <span className="text-xs font-mono font-bold text-[#5EEAD4]">{logicalScore}%</span>
            </div>
            <div className="w-full bg-[#111817] rounded-full h-1.5 overflow-hidden">
              <div className="bg-[#5EEAD4] h-1.5 rounded-full transition-all duration-500" style={{ width: `${logicalScore}%` }} />
            </div>
            <div className="space-y-1.5 text-[11px] text-[#A7B8B3]">
              <div className="flex justify-between">
                <span>Weight in Aptitude:</span>
                <span className="font-mono font-semibold text-[#E5F5F1]">35%</span>
              </div>
              <div className="flex justify-between">
                <span>Topics Mastered:</span>
                <span className="font-mono font-semibold text-[#E5F5F1]">{logicalStats.coveredCount ?? 0} / 11 topics</span>
              </div>
              <div className="flex justify-between">
                <span>Practice Volume:</span>
                <span className="font-mono font-semibold text-[#E5F5F1]">{logicalStats.uniqueCount ?? 0} / 20 benchmark</span>
              </div>
              <div className="flex justify-between">
                <span>Easy / Med / Hard:</span>
                <span className="font-mono font-semibold">
                  <span className="text-[#22C55E]">{logicalStats.easyCount ?? 0}</span>
                  <span className="text-[#A7B8B3]"> / </span>
                  <span className="text-[#F59E0B]">{logicalStats.mediumCount ?? 0}</span>
                  <span className="text-[#A7B8B3]"> / </span>
                  <span className="text-[#EF4444]">{logicalStats.hardCount ?? 0}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Track 3: Verbal Ability */}
          <div className="p-4 rounded-lg bg-[#16211F] border border-[#344540] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#E5F5F1] flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-[#0F9F8F]" />
                <span>Track 3: Verbal Ability</span>
              </span>
              <span className="text-xs font-mono font-bold text-[#5EEAD4]">{verbalScore}%</span>
            </div>
            <div className="w-full bg-[#111817] rounded-full h-1.5 overflow-hidden">
              <div className="bg-[#0F9F8F] h-1.5 rounded-full transition-all duration-500" style={{ width: `${verbalScore}%` }} />
            </div>
            <div className="space-y-1.5 text-[11px] text-[#A7B8B3]">
              <div className="flex justify-between">
                <span>Weight in Aptitude:</span>
                <span className="font-mono font-semibold text-[#E5F5F1]">25%</span>
              </div>
              <div className="flex justify-between">
                <span>Topics Mastered:</span>
                <span className="font-mono font-semibold text-[#E5F5F1]">{verbalStats.coveredCount ?? 0} / 6 topics</span>
              </div>
              <div className="flex justify-between">
                <span>Practice Volume:</span>
                <span className="font-mono font-semibold text-[#E5F5F1]">{verbalStats.uniqueCount ?? 0} / 15 benchmark</span>
              </div>
              <div className="flex justify-between">
                <span>Easy / Med / Hard:</span>
                <span className="font-mono font-semibold">
                  <span className="text-[#22C55E]">{verbalStats.easyCount ?? 0}</span>
                  <span className="text-[#A7B8B3]"> / </span>
                  <span className="text-[#F59E0B]">{verbalStats.mediumCount ?? 0}</span>
                  <span className="text-[#A7B8B3]"> / </span>
                  <span className="text-[#EF4444]">{verbalStats.hardCount ?? 0}</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Track Balance Guarantee Note */}
        <div className="p-3.5 rounded-lg bg-[#111817] border border-[#344540] flex items-center space-x-3 text-xs text-[#A7B8B3]">
          <ShieldCheck className="w-4 h-4 text-[#5EEAD4] flex-shrink-0" />
          <span>
            <strong className="text-[#E5F5F1]">Track Isolation Principle:</strong> If a student solves 50 Quantitative problems but zero Logical or Verbal problems, overall aptitude readiness is capped at 40% maximum until the other two tracks are practiced.
          </span>
        </div>
      </section>

      {/* Target Milestone Checklist */}
      <div className="bg-[#1C2927] rounded-xl p-6 border border-[#344540] space-y-4">
        <h3 className="font-bold text-[#E5F5F1] text-sm flex items-center space-x-2">
          <TrendingUp className="w-4 h-4 text-[#5EEAD4]" />
          <span>Milestones to Reach 85%+ Placement Readiness Threshold</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
          <div className="p-3.5 rounded-lg border border-[#344540] bg-[#16211F] space-y-1">
            <span className="font-bold text-[#E5F5F1] flex items-center space-x-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#5EEAD4]" />
              <span>1. Solve 45+ Medium &amp; Hard DSA Problems</span>
            </span>
            <p className="text-[#A7B8B3] text-[11px] pl-5">Cover Dynamic Programming, Trees, Graphs, and HashMaps.</p>
          </div>
          <div className="p-3.5 rounded-lg border border-[#344540] bg-[#16211F] space-y-1">
            <span className="font-bold text-[#E5F5F1] flex items-center space-x-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#5EEAD4]" />
              <span>2. Master 50+ Core CS Topics &amp; Pass Quizzes</span>
            </span>
            <p className="text-[#A7B8B3] text-[11px] pl-5">Score &ge;70% on Core CS quizzes across DBMS, OS, CN, OOP, Java, C++, SQL, and Web Tech.</p>
          </div>
          <div className="p-3.5 rounded-lg border border-[#344540] bg-[#16211F] space-y-1">
            <span className="font-bold text-[#E5F5F1] flex items-center space-x-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#5EEAD4]" />
              <span>3. Practice Across Quant, Logical &amp; Verbal Tracks</span>
            </span>
            <p className="text-[#A7B8B3] text-[11px] pl-5">Clear speed barriers in Time &amp; Work, Percentage, and Syllogisms.</p>
          </div>
          <div className="p-3.5 rounded-lg border border-[#344540] bg-[#16211F] space-y-1">
            <span className="font-bold text-[#E5F5F1] flex items-center space-x-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#5EEAD4]" />
              <span>4. Maintain a 7-Day Study Consistency Streak</span>
            </span>
            <p className="text-[#A7B8B3] text-[11px] pl-5">Consistent daily practice is the highest indicator of placement clearance.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
