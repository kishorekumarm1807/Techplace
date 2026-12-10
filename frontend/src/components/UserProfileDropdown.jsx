import React, { useState, useRef, useEffect } from 'react';
import { LogOut, Target, Settings, ChevronDown, LayoutDashboard } from 'lucide-react';

export default function UserProfileDropdown({ user, onNavigate, onLogout }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (action) => {
    setIsOpen(false);
    action();
  };

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : (user?.username ? user.username.charAt(0).toUpperCase() : 'U');

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 p-1.5 sm:px-3 sm:py-1.5 rounded-lg bg-[#1C2927] hover:bg-[#243532] border border-[#344540] transition-all cursor-pointer focus:outline-none"
        aria-expanded={isOpen}
        aria-haspopup="true"
        title="Account & Profile menu"
      >
        {user?.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={user?.name || 'Avatar'}
            className="w-6 h-6 rounded-md object-cover border border-[#344540] flex-shrink-0"
          />
        ) : (
          <div className="w-6 h-6 rounded-md bg-[#16211F] border border-[#344540] text-[#5EEAD4] font-bold text-xs flex items-center justify-center flex-shrink-0">
            {initial}
          </div>
        )}
        <div className="hidden sm:flex flex-col text-left leading-none max-w-[120px]">
          <span className="text-xs font-medium text-[#E5F5F1] truncate">
            {user?.name || user?.username}
          </span>
          <span className="text-[10px] text-[#A7B8B3] font-mono truncate mt-0.5">
            @{user?.username}
          </span>
        </div>
        <ChevronDown className={`w-3.5 h-3.5 text-[#A7B8B3] transition-transform duration-150 ${isOpen ? 'rotate-180 text-[#E5F5F1]' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 rounded-lg bg-[#1C2927] border border-[#344540] shadow-xl p-2 z-50 animate-in fade-in zoom-in-95 duration-100">
          <div className="p-3 bg-[#16211F] rounded-lg border border-[#344540] mb-1">
            <div className="flex items-center space-x-3">
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user?.name || 'Avatar'}
                  className="w-9 h-9 rounded-lg object-cover border border-[#344540] flex-shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-lg bg-[#1C2927] border border-[#344540] text-[#5EEAD4] font-bold text-sm flex items-center justify-center flex-shrink-0">
                  {initial}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <span className="font-semibold text-xs text-[#E5F5F1] truncate block">
                  {user?.name || 'Student Candidate'}
                </span>
                <span className="text-[10px] text-[#A7B8B3] font-mono truncate block">
                  @{user?.username}
                </span>
              </div>
            </div>

            {user?.college && (
              <div className="mt-2 pt-2 border-t border-[#344540] text-[10px] text-[#A7B8B3] truncate flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0F9F8F] flex-shrink-0" />
                <span className="truncate">{user.college}</span>
              </div>
            )}
          </div>

          <div className="space-y-0.5 py-1 text-xs">
            <button
              onClick={() => handleSelect(() => onNavigate('dashboard'))}
              className="w-full flex items-center space-x-2.5 px-3 py-2 text-[#A7B8B3] hover:text-[#E5F5F1] hover:bg-[#16211F] rounded-lg transition-colors cursor-pointer text-left"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-[#5EEAD4]" />
              <span>Dashboard Overview</span>
            </button>

            <button
              onClick={() => handleSelect(() => onNavigate('profile'))}
              className="w-full flex items-center space-x-2.5 px-3 py-2 text-[#A7B8B3] hover:text-[#E5F5F1] hover:bg-[#16211F] rounded-lg transition-colors cursor-pointer text-left"
            >
              <Settings className="w-3.5 h-3.5 text-[#0F9F8F]" />
              <span>Account Settings &amp; Profile</span>
            </button>

            <button
              onClick={() => handleSelect(() => onNavigate('readiness'))}
              className="w-full flex items-center space-x-2.5 px-3 py-2 text-[#A7B8B3] hover:text-[#E5F5F1] hover:bg-[#16211F] rounded-lg transition-colors cursor-pointer text-left"
            >
              <Target className="w-3.5 h-3.5 text-[#5EEAD4]" />
              <span>Readiness Calibration</span>
            </button>
          </div>

          <div className="border-t border-[#344540] my-1" />

          <button
            onClick={() => handleSelect(onLogout)}
            className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs font-medium text-[#EF4444] hover:bg-[#EF4444]/10 rounded-lg transition-colors cursor-pointer text-left"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </div>
  );
}
