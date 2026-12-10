import React, { useState } from 'react';
import {
  Lock,
  User,
  Building2,
  Calendar,
  GraduationCap,
  BookOpen,
  Briefcase,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2
} from 'lucide-react';
import { api } from '../api/client';
import {
  FIXED_TARGET_ROLE,
  DEGREE_OPTIONS,
  DEPARTMENT_OPTIONS,
  STUDY_YEAR_OPTIONS,
  GRADUATION_YEAR_OPTIONS,
} from '../constants/academics';

export default function RegisterPage({ onRegisterSuccess, onGoLogin, onGoLanding }) {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [college, setCollege] = useState('');
  const [course, setCourse] = useState('');
  const [customCourse, setCustomCourse] = useState('');
  const [department, setDepartment] = useState('');
  const [customDepartment, setCustomDepartment] = useState('');
  const [studyYear, setStudyYear] = useState('');
  const [graduationYear, setGraduationYear] = useState('');

  const [fieldErrors, setFieldErrors] = useState({});
  const [usernameStatus, setUsernameStatus] = useState('idle'); // 'idle' | 'checking' | 'available' | 'taken'
  const [serverError, setServerError] = useState(null);
  const [loading, setLoading] = useState(false);

  const resolvedCourse = course === 'Other' ? customCourse.trim() : course.trim();
  const resolvedDepartment = department === 'Other' ? customDepartment.trim() : department.trim();

  const passwordChecks = [
    { key: 'length', label: '8+ characters', met: password.length >= 8, missingText: 'at least 8 characters' },
    { key: 'upper', label: 'Uppercase (A-Z)', met: /[A-Z]/.test(password), missingText: 'an uppercase letter (A-Z)' },
    { key: 'lower', label: 'Lowercase (a-z)', met: /[a-z]/.test(password), missingText: 'a lowercase letter (a-z)' },
    { key: 'digit', label: 'Number (0-9)', met: /[0-9]/.test(password), missingText: 'a number (0-9)' },
    { key: 'symbol', label: 'Special (@#$!%)', met: /[^A-Za-z0-9\s]/.test(password), missingText: 'a special symbol (e.g. @, #, $, !, %)' },
  ];

  const getPasswordError = (pwd) => {
    if (!pwd) {
      return 'Password must include at least 8 characters, an uppercase letter (A-Z), a lowercase letter (a-z), a number (0-9), and a special symbol (e.g. @, #, $, !, %).';
    }
    const missing = passwordChecks.filter((c) => !c.met).map((c) => c.missingText);
    return missing.length > 0 ? `Password must include ${missing.join(', ')}.` : '';
  };

  const clearFieldError = (key) => {
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const handleUsernameBlur = async () => {
    const clean = username.trim();
    if (!clean) return;
    setUsernameStatus('checking');
    try {
      const check = await api.checkUsername(clean);
      if (check.available === false) {
        setUsernameStatus('taken');
        setFieldErrors((prev) => ({
          ...prev,
          username: check.error || 'This username is already taken. Please choose another username.',
        }));
      } else {
        setUsernameStatus('available');
      }
    } catch {
      setUsernameStatus('idle');
    }
  };

  const validate = () => {
    const errors = {};
    if (!name.trim()) errors.name = 'Full Candidate Name is required.';
    if (!username.trim()) errors.username = 'Candidate Username / Student ID is required.';
    const pwdErr = getPasswordError(password);
    if (pwdErr) errors.password = pwdErr;
    if (!college.trim()) errors.college = 'College / Campus is required.';
    if (!resolvedCourse) errors.course = 'Degree / Course is required.';
    if (!resolvedDepartment) errors.department = 'Department / Major is required.';
    if (!studyYear.trim()) errors.studyYear = 'Current Year of Study is required.';
    if (!graduationYear.trim() || !/^20\d{2}$/.test(graduationYear.trim())) {
      errors.graduationYear = 'Graduation Year is required.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(null);
    if (!validate()) return;

    setLoading(true);
    try {
      const check = await api.checkUsername(username.trim());
      if (check.available === false) {
        const msg = check.error || 'This username is already taken. Please choose another username.';
        setUsernameStatus('taken');
        setFieldErrors((prev) => ({ ...prev, username: msg }));
        setServerError(msg);
        setLoading(false);
        return;
      }
      setUsernameStatus('available');

      const res = await api.register({
        name: name.trim(),
        username: username.trim(),
        password,
        college: college.trim(),
        course: resolvedCourse,
        department: resolvedDepartment,
        studyYear: studyYear.trim(),
        graduationYear: graduationYear.trim(),
        targetRole: FIXED_TARGET_ROLE,
      });
      if (res.user) {
        onRegisterSuccess(res.user);
      }
    } catch (err) {
      const msg = err.message || 'Registration failed. The selected username may already exist.';
      setServerError(msg);
      if (msg.toLowerCase().includes('username') && msg.toLowerCase().includes('taken')) {
        setUsernameStatus('taken');
        setFieldErrors((prev) => ({ ...prev, username: msg }));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#111817] flex flex-col justify-center py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto bg-[#1C2927] rounded-xl border border-[#344540] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Academic Overview */}
        <div className="hidden lg:flex lg:col-span-4 bg-[#0C1412] border-r border-[#344540] p-8 flex-col justify-between text-[#E5F5F1]">
          <div>
            <div
              onClick={onGoLanding}
              className="flex items-center space-x-3 cursor-pointer group select-none"
            >
              <div className="w-9 h-9 rounded-lg bg-[#1C2927] border border-[#344540] flex items-center justify-center text-[#5EEAD4] font-mono font-bold text-sm group-hover:border-[#0F9F8F] transition-colors">
                TP
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-[#E5F5F1] block leading-none">
                  TechPlace
                </span>
                <span className="text-[11px] text-[#A7B8B3]">
                  Placement Readiness System
                </span>
              </div>
            </div>

            <div className="mt-10 space-y-3">
              <h2 className="text-2xl font-bold tracking-tight text-[#E5F5F1] leading-snug">
                Create your candidate record.
              </h2>
              <p className="text-xs text-[#A7B8B3] leading-relaxed">
                Your academic details populate your profile automatically so you can focus on DSA, Aptitude, and Core CS preparation for{' '}
                <strong className="text-[#E5F5F1]">{FIXED_TARGET_ROLE}</strong> roles.
              </p>
            </div>

            <div className="mt-8 space-y-3 pt-6 border-t border-[#344540] text-xs text-[#A7B8B3]">
              <div className="flex items-start space-x-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#5EEAD4] flex-shrink-0 mt-0.5" />
                <span>32-category DSA roadmap with balanced readiness scoring</span>
              </div>
              <div className="flex items-start space-x-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#5EEAD4] flex-shrink-0 mt-0.5" />
                <span>Quantitative, Logical, and Verbal aptitude tracking</span>
              </div>
              <div className="flex items-start space-x-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#5EEAD4] flex-shrink-0 mt-0.5" />
                <span>Untimed practice quizzes across 14 Core CS subjects</span>
              </div>
            </div>
          </div>

          <div className="pt-6 text-[11px] text-[#A7B8B3]">
            Add optional GitHub and LinkedIn links later inside Profile &amp; Settings.
          </div>
        </div>

        {/* Right Side: Registration Form */}
        <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between bg-[#1C2927]">
          <div>
            <div
              onClick={onGoLanding}
              className="flex lg:hidden items-center space-x-2.5 cursor-pointer mb-6"
            >
              <div className="w-9 h-9 rounded-lg bg-[#0C1412] border border-[#344540] flex items-center justify-center text-[#5EEAD4] font-mono font-bold text-xs">
                TP
              </div>
              <div>
                <span className="text-lg font-bold text-[#E5F5F1]">TechPlace</span>
                <span className="block text-[11px] text-[#A7B8B3]">Placement Readiness System</span>
              </div>
            </div>

            <div className="mb-5">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#E5F5F1]">
                New Candidate Registration
              </h1>
              <p className="mt-1 text-xs text-[#A7B8B3]">
                Complete all required personal and academic fields below to create your candidate dossier.
              </p>
            </div>

            {serverError && (
              <div className="mb-4 p-3.5 bg-[#EF4444]/10 border border-[#EF4444]/40 text-[#EF4444] text-xs rounded-lg flex items-start space-x-2.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span className="font-medium leading-relaxed">{serverError}</span>
              </div>
            )}

            <form noValidate onSubmit={handleSubmit} className="space-y-4">
              {/* Row 1: Full Name & Username */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#E5F5F1] mb-1">
                    Full Candidate Name <span className="text-[#5EEAD4]">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#A7B8B3] absolute left-3 top-2.5 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => { setName(e.target.value); clearFieldError('name'); }}
                      placeholder="e.g. Suresh Krishnan"
                      className={`w-full pl-9 pr-3 py-2 text-xs bg-[#16211F] border rounded-lg text-[#E5F5F1] placeholder-[#A7B8B3]/60 focus:outline-none ${
                        fieldErrors.name ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                      }`}
                    />
                  </div>
                  {fieldErrors.name && <p className="text-[11px] text-[#EF4444] mt-1">{fieldErrors.name}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#E5F5F1] mb-1">
                    Candidate Username / Student ID <span className="text-[#5EEAD4]">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#A7B8B3] absolute left-3 top-2.5 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value);
                        setUsernameStatus('idle');
                        clearFieldError('username');
                      }}
                      onBlur={handleUsernameBlur}
                      placeholder="Unique username or roll number"
                      className={`w-full pl-9 pr-3 py-2 text-xs bg-[#16211F] border rounded-lg text-[#E5F5F1] placeholder-[#A7B8B3]/60 font-mono focus:outline-none ${
                        fieldErrors.username ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                      }`}
                    />
                  </div>
                  {usernameStatus === 'available' && !fieldErrors.username && (
                    <p className="text-[11px] text-[#22C55E] mt-1">Username is available.</p>
                  )}
                  {fieldErrors.username && <p className="text-[11px] text-[#EF4444] mt-1">{fieldErrors.username}</p>}
                </div>
              </div>

              {/* Row 2: Password & College / Campus */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#E5F5F1] mb-1">
                    Password <span className="text-[#5EEAD4]">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#A7B8B3] absolute left-3 top-2.5 pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); clearFieldError('password'); }}
                      placeholder="Minimum 8 characters"
                      className={`w-full pl-9 pr-10 py-2 text-xs bg-[#16211F] border rounded-lg text-[#E5F5F1] placeholder-[#A7B8B3]/60 focus:outline-none ${
                        fieldErrors.password ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-2 p-1 text-[#A7B8B3] hover:text-[#E5F5F1] cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-x-2.5 gap-y-1 text-[10px]">
                    {passwordChecks.map((rule) => (
                      <span
                        key={rule.key}
                        className={`inline-flex items-center space-x-1 ${
                          rule.met ? 'text-[#22C55E]' : 'text-[#A7B8B3]'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3 flex-shrink-0" />
                        <span>{rule.label}</span>
                      </span>
                    ))}
                  </div>
                  {fieldErrors.password && <p className="text-[11px] text-[#EF4444] mt-1">{fieldErrors.password}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#E5F5F1] mb-1">
                    College / Campus <span className="text-[#5EEAD4]">*</span>
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-[#A7B8B3] absolute left-3 top-2.5 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={college}
                      onChange={(e) => { setCollege(e.target.value); clearFieldError('college'); }}
                      placeholder="e.g. PSG College of Technology"
                      className={`w-full pl-9 pr-3 py-2 text-xs bg-[#16211F] border rounded-lg text-[#E5F5F1] placeholder-[#A7B8B3]/60 focus:outline-none ${
                        fieldErrors.college ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                      }`}
                    />
                  </div>
                  {fieldErrors.college && <p className="text-[11px] text-[#EF4444] mt-1">{fieldErrors.college}</p>}
                </div>
              </div>

              {/* Row 3: Degree / Course & Department / Major */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#E5F5F1] mb-1">
                    Degree / Course <span className="text-[#5EEAD4]">*</span>
                  </label>
                  <div className="relative">
                    <GraduationCap className="w-4 h-4 text-[#A7B8B3] absolute left-3 top-2.5 pointer-events-none" />
                    <select
                      required
                      value={course}
                      onChange={(e) => { setCourse(e.target.value); clearFieldError('course'); }}
                      className={`w-full pl-9 pr-3 py-2 text-xs bg-[#16211F] border rounded-lg focus:outline-none ${
                        course ? 'text-[#E5F5F1]' : 'text-[#A7B8B3]'
                      } ${
                        fieldErrors.course ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                      }`}
                    >
                      <option value="" disabled hidden>Select Degree</option>
                      {DEGREE_OPTIONS.map((d) => (
                        <option key={d} value={d} className="text-[#E5F5F1] bg-[#16211F]">{d}</option>
                      ))}
                    </select>
                  </div>
                  {course === 'Other' && (
                    <input
                      type="text"
                      value={customCourse}
                      onChange={(e) => { setCustomCourse(e.target.value); clearFieldError('course'); }}
                      placeholder="Enter your degree / course"
                      className="mt-2 w-full px-3 py-1.5 text-xs bg-[#16211F] border border-[#344540] rounded-lg text-[#E5F5F1] placeholder-[#A7B8B3]/60 focus:outline-none focus:border-[#0F9F8F]"
                    />
                  )}
                  {fieldErrors.course && <p className="text-[11px] text-[#EF4444] mt-1">{fieldErrors.course}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#E5F5F1] mb-1">
                    Department / Major <span className="text-[#5EEAD4]">*</span>
                  </label>
                  <div className="relative">
                    <BookOpen className="w-4 h-4 text-[#A7B8B3] absolute left-3 top-2.5 pointer-events-none" />
                    <select
                      required
                      value={department}
                      onChange={(e) => { setDepartment(e.target.value); clearFieldError('department'); }}
                      className={`w-full pl-9 pr-3 py-2 text-xs bg-[#16211F] border rounded-lg focus:outline-none ${
                        department ? 'text-[#E5F5F1]' : 'text-[#A7B8B3]'
                      } ${
                        fieldErrors.department ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                      }`}
                    >
                      <option value="" disabled hidden>Select Department</option>
                      {DEPARTMENT_OPTIONS.map((dep) => (
                        <option key={dep} value={dep} className="text-[#E5F5F1] bg-[#16211F]">{dep}</option>
                      ))}
                    </select>
                  </div>
                  {department === 'Other' && (
                    <input
                      type="text"
                      value={customDepartment}
                      onChange={(e) => { setCustomDepartment(e.target.value); clearFieldError('department'); }}
                      placeholder="Enter your department / major"
                      className="mt-2 w-full px-3 py-1.5 text-xs bg-[#16211F] border border-[#344540] rounded-lg text-[#E5F5F1] placeholder-[#A7B8B3]/60 focus:outline-none focus:border-[#0F9F8F]"
                    />
                  )}
                  {fieldErrors.department && <p className="text-[11px] text-[#EF4444] mt-1">{fieldErrors.department}</p>}
                </div>
              </div>

              {/* Row 4: Current Year of Study & Graduation Year */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#E5F5F1] mb-1">
                    Current Year of Study <span className="text-[#5EEAD4]">*</span>
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-[#A7B8B3] absolute left-3 top-2.5 pointer-events-none" />
                    <select
                      required
                      value={studyYear}
                      onChange={(e) => { setStudyYear(e.target.value); clearFieldError('studyYear'); }}
                      className={`w-full pl-9 pr-3 py-2 text-xs bg-[#16211F] border rounded-lg focus:outline-none ${
                        studyYear ? 'text-[#E5F5F1]' : 'text-[#A7B8B3]'
                      } ${
                        fieldErrors.studyYear ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                      }`}
                    >
                      <option value="" disabled hidden>Select Current Year</option>
                      {STUDY_YEAR_OPTIONS.map((yr) => (
                        <option key={yr} value={yr} className="text-[#E5F5F1] bg-[#16211F]">{yr}</option>
                      ))}
                    </select>
                  </div>
                  {fieldErrors.studyYear && <p className="text-[11px] text-[#EF4444] mt-1">{fieldErrors.studyYear}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#E5F5F1] mb-1">
                    Graduation Year / Batch <span className="text-[#5EEAD4]">*</span>
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-[#A7B8B3] absolute left-3 top-2.5 pointer-events-none" />
                    <select
                      required
                      value={graduationYear}
                      onChange={(e) => { setGraduationYear(e.target.value); clearFieldError('graduationYear'); }}
                      className={`w-full pl-9 pr-3 py-2 text-xs bg-[#16211F] border rounded-lg font-mono focus:outline-none ${
                        graduationYear ? 'text-[#E5F5F1]' : 'text-[#A7B8B3]'
                      } ${
                        fieldErrors.graduationYear ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                      }`}
                    >
                      <option value="" disabled hidden>Select Graduation Year</option>
                      {GRADUATION_YEAR_OPTIONS.map((yr) => (
                        <option key={yr} value={yr} className="text-[#E5F5F1] bg-[#16211F]">{yr}</option>
                      ))}
                    </select>
                  </div>
                  {fieldErrors.graduationYear && <p className="text-[11px] text-[#EF4444] mt-1">{fieldErrors.graduationYear}</p>}
                </div>
              </div>

              {/* Row 5: Fixed Read-Only Target Placement Role */}
              <div>
                <label className="block text-xs font-semibold text-[#E5F5F1] mb-1">
                  Target Placement Role
                </label>
                <div className="relative">
                  <Briefcase className="w-4 h-4 text-[#5EEAD4] absolute left-3 top-2.5 pointer-events-none" />
                  <input
                    type="text"
                    readOnly
                    value={FIXED_TARGET_ROLE}
                    aria-label="Target Placement Role"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-[#16211F]/70 border border-[#344540] rounded-lg text-[#E5F5F1] font-medium cursor-not-allowed focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 text-xs sm:text-sm font-semibold text-[#E5F5F1] bg-[#0F9F8F] hover:bg-[#0D887B] rounded-lg transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <span>{loading ? 'Creating Candidate Record...' : 'Complete Registration'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>

          <div className="mt-6 pt-5 border-t border-[#344540] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="text-[#A7B8B3] text-center sm:text-left">
              Already registered?{' '}
              <button
                type="button"
                onClick={onGoLogin}
                className="font-semibold text-[#5EEAD4] hover:underline focus:outline-none ml-1 cursor-pointer"
              >
                Sign In to Workbench &rarr;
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
