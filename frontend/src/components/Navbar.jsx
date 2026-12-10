import React from 'react';
import {
  LayoutDashboard,
  Code2,
  BookOpen,
  Calculator,
  HelpCircle,
  History,
  LogOut,
  Target
} from 'lucide-react';

export default function Navbar({ activePage, setActivePage, user, onLogout, onOpenProfile, readinessScore }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'dsa', label: 'DSA Tracker', icon: Code2 },
    { id: 'core-cs', label: 'Core CS Prep', icon: BookOpen },
    { id: 'aptitude', label: 'Aptitude', icon: Calculator },
    { id: 'quiz', label: 'Quiz & Practice', icon: HelpCircle },
    { id: 'history', label: 'Quiz History', icon: History },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#0C1412] border-b border-[#344540]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActivePage('dashboard')}>
            <div className="w-9 h-9 rounded-lg bg-[#1C2927] border border-[#344540] flex items-center justify-center text-[#5EEAD4]">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-[#E5F5F1]">Tech<span className="text-[#5EEAD4]">Place</span></span>
              <span className="hidden sm:inline-block ml-2 text-xs font-medium px-2 py-0.5 bg-[#1C2927] text-[#5EEAD4] rounded-md border border-[#344540]">
                Readiness System
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActivePage(item.id)}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#1C2927] text-[#5EEAD4] border border-[#344540]'
                      : 'text-[#A7B8B3] hover:text-[#E5F5F1] hover:bg-[#1C2927]/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center space-x-3">
            {readinessScore !== undefined && (
              <div
                onClick={() => setActivePage('dashboard')}
                className="hidden lg:flex items-center space-x-2 px-3 py-1 rounded-lg bg-[#1C2927] border border-[#344540] text-xs font-semibold cursor-pointer"
                title="Your Overall Placement Readiness Score"
              >
                <span className="text-[#A7B8B3]">Readiness:</span>
                <span className="text-[#5EEAD4] font-bold">{readinessScore}%</span>
              </div>
            )}

            <button
              onClick={onOpenProfile}
              className="flex items-center space-x-2 p-1.5 sm:px-3 sm:py-1.5 rounded-lg bg-[#1C2927] border border-[#344540] hover:border-[#0F9F8F] transition-colors text-[#E5F5F1] cursor-pointer"
              title="Profile & Settings"
            >
              <div className="w-7 h-7 rounded-md bg-[#16211F] text-[#5EEAD4] flex items-center justify-center font-bold text-xs">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <span className="hidden sm:inline-block text-xs font-medium text-[#E5F5F1] max-w-[100px] truncate">
                {user?.name || user?.username}
              </span>
            </button>

            <button
              onClick={onLogout}
              className="p-1.5 rounded-lg text-[#A7B8B3] hover:text-[#EF4444] hover:bg-[#1C2927] transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
