import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { getSportEmoji } from '../utils/sports';
import {
  WEEK_DAYS,
  COACH_OUTCOME_TAGS,
  PHYSIO_OUTCOME_TAGS,
} from '../utils/coachConstants';

const StarRow = ({ value = 0, onChange, size = 'text-lg' }) => (
  <div className="inline-flex items-center gap-1">
    {[1, 2, 3, 4, 5].map((star) => (
      <button
        key={star}
        type="button"
        disabled={!onChange}
        onClick={() => onChange?.(star)}
        className={`${size} transition-transform ${onChange ? 'cursor-pointer hover:scale-110' : 'cursor-default'} ${
          star <= value ? 'text-amber-400' : 'text-gray-600/40'
        }`}
        aria-label={`${star} star`}
      >
        ★
      </button>
    ))}
  </div>
);

const CoachProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [coach, setCoach] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hireError, setHireError] = useState('');
  const [copied, setCopied] = useState(false);

  // Feedback state
  const [rating, setRating] = useState(5);
  const [expertiseRating, setExpertiseRating] = useState(5);
  const [communicationRating, setCommunicationRating] = useState(5);
  const [punctualityRating, setPunctualityRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState([]);
  const [comment, setComment] = useState('');
  const [fbSubmitting, setFbSubmitting] = useState(false);
  const [fbMessage, setFbMessage] = useState('');
  const [fbError, setFbError] = useState('');

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600;700&display=swap');
      .font-bebas { font-family: 'Bebas Neue', cursive !important; }
      @keyframes fadeUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
      @keyframes shimmer { from { background-position: -200% center; } to { background-position: 200% center; } }
      .animate-fadeUp-1 { animation: fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) 0.05s forwards; opacity: 0; }
      .animate-fadeUp-2 { animation: fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) 0.15s forwards; opacity: 0; }
      .animate-fadeUp-3 { animation: fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) 0.25s forwards; opacity: 0; }
      .shimmer-text {
        background: linear-gradient(90deg, var(--shimmer-color));
        background-size: 200% auto; -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        animation: shimmer 3s linear infinite;
      }
      .grid-dots { background-image: radial-gradient(circle, var(--glass-05, rgba(255,255,255,0.05)) 1px, transparent 1px); background-size: 28px 28px; }
      .glass-card { background: var(--glass-02, rgba(255,255,255,0.02)); border: 1px solid var(--glass-06, rgba(255,255,255,0.06)); border-radius: 24px; padding: 24px; }
      .info-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--glass-05, rgba(255,255,255,0.05)); }
      .info-row:last-child { border-bottom: none; }
      .hire-btn {
        width: 100%; background: linear-gradient(135deg, #4ade80, #22c55e); color: black;
        font-weight: 700; border-radius: 14px; padding: 14px; font-size: 15px;
        transition: all 0.3s ease; font-family: 'DM Sans', sans-serif; cursor: pointer;
      }
      .hire-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(74,222,128,0.3); }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  useEffect(() => {
    const fetchCoach = async () => {
      try {
        const { data } = await API.get(`/coaches/${id}`);
        setCoach(data);
        if (user && Array.isArray(data?.feedbacks)) {
          const mine = data.feedbacks.find((f) => String(f.user) === String(user._id));
          if (mine) {
            setRating(mine.rating || 5);
            setExpertiseRating(mine.expertiseRating || 5);
            setCommunicationRating(mine.communicationRating || 5);
            setPunctualityRating(mine.punctualityRating || 5);
            setSelectedTags(mine.outcomeTags || []);
            setComment(mine.comment || '');
          }
        }
      } catch {
        navigate('/coaches');
      } finally {
        setLoading(false);
      }
    };
    fetchCoach();
  }, [id, navigate, user]);

  const handleHire = async () => {
    setHireError('');
    if (!user) { navigate('/login'); return; }
    const targetUserId = coach?.user?._id || coach?.user;
    if (!targetUserId) {
      setHireError('Contact is unavailable right now.');
      return;
    }
    if (String(targetUserId) === String(user._id)) {
      navigate('/coach/dashboard');
      return;
    }
    try {
      const { data } = await API.post('/chat/direct', { userId: targetUserId });
      navigate(`/chat/${data._id}`);
    } catch (err) {
      setHireError(err.response?.data?.message || 'Unable to start chat.');
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setHireError('Could not copy link');
    }
  };

  const toggleTag = (tag) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setFbError('');
    setFbMessage('');
    if (!comment.trim()) {
      setFbError('Please share a short comment about your experience.');
      return;
    }
    setFbSubmitting(true);
    try {
      const { data } = await API.post(`/coaches/${coach._id}/feedback`, {
        rating,
        expertiseRating,
        communicationRating,
        punctualityRating,
        outcomeTags: selectedTags,
        comment: comment.trim(),
      });
      setCoach((prev) => ({
        ...prev,
        feedbacks: data.feedbacks,
        averageRating: data.averageRating,
        reviewCount: data.reviewCount,
      }));
      setFbMessage(data.message || 'Feedback saved ✅');
    } catch (err) {
      setFbError(err.response?.data?.message || 'Could not submit feedback');
    } finally {
      setFbSubmitting(false);
    }
  };

  const handleDeleteFeedback = async (feedbackId) => {
    try {
      const { data } = await API.delete(`/coaches/${coach._id}/feedback/${feedbackId}`);
      setCoach((prev) => ({
        ...prev,
        feedbacks: data.feedbacks,
        averageRating: data.averageRating,
        reviewCount: data.reviewCount,
      }));
      setComment('');
      setSelectedTags([]);
      setFbMessage('Feedback removed');
    } catch (err) {
      setFbError(err.response?.data?.message || 'Could not delete feedback');
    }
  };

  const subRatings = useMemo(() => {
    const list = coach?.feedbacks || [];
    if (list.length === 0) return { expertise: 0, communication: 0, punctuality: 0 };
    const avg = (key) =>
      Math.round((list.reduce((sum, f) => sum + Number(f[key] || f.rating || 0), 0) / list.length) * 10) / 10;
    return {
      expertise: avg('expertiseRating'),
      communication: avg('communicationRating'),
      punctuality: avg('punctualityRating'),
    };
  }, [coach?.feedbacks]);

  if (loading) return (
    <div className="min-h-screen bg-[#fcfcfc] dark:bg-[#060606] flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-green-400/30 border-t-green-400 rounded-full animate-spin" />
    </div>
  );

  if (!coach) return null;

  const isPhysio = coach.category === 'physiotherapist';
  const avatar = coach.user?.avatar || coach.avatar;
  const locationText = [coach.city, coach.state].filter(Boolean).join(', ') || coach.country || 'India';
  const targetUserId = coach.user?._id || coach.user;
  const isOwnProfile = Boolean(user && targetUserId && String(targetUserId) === String(user._id));
  const outcomeTagPool = isPhysio ? PHYSIO_OUTCOME_TAGS : COACH_OUTCOME_TAGS;
  const specs = Array.isArray(coach.specializations) ? coach.specializations : [];
  const ageGroups = Array.isArray(coach.ageGroups) ? coach.ageGroups : [];
  const sessionModes = Array.isArray(coach.sessionModes) ? coach.sessionModes : [];
  const sportsCovered = Array.isArray(coach.sportsCovered) ? coach.sportsCovered : [];
  const availableDays = Array.isArray(coach.availableDays) ? coach.availableDays : [];
  const feedbacks = Array.isArray(coach.feedbacks) ? coach.feedbacks : [];

  return (
    <div className="min-h-screen bg-[#fcfcfc] dark:bg-[#060606] text-gray-900 dark:text-white" style={{ fontFamily: 'DM Sans, sans-serif' }}>
      <div className="fixed inset-0 grid-dots pointer-events-none opacity-30" />
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 py-10">

        <button
          type="button"
          onClick={() => navigate('/coaches')}
          className="text-xs font-semibold text-gray-500 hover:text-green-400 mb-4 inline-flex items-center gap-1 cursor-pointer"
        >
          ← Back to Coaches & Physiotherapists
        </button>

        {/* Hero */}
        <div className="animate-fadeUp-1 glass-card mb-6">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            {avatar ? (
              <img src={avatar} alt="" className="w-24 h-24 rounded-2xl object-cover border-2 border-green-400/30" />
            ) : (
              <div className="w-24 h-24 rounded-2xl bg-green-400/10 border-2 border-green-400/20 flex items-center justify-center text-green-400 font-bold text-3xl">
                {coach.fullName?.charAt(0)}
              </div>
            )}
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-wrap items-center gap-2 justify-center md:justify-start mb-2">
                <span className={`text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${
                  isPhysio
                    ? 'bg-cyan-400/15 text-cyan-400 border-cyan-400/30'
                    : 'bg-green-400/15 text-green-400 border-green-400/30'
                }`}>
                  {isPhysio ? '🩺 Medical · Sports Physiotherapist' : '🎓 Verified Sports Coach'}
                </span>
                {coach.status !== 'approved' && (
                  <span className="text-[11px] font-bold uppercase px-2.5 py-1 rounded-full bg-amber-400/15 text-amber-400 border border-amber-400/30">
                    Preview ({coach.status})
                  </span>
                )}
                {coach.freeAssessment && (
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-400/30">
                    ✨ Free 15-min Intro Call
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 justify-center md:justify-start mb-1">
                <h1 className="font-bebas text-4xl sm:text-5xl shimmer-text">{coach.fullName}</h1>
                <span className="text-2xl">{getSportEmoji(coach.sport)}</span>
              </div>

              <p className="text-gray-500 text-sm mb-3">
                @{coach.username}
                {coach.degreeOrLicense ? ` · ${coach.degreeOrLicense}` : ''}
                {` · 📍 ${locationText}`}
              </p>

              <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                <span className="text-xs bg-green-400/10 border border-green-400/20 text-green-400 px-3 py-1 rounded-full capitalize">{coach.sport}</span>
                <span className="text-xs bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 text-gray-600 dark:text-gray-400 px-3 py-1 rounded-full capitalize">{coach.coachingLevel}</span>
                <span className="text-xs bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 text-gray-600 dark:text-gray-400 px-3 py-1 rounded-full">{coach.experience} yrs exp</span>
                {coach.languages && (
                  <span className="text-xs bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 text-gray-600 dark:text-gray-400 px-3 py-1 rounded-full">
                    🗣️ {coach.languages}
                  </span>
                )}
                <span className="text-xs bg-amber-400/10 border border-amber-400/25 text-amber-400 px-3 py-1 rounded-full font-bold">
                  {coach.reviewCount > 0 ? `★ ${Number(coach.averageRating || 0).toFixed(1)} (${coach.reviewCount} reviews)` : '★ New Specialist'}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Stats Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-black/5 dark:border-white/5 text-center">
            <div className="bg-black/5 dark:bg-white/[0.03] rounded-2xl py-3 px-2">
              <p className="font-bebas text-2xl text-gray-900 dark:text-white">{coach.experience} YRS</p>
              <p className="text-[11px] text-gray-500 uppercase tracking-wider">Experience</p>
            </div>
            <div className="bg-black/5 dark:bg-white/[0.03] rounded-2xl py-3 px-2">
              <p className="font-bebas text-2xl text-amber-400">{coach.reviewCount > 0 ? `★ ${Number(coach.averageRating || 0).toFixed(1)}` : 'NEW'}</p>
              <p className="text-[11px] text-gray-500 uppercase tracking-wider">Athlete Rating</p>
            </div>
            <div className="bg-black/5 dark:bg-white/[0.03] rounded-2xl py-3 px-2">
              <p className="font-bebas text-2xl text-gray-900 dark:text-white">{coach.reviewCount || 0}</p>
              <p className="text-[11px] text-gray-500 uppercase tracking-wider">Feedbacks</p>
            </div>
            <div className="bg-black/5 dark:bg-white/[0.03] rounded-2xl py-3 px-2">
              <p className="font-bebas text-2xl text-green-400">{coach.hourlyRate > 0 ? `₹${coach.hourlyRate}` : 'CUSTOM'}</p>
              <p className="text-[11px] text-gray-500 uppercase tracking-wider">Per Session / Hr</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Main Content */}
          <div className="lg:col-span-2 flex flex-col gap-5">

            {/* Bio */}
            {coach.bio && (
              <div className="animate-fadeUp-2 glass-card">
                <h2 className="font-bebas text-xl tracking-wide text-gray-900 dark:text-white mb-3">
                  {isPhysio ? 'CLINICAL APPROACH & ABOUT' : 'ABOUT & TRAINING PHILOSOPHY'}
                </h2>
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed whitespace-pre-line">{coach.bio}</p>
              </div>
            )}

            {/* Specializations & Sports Covered */}
            {(specs.length > 0 || ageGroups.length > 0 || sportsCovered.length > 0) && (
              <div className="animate-fadeUp-2 glass-card space-y-4">
                <h2 className="font-bebas text-xl tracking-wide text-gray-900 dark:text-white">SPECIALIZATIONS & ATHLETE FOCUS</h2>

                {specs.length > 0 && (
                  <div>
                    <p className="text-xs uppercase tracking-wider text-gray-500 mb-2">Focus Areas</p>
                    <div className="flex flex-wrap gap-2">
                      {specs.map((item) => (
                        <span
                          key={item}
                          className={`text-xs font-medium px-3 py-1.5 rounded-full border ${
                            isPhysio
                              ? 'bg-cyan-500/10 border-cyan-400/30 text-cyan-300'
                              : 'bg-green-500/10 border-green-400/30 text-green-400'
                          }`}
                        >
                          ✓ {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {sportsCovered.length > 0 && (
                  <div>
                    <p className="text-xs uppercase tracking-wider text-gray-500 mb-2">Sports Covered</p>
                    <div className="flex flex-wrap gap-2">
                      {sportsCovered.map((s) => (
                        <span key={s} className="text-xs px-3 py-1 rounded-full bg-black/5 dark:bg-white/5 border border-white/10 capitalize">
                          {getSportEmoji(s)} {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {ageGroups.length > 0 && (
                  <div>
                    <p className="text-xs uppercase tracking-wider text-gray-500 mb-2">Target Athletes</p>
                    <div className="flex flex-wrap gap-2">
                      {ageGroups.map((g) => (
                        <span key={g} className="text-xs px-3 py-1 rounded-full bg-black/5 dark:bg-white/5 border border-white/10 text-gray-300">
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Credentials & Practice Info */}
            <div className="animate-fadeUp-2 glass-card">
              <h2 className="font-bebas text-xl tracking-wide text-gray-900 dark:text-white mb-3">
                {isPhysio ? 'CREDENTIALS & CLINIC DETAILS' : 'CREDENTIALS & PRACTICE DETAILS'}
              </h2>
              <div>
                <div className="info-row">
                  <span className="text-gray-500 text-sm">Primary Domain</span>
                  <span className="text-gray-900 dark:text-white text-sm capitalize text-right">{getSportEmoji(coach.sport)} {coach.sport}</span>
                </div>
                {coach.degreeOrLicense && (
                  <div className="info-row">
                    <span className="text-gray-500 text-sm">{isPhysio ? 'Medical Degree' : 'License / Qualification'}</span>
                    <span className="text-gray-900 dark:text-white text-sm text-right max-w-xs">{coach.degreeOrLicense}</span>
                  </div>
                )}
                {coach.registrationNumber && (
                  <div className="info-row">
                    <span className="text-gray-500 text-sm">{isPhysio ? 'Council / IAP Reg. No.' : 'Federation Reg. No.'}</span>
                    <span className="text-gray-900 dark:text-white text-sm font-mono text-right">{coach.registrationNumber}</span>
                  </div>
                )}
                {coach.certifications && (
                  <div className="info-row">
                    <span className="text-gray-500 text-sm">Certifications</span>
                    <span className="text-gray-900 dark:text-white text-sm text-right max-w-xs">{coach.certifications}</span>
                  </div>
                )}
                {coach.achievements && (
                  <div className="info-row">
                    <span className="text-gray-500 text-sm">Achievements</span>
                    <span className="text-gray-900 dark:text-white text-sm text-right max-w-xs">{coach.achievements}</span>
                  </div>
                )}
                {coach.clinicOrAcademyName && (
                  <div className="info-row">
                    <span className="text-gray-500 text-sm">{isPhysio ? 'Clinic / Center' : 'Academy / Ground'}</span>
                    <span className="text-gray-900 dark:text-white text-sm text-right">{coach.clinicOrAcademyName}</span>
                  </div>
                )}
                {coach.locationAddress && (
                  <div className="info-row">
                    <span className="text-gray-500 text-sm">Address</span>
                    <span className="text-gray-900 dark:text-white text-sm text-right max-w-xs">{coach.locationAddress}</span>
                  </div>
                )}
                <div className="info-row">
                  <span className="text-gray-500 text-sm">City / State</span>
                  <span className="text-gray-900 dark:text-white text-sm text-right">{locationText}</span>
                </div>
              </div>
            </div>

            {/* Availability & Session Modes */}
            {(availableDays.length > 0 || coach.workingHours || sessionModes.length > 0) && (
              <div className="animate-fadeUp-2 glass-card space-y-4">
                <h2 className="font-bebas text-xl tracking-wide text-gray-900 dark:text-white">AVAILABILITY & SESSION FORMATS</h2>
                {availableDays.length > 0 && (
                  <div>
                    <p className="text-xs uppercase tracking-wider text-gray-500 mb-2">Weekly Schedule</p>
                    <div className="flex flex-wrap gap-2">
                      {WEEK_DAYS.map((day) => {
                        const active = availableDays.includes(day);
                        return (
                          <span
                            key={day}
                            className={`text-xs font-bold px-3 py-1.5 rounded-xl border ${
                              active
                                ? 'bg-green-400/15 border-green-400/40 text-green-400'
                                : 'bg-black/5 dark:bg-white/[0.02] border-black/5 dark:border-white/5 text-gray-600 opacity-50'
                            }`}
                          >
                            {day}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
                {coach.workingHours && (
                  <p className="text-sm text-gray-400">
                    🕒 <span className="text-gray-900 dark:text-white font-medium">{coach.workingHours}</span>
                  </p>
                )}
                {sessionModes.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {sessionModes.map((mode) => (
                      <span key={mode} className="text-xs px-3 py-1.5 rounded-full bg-black/5 dark:bg-white/5 border border-white/10">
                        ✓ {mode}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Athlete / Patient Feedback & Reviews */}
            <div className="animate-fadeUp-3 glass-card space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-bebas text-2xl tracking-wide text-gray-900 dark:text-white">
                    ATHLETE & PATIENT FEEDBACK
                  </h2>
                  <p className="text-xs text-gray-500">Real reviews on expertise, communication, and recovery/training results</p>
                </div>
                <div className="text-right">
                  <p className="font-bebas text-3xl text-amber-400">
                    {coach.reviewCount > 0 ? `★ ${Number(coach.averageRating || 0).toFixed(1)} / 5` : 'No Reviews Yet'}
                  </p>
                  <p className="text-xs text-gray-500">{coach.reviewCount || 0} total review{coach.reviewCount === 1 ? '' : 's'}</p>
                </div>
              </div>

              {feedbacks.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-black/5 dark:bg-white/[0.03] rounded-2xl p-4">
                  {[
                    { label: 'Expertise & Drills', val: subRatings.expertise },
                    { label: 'Communication', val: subRatings.communication },
                    { label: 'Punctuality', val: subRatings.punctuality },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-400">{item.label}</span>
                        <span className="font-bold text-amber-400">{item.val.toFixed(1)}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full bg-amber-400 rounded-full" style={{ width: `${(item.val / 5) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Feedback Form */}
              {coach.status === 'approved' && !isOwnProfile && (
                user ? (
                  <form onSubmit={handleFeedbackSubmit} className="rounded-2xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] p-4 space-y-4">
                    <p className="text-sm font-bold">Leave Feedback</p>
                    {fbMessage && <p className="text-xs text-green-400 font-medium">{fbMessage}</p>}
                    {fbError && <p className="text-xs text-red-400 font-medium">⚠️ {fbError}</p>}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="flex items-center justify-between bg-black/5 dark:bg-white/5 rounded-xl px-3 py-2">
                        <span className="text-xs text-gray-400">Overall</span>
                        <StarRow value={rating} onChange={setRating} />
                      </div>
                      <div className="flex items-center justify-between bg-black/5 dark:bg-white/5 rounded-xl px-3 py-2">
                        <span className="text-xs text-gray-400">Expertise</span>
                        <StarRow value={expertiseRating} onChange={setExpertiseRating} size="text-base" />
                      </div>
                      <div className="flex items-center justify-between bg-black/5 dark:bg-white/5 rounded-xl px-3 py-2">
                        <span className="text-xs text-gray-400">Communication</span>
                        <StarRow value={communicationRating} onChange={setCommunicationRating} size="text-base" />
                      </div>
                      <div className="flex items-center justify-between bg-black/5 dark:bg-white/5 rounded-xl px-3 py-2">
                        <span className="text-xs text-gray-400">Punctuality</span>
                        <StarRow value={punctualityRating} onChange={setPunctualityRating} size="text-base" />
                      </div>
                    </div>

                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-gray-500 mb-2">Outcome Tags (Optional)</p>
                      <div className="flex flex-wrap gap-1.5">
                        {outcomeTagPool.map((tag) => {
                          const active = selectedTags.includes(tag);
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => toggleTag(tag)}
                              className={`text-xs px-2.5 py-1 rounded-full border cursor-pointer ${
                                active
                                  ? 'bg-green-400/20 border-green-400 text-green-400 font-semibold'
                                  : 'border-black/10 dark:border-white/10 text-gray-500'
                              }`}
                            >
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <textarea
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder={isPhysio
                        ? 'Share your recovery progress, diagnosis clarity, or rehab session experience...'
                        : 'Share your training experience, coaching clarity, or improvements...'}
                      className="w-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-green-400/50 resize-none"
                    />

                    <button
                      type="submit"
                      disabled={fbSubmitting}
                      className="px-5 py-2.5 rounded-xl bg-green-400 hover:bg-green-300 disabled:opacity-50 text-black font-bold text-xs cursor-pointer"
                    >
                      {fbSubmitting ? 'Submitting…' : 'Submit Feedback'}
                    </button>
                  </form>
                ) : (
                  <div className="rounded-2xl border border-black/10 dark:border-white/10 p-4 flex items-center justify-between gap-3 flex-wrap">
                    <p className="text-xs text-gray-500">Trained or recovered with {coach.fullName}? Sign in to leave feedback.</p>
                    <button
                      type="button"
                      onClick={() => navigate('/login')}
                      className="text-xs font-bold px-4 py-2 rounded-xl bg-green-400 text-black cursor-pointer"
                    >
                      Login to Review
                    </button>
                  </div>
                )
              )}

              {/* Feedback List */}
              {feedbacks.length === 0 ? (
                <p className="text-sm text-gray-500">No feedback yet — be the first athlete to leave a review.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {feedbacks.map((fb) => {
                    const canDelete = Boolean(user && (String(fb.user) === String(user._id) || user.role === 'admin'));
                    return (
                      <div key={fb._id} className="rounded-2xl border border-black/10 dark:border-white/10 p-4 bg-black/[0.015] dark:bg-white/[0.02]">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="flex items-center gap-2.5">
                            {fb.userAvatar ? (
                              <img src={fb.userAvatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-green-400/15 text-green-400 font-bold text-xs flex items-center justify-center">
                                {(fb.userName || 'A').charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div>
                              <p className="text-sm font-bold">{fb.userName}</p>
                              <p className="text-[11px] text-gray-500">{fb.createdAt ? new Date(fb.createdAt).toLocaleDateString('en-IN') : ''}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-amber-400">★ {Number(fb.rating).toFixed(1)}</span>
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => handleDeleteFeedback(fb._id)}
                                className="text-[11px] text-red-400 hover:underline cursor-pointer"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </div>

                        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{fb.comment}</p>

                        {Array.isArray(fb.outcomeTags) && fb.outcomeTags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2.5">
                            {fb.outcomeTags.map((t) => (
                              <span key={t} className="text-[11px] px-2 py-0.5 rounded-full bg-green-400/10 text-green-400">
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar — Action & Summary */}
          <div className="animate-fadeUp-3 flex flex-col gap-4">
            <div className="glass-card sticky top-24 space-y-4">
              <h2 className="font-bebas text-xl tracking-wide text-gray-900 dark:text-white">
                {isPhysio ? 'BOOK PHYSIOTHERAPY' : 'HIRE COACH'}
              </h2>

              {coach.hourlyRate > 0 && (
                <div className="text-center py-3 rounded-2xl bg-black/5 dark:bg-white/[0.03]">
                  <p className="text-green-400 font-bebas text-4xl">₹{coach.hourlyRate}</p>
                  <p className="text-gray-500 text-xs">{isPhysio ? 'per consultation / session' : 'per hour'}</p>
                </div>
              )}

              {coach.freeAssessment && (
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3 py-2 text-xs text-emerald-400 text-center font-semibold">
                  ✨ Includes Free 15-Min Intro Assessment
                </div>
              )}

              {hireError && (
                <p className="text-red-400 text-xs text-center">{hireError}</p>
              )}

              <button onClick={handleHire} className="hire-btn">
                {isOwnProfile
                  ? '⚙️ Edit My Specialist Profile'
                  : isPhysio
                    ? '💬 Message Physiotherapist'
                    : '💬 Message Coach'}
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="w-full py-2.5 rounded-xl border border-black/10 dark:border-white/10 text-xs font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white transition cursor-pointer"
              >
                {copied ? '✓ Profile Link Copied' : '🔗 Share Specialist Profile'}
              </button>

              <p className="text-gray-500 text-xs text-center">
                {isPhysio
                  ? 'Message directly to discuss injury rehab, pain assessment, or slot timings'
                  : 'Send a message to discuss training goals, schedule, and batches'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoachProfile;
