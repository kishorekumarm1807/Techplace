import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import RecommendationsPage from './pages/RecommendationsPage';
import ReadinessPage from './pages/ReadinessPage';
import DSATrackerPage from './pages/DSATrackerPage';
import CoreCSPage from './pages/CoreCSPage';
import AptitudePage from './pages/AptitudePage';
import QuizPage from './pages/QuizPage';
import QuizHistoryPage from './pages/QuizHistoryPage';
import ProfilePage from './pages/ProfilePage';
import UserProfileDropdown from './components/UserProfileDropdown';
import { api } from './api/client';
import { Target, Bell, User as UserIcon, Flame, ShieldCheck } from 'lucide-react';

function parseHashRoute() {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return 'dashboard';
  const clean = raw.toLowerCase().split('?')[0];
  if (clean === 'dsa') return 'coding';
  const VALID_PAGES = [
    'dashboard',
    'recommendations',
    'readiness',
    'coding',
    'aptitude',
    'core-cs',
    'quiz',
    'history',
    'profile',
    'login',
    'register',
    'landing'
  ];
  return VALID_PAGES.includes(clean) ? clean : 'dashboard';
}

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  recommendations: 'Recommendations',
  readiness: 'Placement Readiness',
  coding: 'Coding / DSA Tracker',
  aptitude: 'Aptitude Practice',
  'core-cs': 'Core CS Preparation',
  quiz: 'Quiz & Practice',
  history: 'Quiz History',
  profile: 'Profile & Settings',
};

export default function App() {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [guestView, setGuestView] = useState('landing'); // 'landing' | 'login' | 'register'

  const [activePage, setActivePage] = useState('dashboard');
  const [quizTopic, setQuizTopic] = useState(null);
  const [openAddFlag, setOpenAddFlag] = useState(false);
  const [initialCodingCategory, setInitialCodingCategory] = useState('ALL');
  const [dashboardData, setDashboardData] = useState(null);

  // Authenticate user on startup
  useEffect(() => {
    const token = localStorage.getItem('techplace_token');
    if (token) {
      api.getMe()
        .then((res) => {
          if (res.user) {
            setUser(res.user);
          } else {
            localStorage.removeItem('techplace_token');
          }
        })
        .catch(() => {
          localStorage.removeItem('techplace_token');
        })
        .finally(() => {
          setAuthChecked(true);
        });
    } else {
      setAuthChecked(true);
    }
  }, []);

  // Fetch Dashboard & Scores
  const fetchDashboard = async () => {
    if (!user) return;
    try {
      const data = await api.getDashboard();
      setDashboardData(data);
    } catch (err) {
      console.error('Failed to load dashboard data', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchDashboard();
    }
  }, [user]);

  // Synchronize Browser Hash & History for Back / Forward
  useEffect(() => {
    const handleHashChange = () => {
      const target = parseHashRoute();
      if (user) {
        if (target === 'login' || target === 'register' || target === 'landing') {
          setActivePage('dashboard');
          if (window.location.hash !== '#/dashboard') {
            window.location.hash = '#/dashboard';
          }
        } else {
          if (target === 'recommendations') {
            fetchDashboard();
          }
          setActivePage(target);
        }
      } else {
        if (target === 'register') setGuestView('register');
        else if (target === 'login') setGuestView('login');
        else setGuestView('landing');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [user]);

  // Navigation Helper that writes to history
  const navigateTo = (pageId, options = {}) => {
    if (options.quizTopic) {
      setQuizTopic(options.quizTopic);
    }
    if (options.openAdd) {
      setOpenAddFlag(true);
    } else {
      setOpenAddFlag(false);
    }
    if (pageId === 'coding') {
      setInitialCodingCategory(options.topic || 'ALL');
    }

    if (pageId === 'recommendations') {
      fetchDashboard();
    }

    const targetHash = `#/${pageId}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      setActivePage(pageId);
    }
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    window.location.hash = '#/dashboard';
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    setDashboardData(null);
    window.location.hash = '#/login';
  };

  const handleStartQuizFromOtherPage = (topicId) => {
    setQuizTopic(topicId || 'core_cs');
    navigateTo('quiz', { quizTopic: topicId });
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#111817] flex items-center justify-center">
        <div className="flex items-center space-x-3 text-xs font-semibold text-[#A7B8B3] animate-pulse">
          <div className="w-5 h-5 rounded-md bg-[#0F9F8F]/20 border border-[#0F9F8F]/50 flex items-center justify-center text-[#5EEAD4]">
            TP
          </div>
          <span>Loading TechPlace Workbench...</span>
        </div>
      </div>
    );
  }

  // Unauthenticated Guest Views
  if (!user) {
    if (guestView === 'login') {
      return (
        <LoginPage
          onLoginSuccess={handleLoginSuccess}
          onGoRegister={() => { window.location.hash = '#/register'; }}
          onGoLanding={() => { window.location.hash = '#/'; }}
        />
      );
    }
    if (guestView === 'register') {
      return (
        <RegisterPage
          onRegisterSuccess={handleLoginSuccess}
          onGoLogin={() => { window.location.hash = '#/login'; }}
          onGoLanding={() => { window.location.hash = '#/'; }}
        />
      );
    }
    return (
      <LandingPage
        onGoLogin={() => { window.location.hash = '#/login'; }}
        onGoRegister={() => { window.location.hash = '#/register'; }}
      />
    );
  }

  // Authenticated Application with Left Sidebar & Top Navigation
  const readinessScore = dashboardData?.scores?.overallReadiness;
  const streakInfo = dashboardData?.streak || dashboardData?.scores?.streak;
  const currentTitle = PAGE_TITLES[activePage] || 'Dashboard';

  return (
    <div className="min-h-screen bg-[#111817] flex flex-col lg:flex-row text-[#E5F5F1]">
      {/* Left Sidebar on Desktop / Header Drawer on Mobile */}
      <Sidebar
        activePage={activePage}
        onNavigate={navigateTo}
        user={user}
        onLogout={handleLogout}
        readinessScore={readinessScore}
        streakInfo={streakInfo}
      />

      {/* Main Workspace Area with Top Navigation */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navigation Bar */}
        <header className="hidden lg:flex sticky top-0 z-30 bg-[#0C1412]/95 backdrop-blur-md border-b border-[#344540] px-8 h-16 items-center justify-between">
          {/* Breadcrumb and Page Title */}
          <div className="flex items-center space-x-2 text-xs">
            <span
              onClick={() => navigateTo('dashboard')}
              className="text-[#A7B8B3] hover:text-[#E5F5F1] cursor-pointer transition-colors"
            >
              TechPlace
            </span>
            <span className="text-[#344540]">/</span>
            <span className="text-[#E5F5F1] font-medium">{currentTitle}</span>
          </div>

          {/* Right Action & Status Area */}
          <div className="flex items-center space-x-3">
            {/* Quick Readiness Score */}
            {readinessScore !== undefined && (
              <button
                onClick={() => navigateTo('readiness')}
                className="flex items-center space-x-1.5 px-3 py-1 rounded-md bg-[#1C2927] border border-[#344540] hover:border-[#0F9F8F] text-xs font-medium cursor-pointer transition-colors"
                title="View Placement Readiness Calibration"
              >
                <Target className="w-3.5 h-3.5 text-[#5EEAD4]" />
                <span className="text-[#A7B8B3]">Readiness:</span>
                <span className="text-[#5EEAD4] font-bold">{readinessScore}%</span>
              </button>
            )}

            {/* User Profile & Account Dropdown (includes immediate Logout) */}
            <UserProfileDropdown
              user={user}
              onNavigate={navigateTo}
              onLogout={handleLogout}
            />
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
          {activePage === 'dashboard' && (
            <DashboardPage
              data={dashboardData}
              onNavigate={navigateTo}
              onRefresh={fetchDashboard}
            />
          )}

          {activePage === 'recommendations' && (
            <RecommendationsPage
              data={dashboardData}
              onNavigate={navigateTo}
              onRefresh={fetchDashboard}
            />
          )}

          {activePage === 'readiness' && (
            <ReadinessPage
              data={dashboardData}
              onNavigate={navigateTo}
            />
          )}

          {activePage === 'coding' && (
            <DSATrackerPage
              initialOpenAdd={openAddFlag}
              initialCategory={initialCodingCategory}
              dashboardData={dashboardData}
              onScoreChange={fetchDashboard}
            />
          )}

          {activePage === 'aptitude' && (
            <AptitudePage
              initialOpenAdd={openAddFlag}
              dashboardData={dashboardData}
              onStartQuiz={handleStartQuizFromOtherPage}
              onScoreChange={fetchDashboard}
            />
          )}

          {activePage === 'core-cs' && (
            <CoreCSPage
              onStartQuiz={handleStartQuizFromOtherPage}
              onScoreChange={fetchDashboard}
            />
          )}

          {activePage === 'quiz' && (
            <QuizPage
              initialTopic={quizTopic}
              onGoHistory={() => navigateTo('history')}
              onScoreChange={fetchDashboard}
            />
          )}

          {activePage === 'history' && (
            <QuizHistoryPage
              onStartQuiz={(topic) => {
                setQuizTopic(topic || 'core_cs');
                navigateTo('quiz', { quizTopic: topic });
              }}
            />
          )}

          {activePage === 'profile' && (
            <ProfilePage
              user={user}
              onUserUpdated={(updatedUser) => {
                setUser(updatedUser);
                fetchDashboard();
              }}
              dashboardData={dashboardData}
            />
          )}
        </main>
      </div>
    </div>
  );
}
