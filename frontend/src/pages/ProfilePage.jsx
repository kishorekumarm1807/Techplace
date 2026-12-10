import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  Mail,
  Building2,
  GraduationCap,
  Calendar,
  Save,
  X,
  Edit3,
  Camera,
  Trash2,
  Github,
  Linkedin,
  ExternalLink,
  Briefcase,
  Info
} from 'lucide-react';
import { api } from '../api/client';
import ToastBanner from '../components/ToastBanner';
import {
  FIXED_TARGET_ROLE,
  DEGREE_OPTIONS,
  DEPARTMENT_OPTIONS,
  STUDY_YEAR_OPTIONS,
  GRADUATION_YEAR_OPTIONS,
} from '../constants/academics';

function formatDate(ts) {
  if (!ts) return 'Active Member';
  const d = new Date(Number(ts));
  if (Number.isNaN(d.getTime())) return 'Active Member';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function isValidEmail(val) {
  if (!val) return true;
  return /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(val.trim());
}

function isValidOptionalUrl(val) {
  if (!val || !val.trim()) return true;
  const trimmed = val.trim();
  const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(normalized);
    return parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

function normalizeUrlForDisplay(url) {
  if (!url || !url.trim()) return '';
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function resizeImageToDataUrl(file, maxSize = 256) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const ratio = Math.min(maxSize / img.width, maxSize / img.height, 1);
        const width = Math.max(1, Math.round(img.width * ratio));
        const height = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => reject(new Error('Could not decode selected image file.'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Failed to read selected image file.'));
    reader.readAsDataURL(file);
  });
}

export default function ProfilePage({ user, onUserUpdated, dashboardData }) {
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    college: '',
    course: '',
    customCourse: '',
    department: '',
    customDepartment: '',
    studyYear: '',
    graduationYear: '',
    githubUrl: '',
    linkedinUrl: '',
    avatarUrl: '',
  });

  const syncFormFromUser = (u) => {
    const rawCourse = u?.course || '';
    const rawDept = u?.department || '';
    const isPresetCourse = !rawCourse || DEGREE_OPTIONS.includes(rawCourse);
    const isPresetDept = !rawDept || DEPARTMENT_OPTIONS.includes(rawDept);

    setForm({
      name: u?.name || '',
      email: u?.email || '',
      college: u?.college || '',
      course: isPresetCourse ? rawCourse : 'Other',
      customCourse: isPresetCourse ? '' : rawCourse,
      department: isPresetDept ? rawDept : 'Other',
      customDepartment: isPresetDept ? '' : rawDept,
      studyYear: u?.studyYear || '',
      graduationYear: u?.graduationYear || '2027',
      githubUrl: u?.githubUrl || '',
      linkedinUrl: u?.linkedinUrl || '',
      avatarUrl: u?.avatarUrl || '',
    });
  };

  useEffect(() => {
    if (user && !isEditing) {
      syncFormFromUser(user);
    }
  }, [user, isEditing]);

  const handleField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const handleAvatarSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setMsg({ type: 'error', text: 'Please select a valid image file (PNG, JPG, WebP).' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMsg({ type: 'error', text: 'Image must be smaller than 5 MB.' });
      return;
    }
    try {
      const dataUrl = await resizeImageToDataUrl(file, 256);
      if (isEditing) {
        handleField('avatarUrl', dataUrl);
      } else {
        setSaving(true);
        const res = await api.updateProfile({ avatarUrl: dataUrl });
        if (res.user) {
          onUserUpdated(res.user);
          setMsg({ type: 'success', text: 'Profile photo updated.' });
        }
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Could not process profile photo.' });
    } finally {
      setSaving(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveAvatar = async () => {
    if (isEditing) {
      handleField('avatarUrl', '');
      return;
    }
    setSaving(true);
    setMsg(null);
    try {
      const res = await api.updateProfile({ avatarUrl: '' });
      if (res.user) {
        onUserUpdated(res.user);
        setMsg({ type: 'success', text: 'Profile photo removed.' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Failed to remove profile photo.' });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    syncFormFromUser(user);
    setFieldErrors({});
    setIsEditing(false);
    setMsg(null);
  };

  const resolvedCourse = form.course === 'Other' ? form.customCourse.trim() : form.course.trim();
  const resolvedDept = form.department === 'Other' ? form.customDepartment.trim() : form.department.trim();

  const validateProfileForm = () => {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Full Name is required.';
    if (form.email.trim() && !isValidEmail(form.email)) errors.email = 'Please enter a valid email address.';
    if (!form.college.trim()) errors.college = 'College / University is required.';
    if (!resolvedCourse) errors.course = 'Degree / Course is required.';
    if (!resolvedDept) errors.department = 'Department / Major is required.';
    if (!form.studyYear.trim()) errors.studyYear = 'Current Year of Study is required.';
    if (!form.graduationYear.trim() || !/^20\d{2}$/.test(form.graduationYear.trim())) {
      errors.graduationYear = 'Valid 4-digit Graduation Year is required.';
    }
    if (form.githubUrl.trim() && !isValidOptionalUrl(form.githubUrl)) {
      errors.githubUrl = 'Enter a valid GitHub URL (e.g. https://github.com/username).';
    }
    if (form.linkedinUrl.trim() && !isValidOptionalUrl(form.linkedinUrl)) {
      errors.linkedinUrl = 'Enter a valid LinkedIn URL (e.g. https://linkedin.com/in/username).';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setMsg(null);
    if (!validateProfileForm()) {
      setMsg({ type: 'error', text: 'Please fill in all compulsory Personal and Academic details.' });
      return;
    }

    setSaving(true);
    try {
      const res = await api.updateProfile({
        name: form.name.trim(),
        email: form.email.trim(),
        college: form.college.trim(),
        course: resolvedCourse,
        department: resolvedDept,
        studyYear: form.studyYear.trim(),
        graduationYear: form.graduationYear.trim(),
        githubUrl: form.githubUrl.trim(),
        linkedinUrl: form.linkedinUrl.trim(),
        avatarUrl: form.avatarUrl || '',
      });
      if (res.user) {
        onUserUpdated(res.user);
        setIsEditing(false);
        setFieldErrors({});
        setMsg({ type: 'success', text: 'Profile changes saved cleanly to your account.' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Failed to update profile.' });
    } finally {
      setSaving(false);
    }
  };

  const streak = dashboardData?.streak || dashboardData?.scores?.streak || {};
  const currentStreak = streak.currentStreak ?? 0;
  const overall = dashboardData?.scores?.overallReadiness ?? 0;
  const dsaSolved = dashboardData?.scores?.dsaStats?.uniqueSolved ?? dashboardData?.scores?.dsaStats?.totalSolved ?? 0;
  const dsaScore = dashboardData?.scores?.dsaScore ?? 0;
  const coreCompleted = dashboardData?.scores?.coreStats?.completedTopics ?? 0;
  const coreTotal = dashboardData?.scores?.coreStats?.totalTopics ?? 82;
  const aptSolved = dashboardData?.scores?.aptitudeStats?.totalProblemsSolved ?? 0;

  const needsAcademicCompletion =
    !user?.college?.trim() ||
    !user?.course?.trim() ||
    !user?.department?.trim() ||
    !user?.studyYear?.trim() ||
    !user?.graduationYear?.trim();

  const displayName = (isEditing ? form.name : user?.name) || user?.username || 'Candidate';
  const displayAvatar = isEditing ? form.avatarUrl : user?.avatarUrl;
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'TP';

  const studentUid = `TP-${user?.graduationYear || '2027'}-${String(user?.id || '001').slice(0, 6).toUpperCase()}`;

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      <ToastBanner notification={msg} onDismiss={() => setMsg(null)} />

      {/* Prompt older accounts with missing academic fields */}
      {needsAcademicCompletion && !isEditing && (
        <div className="p-4 rounded-xl bg-[#1C2927] border border-[#5EEAD4]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-start space-x-2.5">
            <Info className="w-4 h-4 text-[#5EEAD4] flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-[#E5F5F1] block">Complete your Academic Profile</span>
              <span className="text-[#A7B8B3]">
                Please complete your college, degree, department, and year of study details.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              syncFormFromUser(user);
              setIsEditing(true);
            }}
            className="px-3.5 py-2 rounded-lg bg-[#0F9F8F] hover:bg-[#0D887B] text-[#E5F5F1] font-semibold whitespace-nowrap cursor-pointer self-start sm:self-auto"
          >
            Complete Academic Details
          </button>
        </div>
      )}

      {/* Profile Header & Inline Readiness Strip */}
      <section className="bg-[#1C2927] border border-[#344540] rounded-xl p-6 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="relative flex-shrink-0 self-start sm:self-auto">
              {displayAvatar ? (
                <img
                  src={displayAvatar}
                  alt={displayName}
                  className="w-20 h-20 rounded-xl object-cover border border-[#344540] bg-[#16211F]"
                />
              ) : (
                <div className="w-20 h-20 rounded-xl bg-[#16211F] border border-[#344540] text-[#5EEAD4] flex items-center justify-center font-mono font-bold text-2xl">
                  {initials}
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarSelected}
                className="hidden"
              />
            </div>

            <div className="space-y-1.5">
              <h1 className="text-xl sm:text-2xl font-bold text-[#E5F5F1] tracking-tight">
                {displayName}
              </h1>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#A7B8B3]">
                <span className="font-mono text-[#5EEAD4]">@{user?.username}</span>
                <span>{FIXED_TARGET_ROLE}</span>
                {user?.college && (
                  <span className="flex items-center space-x-1">
                    <Building2 className="w-3.5 h-3.5 text-[#A7B8B3]" />
                    <span>{user.college}</span>
                  </span>
                )}
                <span className="flex items-center space-x-1">
                  <Calendar className="w-3.5 h-3.5 text-[#A7B8B3]" />
                  <span>Batch {user?.graduationYear || '2027'}</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#16211F] hover:bg-[#243532] border border-[#344540] text-[11px] font-medium text-[#E5F5F1] transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Camera className="w-3.5 h-3.5 text-[#5EEAD4]" />
                  <span>{displayAvatar ? 'Change Photo' : 'Upload Photo'}</span>
                </button>
                {displayAvatar && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleRemoveAvatar}
                    className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-[#16211F] hover:bg-[#243532] border border-[#344540] text-[11px] font-medium text-[#A7B8B3] hover:text-[#E5F5F1] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="self-start md:self-center">
            {!isEditing ? (
              <button
                type="button"
                onClick={() => {
                  syncFormFromUser(user);
                  setFieldErrors({});
                  setIsEditing(true);
                  setMsg(null);
                }}
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-[#0F9F8F] hover:bg-[#0D887B] text-[#E5F5F1] text-xs font-semibold transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCancel}
                className="inline-flex items-center space-x-1.5 px-3.5 py-2.5 rounded-lg bg-[#16211F] hover:bg-[#243532] border border-[#344540] text-xs font-semibold text-[#E5F5F1] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
            )}
          </div>
        </div>

        {/* Metrics Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#344540] mt-6 pt-5 border-t border-[#344540]">
          <div className="py-2 sm:pr-4">
            <span className="text-[11px] text-[#A7B8B3] block">Overall Readiness</span>
            <span className="text-lg font-bold font-mono text-[#5EEAD4] mt-0.5 block">{overall}%</span>
          </div>
          <div className="py-2 sm:px-4">
            <span className="text-[11px] text-[#A7B8B3] block">Coding Solved</span>
            <span className="text-lg font-bold font-mono text-[#E5F5F1] mt-0.5 block">
              {dsaSolved} <span className="text-xs font-normal text-[#A7B8B3]">({dsaScore}%)</span>
            </span>
          </div>
          <div className="py-2 sm:px-4">
            <span className="text-[11px] text-[#A7B8B3] block">Core CS Topics</span>
            <span className="text-lg font-bold font-mono text-[#E5F5F1] mt-0.5 block">{coreCompleted}/{coreTotal}</span>
          </div>
          <div className="py-2 sm:pl-4">
            <span className="text-[11px] text-[#A7B8B3] block">Study Streak</span>
            <span className="text-lg font-bold font-mono text-[#E5F5F1] mt-0.5 block">
              {currentStreak} days <span className="text-xs font-normal text-[#A7B8B3]">&bull; {aptSolved} apt</span>
            </span>
          </div>
        </div>
      </section>

      {/* Main Profile Sections */}
      <form noValidate onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* A. Personal Information */}
          <section className="bg-[#1C2927] border border-[#344540] rounded-xl p-6 space-y-4">
            <div className="flex items-center space-x-2.5 pb-3 border-b border-[#344540]">
              <User className="w-4 h-4 text-[#5EEAD4]" />
              <h2 className="text-sm font-bold text-[#E5F5F1]">Personal Information</h2>
            </div>

            <div className="space-y-4">
              {/* Full Name (Required) */}
              <div>
                <label className="block text-[11px] font-semibold text-[#A7B8B3] mb-1">
                  Full Name {isEditing && <span className="text-[#5EEAD4]">*</span>}
                </label>
                {isEditing ? (
                  <>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => handleField('name', e.target.value)}
                      placeholder="Your full name"
                      className={`w-full px-3.5 py-2 text-xs bg-[#16211F] border rounded-lg text-[#E5F5F1] focus:outline-none ${
                        fieldErrors.name ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                      }`}
                    />
                    {fieldErrors.name && <p className="text-[11px] text-[#EF4444] mt-1">{fieldErrors.name}</p>}
                  </>
                ) : (
                  <p className="text-xs font-semibold text-[#E5F5F1] py-1">{user?.name || 'Not set'}</p>
                )}
              </div>

              {/* Email Address (Optional) */}
              <div>
                <label className="block text-[11px] font-semibold text-[#A7B8B3] mb-1">
                  Email Address <span className="text-[#A7B8B3]/70 font-normal">(Optional)</span>
                </label>
                {isEditing ? (
                  <>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => handleField('email', e.target.value)}
                      placeholder="student@university.edu"
                      className={`w-full px-3.5 py-2 text-xs bg-[#16211F] border rounded-lg text-[#E5F5F1] focus:outline-none ${
                        fieldErrors.email ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                      }`}
                    />
                    {fieldErrors.email && <p className="text-[11px] text-[#EF4444] mt-1">{fieldErrors.email}</p>}
                  </>
                ) : (
                  <p className="text-xs text-[#E5F5F1] py-1 flex items-center space-x-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#A7B8B3]" />
                    <span>{user?.email || 'No email added'}</span>
                  </p>
                )}
              </div>

              {/* Target Placement Role — Fixed & Strictly Read-Only */}
              <div className="pt-3 border-t border-[#344540]">
                <label className="block text-[11px] font-semibold text-[#A7B8B3] mb-1">
                  Target Placement Role
                </label>
                <div className="flex items-center space-x-2 py-1 text-xs font-semibold text-[#E5F5F1]">
                  <Briefcase className="w-3.5 h-3.5 text-[#5EEAD4]" />
                  <span>{FIXED_TARGET_ROLE}</span>
                </div>
              </div>
            </div>
          </section>

          {/* B. Academic Details (All 5 Compulsory) */}
          <section className="bg-[#1C2927] border border-[#344540] rounded-xl p-6 space-y-4">
            <div className="flex items-center space-x-2.5 pb-3 border-b border-[#344540]">
              <GraduationCap className="w-4 h-4 text-[#5EEAD4]" />
              <h2 className="text-sm font-bold text-[#E5F5F1]">Academic Details</h2>
            </div>

            <div className="space-y-3.5">
              {/* 1. College / University */}
              <div>
                <label className="block text-[11px] font-semibold text-[#A7B8B3] mb-1">
                  College / University {isEditing && <span className="text-[#5EEAD4]">*</span>}
                </label>
                {isEditing ? (
                  <>
                    <input
                      type="text"
                      required
                      value={form.college}
                      onChange={(e) => handleField('college', e.target.value)}
                      placeholder="e.g. PSG College of Technology"
                      className={`w-full px-3.5 py-2 text-xs bg-[#16211F] border rounded-lg text-[#E5F5F1] focus:outline-none ${
                        fieldErrors.college ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                      }`}
                    />
                    {fieldErrors.college && <p className="text-[11px] text-[#EF4444] mt-1">{fieldErrors.college}</p>}
                  </>
                ) : (
                  <p className="text-xs font-medium text-[#E5F5F1] py-1">
                    {user?.college || <span className="text-[#A7B8B3]">Not provided</span>}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* 2. Degree / Course */}
                <div>
                  <label className="block text-[11px] font-semibold text-[#A7B8B3] mb-1">
                    Degree / Course {isEditing && <span className="text-[#5EEAD4]">*</span>}
                  </label>
                  {isEditing ? (
                    <>
                      <select
                        required
                        value={form.course}
                        onChange={(e) => handleField('course', e.target.value)}
                        className={`w-full px-3 py-2 text-xs bg-[#16211F] border rounded-lg focus:outline-none ${
                          form.course ? 'text-[#E5F5F1]' : 'text-[#A7B8B3]'
                        } ${
                          fieldErrors.course ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                        }`}
                      >
                        <option value="" disabled hidden>Select Degree</option>
                        {DEGREE_OPTIONS.map((deg) => (
                          <option key={deg} value={deg} className="text-[#E5F5F1] bg-[#16211F]">{deg}</option>
                        ))}
                      </select>
                      {form.course === 'Other' && (
                        <input
                          type="text"
                          value={form.customCourse}
                          onChange={(e) => handleField('customCourse', e.target.value)}
                          placeholder="Enter your degree"
                          className="mt-2 w-full px-3 py-1.5 text-xs bg-[#16211F] border border-[#344540] rounded-lg text-[#E5F5F1] focus:outline-none focus:border-[#0F9F8F]"
                        />
                      )}
                      {fieldErrors.course && <p className="text-[11px] text-[#EF4444] mt-1">{fieldErrors.course}</p>}
                    </>
                  ) : (
                    <p className="text-xs font-medium text-[#E5F5F1] py-1">
                      {user?.course || <span className="text-[#A7B8B3]">Not provided</span>}
                    </p>
                  )}
                </div>

                {/* 3. Department / Major */}
                <div>
                  <label className="block text-[11px] font-semibold text-[#A7B8B3] mb-1">
                    Department / Major {isEditing && <span className="text-[#5EEAD4]">*</span>}
                  </label>
                  {isEditing ? (
                    <>
                      <select
                        required
                        value={form.department}
                        onChange={(e) => handleField('department', e.target.value)}
                        className={`w-full px-3 py-2 text-xs bg-[#16211F] border rounded-lg focus:outline-none ${
                          form.department ? 'text-[#E5F5F1]' : 'text-[#A7B8B3]'
                        } ${
                          fieldErrors.department ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                        }`}
                      >
                        <option value="" disabled hidden>Select Department</option>
                        {DEPARTMENT_OPTIONS.map((d) => (
                          <option key={d} value={d} className="text-[#E5F5F1] bg-[#16211F]">{d}</option>
                        ))}
                      </select>
                      {form.department === 'Other' && (
                        <input
                          type="text"
                          value={form.customDepartment}
                          onChange={(e) => handleField('customDepartment', e.target.value)}
                          placeholder="Enter department"
                          className="mt-2 w-full px-3 py-1.5 text-xs bg-[#16211F] border border-[#344540] rounded-lg text-[#E5F5F1] focus:outline-none focus:border-[#0F9F8F]"
                        />
                      )}
                      {fieldErrors.department && <p className="text-[11px] text-[#EF4444] mt-1">{fieldErrors.department}</p>}
                    </>
                  ) : (
                    <p className="text-xs font-medium text-[#E5F5F1] py-1">
                      {user?.department || <span className="text-[#A7B8B3]">Not provided</span>}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* 4. Current Year of Study */}
                <div>
                  <label className="block text-[11px] font-semibold text-[#A7B8B3] mb-1">
                    Current Year of Study {isEditing && <span className="text-[#5EEAD4]">*</span>}
                  </label>
                  {isEditing ? (
                    <>
                      <select
                        required
                        value={form.studyYear}
                        onChange={(e) => handleField('studyYear', e.target.value)}
                        className={`w-full px-3 py-2 text-xs bg-[#16211F] border rounded-lg focus:outline-none ${
                          form.studyYear ? 'text-[#E5F5F1]' : 'text-[#A7B8B3]'
                        } ${
                          fieldErrors.studyYear ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                        }`}
                      >
                        <option value="" disabled hidden>Select Current Year</option>
                        {STUDY_YEAR_OPTIONS.map((yr) => (
                          <option key={yr} value={yr} className="text-[#E5F5F1] bg-[#16211F]">{yr}</option>
                        ))}
                      </select>
                      {fieldErrors.studyYear && <p className="text-[11px] text-[#EF4444] mt-1">{fieldErrors.studyYear}</p>}
                    </>
                  ) : (
                    <p className="text-xs font-medium text-[#E5F5F1] py-1">
                      {user?.studyYear || <span className="text-[#A7B8B3]">Not provided</span>}
                    </p>
                  )}
                </div>

                {/* 5. Graduation Year */}
                <div>
                  <label className="block text-[11px] font-semibold text-[#A7B8B3] mb-1">
                    Graduation Year {isEditing && <span className="text-[#5EEAD4]">*</span>}
                  </label>
                  {isEditing ? (
                    <>
                      <select
                        required
                        value={GRADUATION_YEAR_OPTIONS.includes(form.graduationYear) ? form.graduationYear : '2027'}
                        onChange={(e) => handleField('graduationYear', e.target.value)}
                        className={`w-full px-3 py-2 text-xs bg-[#16211F] border rounded-lg text-[#E5F5F1] font-mono focus:outline-none ${
                          fieldErrors.graduationYear ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                        }`}
                      >
                        <option value="" disabled hidden>Select Graduation Year</option>
                        {GRADUATION_YEAR_OPTIONS.map((yr) => (
                          <option key={yr} value={yr} className="text-[#E5F5F1] bg-[#16211F]">{yr}</option>
                        ))}
                      </select>
                      {fieldErrors.graduationYear && <p className="text-[11px] text-[#EF4444] mt-1">{fieldErrors.graduationYear}</p>}
                    </>
                  ) : (
                    <p className="text-xs font-mono font-medium text-[#E5F5F1] py-1">{user?.graduationYear || '2027'}</p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* C. Professional Links (Optional) */}
          <section className="bg-[#1C2927] border border-[#344540] rounded-xl p-6 space-y-4">
            <div className="flex items-center space-x-2.5 pb-3 border-b border-[#344540]">
              <Github className="w-4 h-4 text-[#5EEAD4]" />
              <h2 className="text-sm font-bold text-[#E5F5F1]">Professional Links</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-[#A7B8B3] mb-1">
                  GitHub URL <span className="text-[#A7B8B3]/70 font-normal">(Optional)</span>
                </label>
                {isEditing ? (
                  <>
                    <input
                      type="text"
                      value={form.githubUrl}
                      onChange={(e) => handleField('githubUrl', e.target.value)}
                      placeholder="https://github.com/username"
                      className={`w-full px-3.5 py-2 text-xs bg-[#16211F] border rounded-lg text-[#E5F5F1] font-mono focus:outline-none ${
                        fieldErrors.githubUrl ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                      }`}
                    />
                    {fieldErrors.githubUrl && <p className="text-[11px] text-[#EF4444] mt-1">{fieldErrors.githubUrl}</p>}
                  </>
                ) : user?.githubUrl ? (
                  <a
                    href={normalizeUrlForDisplay(user.githubUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 text-xs text-[#5EEAD4] hover:text-[#E5F5F1] hover:underline py-1"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span className="truncate max-w-xs font-mono">{user.githubUrl}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <p className="text-xs text-[#A7B8B3]/70 py-1">No GitHub profile linked</p>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#A7B8B3] mb-1">
                  LinkedIn URL <span className="text-[#A7B8B3]/70 font-normal">(Optional)</span>
                </label>
                {isEditing ? (
                  <>
                    <input
                      type="text"
                      value={form.linkedinUrl}
                      onChange={(e) => handleField('linkedinUrl', e.target.value)}
                      placeholder="https://linkedin.com/in/username"
                      className={`w-full px-3.5 py-2 text-xs bg-[#16211F] border rounded-lg text-[#E5F5F1] font-mono focus:outline-none ${
                        fieldErrors.linkedinUrl ? 'border-[#EF4444]' : 'border-[#344540] focus:border-[#0F9F8F]'
                      }`}
                    />
                    {fieldErrors.linkedinUrl && <p className="text-[11px] text-[#EF4444] mt-1">{fieldErrors.linkedinUrl}</p>}
                  </>
                ) : user?.linkedinUrl ? (
                  <a
                    href={normalizeUrlForDisplay(user.linkedinUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 text-xs text-[#5EEAD4] hover:text-[#E5F5F1] hover:underline py-1"
                  >
                    <Linkedin className="w-3.5 h-3.5" />
                    <span className="truncate max-w-xs font-mono">{user.linkedinUrl}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <p className="text-xs text-[#A7B8B3]/70 py-1">No LinkedIn profile linked</p>
                )}
              </div>
            </div>
          </section>

          {/* D. Account Information */}
          <section className="bg-[#1C2927] border border-[#344540] rounded-xl p-6 space-y-4">
            <div className="flex items-center space-x-2.5 pb-3 border-b border-[#344540]">
              <User className="w-4 h-4 text-[#5EEAD4]" />
              <h2 className="text-sm font-bold text-[#E5F5F1]">Account Information</h2>
            </div>

            <div className="divide-y divide-[#344540] text-xs">
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#A7B8B3]">Account Username</span>
                <span className="font-mono font-semibold text-[#E5F5F1]">@{user?.username}</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#A7B8B3]">Candidate ID</span>
                <span className="font-mono font-semibold text-[#5EEAD4]">{studentUid}</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#A7B8B3]">Account Created</span>
                <span className="font-mono text-[#E5F5F1]">{formatDate(user?.createdAt)}</span>
              </div>
            </div>
          </section>
        </div>

        {/* Save Bar in Edit Mode */}
        {isEditing && (
          <div className="bg-[#1C2927] border border-[#0F9F8F]/60 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs text-[#A7B8B3]">
              Compulsory fields are marked with <span className="text-[#5EEAD4]">*</span>. Save changes to update your account.
            </span>
            <div className="flex items-center space-x-2.5 self-end sm:self-auto">
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 text-xs font-semibold text-[#A7B8B3] hover:text-[#E5F5F1] rounded-lg border border-[#344540] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center space-x-1.5 px-5 py-2 text-xs font-semibold text-[#E5F5F1] bg-[#0F9F8F] hover:bg-[#0D887B] rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
