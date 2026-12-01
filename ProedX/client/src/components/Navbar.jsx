import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import ThemeToggle from './ThemeToggle';

const Navbar = () => {
  const { user } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  
  const isHomePage = location.pathname === '/';

  return (
    <nav 
      className={`fixed w-full top-0 z-50 transition-all duration-300 ${
        isScrolled || !isHomePage
          ? 'bg-white/95 dark:bg-navy-850/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/80 py-4'
          : 'bg-transparent py-6'
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-12">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center group">
            <span className="text-2xl font-bold tracking-tight transition-colors duration-300 text-slate-900 dark:text-slate-100">
              Proedx<span className="text-blue-600 dark:text-blue-500">.</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-5">
            {!user ? (
              <>
                <Link to="/login" className="text-sm font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors">
                  Login
                </Link>
                <button
                  onClick={() => navigate('/register')}
                  className="bg-slate-900 text-white px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 transition-all shadow-lg shadow-slate-200 dark:shadow-blue-950/50"
                >
                  Sign Up
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  if (user.role === 'college') {
                    if (user.collegeSlug) {
                      navigate(`/college-dashboard/${user.collegeSlug}`);
                    } else {
                      navigate('/college/onboarding');
                    }
                  } else if (user.role === 'hr') {
                    navigate('/hr-dashboard');
                  } else if (user.role === 'admin') {
                    navigate('/admin-dashboard');
                  } else {
                    navigate('/student/dashboard');
                  }
                }}
                className="text-sm font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors flex items-center gap-2"
              >
                Go to Dashboard <span className="text-lg">→</span>
              </button>
            )}
            {/* Theme toggle — always at the far right of the nav row */}
            <div className="pl-1 border-l border-slate-200/70 dark:border-slate-700/60">
              <ThemeToggle />
            </div>
          </div>


          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-2">
            <ThemeToggle />
            <div className="w-px h-5 bg-slate-200/80 dark:bg-slate-700/60" />
            <button
              onClick={toggleMenu}
              aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="p-2 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 w-full bg-white dark:bg-navy-850 border-t border-slate-100 dark:border-slate-800 shadow-xl dark:shadow-black/50 md:hidden"
          >
            <div className="px-6 py-8 space-y-6">
              {!user ? (
                <>
                  <Link 
                    to="/login" 
                    className="block text-lg font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <button
                    onClick={() => {
                      navigate('/register');
                      setIsMenuOpen(false);
                    }}
                    className="w-full bg-slate-900 dark:bg-blue-600 dark:hover:bg-blue-500 text-white px-6 py-4 rounded-xl font-semibold text-lg transition-colors"
                  >
                    Get Started
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    if (user.role === 'college') {
                      if (user.collegeSlug) {
                        navigate(`/college-dashboard/${user.collegeSlug}`);
                      } else {
                        navigate('/college/onboarding');
                      }
                    } else if (user.role === 'hr') {
                      navigate('/hr-dashboard');
                    } else if (user.role === 'admin') {
                      navigate('/admin-dashboard');
                    } else {
                      navigate('/student/dashboard');
                    }
                  }}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-4 rounded-xl font-semibold text-lg shadow-lg shadow-blue-200 dark:shadow-blue-950/50 flex items-center justify-center gap-2 transition-colors"
                >
                  Dashboard <span className="text-xl">→</span>
                </button>
              )}
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
