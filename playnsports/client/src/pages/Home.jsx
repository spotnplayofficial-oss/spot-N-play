import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect, useRef, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import DownloadAppSection from '../components/DownloadAppSection';
import HeroWordmarkAnimation from '../components/home/HeroWordmarkAnimation';
import SEO from '../components/SEO';
import GiftIcon from '../components/GiftIcon';
import API from '../api/axios';
import { dataStore } from '../utils/dataStore';
import { SPORTS, SPORT_EMOJI, sportLabel } from '../utils/sports';

const useInView = (threshold = 0.1) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setInView(true);
    }, { threshold });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, inView];
};

const AnimatedCounter = ({ target, suffix = '' }) => {
  const [count, setCount] = useState(0);
  const [ref, inView] = useInView();
  const countRef = useRef(0);

  useEffect(() => {
    if (!inView) return;
    const from = countRef.current;
    const to = Number(target) || 0;
    if (from === to) return;

    const duration = from === 0 ? 2000 : 400;
    const steps = Math.max(Math.round(duration / 16), 1);
    const stepVal = (to - from) / steps;
    let current = from;
    let tick = 0;

    const timer = setInterval(() => {
      tick += 1;
      current += stepVal;
      if (tick >= steps) {
        countRef.current = to;
        setCount(to);
        clearInterval(timer);
      } else {
        const rounded = Math.floor(current);
        countRef.current = rounded;
        setCount(rounded);
      }
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target]);
  return <span ref={ref}>{count}{suffix}</span>;
};

const HERO_ACTION_CARDS = [
  {
    id: 'players',
    title: 'Find Players',
    subtitle: 'Connect and play',
    tag: 'LIVE MAP',
    gradient: 'bg-gradient-to-br from-emerald-50 via-white to-emerald-100/70 dark:from-[#081a14] dark:via-[#0a1110] dark:to-[#070a09]',
    border: 'border-emerald-500/30 hover:border-emerald-400/75',
    iconBg: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-400/30',
    tagClass: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-400/25',
    titleHover: 'group-hover:text-emerald-600 dark:group-hover:text-emerald-300',
    glow: 'rgba(74, 222, 128, 0.22)',
    shadow: 'shadow-emerald-500/10 hover:shadow-emerald-500/25',
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    id: 'grounds',
    title: 'Book Grounds',
    subtitle: 'Find available slots',
    tag: 'INSTANT',
    gradient: 'bg-gradient-to-br from-teal-50 via-white to-cyan-100/70 dark:from-[#08171c] dark:via-[#091114] dark:to-[#070a09]',
    border: 'border-teal-500/30 hover:border-teal-400/75',
    iconBg: 'bg-teal-500/15 text-teal-600 dark:text-teal-400 ring-1 ring-teal-400/30',
    tagClass: 'text-teal-600 dark:text-teal-400 bg-teal-500/10 border-teal-400/25',
    titleHover: 'group-hover:text-teal-600 dark:group-hover:text-teal-300',
    glow: 'rgba(45, 212, 191, 0.22)',
    shadow: 'shadow-teal-500/10 hover:shadow-teal-500/25',
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
  },
  {
    id: 'events',
    title: 'Events',
    subtitle: 'Join competitions',
    tag: 'COMPETE',
    gradient: 'bg-gradient-to-br from-lime-50 via-white to-emerald-100/70 dark:from-[#111c08] dark:via-[#0c1209] dark:to-[#070a09]',
    border: 'border-lime-500/30 hover:border-lime-400/75',
    iconBg: 'bg-lime-500/15 text-lime-600 dark:text-lime-400 ring-1 ring-lime-400/30',
    tagClass: 'text-lime-600 dark:text-lime-400 bg-lime-500/10 border-lime-400/25',
    titleHover: 'group-hover:text-lime-600 dark:group-hover:text-lime-300',
    glow: 'rgba(163, 230, 53, 0.20)',
    shadow: 'shadow-lime-500/10 hover:shadow-lime-500/25',
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
        <path d="M4 22h16" />
        <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
        <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
        <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
      </svg>
    ),
  },
  {
    id: 'venue',
    title: 'List Your Venue',
    subtitle: 'Partner with us',
    tag: 'PARTNER',
    gradient: 'bg-gradient-to-br from-amber-50 via-white to-yellow-100/60 dark:from-[#1b1507] dark:via-[#110f09] dark:to-[#070a09]',
    border: 'border-amber-500/30 hover:border-amber-400/75',
    iconBg: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 ring-1 ring-amber-400/30',
    tagClass: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-400/25',
    titleHover: 'group-hover:text-amber-600 dark:group-hover:text-amber-300',
    glow: 'rgba(251, 191, 36, 0.20)',
    shadow: 'shadow-amber-500/10 hover:shadow-amber-500/25',
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="16" height="20" x="4" y="2" rx="2" />
        <path d="M9 22v-4h6v4" />
        <path d="M8 6h.01" />
        <path d="M16 6h.01" />
        <path d="M12 6h.01" />
        <path d="M12 10h.01" />
        <path d="M12 14h.01" />
        <path d="M16 10h.01" />
        <path d="M16 14h.01" />
        <path d="M8 10h.01" />
        <path d="M8 14h.01" />
      </svg>
    ),
  },
];

const HeroActionCard = ({ card, onClick }) => {
  const cardRef = useRef(null);

  const handleMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const px = (nx - 0.5) * 2;
    const py = (ny - 0.5) * 2;
    el.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);
    el.style.setProperty('--px', px.toFixed(3));
    el.style.setProperty('--py', py.toFixed(3));
    el.style.setProperty('--rx', `${(-py * 8).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(px * 8).toFixed(2)}deg`);
    el.style.setProperty('--lift', '-6px');
  };

  const handleLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--px', '0');
    el.style.setProperty('--py', '0');
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--lift', '0px');
  };

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={() => onClick(card.id)}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transform: 'perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translate3d(0, var(--lift, 0px), 0)',
        transformStyle: 'preserve-3d',
        transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.3s ease, box-shadow 0.3s ease',
      }}
      className={`relative overflow-hidden flex flex-col items-center justify-center text-center p-5 sm:p-7 rounded-2xl sm:rounded-3xl group cursor-pointer active:scale-[0.98] border backdrop-blur-xl shadow-xl w-full ${card.gradient} ${card.border} ${card.shadow}`}
    >
      {/* Interactive cursor spotlight */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: `radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), ${card.glow}, transparent 70%)` }}
      />
      {/* Top inner hairline shine */}
      <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />

      {/* Top Tag (parallax depth layer) */}
      <div
        style={{
          transform: 'translate3d(calc(var(--px, 0) * 6px), calc(var(--py, 0) * 6px), 20px)',
          transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="relative z-10 w-full flex items-center justify-between mb-3"
      >
        <span className={`text-[9px] sm:text-[10px] font-black uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full border ${card.tagClass}`}>
          {card.tag}
        </span>
        <span className="text-xs text-slate-400 dark:text-slate-500 group-hover:translate-x-0.5 group-hover:text-slate-700 dark:group-hover:text-white transition-all">
          →
        </span>
      </div>

      {/* Icon (highest parallax depth) */}
      <div
        style={{
          transform: 'translate3d(calc(var(--px, 0) * 10px), calc(var(--py, 0) * 10px), 30px)',
          transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`relative z-10 w-12 h-12 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300 ${card.iconBg}`}
      >
        {card.icon}
      </div>

      {/* Label & Subtitle */}
      <div
        style={{
          transform: 'translate3d(calc(var(--px, 0) * 6px), calc(var(--py, 0) * 6px), 18px)',
          transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="relative z-10"
      >
        <div className={`font-bold text-base sm:text-lg text-slate-900 dark:text-white tracking-tight leading-snug transition-colors ${card.titleHover}`}>
          {card.title}
        </div>
        <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 font-normal">
          {card.subtitle}
        </div>
      </div>
    </button>
  );
};

const FloatingCard = ({ style, children }) => (
  <div className="absolute bg-white/95 dark:bg-[#0f172a]/90 backdrop-blur-xl border border-slate-200/90 dark:border-white/10 rounded-2xl px-4 py-3 text-sm hidden lg:flex items-center gap-2 shadow-lg shadow-slate-200/60 dark:shadow-2xl dark:shadow-black/60 text-slate-800 dark:text-slate-200" style={style}>
    {children}
  </div>
);

const Home = () => {
  const quotes = [
    "Find players near you, book premium grounds, and never miss a game again.",
    "Connect with athletes around you, reserve top-tier grounds, and play without limits.",
    "Discover nearby players, unlock premium grounds, and turn every day into game day.",
    "Build your sports network, book the best grounds, and stay in the game always.",
    "From pickup matches to serious play — find your squad and own the field.",
    "Locate players nearby, secure premium grounds, and keep your game alive.",
    "Your sports community starts here — find players, book grounds, and play on.",
    "Play smarter, connect faster, and never miss another match near you.",
    "Turn your passion into action — find players, book grounds, and dominate.",
    "Step into the game — connect locally, play globally, and never stop competing."
  ];
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const [featuresRef, featuresInView] = useInView();
  const [statsRef, statsInView] = useInView();
  const heroRef = useRef(null);
  const [heroAnimDone, setHeroAnimDone] = useState(false);

  const [nearbyPlayers, setNearbyPlayers] = useState([]);
  const [nearbyGrounds, setNearbyGrounds] = useState([]);
  const [activeTab, setActiveTab] = useState('players');
  const [locationLoading, setLocationLoading] = useState(true);
  const [locationError, setLocationError] = useState('');
  const [playerPage, setPlayerPage] = useState(0);
  const [groundPage, setGroundPage] = useState(0);

  // ── Get in Touch (contact/complaint form) ──
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState('');

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!contactMessage.trim()) return;
    setContactSubmitting(true);
    setContactError('');
    try {
      await API.post('/contact', { message: contactMessage.trim() });
      setContactMessage('');
      setContactSent(true);
      setTimeout(() => setContactSent(false), 4000);
    } catch (err) {
      setContactError(err.response?.data?.message || 'Could not send your message. Please try again.');
    } finally {
      setContactSubmitting(false);
    }
  };

  // ── Join as Coach / Physiotherapist (Before login) ──
  const [coachForm, setCoachForm] = useState({
    category: 'coach',
    name: '',
    email: '',
    phone: '',
    sport: '',
    qualification: '',
    experience: '',
    city: '',
    sessionMode: 'In-Person (Ground/Clinic)',
  });
  const [coachSubmitting, setCoachSubmitting] = useState(false);
  const [coachSubmitted, setCoachSubmitted] = useState(false);
  const [coachError, setCoachError] = useState('');

  const handleCoachSubmit = async (e) => {
    e.preventDefault();
    setCoachError('');

    if (!coachForm.name.trim() || !coachForm.email.trim() || !coachForm.phone.trim() || !coachForm.sport || !coachForm.qualification.trim()) {
      setCoachError('Please fill in all required fields (Name, Mail ID, Mobile Number, Sport/Specialty, and Qualification).');
      return;
    }

    setCoachSubmitting(true);
    try {
      await API.post('/coaches/apply-public', {
        category: coachForm.category,
        name: coachForm.name.trim(),
        email: coachForm.email.trim(),
        phone: coachForm.phone.trim(),
        sport: coachForm.sport,
        qualification: coachForm.qualification.trim(),
        experience: coachForm.experience ? Number(coachForm.experience) : 0,
        city: coachForm.city.trim(),
        sessionMode: coachForm.sessionMode,
      });
      setCoachSubmitted(true);
    } catch (err) {
      setCoachError(err.response?.data?.message || 'Failed to submit application. Please try again.');
    } finally {
      setCoachSubmitting(false);
    }
  };

  const handleHeroAction = (actionId) => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (actionId === 'players') navigate('/map');
    else if (actionId === 'grounds') navigate('/venues');
    else if (actionId === 'events') navigate('/events');
    else if (actionId === 'venue') setShowVenueModal(true);
  };

  // ── List Your Venue Modal State & Handlers ──
  const [showVenueModal, setShowVenueModal] = useState(false);
  const [venueForm, setVenueForm] = useState({
    name: '',
    sports: [],
    customSport: '',
    locationAddress: '',
    phone: '',
    questions: '',
  });
  const [venueSubmitting, setVenueSubmitting] = useState(false);
  const [venueSubmitted, setVenueSubmitted] = useState(false);
  const [venueError, setVenueError] = useState('');

  const toggleVenueSport = (sportName) => {
    setVenueForm((prev) => {
      const exists = prev.sports.includes(sportName);
      return {
        ...prev,
        sports: exists ? prev.sports.filter((s) => s !== sportName) : [...prev.sports, sportName],
      };
    });
  };

  const handleVenueSubmit = async (e) => {
    e.preventDefault();
    setVenueError('');

    const cleanName = venueForm.name.trim();
    const cleanPhone = venueForm.phone.trim();
    const cleanAddress = venueForm.locationAddress.trim();

    if (!cleanName || !cleanPhone || !cleanAddress) {
      setVenueError('Please fill in your Name, Contact Number, and Location Address.');
      return;
    }

    const allSports = [...venueForm.sports];
    if (venueForm.customSport.trim()) {
      venueForm.customSport.split(',').forEach((s) => {
        const trimmed = s.trim();
        if (trimmed && !allSports.includes(trimmed)) allSports.push(trimmed);
      });
    }

    if (allSports.length === 0) {
      setVenueError('Please select or specify at least one sport your venue supports.');
      return;
    }

    setVenueSubmitting(true);
    try {
      await API.post('/grounds/inquiry', {
        name: cleanName,
        phone: cleanPhone,
        locationAddress: cleanAddress,
        sports: allSports,
        questions: venueForm.questions.trim(),
      });
      setVenueSubmitted(true);
    } catch (err) {
      setVenueError(err.response?.data?.message || 'Failed to submit inquiry. Please try again.');
    } finally {
      setVenueSubmitting(false);
    }
  };

  const closeVenueModal = () => {
    setShowVenueModal(false);
    setVenueSubmitted(false);
    setVenueError('');
  };

  // ── Volunteer Modal State & Handlers ──
  const [showVolunteerModal, setShowVolunteerModal] = useState(false);
  const [volunteerForm, setVolunteerForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'Match-Day Crew',
    campusCity: '',
  });
  const [volunteerSubmitting, setVolunteerSubmitting] = useState(false);
  const [volunteerSubmitted, setVolunteerSubmitted] = useState(false);
  const [volunteerError, setVolunteerError] = useState('');

  const handleVolunteerSubmit = async (e) => {
    e.preventDefault();
    setVolunteerError('');
    if (!volunteerForm.name.trim() || !volunteerForm.email.trim() || !volunteerForm.phone.trim() || !volunteerForm.campusCity.trim()) {
      setVolunteerError('Please fill out all required fields.');
      return;
    }
    setVolunteerSubmitting(true);
    try {
      await API.post('/site/contact', {
        name: volunteerForm.name.trim(),
        email: volunteerForm.email.trim(),
        phone: volunteerForm.phone.trim(),
        subject: `Volunteer Application - ${volunteerForm.role}`,
        message: `Role: ${volunteerForm.role}\nCampus/City: ${volunteerForm.campusCity.trim()}`,
      });
      setVolunteerSubmitted(true);
    } catch (err) {
      setVolunteerError(err.response?.data?.message || 'Failed to submit application. Please try again.');
    } finally {
      setVolunteerSubmitting(false);
    }
  };

  const closeVolunteerModal = () => {
    setShowVolunteerModal(false);
    setVolunteerSubmitted(false);
    setVolunteerError('');
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (showVenueModal) closeVenueModal();
        if (showVolunteerModal) closeVolunteerModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showVenueModal, showVolunteerModal]);

  // ── Refer and Earn State & Handlers ──
  const [referralCode, setReferralCode] = useState(user?.referralCode || '');
  const [bonusReward, setBonusReward] = useState(null);
  const [referralCopied, setReferralCopied] = useState(false);

  useEffect(() => {
    if (user) {
      if (user.referralCode) {
        setReferralCode(user.referralCode);
      }
      API.get('/users/fit/invite')
        .then(({ data }) => {
          if (data?.referralCode) setReferralCode(data.referralCode);
          if (data?.rules?.firstBookingBonus) setBonusReward(data.rules.firstBookingBonus);
        })
        .catch(() => { });
    }
  }, [user]);

  const getReferralUrl = () => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return referralCode ? `${origin}/register?ref=${referralCode}` : `${origin}/register`;
  };

  const handleCopyReferralLink = async () => {
    const url = getReferralUrl();
    try {
      await navigator.clipboard.writeText(url);
      setReferralCopied(true);
      setTimeout(() => setReferralCopied(false), 2500);
    } catch {
      window.prompt('Copy your referral link:', url);
    }
  };

  const handleWhatsAppShare = () => {
    const url = getReferralUrl();
    const text = `🏏 Hey! Join me on SpotNPlay to find players and book top sports grounds. Sign up with my link to get free bonus rewards: ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleNativeShare = async () => {
    const url = getReferralUrl();
    const text = `🏏 Join me on SpotNPlay to find players and book sports grounds!`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: 'SpotNPlay - Refer & Earn', text, url });
      } catch {
        // User dismissed share dialog
      }
    } else {
      handleCopyReferralLink();
    }
  };

  const [stats, setStats] = useState({
    players: 720,
    grounds: 7,
    sports: 32
  });

  const [myOwnerGrounds, setMyOwnerGrounds] = useState([]);

  useEffect(() => {
    if (user?.role === 'ground_owner' || user?.role === 'admin') {
      API.get('/grounds/my')
        .then(({ data }) => setMyOwnerGrounds(Array.isArray(data) ? data : data?.grounds || []))
        .catch(() => setMyOwnerGrounds([]));
    }
  }, [user]);

  const handleToggleOwnerRequests = async (groundId, nextVal) => {
    try {
      const { data } = await API.patch(`/grounds/${groundId}/booking-requests-toggle`, {
        bookingRequestsEnabled: nextVal,
      });
      setMyOwnerGrounds((prev) =>
        prev.map((g) => (g._id === groundId ? { ...g, bookingRequestsEnabled: data.bookingRequestsEnabled } : g))
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to toggle booking requests');
    }
  };

  useEffect(() => {
    let active = true;
    const fetchStats = async () => {
      try {
        const { data } = await API.get('/analytics/stats');
        if (active && data) {
          setStats(data);
          dataStore.set('analytics:stats', data);
        }
      } catch (err) {
        console.error(err);
      }
    };

    dataStore.invalidate('analytics:stats');
    fetchStats();

    const onVisibility = () => {
      if (document.visibilityState === 'visible') fetchStats();
    };
    window.addEventListener('focus', fetchStats);
    document.addEventListener('visibilitychange', onVisibility);
    const interval = setInterval(fetchStats, 30000);

    return () => {
      active = false;
      window.removeEventListener('focus', fetchStats);
      document.removeEventListener('visibilitychange', onVisibility);
      clearInterval(interval);
    };
  }, []);



  const [quote, setQuote] = useState("");

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      });
    };
    const handleScroll = () => setScrollY(window.scrollY || 0);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * quotes.length);
    setQuote(quotes[randomIndex]);
  }, []);

  useEffect(() => {
    if (authLoading) return;

    let cancelled = false;
    const playersKey = user ? 'players:all' : 'players:public';
    const groundsKey = user ? 'grounds:all' : 'grounds:public';

    // Already loaded (this session or via the background prefetcher) —
    // show it instantly without waiting.
    const playersCache = dataStore.get(playersKey);
    const groundsCache = dataStore.get(groundsKey);
    if (playersCache.status === 'ready' && groundsCache.status === 'ready') {
      setNearbyPlayers(playersCache.data || []);
      setNearbyGrounds(groundsCache.data || []);
      setLocationError('');
      setLocationLoading(false);
      return;
    }

    const loadLiveItems = async () => {
      setLocationLoading(true);
      try {
        const [playersData, groundsData] = await Promise.all([
          dataStore.getOrFetch(playersKey, () => API.get('/players/all').then(r => r.data)),
          dataStore.getOrFetch(groundsKey, () => API.get('/grounds/all').then(r => r.data)),
        ]);
        if (!cancelled) {
          setNearbyPlayers(playersData || []);
          setNearbyGrounds(groundsData || []);
          setLocationError('');
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) setLocationLoading(false);
      }
    };

    loadLiveItems();
    return () => { cancelled = true; };
  }, [user, authLoading]);

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600;700&display=swap');
      * { font-family: 'DM Sans', sans-serif; }
      .font-bebas { font-family: 'Bebas Neue', cursive !important; }

      @keyframes fadeUp {
        from { opacity: 0; transform: translateY(40px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes float1 {
        0%, 100% { transform: translateY(0px) rotate(0deg); }
        33% { transform: translateY(-15px) rotate(2deg); }
        66% { transform: translateY(-8px) rotate(-1deg); }
      }
      @keyframes float2 {
        0%, 100% { transform: translateY(0px) rotate(0deg); }
        50% { transform: translateY(-20px) rotate(-3deg); }
      }
      @keyframes float3 {
        0%, 100% { transform: translateY(0px); }
        40% { transform: translateY(-12px); }
      }
      @keyframes scanline {
        0% { transform: translateY(-100%); }
        100% { transform: translateY(100vh); }
      }
      @keyframes glitch {
        0%, 100% { clip-path: inset(0 0 100% 0); }
        10% { clip-path: inset(10% 0 60% 0); transform: translate(-3px); }
        20% { clip-path: inset(50% 0 30% 0); transform: translate(3px); }
        30% { clip-path: inset(80% 0 5% 0); transform: translate(-2px); }
        40% { clip-path: inset(0 0 100% 0); }
      }
      @keyframes spin-slow {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      @keyframes ping-slow {
        0% { transform: scale(1); opacity: 0.8; }
        100% { transform: scale(2.5); opacity: 0; }
      }
      @keyframes marquee {
        from { transform: translateX(0); }
        to { transform: translateX(-50%); }
      }
      @keyframes card-in {
        from { opacity: 0; transform: translateY(30px) scale(0.95); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes shimmer {
        from { background-position: -200% center; }
        to { background-position: 200% center; }
      }

      .animate-fadeUp { animation: fadeUp 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      .animate-fadeUp-1 { animation: fadeUp 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.1s forwards; opacity: 0; }
      .animate-fadeUp-2 { animation: fadeUp 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.25s forwards; opacity: 0; }
      .animate-fadeUp-3 { animation: fadeUp 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.4s forwards; opacity: 0; }
      .animate-fadeUp-4 { animation: fadeUp 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.55s forwards; opacity: 0; }
      .animate-fadeIn { animation: fadeIn 1.2s ease forwards; }
      .animate-float1 { animation: float1 6s ease-in-out infinite; }
      .animate-float2 { animation: float2 8s ease-in-out infinite; }
      .animate-float3 { animation: float3 5s ease-in-out infinite; }
      .animate-spin-slow { animation: spin-slow 20s linear infinite; }
      .animate-ping-slow { animation: ping-slow 2s ease-out infinite; }
      .animate-marquee { animation: marquee 20s linear infinite; }

      .card-visible { animation: card-in 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      .card-hidden { opacity: 0; transform: translateY(30px) scale(0.95); }

      .scanline {
        position: fixed;
        top: 0; left: 0; right: 0;
        height: 2px;
        background: linear-gradient(90deg, transparent, rgba(74,222,128,0.1), transparent);
        animation: scanline 8s linear infinite;
        pointer-events: none;
        z-index: 1;
      }

      .noise {
        background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E");
      }

      .grid-dots {
        background-image: radial-gradient(circle, var(--glass-06, rgba(255,255,255,0.06)) 1px, transparent 1px);
        background-size: 32px 32px;
      }

      .text-gradient {
        background: linear-gradient(135deg, var(--shimmer-color));
        background-size: 200% auto;
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        animation: gradientShift 4s linear infinite;
      }

      @keyframes gradientShift {
        from { background-position: 0% center; }
        to { background-position: 200% center; }
      }

      .shimmer-text {
        background: linear-gradient(90deg, #0f172a 0%, #16a34a 50%, #0f172a 100%);
        background-size: 200% auto;
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        animation: shimmer 3s linear infinite;
      }
      .dark .shimmer-text {
        background: linear-gradient(90deg, #ffffff 0%, #4ade80 50%, #ffffff 100%);
        background-size: 200% auto;
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }

      .glow-green { box-shadow: 0 0 30px rgba(74, 222, 128, 0.25); }
      .glow-green-sm { box-shadow: 0 0 15px rgba(74, 222, 128, 0.18); }

      .btn-primary {
        position: relative;
        overflow: hidden;
        background: #16a34a;
        color: #ffffff;
        font-weight: 700;
        border-radius: 14px;
        padding: 14px 32px;
        font-size: 16px;
        transition: all 0.3s ease;
        box-shadow: 0 4px 14px rgba(22, 163, 74, 0.3);
      }
      .dark .btn-primary {
        background: #4ade80;
        color: #000000;
        box-shadow: 0 4px 20px rgba(74, 222, 128, 0.25);
      }
      .btn-primary::before {
        content: '';
        position: absolute;
        top: 0; left: -100%;
        width: 100%; height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent);
        transition: left 0.5s ease;
      }
      .btn-primary:hover::before { left: 100%; }
      .btn-primary:hover {
        background: #15803d;
        transform: translateY(-2px);
        box-shadow: 0 8px 24px rgba(22, 163, 74, 0.4);
      }
      .dark .btn-primary:hover {
        background: #86efac;
        box-shadow: 0 8px 30px rgba(74, 222, 128, 0.45);
      }

      .btn-secondary {
        background: #ffffff;
        border: 1px solid #cbd5e1;
        color: #0f172a;
        font-weight: 600;
        border-radius: 14px;
        padding: 14px 32px;
        font-size: 16px;
        transition: all 0.3s ease;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
        backdrop-filter: blur(10px);
      }
      .dark .btn-secondary {
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: #f8fafc;
        box-shadow: none;
      }
      .btn-secondary:hover {
        background: #f8fafc;
        border-color: #16a34a;
        transform: translateY(-2px);
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
      }
      .dark .btn-secondary:hover {
        background: rgba(255, 255, 255, 0.1);
        border-color: rgba(74, 222, 128, 0.4);
      }

      .feature-card {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 24px;
        padding: 28px;
        transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        position: relative;
        overflow: hidden;
        box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.05);
      }
      .dark .feature-card {
        background: rgba(255, 255, 255, 0.02);
        border: 1px solid rgba(255, 255, 255, 0.06);
        box-shadow: none;
      }
      .feature-card::before {
        content: '';
        position: absolute;
        inset: 0;
        background: radial-gradient(circle at var(--x, 50%) var(--y, 50%), rgba(74,222,128,0.08), transparent 60%);
        opacity: 0;
        transition: opacity 0.3s;
      }
      .feature-card:hover::before { opacity: 1; }
      .feature-card:hover {
        border-color: rgba(22, 163, 74, 0.35);
        transform: translateY(-6px);
        box-shadow: 0 16px 36px -4px rgba(0,0,0,0.08);
      }
      .dark .feature-card:hover {
        border-color: rgba(74,222,128,0.25);
        box-shadow: 0 20px 60px rgba(0,0,0,0.4);
      }

      .nearby-card {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 20px;
        padding: 20px;
        transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        cursor: pointer;
        box-shadow: 0 2px 10px rgba(0,0,0,0.03);
      }
      .dark .nearby-card {
        background: rgba(255, 255, 255, 0.02);
        border: 1px solid rgba(255, 255, 255, 0.06);
        box-shadow: none;
      }
      .nearby-card:hover {
        border-color: #22c55e;
        background: #ffffff;
        transform: translateY(-4px);
        box-shadow: 0 12px 28px -4px rgba(34, 197, 94, 0.15), 0 4px 10px rgba(0,0,0,0.03);
      }
      .dark .nearby-card:hover {
        border-color: rgba(74,222,128,0.3);
        background: rgba(255, 255, 255, 0.04);
        box-shadow: 0 12px 40px rgba(0,0,0,0.3);
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const handleCardMouseMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    card.style.setProperty('--x', `${x}%`);
    card.style.setProperty('--y', `${y}%`);
  };

  const skillColor = (level) => {
    if (level === 'advanced') return { bg: 'rgba(74,222,128,0.1)', color: '#4ade80', border: 'rgba(74,222,128,0.2)' };
    if (level === 'intermediate') return { bg: 'rgba(59,130,246,0.1)', color: '#3b82f6', border: 'rgba(59,130,246,0.2)' };
    return { bg: 'rgba(156,163,175,0.1)', color: '#9ca3af', border: 'rgba(156,163,175,0.2)' };
  };

  const seoJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'spotNplay — Find Players, Book Grounds',
    description: 'Your sports community — live on the map. Find nearby players, book premium grounds, join tournaments.',
  };

  return (
    <div className="min-h-screen bg-[#fcfcfc] dark:bg-[#060606] text-gray-900 dark:text-white overflow-x-hidden">
      <SEO
        title="Find Players, Book Grounds"
        description="spotNplay — your sports community live on the map. Find nearby players, book premium grounds, join events & challenges."
        canonical="/"
        jsonLd={seoJsonLd}
      />
      <Navbar />
      <div className="scanline" />
      <div className="fixed inset-0 grid-dots pointer-events-none opacity-40" />
      <div className="fixed inset-0 noise pointer-events-none" />
      <div
        className="fixed inset-0 pointer-events-none transition-transform duration-75"
        style={{ background: `radial-gradient(ellipse 600px 600px at ${50 + mousePos.x}% ${30 + mousePos.y}%, rgba(74,222,128,0.06), transparent)` }}
      />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[1px] bg-gradient-to-r from-transparent via-green-400/40 to-transparent pointer-events-none" />

      <main className="relative pt-4 sm:pt-6">
        {/* Hero Section */}
        <section className="relative flex flex-col items-center px-4 pt-4 sm:pt-6 pb-20">
          <div
            className="absolute top-1/2 left-1/2 w-[500px] h-[500px] pointer-events-none transition-transform duration-150 ease-out"
            style={{ transform: `translate(calc(-50% + ${mousePos.x * -0.9}px), calc(-50% + ${mousePos.y * -0.9 + scrollY * 0.12}px))` }}
          >
            <div className="absolute inset-0 rounded-full border border-green-400/5 animate-spin-slow" />
            <div className="absolute inset-8 rounded-full border border-green-400/5" style={{ animation: 'spin-slow 15s linear infinite reverse' }} />
            <div className="absolute inset-16 rounded-full border border-green-400/8" style={{ animation: 'spin-slow 10s linear infinite' }} />
          </div>
          <div
            className="absolute top-1/2 left-1/2 w-[800px] h-[800px] rounded-full pointer-events-none transition-transform duration-150 ease-out"
            style={{
              transform: `translate(calc(-50% + ${mousePos.x * -0.5}px), calc(-50% + ${mousePos.y * -0.5 + scrollY * 0.08}px))`,
              background: 'radial-gradient(circle, rgba(74,222,128,0.05) 0%, transparent 70%)',
            }}
          />

          <FloatingCard style={{ top: '20%', left: '8%', animation: 'float1 7s ease-in-out infinite', transform: `translate3d(${mousePos.x * 0.8}px, ${mousePos.y * 0.8 - scrollY * 0.08}px, 0)` }}>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400" />
            </span>
            <span className="text-gray-700 dark:text-gray-300">Rahul is available nearby</span>
          </FloatingCard>
          <FloatingCard style={{ top: '30%', right: '6%', animation: 'float2 9s ease-in-out infinite', transform: `translate3d(${mousePos.x * -0.7}px, ${mousePos.y * 0.6 - scrollY * 0.06}px, 0)` }}>
            <span>🏏</span>
            <span className="text-gray-700 dark:text-gray-300">Cricket · 2.3km away</span>
          </FloatingCard>
          <FloatingCard style={{ bottom: '28%', left: '5%', animation: 'float3 6s ease-in-out infinite', transform: `translate3d(${mousePos.x * 0.6}px, ${mousePos.y * -0.7 - scrollY * 0.1}px, 0)` }}>
            <span>🏟️</span>
            <div>
              <div className="text-gray-900 dark:text-white text-xs font-semibold">Punjab Cricket Ground</div>
              <div className="text-green-400 text-xs">Slot available — ₹500/hr</div>
            </div>
          </FloatingCard>
          <FloatingCard style={{ bottom: '25%', right: '7%', animation: 'float1 8s ease-in-out 1s infinite', transform: `translate3d(${mousePos.x * -0.8}px, ${mousePos.y * -0.6 - scrollY * 0.09}px, 0)` }}>
            <span>👥</span>
            <span className="text-gray-700 dark:text-gray-300">Sunday Gang · 4/11 joined</span>
          </FloatingCard>

          <div className="relative z-10 text-center max-w-5xl mx-auto">
            {/* ═══ Athletic Typographic Motion Reveal ═══ */}
            <HeroWordmarkAnimation onComplete={() => setHeroAnimDone(true)} />

            {/* ═══ 4 Hero Action Buttons (Find Players, Book Grounds, Events, List Your Venue) ═══ */}
            <div className={`my-6 sm:my-10 transition-all duration-700 ${heroAnimDone ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
              {user ? (
                <div className="flex flex-wrap gap-4 justify-center mb-6">
                  <Link to="/map" className="btn-primary">Open Live Map 🗺️</Link>
                  <Link to={{ player: '/player/dashboard', coach: '/coach/dashboard', ground_owner: '/owner/dashboard', gym_owner: '/gym/dashboard', admin: '/admin' }[user.role] || '/'} className="btn-secondary">My Dashboard →</Link>
                </div>
              ) : null}

              {/* 2x2 Parallax Action Cards */}
              <div
                className="grid grid-cols-2 gap-3.5 sm:gap-5 max-w-xl mx-auto w-full transition-transform duration-200 ease-out"
                style={{
                  transform: `perspective(1200px) translate3d(${mousePos.x * 0.35}px, ${mousePos.y * 0.35 - Math.min(scrollY * 0.04, 18)}px, 0)`,
                }}
              >
                {HERO_ACTION_CARDS.map((card) => (
                  <HeroActionCard key={card.id} card={card} onClick={handleHeroAction} />
                ))}
              </div>

              {!user && (
                <div className="text-center mt-5">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Already registered? </span>
                  <Link to="/login" className="text-xs font-semibold text-emerald-600 dark:text-green-400 hover:underline">
                    Login with e-mail 👋
                  </Link>
                </div>
              )}
            </div>
            <div ref={statsRef} className="animate-fadeUp-4 flex justify-center gap-12 mt-16">
              <div className="text-center">
                <div className="font-bebas text-4xl text-emerald-600 dark:text-green-400"><AnimatedCounter target={stats.players} /></div>
                <div className="text-xs text-slate-500 uppercase tracking-widest mt-1">Players</div>
              </div>
              <div className="w-px bg-slate-200 dark:bg-white/8" />
              <div className="text-center">
                <div className="font-bebas text-4xl text-emerald-600 dark:text-green-400"><AnimatedCounter target={stats.grounds} /></div>
                <div className="text-xs text-slate-500 uppercase tracking-widest mt-1">Venues</div>
              </div>
              <div className="w-px bg-slate-200 dark:bg-white/8" />
              <div className="text-center">
                <div className="font-bebas text-4xl text-emerald-600 dark:text-green-400"><AnimatedCounter target={stats.sports} /></div>
                <div className="text-xs text-slate-500 uppercase tracking-widest mt-1">Sports</div>
              </div>
            </div>

            {/* ═══ Join as Coach (Before Login) ═══ */}
            {!user && (
              <div className="mt-12 max-w-2xl mx-auto w-full text-left animate-fadeUp-4">
                <div className="relative bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl border border-emerald-500/30 dark:border-emerald-500/20 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

                  <div className="flex items-center gap-2 mb-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-green-400 uppercase tracking-wider">
                      🎓 Join as Coach or Physiotherapist
                    </span>
                  </div>
                  <h3 className="font-bebas text-2xl sm:text-3xl tracking-wide text-slate-900 dark:text-white">
                    Train, Coach & Rehab Athletes on spotNplay
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 mb-6">
                    Are you a certified sports coach or sports physiotherapist? Join spotNplay to list your sessions, medical rehab services, and build your athlete roster.
                  </p>

                  {coachSubmitted ? (
                    <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-6 text-center">
                      <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-green-400 text-2xl flex items-center justify-center mx-auto mb-3">
                        ✓
                      </div>
                      <h4 className="font-bebas text-2xl text-slate-900 dark:text-white">Application Received!</h4>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-md mx-auto">
                        Thank you, <span className="font-semibold text-emerald-600 dark:text-green-400">{coachForm.name}</span>. Our sports team will review your qualifications and connect with you within 24 hours.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setCoachSubmitted(false);
                          setCoachForm({ category: 'coach', name: '', email: '', phone: '', sport: '', qualification: '', experience: '', city: '', sessionMode: 'In-Person (Ground/Clinic)' });
                        }}
                        className="mt-4 text-xs font-semibold text-emerald-600 dark:text-green-400 hover:underline"
                      >
                        Submit another application
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleCoachSubmit} className="space-y-4">
                      {coachError && (
                        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-medium">
                          ⚠️ {coachError}
                        </div>
                      )}

                      {/* Category Selector */}
                      <div className="grid grid-cols-2 gap-2.5">
                        {[
                          { id: 'coach', label: '🎓 Sports Coach' },
                          { id: 'physiotherapist', label: '🩺 Physiotherapist · Medical' },
                        ].map((cat) => {
                          const active = coachForm.category === cat.id;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => setCoachForm((p) => ({
                                ...p,
                                category: cat.id,
                                sport: cat.id === 'physiotherapist' && !p.sport ? 'physiotherapy' : p.sport,
                              }))}
                              className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                active
                                  ? 'bg-emerald-500 text-black border-emerald-500 shadow-sm'
                                  : 'bg-slate-50 dark:bg-black/30 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10'
                              }`}
                            >
                              {cat.label}
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {/* Name */}
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Name <span className="text-emerald-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={coachForm.name}
                            onChange={(e) => setCoachForm((p) => ({ ...p, name: e.target.value }))}
                            placeholder="e.g. Ramesh Kumar"
                            className="w-full bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                          />
                        </div>

                        {/* Mail ID */}
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Mail ID <span className="text-emerald-500">*</span>
                          </label>
                          <input
                            type="email"
                            required
                            value={coachForm.email}
                            onChange={(e) => setCoachForm((p) => ({ ...p, email: e.target.value }))}
                            placeholder="coach@example.com"
                            className="w-full bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                          />
                        </div>

                        {/* Mobile Number */}
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Mobile Number <span className="text-emerald-500">*</span>
                          </label>
                          <input
                            type="tel"
                            required
                            maxLength={15}
                            value={coachForm.phone}
                            onChange={(e) => setCoachForm((p) => ({ ...p, phone: e.target.value }))}
                            placeholder="e.g. 9876543210"
                            className="w-full bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                          />
                        </div>

                        {/* Sports */}
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Sports <span className="text-emerald-500">*</span>
                          </label>
                          <select
                            required
                            value={coachForm.sport}
                            onChange={(e) => setCoachForm((p) => ({ ...p, sport: e.target.value }))}
                            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                          >
                            <option value="">Select Primary Sport</option>
                            {SPORTS.map((s) => (
                              <option key={s} value={s}>
                                {SPORT_EMOJI[s] || '🏅'} {sportLabel(s)}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Qualification */}
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            {coachForm.category === 'physiotherapist' ? 'Medical Degree / Council Reg. & Experience' : 'Qualification & Certifications'} <span className="text-emerald-500">*</span>
                          </label>
                          <textarea
                            rows={2}
                            required
                            value={coachForm.qualification}
                            onChange={(e) => setCoachForm((p) => ({ ...p, qualification: e.target.value }))}
                            placeholder={coachForm.category === 'physiotherapist'
                              ? 'e.g. MPT (Sports), BPT, State Physio Council ID, ACL & Dry Needling specialist'
                              : 'e.g. NIS Certified, B.P.Ed, State Level Medallist, 5+ years coaching experience'}
                            className="w-full bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 resize-none transition-all"
                          />
                        </div>

                        {/* Experience */}
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Experience (Years)
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="50"
                            value={coachForm.experience}
                            onChange={(e) => setCoachForm((p) => ({ ...p, experience: e.target.value }))}
                            placeholder="e.g. 4"
                            className="w-full bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                          />
                        </div>

                        {/* City & Mode */}
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            City / Preferred Mode
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={coachForm.city}
                              onChange={(e) => setCoachForm((p) => ({ ...p, city: e.target.value }))}
                              placeholder="City"
                              className="w-full bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 transition-all"
                            />
                            <select
                              value={coachForm.sessionMode}
                              onChange={(e) => setCoachForm((p) => ({ ...p, sessionMode: e.target.value }))}
                              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-2.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 transition-all"
                            >
                              <option value="In-Person (Ground/Clinic)">In-Person</option>
                              <option value="Home Visit">Home Visit</option>
                              <option value="Online / Video Consultation">Online</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          🛡️ Verified coaches & medical physios get priority listings and badges.
                        </span>
                        <button
                          type="submit"
                          disabled={coachSubmitting}
                          className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm transition-all shadow-md hover:shadow-emerald-500/25 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                          {coachSubmitting ? (
                            <>
                              <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                              <span>Submitting...</span>
                            </>
                          ) : (
                            <>
                              <span>{coachForm.category === 'physiotherapist' ? 'Join as Physiotherapist' : 'Join as Coach'}</span>
                              <span>→</span>
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>

          {user && (
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-fadeUp-4 flex flex-col items-center gap-2">
              <span className="text-slate-400 text-xs uppercase tracking-widest"></span>
              <div className="w-px h-8 bg-gradient-to-b from-slate-400 to-transparent" style={{ animation: 'float2 2s ease-in-out infinite' }} />
            </div>
          )}
        </section>

        {/* Marquee */}
        <div className="relative py-6 overflow-hidden border-y border-slate-200/80 dark:border-white/5">
          <div className="flex animate-marquee whitespace-nowrap">
            {['FOOTBALL', 'CRICKET', 'BASKETBALL', 'TENNIS', 'BADMINTON', 'VOLLEYBALL', 'BOX CRICKET', 'BOX FOOTBALL',
              'FOOTBALL', 'CRICKET', 'BASKETBALL', 'TENNIS', 'BADMINTON', 'VOLLEYBALL', 'BOX CRICKET', 'BOX FOOTBALL'].map((sport, i) => (
                <span key={i} className="mx-8 font-bebas text-2xl tracking-widest text-slate-900/10 dark:text-white/10">
                  {sport} <span className="text-emerald-500/30 dark:text-green-400/30">✦</span>
                </span>
              ))}
          </div>
        </div>

        {/* Nearby Players & Grounds Section */}
        <section className="py-14 sm:py-16 px-4" ref={featuresRef}>
          <div className="max-w-6xl mx-auto">

            {/* Header */}
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-4 py-1.5 mb-4">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span className="text-emerald-600 dark:text-green-400 text-xs font-semibold uppercase tracking-wider">Live Near You</span>
              </div>
              <h2 className="font-bebas text-5xl md:text-7xl tracking-wide text-slate-900 dark:text-white mb-3">
                LIVE <span className="shimmer-text">RIGHT NOW</span>
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-sm">Players and grounds currently active on the platform</p>
            </div>

            {/* Tabs */}
            <div className="flex justify-center mb-8">
              <div className="flex gap-1 p-1 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl shadow-sm">
                <button
                  onClick={() => { setActiveTab('players'); setPlayerPage(0); }}
                  className="px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200"
                  style={activeTab === 'players' ? {
                    background: 'rgba(34,197,94,0.15)', color: '#16a34a', border: '1px solid rgba(34,197,94,0.3)',
                  } : { color: '#64748b' }}
                >
                  ⚽ Players ({nearbyPlayers.length})
                </button>
                <button
                  onClick={() => { setActiveTab('grounds'); setGroundPage(0); }}
                  className="px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200"
                  style={activeTab === 'grounds' ? {
                    background: 'rgba(34,197,94,0.15)', color: '#16a34a', border: '1px solid rgba(34,197,94,0.3)',
                  } : { color: '#64748b' }}
                >
                  🏟️ Grounds ({nearbyGrounds.length})
                </button>
              </div>
            </div>

            {/* Content */}
            {locationLoading ? (
              <div className="text-center py-16">
                <div className="w-12 h-12 border-2 border-green-400/30 border-t-green-400 rounded-full animate-spin mx-auto mb-4" />
                <p className="text-gray-600 text-sm">Finding nearby {activeTab}...</p>
              </div>
            ) : locationError ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 bg-black/3 dark:bg-white/3 border border-black/8 dark:border-white/8 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4">📍</div>
                <p className="text-gray-500 text-sm mb-4">{locationError}</p>
                <button onClick={() => navigate('/map')} className="bg-green-400/10 border border-green-400/20 text-green-400 px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-green-400/20 transition-all">
                  Open Map →
                </button>
              </div>
            ) : (
              <>
                {/* Players Tab */}
                {activeTab === 'players' && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {nearbyPlayers.length === 0 ? (
                        <div className="col-span-3 text-center py-16">
                          <div className="text-4xl mb-3">🏃</div>
                          <p className="text-gray-600 text-sm">No players available right now</p>
                        </div>
                      ) : (
                        nearbyPlayers.slice(playerPage * 6, (playerPage + 1) * 6).map((player, i) => (
                          <div
                            key={player._id}
                            className={`nearby-card ${featuresInView ? 'card-visible' : 'card-hidden'}`}
                            style={{ animationDelay: `${i * 0.1}s` }}
                            onClick={() => navigate('/map')}
                          >
                            <div className="flex items-center gap-3 mb-3">
                              {player.user?.avatar ? (
                                <img src={player.user.avatar} className="w-10 h-10 rounded-xl object-cover" alt={`${player.user?.name || 'Player'} — ${player.sport || 'sports'} player`} loading="lazy" />
                              ) : (
                                <div className="w-10 h-10 bg-green-400/15 border border-green-400/20 rounded-xl flex items-center justify-center font-bold text-green-400">
                                  {player.user?.name?.[0] || '?'}
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="text-gray-900 dark:text-white font-semibold text-sm truncate">{player.user?.name || 'Player'}</p>
                                <p className="text-gray-600 text-xs">📍 Nearby</p>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="relative flex h-1.5 w-1.5">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-400" />
                                </span>
                                <span className="text-green-400 text-xs">Live</span>
                              </div>
                            </div>
                            <div className="flex gap-2 flex-wrap">
                              <span className="bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 text-gray-600 dark:text-gray-400 text-xs px-2.5 py-1 rounded-lg">
                                {player.sport || 'Sport'}
                              </span>
                              <span className="text-xs px-2.5 py-1 rounded-lg font-semibold capitalize"
                                style={{
                                  background: skillColor(player.skillLevel).bg,
                                  color: skillColor(player.skillLevel).color,
                                  border: `1px solid ${skillColor(player.skillLevel).border}`,
                                }}
                              >
                                {player.skillLevel || 'Beginner'}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    {nearbyPlayers.length > 6 && (
                      <div className="flex justify-center items-center gap-4 mt-6">
                        <button
                          disabled={playerPage === 0}
                          onClick={() => setPlayerPage(p => Math.max(0, p - 1))}
                          className="bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-30 disabled:cursor-not-allowed transition-all hover:bg-black/10 dark:hover:bg-white/10"
                        >
                          ← Prev
                        </button>
                        <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">
                          {playerPage + 1} / {Math.ceil(nearbyPlayers.length / 6)}
                        </span>
                        <button
                          disabled={(playerPage + 1) * 6 >= nearbyPlayers.length}
                          onClick={() => setPlayerPage(p => p + 1)}
                          className="bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-30 disabled:cursor-not-allowed transition-all hover:bg-black/10 dark:hover:bg-white/10"
                        >
                          Next →
                        </button>
                      </div>
                    )}
                  </>
                )}

                {/* Grounds Tab */}
                {activeTab === 'grounds' && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {nearbyGrounds.length === 0 ? (
                        <div className="col-span-3 text-center py-16">
                          <div className="text-4xl mb-3">🏟️</div>
                          <p className="text-gray-600 text-sm">No grounds available right now</p>
                        </div>
                      ) : (
                        nearbyGrounds.slice(groundPage * 6, (groundPage + 1) * 6).map((ground, i) => (
                          <div
                            key={ground._id}
                            className={`nearby-card ${featuresInView ? 'card-visible' : 'card-hidden'}`}
                            style={{ animationDelay: `${i * 0.1}s` }}
                            onClick={() => navigate(ground.venueMode === 'live' ? `/grounds/${ground._id}` : `/venues/${ground._id}`)}
                          >
                            <div className="flex items-center gap-3 mb-3">
                              {ground.images?.[0] ? (
                                <img src={ground.images[0]} className="w-10 h-10 rounded-xl object-cover" alt={`${ground.name} — ${ground.sport || 'sports'} venue`} loading="lazy" />
                              ) : (
                                <div className="w-10 h-10 bg-green-400/15 border border-green-400/20 rounded-xl flex items-center justify-center text-xl">🏟️</div>
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="text-gray-900 dark:text-white font-semibold text-sm truncate">{ground.name}</p>
                                <p className="text-gray-600 text-xs truncate">📍 {ground.address || 'Nearby'}</p>
                              </div>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 text-gray-600 dark:text-gray-400 text-xs px-2.5 py-1 rounded-lg">{ground.sport}</span>
                              <span className="text-green-400 text-xs font-semibold">
                                {ground.venueMode === 'trial' ? '🎟️ Free Trial' : ground.venueMode === 'interest' ? '👀 Interested?' : 'Tap to see price'}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    {nearbyGrounds.length > 6 && (
                      <div className="flex justify-center items-center gap-4 mt-6">
                        <button
                          disabled={groundPage === 0}
                          onClick={() => setGroundPage(p => Math.max(0, p - 1))}
                          className="bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-30 disabled:cursor-not-allowed transition-all hover:bg-black/10 dark:hover:bg-white/10"
                        >
                          ← Prev
                        </button>
                        <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">
                          {groundPage + 1} / {Math.ceil(nearbyGrounds.length / 6)}
                        </span>
                        <button
                          disabled={(groundPage + 1) * 6 >= nearbyGrounds.length}
                          onClick={() => setGroundPage(p => p + 1)}
                          className="bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-30 disabled:cursor-not-allowed transition-all hover:bg-black/10 dark:hover:bg-white/10"
                        >
                          Next →
                        </button>
                      </div>
                    )}
                  </>
                )}

                {(nearbyPlayers.length > 0 || nearbyGrounds.length > 0) && (
                  <div className="text-center mt-8">
                    <button
                      onClick={() => navigate('/map')}
                      className="inline-flex items-center gap-2 bg-green-400/10 border border-green-400/20 text-green-400 px-8 py-3 rounded-xl font-semibold hover:bg-green-400/20 transition-all hover:-translate-y-0.5"
                    >
                      View All on Map 🗺️
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* Sports Grid */}
        <section className="py-12 sm:py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <p className="text-gray-700 text-xs uppercase tracking-[0.3em] text-center mb-10">Supported Sports</p>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
              {[
                { emoji: '⚽', name: 'Football' },
                { emoji: '🏏', name: 'Cricket' },
                { emoji: '🏏', name: 'Box Cricket' },
                { emoji: '⚽', name: 'Box Football' },
                { emoji: '🏀', name: 'Basketball' },
                { emoji: '🎾', name: 'Tennis' },
                { emoji: '🏸', name: 'Badminton' },
                { emoji: '🏐', name: 'Volleyball' },
              ].map((s, i) => (
                <div key={i} className="group flex flex-col items-center gap-3 bg-black/2 dark:bg-white/2 border border-black/5 dark:border-white/5 rounded-2xl p-5 hover:border-green-400/30 hover:bg-green-400/5 transition-all duration-300 cursor-pointer">
                  <span className="text-3xl group-hover:scale-110 transition-transform duration-300">{s.emoji}</span>
                  <span className="text-xs text-gray-600 group-hover:text-green-400 transition-colors uppercase tracking-wider">{s.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── REFER AND EARN (UNDER SUPPORTED SPORTS) ── */}
        <section className="pb-16 px-4 -mt-8">
          <div className="max-w-4xl mx-auto">
            <div className="relative overflow-hidden rounded-2xl bg-white/60 dark:bg-black/55 backdrop-blur-xl border border-emerald-500/25 p-5 sm:p-6 shadow-xl">
              <div className="flex flex-col md:flex-row items-center justify-between gap-5">

                {/* Left: Icon & Description */}
                <div className="flex items-center gap-3.5 text-center md:text-left">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 dark:bg-indigo-500/15 border border-indigo-500/25 flex items-center justify-center shrink-0 shadow-inner">
                    <GiftIcon size={52} />
                  </div>
                  <div>
                    <div className="flex items-center justify-center md:justify-start gap-2 flex-wrap">
                      <h3 className="font-bebas text-2xl sm:text-3xl tracking-wider text-gray-900 dark:text-white">
                        Refer and Earn
                      </h3>
                      <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-500 text-black px-2 py-0.5 rounded-full shadow-sm">
                        Earn Rewards
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 max-w-lg">
                      Invite a friend through your link or button. They get bonus coins on signup, and you earn free rewards when they play!
                    </p>
                  </div>
                </div>

                {/* Right: Link Box & Action Buttons */}
                <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full md:w-auto shrink-0">
                  {/* Referral Link Preview Input */}
                  <div className="relative w-full sm:w-56">
                    <input
                      type="text"
                      readOnly
                      value={getReferralUrl()}
                      className="w-full bg-black/5 dark:bg-black/40 border border-emerald-500/30 rounded-xl px-3 py-2 text-xs text-gray-700 dark:text-gray-300 font-mono outline-none truncate pr-8 select-all"
                      title="Your Referral Link"
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                      🔗
                    </span>
                  </div>

                  {/* Copy Link Button */}
                  <button
                    type="button"
                    onClick={handleCopyReferralLink}
                    className="w-full sm:w-auto px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition-all shadow-md hover:shadow-emerald-500/20 active:scale-95 flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <span>{referralCopied ? '✓' : '📋'}</span>
                    <span>{referralCopied ? 'Copied!' : 'Copy Link'}</span>
                  </button>

                  {/* WhatsApp Share Button */}
                  <button
                    type="button"
                    onClick={handleWhatsAppShare}
                    className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/30 text-[#25D366] font-bold text-xs transition-all active:scale-95 flex items-center justify-center gap-1.5 whitespace-nowrap"
                    title="Share via WhatsApp"
                  >
                    <span>💬</span>
                    <span>WhatsApp</span>
                  </button>

                  {/* Native Share button */}
                  {typeof navigator !== 'undefined' && !!navigator.share && (
                    <button
                      type="button"
                      onClick={handleNativeShare}
                      className="w-full sm:w-auto px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-gray-700 dark:text-gray-200 font-bold text-xs transition-all active:scale-95 flex items-center justify-center gap-1"
                      title="Share link"
                    >
                      <span>📤</span>
                    </button>
                  )}
                </div>

              </div>

              {/* Bottom bar: Logged in vs Guest */}
              <div className="mt-3 pt-3 border-t border-emerald-500/15 flex items-center justify-between flex-wrap gap-2 text-[11px] text-gray-500 dark:text-gray-400">
                {user ? (
                  <>
                    <span>
                      Your Referral Code:{' '}
                      <strong className="text-emerald-500 font-mono text-xs tracking-wider">
                        {referralCode || 'GENERATING...'}
                      </strong>
                    </span>
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                      ✨ Get {bonusReward ? `${bonusReward} Fitpoints` : 'bonus rewards'} for each friend who signs up & plays!
                    </span>
                  </>
                ) : (
                  <>
                    <span>
                      Want your own tracked referral code?{' '}
                      <Link to="/login" className="text-emerald-500 font-semibold underline hover:text-emerald-400">
                        Log in
                      </Link>{' '}
                      or{' '}
                      <Link to="/register" className="text-emerald-500 font-semibold underline hover:text-emerald-400">
                        Sign up
                      </Link>
                    </span>
                    <span className="text-[10px] text-gray-500">
                      You can also share the link above right away!
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ═══ VOLUNTEER WITH SPOTNPLAY (ZIG) ═══ */}
        <section className="py-12 sm:py-16 px-4 relative overflow-hidden">
          {/* Subtle amber ambient glow matching home theme */}
          <div className="absolute top-1/2 left-0 w-[500px] h-[300px] bg-amber-500/5 dark:bg-amber-500/10 rounded-full blur-[100px] pointer-events-none" />

          <div className="relative max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              {/* Left Column: Heading, Subtitle & CTA */}
              <div className="lg:col-span-5 text-left">
                <div className="inline-flex items-center gap-2.5 mb-3.5">
                  <span className="w-8 sm:w-10 h-0.5 bg-amber-500 rounded-full" />
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-[0.25em] text-amber-500 dark:text-amber-400">
                    JOIN THE CREW
                  </span>
                </div>

                <h2 className="font-bebas text-4xl sm:text-6xl lg:text-7xl tracking-wide text-slate-900 dark:text-white uppercase leading-none mb-4">
                  VOLUNTEER WITH SPOTNPLAY.
                </h2>

                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-8">
                  Every tournament runs on people who love the game. Help at the desk, keep score courtside, or run the day with us — and get closer to the sport in your city.
                </p>

                <button
                  type="button"
                  onClick={() => setShowVolunteerModal(true)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-2xl sm:rounded-full bg-amber-500 hover:bg-amber-400 text-black font-black text-sm tracking-wide transition-all shadow-lg shadow-amber-500/20 hover:shadow-amber-500/35 hover:-translate-y-0.5 active:scale-95"
                >
                  <span>Become a volunteer</span>
                  <span>→</span>
                </button>
              </div>

              {/* Right Column: 3 Cards with Yellow Accent Border */}
              <div className="lg:col-span-7 flex flex-col gap-4">
                {/* 1. MATCH-DAY CREW */}
                <div className="group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0c0f14] border border-slate-200/80 dark:border-white/10 p-6 sm:p-7 shadow-lg hover:border-amber-500/50 transition-all duration-300 hover:-translate-y-0.5">
                  {/* Left amber vertical accent bar */}
                  <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-amber-500 rounded-r-full" />
                  <div className="pl-3">
                    <h3 className="font-bebas text-2xl sm:text-3xl tracking-wide text-slate-900 dark:text-white uppercase group-hover:text-amber-500 transition-colors">
                      MATCH-DAY CREW
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      Check-ins, courts and keeping the day on time.
                    </p>
                  </div>
                </div>

                {/* 2. LIVE SCORING */}
                <div className="group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0c0f14] border border-slate-200/80 dark:border-white/10 p-6 sm:p-7 shadow-lg hover:border-amber-500/50 transition-all duration-300 hover:-translate-y-0.5">
                  <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-amber-500 rounded-r-full" />
                  <div className="pl-3">
                    <h3 className="font-bebas text-2xl sm:text-3xl tracking-wide text-slate-900 dark:text-white uppercase group-hover:text-amber-500 transition-colors">
                      LIVE SCORING
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      Score courtside and push every point live.
                    </p>
                  </div>
                </div>

                {/* 3. MEDIA & SOCIALS */}
                <div className="group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0c0f14] border border-slate-200/80 dark:border-white/10 p-6 sm:p-7 shadow-lg hover:border-amber-500/50 transition-all duration-300 hover:-translate-y-0.5">
                  <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-amber-500 rounded-r-full" />
                  <div className="pl-3">
                    <h3 className="font-bebas text-2xl sm:text-3xl tracking-wide text-slate-900 dark:text-white uppercase group-hover:text-amber-500 transition-colors">
                      MEDIA & SOCIALS
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      Photos, reels and stories from the sidelines.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Download App — APK */}
        <DownloadAppSection />

        {/* ═══ Backed By The Best / Partners Section ═══ */}
        <section className="py-12 sm:py-16 px-4 relative overflow-hidden">
          {/* Subtle ambient glow matching home theme */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[320px] bg-amber-500/5 dark:bg-amber-500/10 rounded-full blur-[100px] pointer-events-none" />

          <div className="relative max-w-5xl mx-auto text-center">
            {/* Overline with dash */}
            <div className="inline-flex items-center justify-center gap-2.5 mb-3.5">
              <span className="w-8 sm:w-10 h-0.5 bg-amber-500 rounded-full" />
              <span className="text-xs sm:text-sm font-bold uppercase tracking-[0.25em] text-amber-500 dark:text-amber-400">
                ON THE SIDELINES
              </span>
            </div>

            {/* Main Heading */}
            <h2 className="font-bebas text-4xl sm:text-6xl md:text-7xl tracking-wide text-slate-900 dark:text-white uppercase mb-3">
              BACKED BY THE BEST
            </h2>

            {/* Subtitle */}
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed mb-10 sm:mb-12">
              Grateful for the partners and institutions powering spotNplay tournaments and university sports communities.
            </p>

            {/* Partner Card Showcase */}
            <div className="flex justify-center">
              <div className="group relative w-full max-w-md bg-white dark:bg-[#0c0f14] border border-slate-200/80 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-xl dark:shadow-2xl hover:border-amber-500/40 dark:hover:border-amber-500/40 transition-all duration-300 hover:-translate-y-1">
                {/* Subtle border glow on hover */}
                <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-500/20 via-orange-500/10 to-transparent rounded-3xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                <div className="relative flex flex-col items-center text-center">
                  {/* Clean White Logo Tile (mirrors reference card styling) */}
                  <div className="w-56 sm:w-64 h-36 sm:h-40 bg-white rounded-2xl p-4 flex items-center justify-center shadow-md border border-slate-100 group-hover:scale-105 transition-transform duration-300 mb-5">
                    <img
                      src="/lpu-logo.png"
                      alt="Lovely Professional University Logo"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>

                  {/* Partner Badge */}
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-2">
                    🏛️ Premier Campus Partner
                  </span>

                  {/* University Name */}
                  <h3 className="font-bebas text-2xl sm:text-3xl tracking-wide text-slate-900 dark:text-white">
                    Lovely Professional University
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-xs leading-relaxed">
                    Powering campus arena bookings, inter-college tournaments & student athlete communities in Punjab, India.
                  </p>

                  {/* Quick Action Links */}
                  <div className="mt-5 pt-4 border-t border-slate-100 dark:border-white/10 w-full flex items-center justify-center gap-4 text-xs">
                    <Link
                      to="/grounds?search=LPU"
                      className="font-bold text-emerald-600 dark:text-green-400 hover:text-emerald-500 transition-colors inline-flex items-center gap-1"
                    >
                      <span>Explore LPU Grounds</span>
                      <span>→</span>
                    </Link>
                    <span className="text-slate-300 dark:text-slate-600">·</span>
                    <Link
                      to="/lpu-verification"
                      className="font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                    >
                      <span>Student Verification</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        {!user && (
          <section className="py-28 px-4">
            <div className="max-w-3xl mx-auto text-center">
              <div className="relative inline-block mb-8">
                <div className="absolute inset-0 rounded-full bg-green-400/10 animate-ping-slow" />
                <div className="relative w-16 h-16 bg-green-400/15 border border-green-400/30 rounded-full flex items-center justify-center text-2xl">🏆</div>
              </div>
              <h2 className="font-bebas text-5xl md:text-8xl text-gray-900 dark:text-white tracking-wide mb-6">
                READY TO <span className="text-green-400">PLAY?</span>
              </h2>
              <p className="text-gray-500 text-lg mb-10 max-w-xl mx-auto">
                Join thousands of players already on the map. Find your next game today.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Link to="/register" className="btn-primary">Join as Player 🚀</Link>
                <button type="button" onClick={() => setShowVenueModal(true)} className="btn-secondary">List Your Ground 🏟️</button>
              </div>
            </div>
          </section>
        )}

        {/* Get in Touch */}
        <section className="py-12 sm:py-16 px-4">
          <div className="max-w-2xl mx-auto">
            <div className="bg-black/2 dark:bg-white/2 border border-black/6 dark:border-white/6 rounded-3xl p-8 md:p-10 text-center">
              <p className="text-gray-700 text-xs uppercase tracking-[0.3em] mb-3">Get in Touch</p>
              <h2 className="font-bebas text-3xl md:text-4xl text-gray-900 dark:text-white tracking-wide mb-3">
                FOUND A BUG? HAVE FEEDBACK?
              </h2>
              <p className="text-gray-500 text-sm mb-8 max-w-md mx-auto">
                Send us a message and it'll land straight in front of the team.
              </p>

              {!user ? (
                <div className="flex flex-col items-center gap-4">
                  <p className="text-gray-500 text-sm">Log in to send us a message.</p>
                  <Link to="/login" className="btn-primary">Log In</Link>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="text-left">
                  <textarea
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Tell us what's up..."
                    maxLength={2000}
                    rows={4}
                    className="w-full bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 rounded-2xl px-5 py-4 text-sm text-gray-900 dark:text-white outline-none focus:border-green-400/40 transition-all resize-none"
                  />
                  <div className="flex items-center justify-between mt-4 gap-4">
                    <div className="text-sm">
                      {contactError && <span className="text-red-400">{contactError}</span>}
                      {contactSent && <span className="text-green-400">✓ Message sent — thanks!</span>}
                    </div>
                    <button
                      type="submit"
                      disabled={contactSubmitting || !contactMessage.trim()}
                      className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
                    >
                      {contactSubmitting ? 'Sending...' : 'Send Message ✉️'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* ═══ Pop-up Modal: List Your Venue Form ═══ */}
        {showVenueModal && (
          <div
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
            onClick={(e) => { if (e.target === e.currentTarget) closeVenueModal(); }}
          >
            <div
              className="relative w-full max-w-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl my-auto text-left transition-all"
              role="dialog"
              aria-modal="true"
            >
              {/* Top right decorative glow */}
              <div className="absolute top-0 right-0 w-44 h-44 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

              {/* Close button */}
              <button
                type="button"
                onClick={closeVenueModal}
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all text-sm font-bold"
                aria-label="Close modal"
              >
                ✕
              </button>

              {/* Header */}
              <div className="mb-5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-2">
                  🏟️ List Your Venue
                </span>
                <h3 className="font-bebas text-2xl sm:text-3xl tracking-wide text-slate-900 dark:text-white">
                  Partner with spotNplay
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Share your venue details and our team will get in touch to get your sports facility listed and booking-ready.
                </p>
              </div>

              {venueSubmitted ? (
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-6 text-center my-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-green-400 text-2xl flex items-center justify-center mx-auto mb-3">
                    ✓
                  </div>
                  <h4 className="font-bebas text-2xl text-slate-900 dark:text-white">Inquiry Received!</h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-sm mx-auto">
                    Thank you, <span className="font-semibold text-emerald-600 dark:text-green-400">{venueForm.name}</span>! Our venue onboarding team will call you at <span className="font-semibold text-emerald-600 dark:text-green-400">{venueForm.phone}</span> within 24 hours.
                  </p>
                  <button
                    type="button"
                    onClick={closeVenueModal}
                    className="mt-5 px-6 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs uppercase tracking-wider transition-all shadow-md"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleVenueSubmit} className="space-y-4">
                  {venueError && (
                    <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-medium">
                      ⚠️ {venueError}
                    </div>
                  )}

                  {/* Name of person */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Name of person <span className="text-amber-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={venueForm.name}
                      onChange={(e) => setVenueForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="e.g. Rahul Sharma / Venue Owner"
                      className="w-full bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
                    />
                  </div>

                  {/* Sports they have */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Sports they have <span className="text-amber-500">*</span>
                    </label>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {[
                        'Cricket', 'Football', 'Badminton', 'Tennis',
                        'Basketball', 'Swimming', 'Gym', 'Box Cricket',
                        'Pickleball', 'Volleyball'
                      ].map((s) => {
                        const isSelected = venueForm.sports.includes(s);
                        return (
                          <button
                            key={s}
                            type="button"
                            onClick={() => toggleVenueSport(s)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                              isSelected
                                ? 'bg-amber-500 text-black font-semibold shadow-sm'
                                : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/5'
                            }`}
                          >
                            {isSelected ? `✓ ${s}` : `+ ${s}`}
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="text"
                      value={venueForm.customSport}
                      onChange={(e) => setVenueForm((p) => ({ ...p, customSport: e.target.value }))}
                      placeholder="Other sports (e.g. Squash, Table Tennis, Skating)..."
                      className="w-full bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-amber-500 transition-all"
                    />
                  </div>

                  {/* Location address */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Location address <span className="text-amber-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={venueForm.locationAddress}
                      onChange={(e) => setVenueForm((p) => ({ ...p, locationAddress: e.target.value }))}
                      placeholder="e.g. Near LPU Gate 1, Phagwara, Punjab"
                      className="w-full bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
                    />
                  </div>

                  {/* Contact number */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Contact number <span className="text-amber-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={15}
                      value={venueForm.phone}
                      onChange={(e) => setVenueForm((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="e.g. 9876543210"
                      className="w-full bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
                    />
                  </div>

                  {/* Questions */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      questions
                    </label>
                    <textarea
                      rows={2}
                      value={venueForm.questions}
                      onChange={(e) => setVenueForm((p) => ({ ...p, questions: e.target.value }))}
                      placeholder="Any questions regarding revenue share, 24hr slot automation, or onboarding?"
                      className="w-full bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 resize-none transition-all"
                    />
                  </div>

                  {/* Buttons */}
                  <div className="pt-2 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={closeVenueModal}
                      className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={venueSubmitting}
                      className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-sm transition-all shadow-md hover:shadow-amber-500/25 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {venueSubmitting ? (
                        <>
                          <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <>
                          <span>Submit Venue Details</span>
                          <span>→</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* ═══ Pop-up Modal: Volunteer Application Form ═══ */}
        {showVolunteerModal && (
          <div
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
            onClick={(e) => { if (e.target === e.currentTarget) closeVolunteerModal(); }}
          >
            <div
              className="relative w-full max-w-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl my-auto text-left transition-all"
              role="dialog"
              aria-modal="true"
            >
              {/* Close button */}
              <button
                type="button"
                onClick={closeVolunteerModal}
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all text-sm font-bold"
                aria-label="Close modal"
              >
                ✕
              </button>

              <div className="mb-5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-2">
                  🤝 Join The Crew
                </span>
                <h3 className="font-bebas text-2xl sm:text-3xl tracking-wide text-slate-900 dark:text-white">
                  Volunteer with spotNplay
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Be at the heart of tournament day. Score matches, organize courts, and power campus sports.
                </p>
              </div>

              {volunteerSubmitted ? (
                <div className="text-center py-8">
                  <div className="w-14 h-14 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center text-2xl mx-auto mb-3">
                    ✓
                  </div>
                  <h4 className="font-bebas text-2xl text-slate-900 dark:text-white">You're on the crew roster!</h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 max-w-sm mx-auto">
                    Thank you for stepping up, {volunteerForm.name}. Our tournament operations team will reach out before our next event.
                  </p>
                  <button
                    type="button"
                    onClick={closeVolunteerModal}
                    className="mt-6 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wider transition-all"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleVolunteerSubmit} className="space-y-4">
                  {volunteerError && (
                    <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-semibold">
                      {volunteerError}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Full Name <span className="text-amber-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={volunteerForm.name}
                      onChange={(e) => setVolunteerForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Email Address <span className="text-amber-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={volunteerForm.email}
                        onChange={(e) => setVolunteerForm((p) => ({ ...p, email: e.target.value }))}
                        placeholder="e.g. rahul@example.com"
                        className="w-full bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Mobile Number <span className="text-amber-500">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={volunteerForm.phone}
                        onChange={(e) => setVolunteerForm((p) => ({ ...p, phone: e.target.value }))}
                        placeholder="e.g. 9876543210"
                        className="w-full bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Preferred Volunteer Role <span className="text-amber-500">*</span>
                    </label>
                    <select
                      value={volunteerForm.role}
                      onChange={(e) => setVolunteerForm((p) => ({ ...p, role: e.target.value }))}
                      className="w-full bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
                    >
                      <option value="Match-Day Crew" className="dark:bg-slate-900">Match-Day Crew (Check-ins & Courts)</option>
                      <option value="Live Scoring" className="dark:bg-slate-900">Live Scoring (Courtside point updates)</option>
                      <option value="Media & Socials" className="dark:bg-slate-900">Media & Socials (Reels, stories & photos)</option>
                      <option value="All Roles / Flexible" className="dark:bg-slate-900">All Roles / Flexible</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Campus / City <span className="text-amber-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={volunteerForm.campusCity}
                      onChange={(e) => setVolunteerForm((p) => ({ ...p, campusCity: e.target.value }))}
                      placeholder="e.g. LPU Phagwara / Jalandhar"
                      className="w-full bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={closeVolunteerModal}
                      className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={volunteerSubmitting}
                      className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-sm transition-all shadow-md hover:shadow-amber-500/25 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {volunteerSubmitting ? 'Joining...' : 'Submit Volunteer Application →'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <Footer />
      </main>
    </div>
  );
};

export default Home;
