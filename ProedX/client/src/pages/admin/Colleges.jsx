import React, { useEffect, useState } from 'react';
import { fetchColleges } from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Building2, Mail, Phone, ShieldCheck, BookOpen, Calendar, X, ExternalLink } from 'lucide-react';

// --- Animation Helper ---
const fadeUp = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3 },
};

// --- Helpers ---
const getInitials = (name) => {
  if (!name) return "C";
  // Get first letters of first two words, or first two letters of one word
  const words = name.trim().split(" ");
  if (words.length > 1) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
};

const Colleges = () => {
  const [colleges, setColleges] = useState([]);
  const [filter, setFilter] = useState('');
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await fetchColleges();
        setColleges(data);
      } catch (err) {
        console.error("Failed to fetch colleges", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = colleges.filter(clg =>
    clg.name?.toLowerCase().includes(filter.toLowerCase()) ||
    clg.email?.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <motion.div {...fadeUp} className="space-y-6">
      
      {/* --- Control Bar (Search) --- */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search colleges by name or email..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-navy-800 border border-slate-200 dark:border-slate-700/70 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-navy-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
          />
        </div>
      </div>

      {/* --- Data Table --- */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm">
          <div className="w-8 h-8 border-2 border-slate-300 dark:border-slate-700 border-t-blue-600 rounded-full animate-spin mb-4" />
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Loading partner colleges...</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-navy-850 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-800 overflow-hidden">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center px-6">
              <div className="w-12 h-12 bg-slate-50 dark:bg-navy-900 rounded-full flex items-center justify-center mb-4 border border-slate-100 dark:border-slate-800">
                <Building2 size={20} className="text-slate-400" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-1">No colleges found</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Adjust your search query to find partners.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 dark:bg-navy-900/80 border-b border-slate-200/80 dark:border-slate-800">
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Institution</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Contact Email</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  <AnimatePresence>
                    {filtered.map((clg) => {
                      const status = clg.status || 'Not updated';
                      const isActive = status.toLowerCase() === 'active';

                      return (
                        <motion.tr 
                          key={clg._id} 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="hover:bg-slate-50/50 dark:hover:bg-navy-800/50 transition-colors group"
                        >
                          {/* Name & Avatar */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-900 to-blue-950 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-sm">
                                {getInitials(clg.name)}
                              </div>
                              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{clg.name}</p>
                            </div>
                          </td>

                          {/* Email */}
                          <td className="px-6 py-4">
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{clg.email}</p>
                          </td>

                          {/* Status Badge (Unified Styling) */}
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest border
                              ${isActive ? "bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-500/30" : "bg-slate-50 dark:bg-navy-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700"}
                            `}>
                              {status}
                            </span>
                          </td>

                          {/* Action */}
                          <td className="px-6 py-4 text-right">
                            <button 
                              onClick={() => setSelectedCollege(clg)} 
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-500/15 hover:bg-blue-50 dark:hover:bg-blue-500/25 rounded-lg transition-colors border border-transparent hover:border-blue-100 dark:hover:border-blue-500/30"
                            >
                              View Profile <ExternalLink size={12} />
                            </button>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* --- View More Modal --- */}
      <AnimatePresence>
        {selectedCollege && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
              className="absolute inset-0 bg-slate-900/40 dark:bg-black/65 backdrop-blur-sm"
              onClick={() => setSelectedCollege(null)}
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-white dark:bg-navy-850 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700/60 w-full max-w-lg relative z-10 overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between bg-slate-50/50 dark:bg-navy-900/70">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-900 to-blue-950 flex items-center justify-center text-white text-lg font-bold shadow-sm">
                    {getInitials(selectedCollege.name)}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 leading-tight">{selectedCollege.name}</h3>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest bg-slate-100 dark:bg-navy-800 text-slate-500 dark:text-slate-400 mt-1.5">
                      Partner Institution
                    </span>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedCollege(null)} 
                  className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-navy-800 rounded-lg transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200">
                
                {/* Meta Grid */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-slate-50 dark:bg-navy-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5"><Calendar size={12}/> Established</p>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{selectedCollege.establishedYear || 'N/A'}</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-navy-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5"><ShieldCheck size={12}/> Accreditation</p>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{selectedCollege.accreditation || 'N/A'}</p>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="mb-6 space-y-3">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2">Contact Details</h4>
                  <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                    <Mail size={16} className="text-slate-400"/>
                    <span className="font-medium">{selectedCollege.email}</span>
                  </div>
                  {(selectedCollege.contact?.email || selectedCollege.contact?.phone) && (
                    <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                      <Phone size={16} className="text-slate-400"/>
                      <span className="font-medium">
                        {selectedCollege.contact?.phone || 'No phone provided'} 
                        {selectedCollege.contact?.email && ` • ${selectedCollege.contact.email}`}
                      </span>
                    </div>
                  )}
                </div>

                {/* Courses List */}
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2 mb-3">Academic Programs</h4>
                  {selectedCollege.courses && selectedCollege.courses.length > 0 ? (
                    <div className="space-y-2">
                      {selectedCollege.courses.map((c, i) => (
                        <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-navy-900/70 shadow-sm">
                          <BookOpen size={16} className="text-blue-500 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-sm font-bold text-slate-800 dark:text-slate-200 leading-snug">{c.name}</p>
                            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                              {c.type} • {c.duration} years
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400 italic bg-slate-50 dark:bg-navy-900 p-3 rounded-lg border border-slate-100 dark:border-slate-800 text-center">
                      No programs listed for this institution.
                    </p>
                  )}
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Colleges;