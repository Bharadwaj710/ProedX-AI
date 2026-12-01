import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-100 dark:bg-navy-900 border-t border-slate-200 dark:border-slate-800 py-20 pb-12 transition-colors duration-200">
      <div className="container mx-auto max-w-6xl px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-16">
          {/* Brand Column */}
          <div className="md:col-span-6">
            <Link to="/" className="inline-block mb-6">
              <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Proedx<span className="text-blue-600 dark:text-blue-500">.</span>
              </span>
            </Link>
            <p className="text-slate-500 dark:text-slate-400 text-lg leading-relaxed max-w-sm mb-8">
              Turning interviews, assessments, and learning signals into a structured Performance Intelligence layer.
            </p>
          </div>

          {/* Links Columns */}
          <div className="md:col-span-3">
            <h4 className="text-slate-900 dark:text-slate-100 font-semibold mb-6">Platform</h4>
            <ul className="space-y-4">
              <li><Link to="/features" className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors">Features</Link></li>
              <li><Link to="/how-it-works" className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors">How it Works</Link></li>
              <li><Link to="/tech" className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors">AI Technology</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-slate-900 dark:text-slate-100 font-semibold mb-6">Legal</h4>
            <ul className="space-y-4">
              <li><Link to="/privacy" className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors">Terms of Service</Link></li>
              <li><Link to="/cookies" className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors">Cookie Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-12 border-t border-slate-200/70 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-slate-400 dark:text-slate-500 text-sm">
            © {currentYear} Proedx AI. Built for the future of work.
          </p>
          <div className="flex items-center space-x-6 text-slate-400">
            {/* Social icons could go here */}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
