import React, { useState } from 'react';
import {
  LayoutDashboard,
  Target,
  Code2,
  Calculator,
  BookOpen,
  HelpCircle,
  History,
  User,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Flame,
  Sparkles
} from 'lucide-react';
import UserProfileDropdown from './UserProfileDropdown';

export default function Sidebar({
  activePage,
  onNavigate,
  user,
  onLogout,
  readinessScore,
  streakInfo,
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navGroups = [
    {
      group: 'Overview',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'recommendations', label: 'Recommendations', icon: Sparkles },
        { id: 'readiness', label: 'Placement Readiness', icon: Target },
      ],
    },
    {
      group: 'Curriculum & Practice',
      items: [
        { id: 'coding', label: 'Coding / DSA Tracker', icon: Code2 },
        { id: 'aptitude', label: 'Aptitude & Reasoning', icon: Calculator },
        { id: 'core-cs', label: 'Core CS Curriculum', icon: BookOpen },
      ],
    },
    {
      group: 'Evaluation',
      items: [
        { id: 'quiz', label: 'Diagnostic Quiz', icon: HelpCircle },
        { id: 'history', label: 'Attempt History', icon: History },
      ],
    },
    {
      group: 'Account',
      items: [
        { id: 'profile', label: 'Profile & Settings', icon: User },
      ],
    },
  ];

  const handleItemClick = (pageId) => {
    onNavigate(pageId);
    setMobileOpen(false);
  };

  const streak = streakInfo?.currentStreak ?? 0;

  return (
    <>
      {/* Mobile Top Navigation */}
      <header className="lg:hidden sticky top-0 z-40 bg-[#0C1412] border-b border-[#344540] px-4 h-15 flex items-center justify-between">
        <div className="flex items-center space-x-2.5 cursor-pointer" onClick={() => handleItemClick('dashboard')}>
          <div className="w-7 h-7 rounded-lg bg-[#1C2927] border border-[#344540] flex items-center justify-center text-[#5EEAD4] font-bold text-xs">
            TP
          </div>
          <div>
            <span className="font-semibold text-[#E5F5F1] text-sm tracking-tight">Tech<span className="text-[#5EEAD4]">Place</span></span>
            <span className="text-[10px] text-[#A7B8B3] ml-1.5 uppercase font-medium tracking-wider">Academic</span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {readinessScore !== undefined && (
            <div
              onClick={() => handleItemClick('readiness')}
              className="hidden sm:flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-[#1C2927] border border-[#344540] text-xs font-semibold cursor-pointer"
            >
              <span className="text-[#A7B8B3] text-[10px]">Readiness</span>
              <span className="text-[#5EEAD4] font-bold">{readinessScore}%</span>
            </div>
          )}

          <UserProfileDropdown
            user={user}
            onNavigate={(id) => {
              handleItemClick(id);
              setMobileOpen(false);
            }}
            onLogout={onLogout}
          />

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 text-[#A7B8B3] hover:text-[#E5F5F1] rounded-lg border border-[#344540] bg-[#1C2927] cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex">
          <div className="w-72 bg-[#0C1412] border-r border-[#344540] flex flex-col justify-between p-5 h-full overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#344540]">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#1C2927] border border-[#344540] flex items-center justify-center text-[#5EEAD4] font-bold text-xs">
                    TP
                  </div>
                  <div>
                    <span className="font-semibold text-[#E5F5F1] text-base tracking-tight">Tech<span className="text-[#5EEAD4]">Place</span></span>
                    <span className="block text-[10px] text-[#A7B8B3] uppercase tracking-wider">Academic Workbench</span>
                  </div>
                </div>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 text-[#A7B8B3] hover:text-[#E5F5F1] rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation Items */}
              <div className="mt-5 space-y-6">
                {navGroups.map((group) => (
                  <div key={group.group}>
                    <span className="text-[10px] uppercase font-bold text-[#A7B8B3]/70 tracking-wider block mb-2 px-2">
                      {group.group}
                    </span>
                    <div className="space-y-1">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const isActive = activePage === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => handleItemClick(item.id)}
                            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors text-left cursor-pointer ${
                              isActive
                                ? 'bg-[#1C2927] text-[#E5F5F1] font-semibold border-l-2 border-[#0F9F8F]'
                                : 'text-[#A7B8B3] hover:text-[#E5F5F1] hover:bg-[#1C2927]/70'
                            }`}
                          >
                            <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-[#5EEAD4]' : 'text-[#A7B8B3]'}`} />
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Mobile Footer */}
            <div className="pt-4 border-t border-[#344540] text-xs text-[#A7B8B3]">
              <div className="flex items-center space-x-2 text-[11px] mb-2">
                <Flame className="w-3.5 h-3.5 text-[#5EEAD4]" />
                <span>Streak: <strong className="text-[#E5F5F1]">{streak} days</strong></span>
              </div>
              <span className="text-[10px] text-[#A7B8B3]/70 block">TechPlace Academic Platform</span>
            </div>
          </div>

          <div className="flex-1" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col justify-between bg-[#0C1412] border-r border-[#344540] transition-all duration-200 select-none ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="h-16 px-5 border-b border-[#344540] flex items-center justify-between">
            <div
              onClick={() => handleItemClick('dashboard')}
              className="flex items-center space-x-3 cursor-pointer overflow-hidden"
            >
              <div className="w-8 h-8 rounded-lg bg-[#1C2927] border border-[#344540] flex items-center justify-center text-[#5EEAD4] font-bold text-xs flex-shrink-0">
                TP
              </div>
              {!collapsed && (
                <div className="truncate">
                  <div className="font-semibold text-[#E5F5F1] text-sm tracking-tight leading-tight">
                    Tech<span className="text-[#5EEAD4]">Place</span>
                  </div>
                  <span className="text-[9px] uppercase tracking-widest text-[#A7B8B3] font-semibold block">
                    Academic Prep
                  </span>
                </div>
              )}
            </div>

            <button
              onClick={() => setCollapsed(!collapsed)}
              className="p-1 rounded-md text-[#A7B8B3] hover:text-[#E5F5F1] hover:bg-[#1C2927] transition-colors cursor-pointer"
              title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* Navigation Groups */}
          <div className="p-3 space-y-6 overflow-y-auto">
            {navGroups.map((group) => (
              <div key={group.group}>
                {!collapsed && (
                  <span className="text-[10px] uppercase font-bold text-[#A7B8B3]/70 tracking-wider block px-2.5 mb-1.5">
                    {group.group}
                  </span>
                )}
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activePage === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleItemClick(item.id)}
                        className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-xs transition-colors text-left cursor-pointer ${
                          isActive
                            ? 'bg-[#1C2927] text-[#E5F5F1] font-semibold border-l-2 border-[#0F9F8F]'
                            : 'text-[#A7B8B3] hover:text-[#E5F5F1] hover:bg-[#1C2927]/70'
                        }`}
                        title={collapsed ? item.label : undefined}
                      >
                        <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-[#5EEAD4]' : 'text-[#A7B8B3]'}`} />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Desktop Sidebar Bottom Strip */}
        <div className="p-3 border-t border-[#344540] bg-[#111817]/60">
          {!collapsed ? (
            <div className="p-2.5 rounded-lg bg-[#1C2927] border border-[#344540] text-xs">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] uppercase font-bold text-[#A7B8B3] tracking-wider">Consistency</span>
                <span className="text-[10px] font-bold text-[#5EEAD4] flex items-center space-x-1">
                  <Flame className="w-3 h-3 fill-[#5EEAD4]" />
                  <span>{streak} {streak === 1 ? 'day' : 'days'}</span>
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#A7B8B3]">
                <span>Readiness</span>
                <strong className="text-[#E5F5F1]">{readinessScore ?? 0}%</strong>
              </div>
            </div>
          ) : (
            <div className="flex justify-center" title={`Streak: ${streak} days`}>
              <div className="w-8 h-8 rounded-lg bg-[#1C2927] border border-[#344540] flex items-center justify-center text-[#5EEAD4]">
                <Flame className="w-4 h-4 fill-[#5EEAD4]" />
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
