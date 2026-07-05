import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { 
  Brain, LayoutDashboard, PlusCircle, History, 
  Map, Settings, LogOut, User, Flame, 
  Bell, HelpCircle, ChevronRight, Menu, X, Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<any>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (!token || !storedUser) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
      return;
    }
    
    setUser(JSON.parse(storedUser));
    
    // Check if token is mock
    if (token.includes('mock') || token === 'google-mock-jwt-token') {
      setIsDemoMode(true);
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('Logged out successfully.');
    navigate('/');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Start Interview', path: '/wizard', icon: PlusCircle },
    { name: 'Interview History', path: '/history', icon: History },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const getPageTitle = () => {
    const currentItem = navItems.find(item => location.pathname.startsWith(item.path));
    if (currentItem) return currentItem.name;
    if (location.pathname.startsWith('/interview')) return 'Live Interview Room';
    if (location.pathname.startsWith('/report')) return 'Analytical Feedback Report';
    return 'InterviewIQ';
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background text-white flex flex-col md:flex-row relative">
      {/* Background radial orbs */}
      <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[5%] w-[400px] h-[400px] rounded-full bg-secondary/5 blur-[120px] pointer-events-none" />

      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between px-6 h-16 border-b border-white/5 bg-card/60 backdrop-blur-md sticky top-0 z-30 w-full">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-secondary flex items-center justify-center">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <span className="font-extrabold text-md tracking-tight">InterviewIQ</span>
        </div>
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1 hover:bg-white/5 rounded-lg text-muted hover:text-white transition-colors"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 border-r border-white/5 bg-card/45 backdrop-blur-xl flex flex-col justify-between p-6 transition-transform duration-300 md:translate-x-0 md:sticky md:top-0 md:h-screen
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="space-y-8">
          {/* Header Brand */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/dashboard')}>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/10">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <span className="font-extrabold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                InterviewIQ
              </span>
            </div>
            <button className="md:hidden p-1 text-muted" onClick={() => setMobileMenuOpen(false)}>
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path || (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group
                    ${isActive 
                      ? 'bg-gradient-to-r from-primary/20 to-secondary/10 border border-primary/20 text-white font-semibold' 
                      : 'text-muted hover:text-white hover:bg-white/5 border border-transparent'}
                  `}
                >
                  <Icon className={`w-5 h-5 transition-transform group-hover:scale-105 ${isActive ? 'text-primary' : 'text-muted group-hover:text-white'}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User profile & Logout footer */}
        <div className="space-y-4 pt-6 border-t border-white/5">
          {/* User Profile Widget */}
          <div className="flex items-center justify-between p-2 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-secondary/20 flex items-center justify-center border border-secondary/30 text-secondary font-bold text-sm">
                {user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate">{user.name}</p>
                <p className="text-[10px] text-muted truncate">{user.title || 'Candidate'}</p>
              </div>
            </div>
            
            {/* Streak count */}
            <div className="flex items-center gap-0.5 bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded-lg text-xs font-extrabold animate-pulse" title="Daily Streak">
              <Flame className="w-3.5 h-3.5 fill-orange-500/20" />
              <span>{user.streakCount}</span>
            </div>
          </div>

          {/* Logout button */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-400/90 hover:text-red-400 hover:bg-red-500/5 transition-all border border-transparent"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top bar header */}
        <header className="hidden md:flex h-16 border-b border-white/5 px-8 items-center justify-between sticky top-0 bg-background/60 backdrop-blur-md z-20">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted">Platform</span>
            <ChevronRight className="w-4 h-4 text-muted" />
            <span className="font-semibold text-white">{getPageTitle()}</span>
          </div>

          <div className="flex items-center gap-4">
            {/* Demo mode indicator */}
            {isDemoMode && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-[11px] font-bold text-accent">
                <Sparkles className="w-3 h-3" />
                <span>Local Demo Mode</span>
              </div>
            )}

            {/* Notification triggers */}
            <button 
              onClick={() => toast.success('You have no new notifications.')}
              className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-muted hover:text-white transition-all relative"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-primary" />
            </button>

            <button 
              onClick={() => toast.success('FAQ list: Use wizard to create interviews, answer using voice or text, export reports.')}
              className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-muted hover:text-white transition-all"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Content Wrapper */}
        <main className="flex-1 p-6 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
