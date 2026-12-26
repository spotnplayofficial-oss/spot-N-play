import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import { dataStore } from '../utils/dataStore';
import SearchableSportSelect from '../components/SearchableSportSelect';
import {
  COACH_CATEGORIES,
  COACH_SPECIALIZATIONS,
  PHYSIO_SPECIALIZATIONS,
  SESSION_MODES,
  AGE_GROUPS,
  WEEK_DAYS,
  INDIAN_STATES,
} from '../utils/coachConstants';

const LEVELS = ['beginner', 'intermediate', 'advanced', 'professional'];

const EMPTY_FORM = {
  category: 'coach',
  fullName: '',
  username: '',
  phone: '',
  hidePhoneNumber: true,
  dateOfBirth: '',
  gender: '',
  state: '',
  city: '',
  country: 'India',
  sport: '',
  sportsCoveredText: '',
  experience: '',
  coachingLevel: '',
  degreeOrLicense: '',
  registrationNumber: '',
  certifications: '',
  specializations: [],
  ageGroups: [],
  sessionModes: ['In-Person (Ground/Clinic)'],
  languages: 'English, Hindi',
  clinicOrAcademyName: '',
  locationAddress: '',
  availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  workingHours: '',
  achievements: '',
  bio: '',
  hourlyRate: '',
  freeAssessment: false,
};

const mapCoachToForm = (data) => ({
  category: data.category || 'coach',
  fullName: data.fullName || '',
  username: data.username || '',
  phone: data.phone || '',
  hidePhoneNumber: data.hidePhoneNumber ?? true,
  dateOfBirth: data.dateOfBirth ? data.dateOfBirth.split('T')[0] : '',
  gender: data.gender || '',
  state: data.state || '',
  city: data.city || '',
  country: data.country || 'India',
  sport: data.sport || '',
  sportsCoveredText: Array.isArray(data.sportsCovered) ? data.sportsCovered.join(', ') : '',
  experience: data.experience ?? '',
  coachingLevel: data.coachingLevel || '',
  degreeOrLicense: data.degreeOrLicense || '',
  registrationNumber: data.registrationNumber || '',
  certifications: data.certifications || '',
  specializations: Array.isArray(data.specializations) ? data.specializations : [],
  ageGroups: Array.isArray(data.ageGroups) ? data.ageGroups : [],
  sessionModes: Array.isArray(data.sessionModes) ? data.sessionModes : [],
  languages: data.languages || 'English, Hindi',
  clinicOrAcademyName: data.clinicOrAcademyName || '',
  locationAddress: data.locationAddress || '',
  availableDays: Array.isArray(data.availableDays) ? data.availableDays : [],
  workingHours: data.workingHours || '',
  achievements: data.achievements || '',
  bio: data.bio || '',
  hourlyRate: data.hourlyRate ?? '',
  freeAssessment: Boolean(data.freeAssessment),
});

const CoachDashboard = () => {
  const navigate = useNavigate();
  const [coach, setCoach] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600;700&display=swap');
      .font-bebas { font-family: 'Bebas Neue', cursive !important; }
      @keyframes fadeUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
      @keyframes shimmer { from { background-position: -200% center; } to { background-position: 200% center; } }
      @keyframes slideIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
      .animate-fadeUp-1 { animation: fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) 0.05s forwards; opacity: 0; }
      .animate-fadeUp-2 { animation: fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) 0.15s forwards; opacity: 0; }
      .animate-fadeUp-3 { animation: fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) 0.25s forwards; opacity: 0; }
      .animate-slideIn { animation: slideIn 0.3s ease forwards; }
      .shimmer-text {
        background: linear-gradient(90deg, var(--shimmer-color));
        background-size: 200% auto;
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        animation: shimmer 3s linear infinite;
      }
      .grid-dots { background-image: radial-gradient(circle, var(--glass-05, rgba(255,255,255,0.05)) 1px, transparent 1px); background-size: 28px 28px; }
      .input-field {
        width: 100%; background: var(--glass-05); border: 1px solid var(--glass-08, rgba(255,255,255,0.08));
        border-radius: 12px; padding: 12px 14px; color: var(--text-main); font-size: 14px; outline: none;
        transition: all 0.3s ease; font-family: 'DM Sans', sans-serif;
      }
      .input-field:focus { border-color: rgba(74,222,128,0.4); background: var(--glass-05, rgba(255,255,255,0.05)); box-shadow: 0 0 0 3px rgba(74,222,128,0.06); }
      .input-field::placeholder { color: var(--text-muted); opacity: 0.5; }
      .input-field option { background: var(--bg-surface); }
      .label { font-size: 11px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 6px; display: block; }
      .glass-card { background: var(--glass-02, rgba(255,255,255,0.02)); border: 1px solid var(--glass-06, rgba(255,255,255,0.06)); border-radius: 24px; padding: 24px; }
      .btn-primary {
        background: linear-gradient(135deg, #4ade80, #22c55e); color: black; font-weight: 700;
        border-radius: 12px; padding: 13px 28px; font-size: 15px; transition: all 0.3s ease;
        font-family: 'DM Sans', sans-serif; position: relative; overflow: hidden;
      }
      .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(74,222,128,0.3); }
      .btn-primary:disabled { opacity: 0.5; transform: none; }
      .status-pending { background: rgba(251,191,36,0.1); border: 1px solid rgba(251,191,36,0.25); color: #fbbf24; }
      .status-approved { background: rgba(74,222,128,0.1); border: 1px solid rgba(74,222,128,0.25); color: #4ade80; }
      .status-rejected { background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.25); color: #ef4444; }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const showMessage = useCallback((msg, type = 'success') => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => setMessage(''), 3500);
  }, []);

  const fetchCoachProfile = useCallback(async () => {
    try {
      const { data } = await API.get('/coaches/me');
      setCoach(data);
      dataStore.set('dashboard:coach:profile', data);
      if (data) setForm(mapCoachToForm(data));
    } catch (err) {
      showMessage(err.response?.data?.message || 'Failed to load coach profile', 'error');
    } finally {
      setLoading(false);
    }
  }, [showMessage]);

  useEffect(() => {
    const cached = dataStore.get('dashboard:coach:profile');
    if (cached.status === 'ready') {
      setCoach(cached.data);
      if (cached.data) setForm(mapCoachToForm(cached.data));
      setLoading(false);
      return;
    }
    fetchCoachProfile();
  }, [fetchCoachProfile]);

  const toggleArrayField = (field, item) => {
    setForm((prev) => {
      const list = prev[field] || [];
      const exists = list.includes(item);
      return {
        ...prev,
        [field]: exists ? list.filter((x) => x !== item) : [...list, item],
      };
    });
  };

  const handleCategorySwitch = (cat) => {
    setForm((prev) => ({
      ...prev,
      category: cat,
      sport: cat === 'physiotherapist' && !prev.sport ? 'physiotherapy' : prev.sport,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.sport) {
      showMessage('Please select your primary sport or medical domain', 'error');
      return;
    }
    setSubmitting(true);
    const payload = {
      ...form,
      sportsCovered: form.sportsCoveredText
        ? form.sportsCoveredText.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
    };
    delete payload.sportsCoveredText;

    try {
      if (coach) {
        await API.put('/coaches/me', payload);
        showMessage('Specialist profile updated! ✅');
      } else {
        await API.post('/coaches/apply', payload);
        showMessage('Application submitted! Admin will review shortly 🎉');
      }
      fetchCoachProfile();
    } catch (err) {
      showMessage(err.response?.data?.message || 'Failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const isPhysio = form.category === 'physiotherapist';
  const specChoices = isPhysio ? PHYSIO_SPECIALIZATIONS : COACH_SPECIALIZATIONS;

  if (loading) return (
    <div className="min-h-screen bg-[#fcfcfc] dark:bg-[#060606] flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-green-400/30 border-t-green-400 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#fcfcfc] dark:bg-[#060606] text-gray-900 dark:text-white" style={{ fontFamily: 'DM Sans, sans-serif' }}>
      <div className="fixed inset-0 grid-dots pointer-events-none opacity-30" />
      <Navbar />

      {message && (
        <div className={`fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-slideIn px-5 py-3 rounded-2xl text-sm font-medium shadow-2xl whitespace-nowrap ${
          messageType === 'success' ? 'bg-green-400/15 border border-green-400/25 text-green-400' : 'bg-red-400/15 border border-red-400/25 text-red-400'
        }`}>
          {messageType === 'success' ? '✅' : '⚠️'} {message}
        </div>
      )}

      <div className="max-w-3xl mx-auto px-4 py-10">

        {/* Header */}
        <div className="animate-fadeUp-1 mb-8">
          <p className="text-green-400 text-xs uppercase tracking-[0.3em] mb-1">Specialist Onboarding & Portal</p>
          <h1 className="font-bebas text-5xl tracking-wide shimmer-text">
            {coach ? (isPhysio ? 'PHYSIO & MEDICAL DASHBOARD' : 'COACH DASHBOARD') : 'JOIN AS COACH OR PHYSIO'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
            {coach
              ? 'Manage your credentials, specializations, availability, and session formats'
              : 'Apply as a verified Sports Coach or Sports Physiotherapist / Medical Specialist'}
          </p>
        </div>

        {/* Status Banner */}
        {coach && (
          <div className={`animate-fadeUp-1 rounded-2xl px-5 py-4 mb-6 flex items-center justify-between flex-wrap gap-3 ${
            coach.status === 'approved' ? 'status-approved' :
            coach.status === 'rejected' ? 'status-rejected' : 'status-pending'
          }`}>
            <div className="flex items-center gap-3">
              <span className="text-2xl">
                {coach.status === 'approved' ? '✅' : coach.status === 'rejected' ? '❌' : '⏳'}
              </span>
              <div>
                <p className="font-semibold text-sm capitalize">
                  {coach.status === 'approved' ? 'Application Approved!' :
                   coach.status === 'rejected' ? 'Application Rejected' : 'Under Review'}
                </p>
                <p className="text-xs opacity-70">
                  {coach.status === 'approved' ? 'You are listed publicly with a verified badge' :
                   coach.status === 'rejected' ? (coach.rejectionReason || 'Please update and reapply') :
                   'Admin will review your credentials shortly'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/coaches/${coach._id}`)}
              className="text-xs font-semibold bg-green-400/20 px-4 py-2 rounded-xl hover:bg-green-400/30 transition-all"
            >
              {coach.status === 'approved' ? 'View Public Profile →' : 'Preview Profile →'}
            </button>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">

          {/* Category Switch */}
          <div className="animate-fadeUp-1 glass-card">
            <h2 className="font-bebas text-2xl tracking-wide text-gray-900 dark:text-white mb-4">SPECIALIST CATEGORY</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Object.values(COACH_CATEGORIES).map((cat) => {
                const active = form.category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategorySwitch(cat.id)}
                    className={`flex items-center gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                      active
                        ? cat.id === 'physiotherapist'
                          ? 'bg-cyan-500/15 border-cyan-400/50 text-cyan-400 shadow-md'
                          : 'bg-green-500/15 border-green-400/50 text-green-400 shadow-md'
                        : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:border-white/25'
                    }`}
                  >
                    <span className="text-3xl">{cat.icon}</span>
                    <div>
                      <p className="font-bold text-sm text-gray-900 dark:text-white">{cat.label}</p>
                      <p className="text-xs opacity-75">
                        {cat.id === 'physiotherapist'
                          ? 'Sports rehab, injury care & medical recovery'
                          : 'Skill training, fitness, S&C & match coaching'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Personal Info */}
          <div className="animate-fadeUp-2 glass-card">
            <h2 className="font-bebas text-2xl tracking-wide text-gray-900 dark:text-white mb-5">PERSONAL DETAILS</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Full Name *</label>
                <input name="fullName" value={form.fullName} onChange={handleChange} required placeholder={isPhysio ? 'Dr. Ananya Sharma' : 'Coach Ramesh Kumar'} className="input-field" />
              </div>
              <div>
                <label className="label">Username *</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">@</span>
                  <input name="username" value={form.username} onChange={handleChange} required placeholder={isPhysio ? 'dr_ananya_physio' : 'coach_ramesh'}
                    className="input-field" style={{ paddingLeft: '28px' }}
                    disabled={!!coach} />
                </div>
              </div>
              <div>
                <label className="label">Phone Number</label>
                <input name="phone" value={form.phone} onChange={handleChange} placeholder="9999999999" className="input-field" />
                <label className="inline-flex items-center gap-2 mt-2 text-xs text-gray-500 cursor-pointer">
                  <input type="checkbox" name="hidePhoneNumber" checked={form.hidePhoneNumber} onChange={handleChange} className="accent-green-400" />
                  Keep phone hidden publicly (athletes message via Chat)
                </label>
              </div>
              <div>
                <label className="label">Date of Birth *</label>
                <input name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={handleChange} required className="input-field" />
              </div>
              <div>
                <label className="label">Gender *</label>
                <select name="gender" value={form.gender} onChange={handleChange} required className="input-field">
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="label">Languages Spoken</label>
                <input name="languages" value={form.languages} onChange={handleChange} placeholder="English, Hindi, Punjabi" className="input-field" />
              </div>
              <div>
                <label className="label">Country</label>
                <input name="country" value={form.country} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label">State *</label>
                <select name="state" value={form.state} onChange={handleChange} required className="input-field">
                  <option value="">Select State</option>
                  {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="label">City *</label>
                <input name="city" value={form.city} onChange={handleChange} required placeholder="Enter city (e.g. Phagwara, Jalandhar)" className="input-field" />
              </div>
            </div>
          </div>

          {/* Credentials & Verification */}
          <div className="animate-fadeUp-2 glass-card">
            <h2 className="font-bebas text-2xl tracking-wide text-gray-900 dark:text-white mb-5">
              {isPhysio ? 'MEDICAL CREDENTIALS & LICENSING' : 'CREDENTIALS & PROFESSIONAL DETAILS'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">{isPhysio ? 'Primary Medical Domain *' : 'Primary Sport *'}</label>
                <SearchableSportSelect
                  value={form.sport}
                  onChange={(s) => setForm((p) => ({ ...p, sport: s }))}
                  includeAll={false}
                  placeholder={isPhysio ? 'Search e.g. physiotherapy, sports medicine' : 'Search sports'}
                />
              </div>
              <div>
                <label className="label">Years of Experience *</label>
                <input name="experience" type="number" min="0" max="50" value={form.experience} onChange={handleChange} required placeholder="e.g. 5" className="input-field" />
              </div>
              <div>
                <label className="label">{isPhysio ? 'Practice Level *' : 'Coaching Level *'}</label>
                <select name="coachingLevel" value={form.coachingLevel} onChange={handleChange} required className="input-field">
                  <option value="">Select level</option>
                  {LEVELS.map((l) => <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label className="label">{isPhysio ? 'Degree / Qualification *' : 'Primary License / Qualification'}</label>
                <input
                  name="degreeOrLicense"
                  value={form.degreeOrLicense}
                  onChange={handleChange}
                  required={isPhysio}
                  placeholder={isPhysio ? 'e.g. MPT (Sports), BPT' : 'e.g. NIS Diploma, AIFF B License, B.P.Ed'}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label">{isPhysio ? 'Council / IAP Registration No.' : 'Federation / Governing Reg. No.'}</label>
                <input
                  name="registrationNumber"
                  value={form.registrationNumber}
                  onChange={handleChange}
                  placeholder={isPhysio ? 'e.g. IAP-45218 / State Council ID' : 'e.g. AIFF / BCCI / SAI Reg. ID'}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label">Additional Sports Supported</label>
                <input
                  name="sportsCoveredText"
                  value={form.sportsCoveredText}
                  onChange={handleChange}
                  placeholder="e.g. football, cricket, athletics"
                  className="input-field"
                />
              </div>
              <div className="md:col-span-2">
                <label className="label">Certifications & Workshops</label>
                <input
                  name="certifications"
                  value={form.certifications}
                  onChange={handleChange}
                  placeholder={isPhysio ? 'e.g. Dry Needling, Kinesio Taping, FIFA Diploma in Football Medicine' : 'e.g. UEFA A License, NASM-CPT, CPR/AED Certified'}
                  className="input-field"
                />
              </div>
              <div className="md:col-span-2">
                <label className="label">Key Achievements / Teams Worked With</label>
                <input
                  name="achievements"
                  value={form.achievements}
                  onChange={handleChange}
                  placeholder={isPhysio ? 'e.g. Team Physio for State Football League, 200+ ACL recoveries' : 'e.g. Coached 3 national qualifiers, State U-19 Head Coach'}
                  className="input-field"
                />
              </div>
            </div>
          </div>

          {/* Specializations & Target Athletes */}
          <div className="animate-fadeUp-3 glass-card">
            <h2 className="font-bebas text-2xl tracking-wide text-gray-900 dark:text-white mb-4">SPECIALIZATIONS & ATHLETE FOCUS</h2>
            <div className="mb-5">
              <label className="label">Focus Areas (Select all that apply)</label>
              <div className="flex flex-wrap gap-2">
                {specChoices.map((spec) => {
                  const active = form.specializations.includes(spec);
                  return (
                    <button
                      key={spec}
                      type="button"
                      onClick={() => toggleArrayField('specializations', spec)}
                      className={`text-xs font-semibold px-3.5 py-2 rounded-full border transition-all cursor-pointer ${
                        active
                          ? isPhysio
                            ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                            : 'bg-green-500/20 border-green-400 text-green-400'
                          : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:border-white/25'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}{spec}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="label">Target Athlete Age Groups</label>
              <div className="flex flex-wrap gap-2">
                {AGE_GROUPS.map((group) => {
                  const active = form.ageGroups.includes(group);
                  return (
                    <button
                      key={group}
                      type="button"
                      onClick={() => toggleArrayField('ageGroups', group)}
                      className={`text-xs font-semibold px-3.5 py-2 rounded-full border transition-all cursor-pointer ${
                        active
                          ? 'bg-green-500/20 border-green-400 text-green-400'
                          : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:border-white/25'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}{group}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Session Logistics, Availability & Bio */}
          <div className="animate-fadeUp-3 glass-card">
            <h2 className="font-bebas text-2xl tracking-wide text-gray-900 dark:text-white mb-5">SESSIONS, AVAILABILITY & PRICING</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="label">Session Modes</label>
                <div className="flex flex-wrap gap-2">
                  {SESSION_MODES.map((mode) => {
                    const active = form.sessionModes.includes(mode);
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => toggleArrayField('sessionModes', mode)}
                        className={`text-xs font-semibold px-3.5 py-2 rounded-full border transition-all cursor-pointer ${
                          active
                            ? 'bg-green-500/20 border-green-400 text-green-400'
                            : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:border-white/25'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}{mode}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="label">{isPhysio ? 'Clinic / Rehab Center Name' : 'Academy / Home Ground Name'}</label>
                <input
                  name="clinicOrAcademyName"
                  value={form.clinicOrAcademyName}
                  onChange={handleChange}
                  placeholder={isPhysio ? 'e.g. Apex Sports Physio Clinic' : 'e.g. LPU Sports Complex'}
                  className="input-field"
                />
              </div>

              <div>
                <label className="label">Practice / Ground Address</label>
                <input
                  name="locationAddress"
                  value={form.locationAddress}
                  onChange={handleChange}
                  placeholder="Sector / Street / Landmark"
                  className="input-field"
                />
              </div>

              <div className="md:col-span-2">
                <label className="label">Available Days</label>
                <div className="flex flex-wrap gap-2">
                  {WEEK_DAYS.map((day) => {
                    const active = form.availableDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleArrayField('availableDays', day)}
                        className={`text-xs font-bold w-12 py-2 rounded-xl border transition-all cursor-pointer ${
                          active
                            ? 'bg-green-400 text-black border-green-400'
                            : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-gray-500'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="label">Working Hours</label>
                <input
                  name="workingHours"
                  value={form.workingHours}
                  onChange={handleChange}
                  placeholder="e.g. 6:00 AM – 10:00 AM, 4:00 PM – 8:00 PM"
                  className="input-field"
                />
              </div>

              <div>
                <label className="label">{isPhysio ? 'Consultation / Session Fee (₹)' : 'Hourly Rate (₹)'}</label>
                <input name="hourlyRate" type="number" min="0" value={form.hourlyRate} onChange={handleChange} placeholder="e.g. 500" className="input-field" />
                <label className="inline-flex items-center gap-2 mt-2 text-xs text-gray-500 cursor-pointer">
                  <input type="checkbox" name="freeAssessment" checked={form.freeAssessment} onChange={handleChange} className="accent-green-400" />
                  Offer free 15-min intro call / assessment
                </label>
              </div>

              <div className="md:col-span-2">
                <label className="label">{isPhysio ? 'Clinical Approach & Bio' : 'Professional Bio & Training Philosophy'}</label>
                <textarea
                  name="bio"
                  value={form.bio}
                  onChange={handleChange}
                  rows={4}
                  placeholder={isPhysio
                    ? 'Explain your injury rehab philosophy, recovery protocols, and athlete care approach...'
                    : 'Tell athletes about your coaching methodology, session structure, and what to expect...'}
                  className="input-field"
                  style={{ resize: 'vertical' }}
                />
              </div>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary flex items-center justify-center gap-2">
            {submitting ? (
              <><svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg> Submitting...</>
            ) : coach ? '💾 Update Specialist Profile' : '🚀 Submit Application'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CoachDashboard;
