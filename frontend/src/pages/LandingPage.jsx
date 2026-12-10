import React from 'react';
import { Code2, BookOpen, Calculator, ArrowRight, Award } from 'lucide-react';

export default function LandingPage({ onGoLogin, onGoRegister }) {
  return (
    <div className="min-h-screen bg-[#111817] text-[#E5F5F1] flex flex-col justify-between">
      {/* Top Academic Navigation Bar */}
      <header className="bg-[#0C1412]/95 backdrop-blur-md border-b border-[#344540] sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={onGoLogin}>
            <div className="w-9 h-9 rounded-lg bg-[#1C2927] border border-[#344540] flex items-center justify-center text-[#5EEAD4] font-mono font-bold text-sm">
              TP
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-[#E5F5F1] block leading-none">
                TechPlace
              </span>
              <span className="text-[11px] text-[#A7B8B3]">
                Placement Readiness Workbench
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3">
            <button
              onClick={onGoLogin}
              className="px-3.5 py-2 text-xs font-semibold text-[#E5F5F1] hover:bg-[#1C2927] rounded-lg transition-colors cursor-pointer"
            >
              Sign In
            </button>
            <button
              onClick={onGoRegister}
              className="px-3.5 py-2 text-xs font-semibold text-[#5EEAD4] border border-[#344540] hover:border-[#0F9F8F] hover:bg-[#1C2927] rounded-lg transition-colors cursor-pointer"
            >
              Sign Up
            </button>
            <button
              onClick={onGoRegister}
              className="hidden sm:inline-flex px-4 py-2 text-xs font-semibold text-[#E5F5F1] bg-[#0F9F8F] hover:bg-[#0D887B] rounded-lg transition-colors cursor-pointer"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20 flex-1 w-full">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-xs font-medium text-[#5EEAD4] tracking-wide mb-3">
            Campus &amp; Off-Campus Placement Preparation
          </p>

          <h1 className="text-3xl sm:text-5xl font-bold text-[#E5F5F1] tracking-tight leading-tight mb-5">
            Measure your real readiness for <span className="text-[#5EEAD4]">Software Engineering</span> placements.
          </h1>

          <p className="text-sm text-[#A7B8B3] leading-relaxed mb-8 max-w-2xl mx-auto">
            Track coding practice across 32 structured DSA categories, review Core CS subjects through untimed diagnostic quizzes, and strengthen quantitative, logical, and verbal aptitude in one workspace.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={onGoRegister}
              className="w-full sm:w-auto flex items-center justify-center space-x-2 px-6 py-3 text-xs sm:text-sm font-semibold text-[#E5F5F1] bg-[#0F9F8F] hover:bg-[#0D887B] rounded-lg transition-colors cursor-pointer"
            >
              <span>Create Candidate Dossier</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onGoLogin}
              className="w-full sm:w-auto px-6 py-3 text-xs sm:text-sm font-semibold text-[#E5F5F1] bg-[#1C2927] hover:bg-[#243532] border border-[#344540] rounded-lg transition-colors cursor-pointer"
            >
              Sign In to Candidate Workbench
            </button>
          </div>
        </div>

        {/* 3 Pillars — Clean Unified Surface */}
        <div className="mt-16 bg-[#1C2927] rounded-xl border border-[#344540] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#344540]">
          <div className="p-6 sm:p-7 space-y-3">
            <div className="flex items-center justify-between">
              <Code2 className="w-5 h-5 text-[#5EEAD4]" />
              <span className="text-xs font-mono text-[#A7B8B3]">40% Weight</span>
            </div>
            <h3 className="text-base font-bold text-[#E5F5F1]">DSA &amp; Coding Tracker</h3>
            <p className="text-xs text-[#A7B8B3] leading-relaxed">
              Follow the 32-category curriculum from programming fundamentals through core patterns, data structures, and algorithms with structured Easy, Medium, and optional Hard targets.
            </p>
          </div>

          <div className="p-6 sm:p-7 space-y-3">
            <div className="flex items-center justify-between">
              <BookOpen className="w-5 h-5 text-[#5EEAD4]" />
              <span className="text-xs font-mono text-[#A7B8B3]">35% Weight</span>
            </div>
            <h3 className="text-base font-bold text-[#E5F5F1]">Core CS Curriculum</h3>
            <p className="text-xs text-[#A7B8B3] leading-relaxed">
              Study essential computer science topics across 14 subjects including DBMS, Operating Systems, Networks, OOP, SQL, and System Design with topic-level quizzes.
            </p>
          </div>

          <div className="p-6 sm:p-7 space-y-3">
            <div className="flex items-center justify-between">
              <Calculator className="w-5 h-5 text-[#5EEAD4]" />
              <span className="text-xs font-mono text-[#A7B8B3]">25% Weight</span>
            </div>
            <h3 className="text-base font-bold text-[#E5F5F1]">Aptitude &amp; Reasoning</h3>
            <p className="text-xs text-[#A7B8B3] leading-relaxed">
              Balanced progression across Quantitative Aptitude, Logical Reasoning, and Verbal Ability to prepare consistently for online screening rounds.
            </p>
          </div>
        </div>

        {/* Assessment Highlight */}
        <div className="mt-8 bg-[#1C2927] rounded-xl border border-[#344540] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start space-x-3.5">
            <Award className="w-5 h-5 text-[#5EEAD4] mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-[#E5F5F1]">Untimed Subject &amp; Topic Quizzes</h4>
              <p className="text-xs text-[#A7B8B3] mt-0.5 max-w-2xl leading-relaxed">
                Practice Easy, Medium, Hard, and Mixed assessments at your own pace across 14 Core CS subjects and Aptitude topics, with clear post-answer explanations.
              </p>
            </div>
          </div>
          <button
            onClick={onGoRegister}
            className="text-xs font-semibold text-[#5EEAD4] hover:text-[#E5F5F1] whitespace-nowrap cursor-pointer transition-colors"
          >
            Start Preparing &rarr;
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#344540] py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-[#A7B8B3]">
          TechPlace — Placement Readiness &amp; Study Intelligence Platform
        </div>
      </footer>
    </div>
  );
}
