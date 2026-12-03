import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Boxes,
  Vote,
  ArrowLeftRight,
  Bot,
  BarChart3,
  Bell,
  Users,
  Search,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import Logo from '../components/Logo';
import CampusBackdrop from '../components/CampusBackdrop';

const ROLE_LABELS = {
  student: 'Student',
  manager: 'Section Manager',
  admin: 'Super Admin',
};

const AppLayout = () => {
  const { user, logout, isAdmin } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchUnread = async () => {
      try {
        const { data } = await api.get('/notifications');
        if (active) setUnreadCount(data.unreadCount || 0);
      } catch {
        // silent background badge check
      }
    };
    fetchUnread();
    const timer = setInterval(fetchUnread, 30000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/inventory?search=${encodeURIComponent(q)}` : '/inventory');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/departments', label: 'Departments', icon: Building2 },
    { to: '/inventory', label: 'Inventory', icon: Boxes },
    { to: '/requests', label: 'Requests & Voting', icon: Vote },
    { to: '/borrowing', label: 'Borrowing', icon: ArrowLeftRight },
    { to: '/campusbot', label: 'CampusBot AI', icon: Bot },
    { to: '/ai-reports', label: 'AI Reports', icon: BarChart3 },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
  ];

  if (isAdmin) {
    navItems.push({ to: '/admin/users', label: 'Users & Roles', icon: Users });
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-app text-maintext">
      {/* Mobile Sidebar Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen bg-sidebar border-r border-subtle flex flex-col transition-all duration-200 no-print ${
          collapsed ? 'lg:w-20' : 'lg:w-64'
        } ${mobileOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="h-16 px-4 border-b border-subtle flex items-center justify-between gap-2">
          <Link to="/dashboard" className="flex items-center overflow-hidden" onClick={() => setMobileOpen(false)}>
            <Logo iconOnly={collapsed} className={collapsed ? 'h-9 w-9' : 'h-9 w-auto'} />
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="hidden lg:flex w-7 h-7 rounded-lg items-center justify-center text-muted hover:text-maintext hover:bg-elevated transition-colors"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-muted hover:text-maintext"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-muted hover:text-maintext hover:bg-elevated'
                  } ${collapsed ? 'lg:justify-center lg:px-2' : ''}`
                }
                title={collapsed ? item.label : undefined}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                {!collapsed && item.badge > 0 && (
                  <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-rose-500 text-white">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-subtle">
          <button
            type="button"
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-500 hover:bg-rose-500/10 transition-colors ${
              collapsed ? 'lg:justify-center lg:px-2' : ''
            }`}
            title="Logout"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 h-16 bg-sidebar/90 backdrop-blur-md border-b border-subtle px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-elevated border border-subtle text-maintext"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <form onSubmit={handleGlobalSearch} className="relative flex-1 max-w-md hidden sm:block">
              <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search campus products, IDs, or categories..."
                className="cx-input w-full pl-10 pr-4 py-2 text-sm"
              />
            </form>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-elevated border border-subtle text-maintext hover:border-primary transition-colors"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Modern Dark Pro'}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-primary" />}
            </button>

            <Link
              to="/notifications"
              className="relative p-2.5 rounded-xl bg-elevated border border-subtle text-maintext hover:border-primary transition-colors"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((p) => !p)}
                className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl bg-elevated border border-subtle hover:border-primary transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-primary text-white font-bold text-sm flex items-center justify-center">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-xs font-semibold text-maintext leading-tight">{user?.name}</p>
                  <p className="text-[11px] text-secondary font-medium leading-tight">
                    {ROLE_LABELS[user?.role] || user?.role}
                  </p>
                </div>
              </button>

              {profileOpen && (
                <div
                  className="absolute right-0 mt-2 w-64 cx-card p-3 z-50 space-y-2"
                  onMouseLeave={() => setProfileOpen(false)}
                >
                  <div className="px-2 py-1.5 border-b border-subtle">
                    <p className="text-sm font-bold text-maintext">{user?.name}</p>
                    <p className="text-xs text-muted truncate">{user?.email}</p>
                    <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-primary/15 text-primary">
                      <ShieldCheck className="w-3 h-3" />
                      {ROLE_LABELS[user?.role]}
                      {user?.department?.name ? ` • ${user.department.name}` : ''}
                    </div>
                  </div>
                  <Link
                    to="/campusbot"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-maintext hover:bg-elevated"
                  >
                    <Bot className="w-4 h-4 text-secondary" />
                    Ask CampusBot AI
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-rose-500 hover:bg-rose-500/10"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="relative flex-1 overflow-x-hidden">
          <CampusBackdrop variant="header" />
          <div className="relative z-10 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
