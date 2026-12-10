import React, { useState } from 'react';
import {
  Lock,
  User,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  Code2,
  BookOpen,
  Calculator
} from 'lucide-react';
import { api } from '../api/client';

export default function LoginPage({ onLoginSuccess, onGoRegister, onGoLanding }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!username.trim()) {
      setError('Please provide your candidate username or student ID.');
      return;
    }
    if (!password) {
      setError('Please enter your account password.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.login(username.trim(), password);
      if (res.user) {
        onLoginSuccess(res.user);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify your candidate credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#111817] flex flex-col justify-center py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full mx-auto bg-[#1C2927] rounded-xl border border-[#344540] overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Side */}
        <div className="hidden md:flex md:col-span-5 bg-[#0C1412] border-r border-[#344540] p-8 sm:p-10 flex-col justify-between text-[#E5F5F1]">
          <div>
            <div
              onClick={onGoLanding}
              className="flex items-center space-x-3 cursor-pointer group select-none"
            >
              <div className="w-10 h-10 rounded-lg bg-[#1C2927] border border-[#344540] flex items-center justify-center text-[#5EEAD4] font-mono font-bold text-sm group-hover:border-[#0F9F8F] transition-colors">
                TP
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <span className="text-xl font-bold tracking-tight text-[#E5F5F1]">TechPlace</span>
                </div>
                <span className="block text-[11px] font-mono text-[#A7B8B3] uppercase tracking-wider">
                  Placement Readiness System
                </span>
              </div>
            </div>

            <div className="mt-12 space-y-3">
              <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-[#1C2927] border border-[#344540] text-[10px] font-mono font-semibold text-[#5EEAD4] uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5 text-[#5EEAD4]" />
                <span>Deterministic Scoring Engine</span>
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-[#E5F5F1] leading-snug">
                Your structured path to campus hiring excellence.
              </h2>
              <p className="text-xs text-[#A7B8B3] leading-relaxed">
                Log coding milestones, verify Core CS interview topics, master aptitude modules, and monitor your transparent placement score.
              </p>
            </div>
          </div>

          <div className="mt-8 space-y-3 pt-6 border-t border-[#344540]">
            <div className="flex items-center space-x-3 text-xs text-[#A7B8B3]">
              <div className="w-6 h-6 rounded bg-[#1C2927] border border-[#344540] flex items-center justify-center flex-shrink-0 text-[#5EEAD4]">
                <Code2 className="w-3.5 h-3.5" />
              </div>
              <span><strong className="text-[#E5F5F1] font-mono">40%</strong> Data Structures &amp; Algorithms</span>
            </div>
            <div className="flex items-center space-x-3 text-xs text-[#A7B8B3]">
              <div className="w-6 h-6 rounded bg-[#1C2927] border border-[#344540] flex items-center justify-center flex-shrink-0 text-[#5EEAD4]">
                <BookOpen className="w-3.5 h-3.5" />
              </div>
              <span><strong className="text-[#E5F5F1] font-mono">35%</strong> Core CS (DBMS, OS, CN, OOP)</span>
            </div>
            <div className="flex items-center space-x-3 text-xs text-[#A7B8B3]">
              <div className="w-6 h-6 rounded bg-[#1C2927] border border-[#344540] flex items-center justify-center flex-shrink-0 text-[#5EEAD4]">
                <Calculator className="w-3.5 h-3.5" />
              </div>
              <span><strong className="text-[#E5F5F1] font-mono">25%</strong> Quantitative, Logical &amp; Verbal</span>
            </div>
          </div>

          <div className="pt-6 text-[10px] font-mono text-[#A7B8B3]/70">
            Persistent MySQL Storage &bull; Verified Campus Curriculum
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-between bg-[#1C2927]">
          <div>
            <div
              onClick={onGoLanding}
              className="flex md:hidden items-center space-x-2.5 cursor-pointer mb-6"
            >
              <div className="w-9 h-9 rounded-lg bg-[#0C1412] border border-[#344540] flex items-center justify-center text-[#5EEAD4] font-mono font-bold text-xs">
                TP
              </div>
              <div>
                <span className="text-lg font-bold text-[#E5F5F1]">TechPlace</span>
                <span className="block text-[10px] font-mono text-[#A7B8B3]">Placement Readiness System</span>
              </div>
            </div>

            <div className="mb-6">
              <span className="text-[10px] font-mono font-semibold text-[#5EEAD4] tracking-wider uppercase">CANDIDATE PORTAL</span>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#E5F5F1] mt-0.5">
                Sign in to your workbench
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-[#A7B8B3]">
                Access your candidate records, curriculum progress, and priority advisories.
              </p>
            </div>

            {error && (
              <div className="mb-5 p-3.5 bg-[#EF4444]/10 border border-[#EF4444]/40 text-[#EF4444] text-xs rounded-lg flex items-start space-x-2.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#EF4444]" />
                <span className="font-medium leading-relaxed">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#E5F5F1] mb-1.5">
                  Candidate Username or Student ID
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#A7B8B3] absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    type="text"
                    required
                    autoFocus
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter your registered username"
                    className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm bg-[#16211F] border border-[#344540] rounded-lg text-[#E5F5F1] placeholder-[#A7B8B3]/60 focus:outline-none focus:border-[#0F9F8F] transition-all font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#E5F5F1] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#A7B8B3] absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your account password"
                    className="w-full pl-10 pr-11 py-2.5 text-xs sm:text-sm bg-[#16211F] border border-[#344540] rounded-lg text-[#E5F5F1] placeholder-[#A7B8B3]/60 focus:outline-none focus:border-[#0F9F8F] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-2.5 p-1 rounded-md text-[#A7B8B3] hover:text-[#E5F5F1] focus:outline-none transition-colors cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 text-xs sm:text-sm font-semibold text-[#E5F5F1] bg-[#0F9F8F] hover:bg-[#0D887B] rounded-lg transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <span>{loading ? 'Authenticating Candidate...' : 'Sign In to Workbench'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>

          <div className="mt-8 pt-6 border-t border-[#344540] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="text-[#A7B8B3] text-center sm:text-left">
              New candidate?{' '}
              <button
                type="button"
                onClick={onGoRegister}
                className="font-bold text-[#5EEAD4] hover:underline focus:outline-none ml-1 cursor-pointer"
              >
                Sign Up &rarr;
              </button>
            </div>

            <button
              type="button"
              onClick={onGoLanding}
              className="text-[#A7B8B3] hover:text-[#E5F5F1] transition-colors cursor-pointer"
            >
              &larr; Public Overview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
