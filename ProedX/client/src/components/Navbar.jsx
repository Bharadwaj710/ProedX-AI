import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';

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
        isScrolled || !isHomePage ? 'bg-white border-b border-slate-200 py-4' : 'bg-transparent py-6'
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-12">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center group">
            <span className={`text-2xl font-bold tracking-tight transition-colors duration-300 ${
              isScrolled || !isHomePage ? 'text-slate-900' : 'text-slate-900'
            }`}>
              Proedx<span className="text-blue-600">.</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {!user ? (
              <>
                <Link to="/login" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors">
                  Login
                </Link>
                <button
                  onClick={() => navigate('/register')}
                  className="bg-slate-900 text-white px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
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
                className="text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors flex items-center gap-2"
              >
                Go to Dashboard <span className="text-lg">→</span>
              </button>
            )}
          </div>


          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={toggleMenu}
              className="p-2 text-slate-600 hover:text-slate-900 focus:outline-none"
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
            className="absolute top-full left-0 w-full bg-white border-t border-slate-100 shadow-xl md:hidden"
          >
            <div className="px-6 py-8 space-y-6">
              {!user ? (
                <>
                  <Link 
                    to="/login" 
                    className="block text-lg font-medium text-slate-600 hover:text-slate-900"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <button
                    onClick={() => {
                      navigate('/register');
                      setIsMenuOpen(false);
                    }}
                    className="w-full bg-slate-900 text-white px-6 py-4 rounded-xl font-semibold text-lg"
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
                  className="w-full bg-blue-600 text-white px-6 py-4 rounded-xl font-semibold text-lg shadow-lg shadow-blue-200 flex items-center justify-center gap-2"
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
