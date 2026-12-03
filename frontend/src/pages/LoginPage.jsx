import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, LogIn, Sun, Moon, Sparkles, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getErrorMessage } from '../services/api';
import Logo from '../components/Logo';
import CampusBackdrop from '../components/CampusBackdrop';

const DEMO_ACCOUNTS = [
  { label: 'Student', email: 'student@collabx.edu', pass: 'Student@123', badge: 'Role: Student' },
  { label: 'Section Manager', email: 'manager.lab@collabx.edu', pass: 'Manager@123', badge: 'Computer Lab' },
  { label: 'Super Admin', email: 'admin@collabx.edu', pass: 'Admin@123', badge: 'Global Access' },
];

const LoginPage = () => {
  const { login } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error('Please enter your email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(from, { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Login failed. Check your credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demo) => {
    setEmail(demo.email);
    setPassword(demo.pass);
    toast.success(`Loaded ${demo.label} credentials — click Sign In`);
  };

  return (
    <div className="relative min-h-screen bg-app text-maintext flex flex-col justify-between p-4 sm:p-8 overflow-x-hidden">
      <CampusBackdrop variant="hero" />

      <header className="relative z-10 max-w-6xl w-full mx-auto flex items-center justify-between">
        <Logo className="h-10 w-auto" />
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2.5 rounded-xl bg-card border border-subtle text-maintext hover:border-primary transition-colors"
          title="Toggle theme"
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-primary" />}
        </button>
      </header>

      <main className="relative z-10 max-w-5xl w-full mx-auto my-8 grid lg:grid-cols-2 gap-8 items-center">
        {/* Brand Pitch Panel */}
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            AI-Powered Smart Campus Ecosystem
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            One Campus. <span className="text-secondary">Connected.</span>
          </h1>
          <p className="text-muted text-base leading-relaxed max-w-lg">
            Unify 8 campus departments, 80+ tracked resources, real-time borrowing workflows, democratic product voting, QR asset tags, and <strong className="text-maintext">CampusBot AI</strong> in one cohesive platform.
          </p>

          <div className="cx-card cx-card-glass p-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">
              Quick Demo Access (Seeded Accounts)
            </p>
            <div className="grid sm:grid-cols-3 gap-2.5">
              {DEMO_ACCOUNTS.map((demo) => (
                <button
                  key={demo.email}
                  type="button"
                  onClick={() => fillDemo(demo)}
                  className="text-left p-2.5 rounded-xl bg-elevated border border-subtle hover:border-primary transition-colors"
                >
                  <p className="text-xs font-bold text-maintext">{demo.label}</p>
                  <p className="text-[11px] text-secondary mt-0.5">{demo.badge}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sign In Card */}
        <div className="cx-card cx-card-glass p-6 sm:p-8 w-full max-w-md mx-auto">
          <h2 className="text-2xl font-bold text-maintext">Sign in to CollabX</h2>
          <p className="text-sm text-muted mt-1">Access your personalized campus workspace</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                Campus Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@collabx.edu"
                  className="cx-input w-full pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="cx-input w-full pl-10"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="cx-btn-primary w-full flex items-center justify-center gap-2 py-2.5"
            >
              <LogIn className="w-4 h-4" />
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-subtle text-center text-sm text-muted">
            New to CollabX?{' '}
            <Link to="/register" className="text-primary font-semibold hover:underline inline-flex items-center gap-1">
              Create student account <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </main>

      <footer className="relative z-10 max-w-6xl w-full mx-auto text-center text-xs text-muted">
        CollabX — AI-Powered Smart Campus Ecosystem • One Campus. Connected.
      </footer>
    </div>
  );
};

export default LoginPage;
