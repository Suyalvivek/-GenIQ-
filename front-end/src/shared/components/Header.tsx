import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Sparkles, LogOut, User, Menu, X, LayoutDashboard, PlusCircle, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { validateAuth, getUserRole, clearAuth } from '@/shared/utils/auth';

const Header = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const isValid = validateAuth();
    const role = getUserRole();
    setIsLoggedIn(isValid);
    setUserRole(role);

    try {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const u = JSON.parse(storedUser);
        setUserEmail(u.name || u.email || null);
      }
    } catch (e) {
      setUserEmail(null);
    }
  }, []);

  const handleLogout = () => {
    clearAuth();
    setIsLoggedIn(false);
    setUserRole(null);
    setUserEmail(null);
    navigate('/');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 w-full glass-nav shadow-sm">
      <div className="container mx-auto flex h-20 items-center justify-between px-4 lg:px-8">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center group py-1">
          <img
            src="/logo_light.png"
            alt="TestEngine Logo"
            className="h-14 md:h-18 w-auto dark:hidden object-contain transition-transform duration-300 group-hover:scale-105"
          />
          <img
            src="/logo_dark.png"
            alt="TestEngine Dark Logo"
            className="h-14 md:h-18 w-auto hidden dark:block object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-1 lg:space-x-2 bg-slate-100/80 p-1.5 rounded-full border border-slate-200 shadow-inner">
          {isLoggedIn ? (
            <>
              <Link
                to="/dashboard"
                className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${isActive('/dashboard')
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Dashboard
              </Link>
              {userRole === 'admin' && (
                <Link
                  to="/quiz/create"
                  className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${isActive('/quiz/create')
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  Create Quiz
                </Link>
              )}
              <Link
                to="/quiz/list"
                className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${isActive('/quiz/list') || isActive('/quizzes')
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Quizzes
              </Link>
            </>
          ) : (
            <>
              <a
                href="#features"
                className="px-4 py-1.5 rounded-full text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-all duration-200"
              >
                Features
              </a>
              <a
                href="#about"
                className="px-4 py-1.5 rounded-full text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-all duration-200"
              >
                About
              </a>
              <a
                href="#contact"
                className="px-4 py-1.5 rounded-full text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-all duration-200"
              >
                Contact
              </a>
            </>
          )}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center space-x-4">
          {isLoggedIn ? (
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
                <div className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                  {userEmail ? userEmail.charAt(0).toUpperCase() : <User className="w-3.5 h-3.5" />}
                </div>
                <span className="text-slate-700 font-medium max-w-[110px] truncate">{userEmail || 'User'}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider bg-indigo-50 text-indigo-600 border border-indigo-200">
                  {userRole}
                </span>
              </div>
              <Button
                onClick={handleLogout}
                variant="outline"
                size="sm"
                className="border-rose-200 text-rose-600 hover:bg-rose-50 hover:border-rose-300 transition-all rounded-xl text-xs font-medium"
              >
                <LogOut className="w-3.5 h-3.5 mr-1.5" />
                Logout
              </Button>
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <Link
                to="/login"
                className="text-xs font-semibold text-slate-700 hover:text-indigo-600 px-4 py-2 rounded-xl hover:bg-slate-100 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="glow-button text-xs font-semibold text-white px-5 py-2 rounded-xl shadow-md transition-all"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden p-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {isMenuOpen && (
        <div className="md:hidden glass-panel border-t border-slate-200 py-4 px-6 space-y-4 shadow-xl animate-in slide-in-from-top-4 duration-200">
          {isLoggedIn ? (
            <>
              <Link
                to="/dashboard"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 text-sm font-medium text-slate-700 hover:text-indigo-600 py-2 border-b border-slate-100"
              >
                <LayoutDashboard className="w-4 h-4 text-indigo-600" />
                Dashboard
              </Link>
              {userRole === 'admin' && (
                <Link
                  to="/quiz/create"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-3 text-sm font-medium text-slate-700 hover:text-indigo-600 py-2 border-b border-slate-100"
                >
                  <PlusCircle className="w-4 h-4 text-indigo-600" />
                  Create Quiz
                </Link>
              )}
              <Link
                to="/quiz/list"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 text-sm font-medium text-slate-700 hover:text-indigo-600 py-2 border-b border-slate-100"
              >
                <BookOpen className="w-4 h-4 text-indigo-600" />
                Quizzes
              </Link>
              <div className="pt-2 flex items-center justify-between">
                <div className="flex items-center space-x-2 text-xs text-slate-700">
                  <User className="w-4 h-4 text-indigo-600" />
                  <span className="capitalize">{userRole}</span>
                </div>
                <Button
                  onClick={() => {
                    setIsMenuOpen(false);
                    handleLogout();
                  }}
                  variant="outline"
                  size="sm"
                  className="border-rose-200 text-rose-600 hover:bg-rose-50"
                >
                  <LogOut className="w-3.5 h-3.5 mr-1" />
                  Logout
                </Button>
              </div>
            </>
          ) : (
            <>
              <a
                href="#features"
                onClick={() => setIsMenuOpen(false)}
                className="block text-sm font-medium text-slate-700 hover:text-indigo-600 py-2"
              >
                Features
              </a>
              <a
                href="#about"
                onClick={() => setIsMenuOpen(false)}
                className="block text-sm font-medium text-slate-700 hover:text-indigo-600 py-2"
              >
                About
              </a>
              <a
                href="#contact"
                onClick={() => setIsMenuOpen(false)}
                className="block text-sm font-medium text-slate-700 hover:text-indigo-600 py-2"
              >
                Contact
              </a>
              <div className="pt-4 space-y-2 border-t border-slate-100">
                <Link
                  to="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="block text-center text-sm font-medium text-slate-700 hover:text-indigo-600 py-2"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsMenuOpen(false)}
                  className="block text-center glow-button text-xs font-semibold text-white py-2.5 rounded-xl shadow-md"
                >
                  Get Started
                </Link>
              </div>
            </>
          )}
        </div>
      )}
    </header>
  );
};

export default Header;
