import React, { useState } from 'react';
import { X, User, Building2, Calendar, Check, AlertCircle } from 'lucide-react';
import { api } from '../api/client';
import { FIXED_TARGET_ROLE, GRADUATION_YEAR_OPTIONS } from '../constants/academics';

export default function ProfileModal({ isOpen, onClose, user, onUserUpdated }) {
  if (!isOpen) return null;

  const [name, setName] = useState(user?.name || '');
  const [college, setCollege] = useState(user?.college || '');
  const [graduationYear, setGraduationYear] = useState(user?.graduationYear || '2027');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const res = await api.updateProfile({
        name: name.trim(),
        college: college.trim(),
        targetRole: FIXED_TARGET_ROLE,
        graduationYear: graduationYear.trim() || '2027',
      });
      if (res.user) {
        onUserUpdated(res.user);
        setMsg({ type: 'success', text: 'Profile updated successfully' });
        setTimeout(() => {
          onClose();
        }, 700);
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Failed to update profile' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4">
      <div className="bg-[#1C2927] rounded-xl shadow-xl border border-[#344540] w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#344540]">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#16211F] text-[#5EEAD4] border border-[#344540] flex items-center justify-center font-bold">
              <User className="w-4 h-4 text-[#5EEAD4]" />
            </div>
            <h3 className="font-bold text-[#E5F5F1] text-sm sm:text-base">Profile &amp; Settings</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-[#A7B8B3] hover:text-[#E5F5F1] hover:bg-[#16211F] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {msg && (
            <div className={`p-3 rounded-lg text-xs flex items-center space-x-2 ${
              msg.type === 'success' ? 'bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/35' : 'bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/35'
            }`}>
              {msg.type === 'success' ? <Check className="w-4 h-4 flex-shrink-0 text-[#22C55E]" /> : <AlertCircle className="w-4 h-4 flex-shrink-0 text-[#EF4444]" />}
              <span className="font-medium">{msg.text}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#E5F5F1] mb-1">Username (Login ID)</label>
            <input
              type="text"
              disabled
              value={user?.username || ''}
              className="w-full px-3 py-2 text-xs bg-[#16211F]/70 border border-[#344540] rounded-lg text-[#A7B8B3] cursor-not-allowed font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#E5F5F1] mb-1">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-[#A7B8B3] absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter full name"
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-[#344540] rounded-lg focus:outline-none focus:border-[#0F9F8F] transition-all text-[#E5F5F1] bg-[#16211F] placeholder-[#A7B8B3]/60"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#E5F5F1] mb-1">College / University</label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-[#A7B8B3] absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="Enter college or campus"
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-[#344540] rounded-lg focus:outline-none focus:border-[#0F9F8F] transition-all text-[#E5F5F1] bg-[#16211F] placeholder-[#A7B8B3]/60"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#E5F5F1] mb-1">Grad Year</label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-[#A7B8B3] absolute left-3 top-2.5 pointer-events-none" />
                <select
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  className="w-full pl-9 pr-2 py-2 text-xs sm:text-sm bg-[#16211F] border border-[#344540] rounded-lg text-[#E5F5F1] focus:outline-none focus:border-[#0F9F8F] transition-all"
                >
                  {GRADUATION_YEAR_OPTIONS.map((yr) => (
                    <option key={yr} value={yr}>{yr}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-[#A7B8B3] hover:text-[#E5F5F1] hover:bg-[#16211F] rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-xs font-semibold text-[#E5F5F1] bg-[#0F9F8F] hover:bg-[#0D887B] rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
