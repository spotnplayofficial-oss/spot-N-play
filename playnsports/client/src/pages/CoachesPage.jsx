import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import SearchableSportSelect from '../components/SearchableSportSelect';
import { SPORT_EMOJI, getSportEmoji } from '../utils/sports';
import { SESSION_MODES } from '../utils/coachConstants';

const CoachesPage = () => {
  const navigate = useNavigate();
  const [coaches, setCoaches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all'); // all | coach | physiotherapist
  const [selectedSport, setSelectedSport] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sessionMode, setSessionMode] = useState('');
  const [freeOnly, setFreeOnly] = useState(false);
  const [sortBy, setSortBy] = useState('rating'); // rating | experience | price_asc | newest

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600;700&display=swap');
      .font-bebas { font-family: 'Bebas Neue', cursive !important; }
      @keyframes fadeUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
      @keyframes shimmer { from { background-position: -200% center; } to { background-position: 200% center; } }
      @keyframes cardIn { from { opacity: 0; transform: translateY(20px) scale(0.97); } to { opacity: 1; transform: translateY(0) scale(1); } }
      .animate-fadeUp-1 { animation: fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) 0.05s forwards; opacity: 0; }
      .animate-fadeUp-2 { animation: fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) 0.15s forwards; opacity: 0; }
      .animate-cardIn { animation: cardIn 0.5s cubic-bezier(0.16,1,0.3,1) forwards; }
      .shimmer-text {
        background: linear-gradient(90deg, var(--shimmer-color));
        background-size: 200% auto; -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        animation: shimmer 3s linear infinite;
      }
      .grid-dots { background-image: radial-gradient(circle, var(--glass-05, rgba(255,255,255,0.05)) 1px, transparent 1px); background-size: 28px 28px; }
      .coach-card {
        background: var(--glass-02, rgba(255,255,255,0.02)); border: 1px solid var(--glass-06, rgba(255,255,255,0.06));
        border-radius: 20px; padding: 20px; transition: all 0.3s ease; cursor: pointer;
        display: flex; flex-direction: column; justify-content: space-between;
      }
      .coach-card:hover { border-color: rgba(74,222,128,0.25); transform: translateY(-5px); box-shadow: 0 15px 40px rgba(0,0,0,0.3); background: var(--glass-04, rgba(255,255,255,0.04)); }
      .level-badge { font-size: 10px; font-weight: 700; padding: 3px 10px; border-radius: 100px; text-transform: uppercase; letter-spacing: 0.05em; }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const fetchCoaches = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedSport) params.set('sport', selectedSport);
      if (selectedCategory !== 'all') params.set('category', selectedCategory);
      if (sessionMode) params.set('sessionMode', sessionMode);
      const qs = params.toString();
      const { data } = await API.get(`/coaches${qs ? `?${qs}` : ''}`);
      setCoaches(Array.isArray(data) ? data : []);
    } catch {
      setCoaches([]);
    } finally {
      setLoading(false);
    }
  }, [selectedSport, selectedCategory, sessionMode]);

  useEffect(() => {
    fetchCoaches();
  }, [fetchCoaches]);

  const filteredCoaches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = coaches.filter((c) => {
      if (freeOnly && !c.freeAssessment) return false;
      if (!q) return true;
      const haystack = [
        c.fullName,
        c.username,
        c.city,
        c.state,
        c.sport,
        c.degreeOrLicense,
        c.clinicOrAcademyName,
        c.certifications,
        ...(Array.isArray(c.specializations) ? c.specializations : []),
        ...(Array.isArray(c.sportsCovered) ? c.sportsCovered : []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    list = [...list].sort((a, b) => {
      if (sortBy === 'rating') {
        const diff = (b.averageRating || 0) - (a.averageRating || 0);
        if (diff !== 0) return diff;
        return (b.reviewCount || 0) - (a.reviewCount || 0);
      }
      if (sortBy === 'experience') return (b.experience || 0) - (a.experience || 0);
      if (sortBy === 'price_asc') return (a.hourlyRate || 999999) - (b.hourlyRate || 999999);
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
    return list;
  }, [coaches, searchQuery, freeOnly, sortBy]);

  const getLevelColor = (level) => {
    const map = {
      beginner: { bg: 'rgba(234,179,8,0.1)', color: '#eab308', border: 'rgba(234,179,8,0.2)' },
      intermediate: { bg: 'rgba(59,130,246,0.1)', color: '#3b82f6', border: 'rgba(59,130,246,0.2)' },
      advanced: { bg: 'rgba(74,222,128,0.1)', color: '#4ade80', border: 'rgba(74,222,128,0.2)' },
      professional: { bg: 'rgba(168,85,247,0.1)', color: '#a855f7', border: 'rgba(168,85,247,0.2)' },
    };
    return map[level] || map.beginner;
  };

  return (
    <div className="min-h-screen bg-[#fcfcfc] dark:bg-[#060606] text-gray-900 dark:text-white" style={{ fontFamily: 'DM Sans, sans-serif' }}>
      <div className="fixed inset-0 grid-dots pointer-events-none opacity-30" />
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-10">

        {/* Header */}
        <div className="animate-fadeUp-1 text-center mb-8">
          <p className="text-green-400 text-xs uppercase tracking-[0.3em] mb-2">Coaches & Sports Medical Experts</p>
          <h1 className="font-bebas text-5xl sm:text-7xl tracking-wide shimmer-text mb-3">
            COACHES & PHYSIOTHERAPISTS
          </h1>
          <p className="text-gray-500 text-sm max-w-xl mx-auto">
            Verified sports coaches, strength trainers, and certified sports physiotherapists for training, injury rehab, and peak recovery
          </p>
          <div className="mt-4">
            <button
              type="button"
              onClick={() => navigate('/coach/dashboard')}
              className="inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-full bg-green-400/15 border border-green-400/30 text-green-400 hover:bg-green-400/25 transition-all cursor-pointer"
            >
              🎓 Join as Coach or Physiotherapist →
            </button>
          </div>
        </div>

        {/* Category Tabs (All | Sports Coaches | Medical & Physio) */}
        <div className="animate-fadeUp-1 flex flex-wrap justify-center gap-2.5 mb-7">
          {[
            { id: 'all', label: 'All Specialists', icon: '🏆' },
            { id: 'coach', label: 'Sports Coaches', icon: '🎓' },
            { id: 'physiotherapist', label: 'Physiotherapist · Medical', icon: '🩺' },
          ].map((cat) => {
            const active = selectedCategory === cat.id;
            const isPhysioTab = cat.id === 'physiotherapist';
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold border transition-all cursor-pointer flex items-center gap-2 ${
                  active
                    ? isPhysioTab
                      ? 'bg-cyan-400 text-black border-cyan-400 shadow-lg shadow-cyan-400/20'
                      : 'bg-green-400 text-black border-green-400 shadow-lg shadow-green-400/20'
                    : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:border-white/25'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Multi-Filter Toolbar */}
        <div className="animate-fadeUp-2 rounded-2xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] p-4 mb-8 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Keyword Search */}
            <div className="md:col-span-5 relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm pointer-events-none">🔎</span>
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, city, ACL rehab, dry needling, clinic..."
                className="w-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:border-green-400/50"
              />
            </div>

            {/* Sport / Domain Filter */}
            <div className="md:col-span-4">
              <SearchableSportSelect
                value={selectedSport}
                onChange={setSelectedSport}
                placeholder="🔍 Filter sport / physiotherapy…"
                includeAll={true}
                compactPills={false}
              />
            </div>

            {/* Sort */}
            <div className="md:col-span-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full bg-black/5 dark:bg-[#0d1117] border border-black/10 dark:border-white/10 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-green-400/50"
              >
                <option value="rating">Sort: Top Rated</option>
                <option value="experience">Sort: Most Experienced</option>
                <option value="price_asc">Sort: Lowest Fee</option>
                <option value="newest">Sort: Newest</option>
              </select>
            </div>
          </div>

          {/* Secondary filter pills: Session Mode + Free Assessment */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-gray-500 uppercase tracking-wider mr-1">Mode:</span>
              <button
                type="button"
                onClick={() => setSessionMode('')}
                className={`text-xs px-3 py-1 rounded-full border cursor-pointer ${!sessionMode ? 'bg-green-400/15 border-green-400/40 text-green-400 font-semibold' : 'border-black/10 dark:border-white/10 text-gray-500'}`}
              >
                All
              </button>
              {SESSION_MODES.map((m) => {
                const shortLabel = m.split(' (')[0];
                const active = sessionMode === shortLabel;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setSessionMode(active ? '' : shortLabel)}
                    className={`text-xs px-3 py-1 rounded-full border cursor-pointer ${active ? 'bg-green-400/15 border-green-400/40 text-green-400 font-semibold' : 'border-black/10 dark:border-white/10 text-gray-500'}`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-1.5 text-xs text-gray-500 cursor-pointer">
                <input type="checkbox" checked={freeOnly} onChange={(e) => setFreeOnly(e.target.checked)} className="accent-green-400" />
                Free intro assessment
              </label>
              <span className="text-xs text-gray-500">
                {selectedSport ? `${SPORT_EMOJI[selectedSport] || '🏅'} ` : ''}
                {filteredCoaches.length} specialist{filteredCoaches.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Specialists Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-10 h-10 border-2 border-green-400/30 border-t-green-400 rounded-full animate-spin" />
          </div>
        ) : filteredCoaches.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">{selectedCategory === 'physiotherapist' ? '🩺' : '🏋️'}</div>
            <p className="text-gray-500 mb-3">
              No {selectedCategory === 'physiotherapist' ? 'physiotherapists' : 'specialists'} matched your filters
              {selectedSport ? ` for ${selectedSport}` : ''}
            </p>
            {(selectedSport || selectedCategory !== 'all' || searchQuery || sessionMode || freeOnly) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedSport('');
                  setSearchQuery('');
                  setSessionMode('');
                  setFreeOnly(false);
                }}
                className="text-xs font-bold text-green-400 hover:underline cursor-pointer"
              >
                Reset all filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCoaches.map((coach, i) => {
              const level = getLevelColor(coach.coachingLevel);
              const isPhysio = coach.category === 'physiotherapist';
              const specs = Array.isArray(coach.specializations) ? coach.specializations : [];
              const modes = Array.isArray(coach.sessionModes) ? coach.sessionModes : [];
              return (
                <div
                  key={coach._id}
                  className="coach-card animate-cardIn"
                  style={{ animationDelay: `${i * 0.06}s` }}
                  onClick={() => navigate(`/coaches/${coach._id}`)}
                >
                  <div>
                    {/* Category & Rating Top Row */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                          isPhysio
                            ? 'bg-cyan-400/10 text-cyan-400 border-cyan-400/30'
                            : 'bg-green-400/10 text-green-400 border-green-400/30'
                        }`}
                      >
                        {isPhysio ? '🩺 Medical · Physio' : '🎓 Sports Coach'}
                      </span>
                      <span className="text-xs font-bold text-amber-400">
                        {coach.reviewCount > 0
                          ? `★ ${Number(coach.averageRating || 0).toFixed(1)} (${coach.reviewCount})`
                          : '★ New'}
                      </span>
                    </div>

                    {/* Avatar + Identity */}
                    <div className="flex items-center gap-3 mb-3.5">
                      {(coach.user?.avatar || coach.avatar) ? (
                        <img src={coach.user?.avatar || coach.avatar} alt="" className="w-14 h-14 rounded-2xl object-cover border border-green-400/20" />
                      ) : (
                        <div className="w-14 h-14 rounded-2xl bg-green-400/10 border border-green-400/20 flex items-center justify-center text-green-400 font-bold text-xl">
                          {coach.fullName?.charAt(0)}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-gray-900 dark:text-white font-bold truncate">{coach.fullName}</p>
                        <p className="text-gray-500 text-xs truncate">
                          {coach.degreeOrLicense || `@${coach.username}`}
                        </p>
                        {coach.clinicOrAcademyName && (
                          <p className="text-[11px] text-gray-500 truncate mt-0.5">🏥 {coach.clinicOrAcademyName}</p>
                        )}
                      </div>
                      <span className="text-xl">{getSportEmoji(coach.sport)}</span>
                    </div>

                    {/* Core Tags */}
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      <span className="level-badge" style={{ background: level.bg, color: level.color, border: `1px solid ${level.border}` }}>
                        {coach.coachingLevel}
                      </span>
                      <span className="text-xs bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 text-gray-600 dark:text-gray-400 px-2.5 py-0.5 rounded-full capitalize">
                        {coach.sport}
                      </span>
                      <span className="text-xs bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 text-gray-600 dark:text-gray-400 px-2.5 py-0.5 rounded-full">
                        {coach.experience} yrs
                      </span>
                    </div>

                    {/* Specializations */}
                    {specs.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {specs.slice(0, 3).map((s) => (
                          <span key={s} className="text-[11px] px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/5 text-gray-500 dark:text-gray-300">
                            {s}
                          </span>
                        ))}
                        {specs.length > 3 && (
                          <span className="text-[11px] px-2 py-0.5 text-gray-500">+{specs.length - 3}</span>
                        )}
                      </div>
                    )}

                    {/* Bio */}
                    {coach.bio && (
                      <p className="text-gray-500 dark:text-gray-400 text-xs mb-3 line-clamp-2">{coach.bio}</p>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="pt-3 border-t border-black/5 dark:border-white/5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-gray-500 text-xs truncate">
                        📍 {[coach.city, coach.state].filter(Boolean).join(', ') || coach.country || 'India'}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        {modes.length > 0 && (
                          <span className="text-[10px] text-gray-500 truncate">{modes.map((m) => m.split(' (')[0]).join(' · ')}</span>
                        )}
                        {coach.freeAssessment && (
                          <span className="text-[10px] font-bold text-green-400 bg-green-400/10 px-1.5 py-0.5 rounded">Free Intro</span>
                        )}
                      </div>
                    </div>
                    {coach.hourlyRate > 0 ? (
                      <p className="text-green-400 font-bold text-sm shrink-0">₹{coach.hourlyRate}/hr</p>
                    ) : (
                      <span className="text-xs text-green-400 font-semibold shrink-0">View →</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CoachesPage;
