import mongoose from 'mongoose';
import asyncHandler from 'express-async-handler';
import Coach from '../models/Coach.js';
import CoachApplication from '../models/CoachApplication.js';
import CollaborationInquiry from '../models/CollaborationInquiry.js';
import User from '../models/User.js';
import { scrubPhoneField, toPlain } from '../utils/phonePrivacy.js';
import { notifyAdminsNewCoachApplication, notifyMany } from '../services/notificationService.js';
import { NOTIFICATION_TYPES } from '../constants/notificationTypes.js';

const ALLOWED_COACH_FIELDS = [
  'category', 'fullName', 'phone', 'hidePhoneNumber', 'dateOfBirth', 'gender',
  'state', 'city', 'country', 'sport', 'sportsCovered', 'experience',
  'coachingLevel', 'degreeOrLicense', 'registrationNumber', 'certifications',
  'specializations', 'ageGroups', 'sessionModes', 'languages',
  'clinicOrAcademyName', 'locationAddress', 'availableDays', 'workingHours',
  'achievements', 'bio', 'hourlyRate', 'freeAssessment', 'avatar',
];

const recalcRatings = (coach) => {
  const count = coach.feedbacks.length;
  coach.reviewCount = count;
  coach.averageRating = count > 0
    ? Math.round((coach.feedbacks.reduce((sum, f) => sum + Number(f.rating || 0), 0) / count) * 10) / 10
    : 0;
};

// Apply as coach or physiotherapist
const applyAsCoach = asyncHandler(async (req, res) => {
  const existing = await Coach.findOne({ user: req.user._id });
  if (existing) {
    res.status(400);
    throw new Error('You have already applied as a coach / specialist');
  }

  const {
    category, fullName, username, phone, dateOfBirth, gender,
    state, city, country, sport, sportsCovered, experience,
    coachingLevel, degreeOrLicense, registrationNumber, certifications,
    specializations, ageGroups, sessionModes, languages,
    clinicOrAcademyName, locationAddress, availableDays, workingHours,
    achievements, bio, hourlyRate, freeAssessment,
  } = req.body;

  if (!fullName?.trim() || !username?.trim() || !sport || experience === '' || experience === undefined || !coachingLevel) {
    res.status(400);
    throw new Error('Full name, username, sport/specialty, experience, and level are required');
  }

  const cleanUsername = String(username).trim().toLowerCase();
  const usernameExists = await Coach.findOne({ username: cleanUsername });
  if (usernameExists) {
    res.status(400);
    throw new Error('Username already taken');
  }

  const coach = await Coach.create({
    user: req.user._id,
    category: category === 'physiotherapist' ? 'physiotherapist' : 'coach',
    fullName: String(fullName).trim(),
    username: cleanUsername,
    phone, dateOfBirth, gender,
    state, city, country, sport,
    sportsCovered: Array.isArray(sportsCovered) ? sportsCovered : [],
    experience: Number(experience),
    coachingLevel,
    degreeOrLicense: degreeOrLicense || '',
    registrationNumber: registrationNumber || '',
    certifications: certifications || '',
    specializations: Array.isArray(specializations) ? specializations : [],
    ageGroups: Array.isArray(ageGroups) ? ageGroups : [],
    sessionModes: Array.isArray(sessionModes) ? sessionModes : [],
    languages: languages || 'English, Hindi',
    clinicOrAcademyName: clinicOrAcademyName || '',
    locationAddress: locationAddress || '',
    availableDays: Array.isArray(availableDays) ? availableDays : [],
    workingHours: workingHours || '',
    achievements: achievements || '',
    bio: bio || '',
    hourlyRate: Number(hourlyRate) || 0,
    freeAssessment: Boolean(freeAssessment),
    avatar: req.user.avatar || '',
    status: 'pending',
  });

  notifyAdminsNewCoachApplication({ coachId: coach._id, coachName: coach.fullName }).catch(() => {});

  res.status(201).json(coach);
});

// Get my coach profile
const getMyCoachProfile = asyncHandler(async (req, res) => {
  const coach = await Coach.findOne({ user: req.user._id });
  if (!coach) return res.json(null);
  res.json(coach);
});

// Update my coach profile
const updateCoachProfile = asyncHandler(async (req, res) => {
  let coach = await Coach.findOne({ user: req.user._id });
  if (!coach) {
    if (req.user.role !== 'coach') {
      res.status(403);
      throw new Error('Please submit a coach application first');
    }
    if (!req.body.sport || req.body.experience === undefined || req.body.experience === '' || !req.body.coachingLevel) {
      res.status(400);
      throw new Error('Sport, experience, and coaching level are required to create a coach profile');
    }
    const baseUsername = (req.body.username || (req.user.email ? req.user.email.split('@')[0] : `coach_${Date.now()}`)).trim().toLowerCase();
    coach = await Coach.create({
      user: req.user._id,
      category: req.body.category === 'physiotherapist' ? 'physiotherapist' : 'coach',
      fullName: req.body.fullName || req.user.name || 'Coach',
      username: baseUsername,
      phone: req.body.phone || req.user.phone || '',
      sport: req.body.sport,
      experience: Number(req.body.experience),
      coachingLevel: req.body.coachingLevel,
      avatar: req.user.avatar || '',
      status: 'approved',
    });
  }

  ALLOWED_COACH_FIELDS.forEach(f => {
    if (req.body[f] !== undefined) coach[f] = req.body[f];
  });
  await coach.save();
  res.json(coach);
});

// Get all approved coaches & physiotherapists (public, filterable)
const getApprovedCoaches = asyncHandler(async (req, res) => {
  const { sport, category, sessionMode, search } = req.query;
  const query = { status: 'approved' };

  if (category && ['coach', 'physiotherapist'].includes(category)) {
    query.category = category;
  }

  if (sport && sport !== 'All Sports') {
    const escaped = String(sport).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const rx = new RegExp(`^${escaped}$`, 'i');
    query.$or = [{ sport: rx }, { sportsCovered: rx }];
  }

  if (sessionMode) {
    const escapedMode = String(sessionMode).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.sessionModes = new RegExp(escapedMode, 'i');
  }

  if (search?.trim()) {
    const escapedSearch = String(search.trim()).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const rx = new RegExp(escapedSearch, 'i');
    const searchOr = [
      { fullName: rx },
      { username: rx },
      { city: rx },
      { state: rx },
      { sport: rx },
      { specializations: rx },
      { clinicOrAcademyName: rx },
      { certifications: rx },
      { degreeOrLicense: rx },
    ];
    if (query.$or) {
      query.$and = [{ $or: query.$or }, { $or: searchOr }];
      delete query.$or;
    } else {
      query.$or = searchOr;
    }
  }

  const coaches = await Coach.find(query)
    .populate('user', 'name avatar email')
    .sort('-averageRating -createdAt');
  const plain = toPlain(coaches).map((c) => scrubPhoneField(c, req.user?._id, c.user?._id || c.user));
  res.json(plain);
});

// Submit or update athlete/patient feedback for an approved specialist
const addCoachFeedback = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(404);
    throw new Error('Coach not found');
  }
  const coach = await Coach.findById(req.params.id);
  if (!coach || coach.status !== 'approved') {
    res.status(404);
    throw new Error('Approved specialist not found');
  }
  if (String(coach.user) === String(req.user._id)) {
    res.status(400);
    throw new Error('You cannot leave feedback on your own profile');
  }

  const {
    rating,
    expertiseRating,
    communicationRating,
    punctualityRating,
    outcomeTags = [],
    comment,
  } = req.body;

  const numRating = Number(rating);
  if (Number.isNaN(numRating) || numRating < 1 || numRating > 5) {
    res.status(400);
    throw new Error('Rating must be between 1 and 5');
  }
  if (!comment?.trim()) {
    res.status(400);
    throw new Error('Please write a short feedback comment');
  }

  const clampStar = (val, fallback) => {
    const n = Number(val);
    return !Number.isNaN(n) && n >= 1 && n <= 5 ? n : fallback;
  };

  const payload = {
    user: req.user._id,
    userName: req.user.name || 'Athlete',
    userAvatar: req.user.avatar || '',
    rating: numRating,
    expertiseRating: clampStar(expertiseRating, numRating),
    communicationRating: clampStar(communicationRating, numRating),
    punctualityRating: clampStar(punctualityRating, numRating),
    outcomeTags: Array.isArray(outcomeTags) ? outcomeTags.slice(0, 6) : [],
    comment: String(comment).trim(),
  };

  const existingIdx = coach.feedbacks.findIndex((f) => String(f.user) === String(req.user._id));
  if (existingIdx >= 0) {
    coach.feedbacks[existingIdx].set(payload);
  } else {
    coach.feedbacks.unshift(payload);
  }

  recalcRatings(coach);
  await coach.save();

  res.status(201).json({
    message: existingIdx >= 0 ? 'Feedback updated ✅' : 'Feedback submitted ✅',
    feedbacks: coach.feedbacks,
    averageRating: coach.averageRating,
    reviewCount: coach.reviewCount,
  });
});

// Delete athlete/patient feedback (author or admin only)
const deleteCoachFeedback = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(404);
    throw new Error('Coach not found');
  }
  const coach = await Coach.findById(req.params.id);
  if (!coach) {
    res.status(404);
    throw new Error('Coach not found');
  }

  const idx = coach.feedbacks.findIndex((f) => String(f._id) === String(req.params.feedbackId));
  if (idx === -1) {
    res.status(404);
    throw new Error('Feedback not found');
  }

  const target = coach.feedbacks[idx];
  const isAuthor = String(target.user) === String(req.user._id);
  if (!isAuthor && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to delete this feedback');
  }

  coach.feedbacks.splice(idx, 1);
  recalcRatings(coach);
  await coach.save();

  res.json({
    message: 'Feedback removed',
    feedbacks: coach.feedbacks,
    averageRating: coach.averageRating,
    reviewCount: coach.reviewCount,
  });
});

// Get single coach profile (public for approved, owner/admin can preview any status)
const getCoachById = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(404);
    throw new Error('Coach not found');
  }
  const coach = await Coach.findById(req.params.id).populate('user', 'name avatar email');
  if (!coach) { res.status(404); throw new Error('Coach not found'); }
  const ownerId = coach.user?._id?.toString() || coach.user?.toString();
  const isOwnerOrAdmin = req.user && (req.user.role === 'admin' || req.user._id.toString() === ownerId);
  if (coach.status !== 'approved' && !isOwnerOrAdmin) {
    res.status(404);
    throw new Error('Coach not found');
  }
  const plain = scrubPhoneField(toPlain(coach), req.user?._id, coach.user?._id || coach.user);
  res.json(plain);
});

// Submit public coach or physiotherapist application (accessible before login)
const submitPublicCoachApplication = asyncHandler(async (req, res) => {
  const { category, name, email, phone, sport, qualification, experience, city, sessionMode } = req.body;

  if (!name || !email || !phone || !sport || !qualification) {
    res.status(400);
    throw new Error('Please provide name, email, mobile number, sport/specialty, and qualification.');
  }

  const cleanCategory = category === 'physiotherapist' ? 'physiotherapist' : 'coach';
  const cleanName = String(name).trim();
  const cleanEmail = String(email).trim().toLowerCase();
  const cleanPhone = String(phone).trim();
  const cleanSport = String(sport).trim();
  const cleanQual = String(qualification).trim();

  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(cleanEmail)) {
    res.status(400);
    throw new Error('Please provide a valid email address.');
  }

  // Find linked user if already registered
  const existingUser = await User.findOne({ email: cleanEmail });

  // Create CoachApplication record
  const application = await CoachApplication.create({
    category: cleanCategory,
    name: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    sport: cleanSport,
    qualification: cleanQual,
    experience: Number(experience) || 0,
    city: city ? String(city).trim() : '',
    sessionMode: sessionMode ? String(sessionMode).trim() : '',
    user: existingUser ? existingUser._id : null,
    status: 'pending',
  });

  // Also sync to CollaborationInquiry so growth/admin inbox sees it immediately
  const roleLabel = cleanCategory === 'physiotherapist' ? 'Physiotherapist / Medical' : 'Sports Coach';
  try {
    await CollaborationInquiry.create({
      name: cleanName,
      organization: roleLabel,
      email: cleanEmail,
      phone: cleanPhone,
      inquiryType: cleanCategory === 'physiotherapist' ? 'Physiotherapist Application' : 'Coach Application',
      message: `Category: ${roleLabel}\nSport/Specialty: ${cleanSport}\nQualification: ${cleanQual}${experience ? `\nExperience: ${experience} yrs` : ''}${city ? `\nCity: ${city}` : ''}${sessionMode ? `\nMode: ${sessionMode}` : ''}\nMobile: ${cleanPhone}`,
    });
  } catch (syncErr) {
    console.error('Failed to sync coach application to CollaborationInquiry:', syncErr);
  }

  // Notify admins
  try {
    const admins = await User.find({ role: 'admin' }).select('_id');
    if (admins && admins.length > 0) {
      await notifyMany(admins.map(a => a._id), {
        type: NOTIFICATION_TYPES?.NEW_COACH_APPLICATION || 'new_coach_application',
        title: `New ${roleLabel} Application`,
        body: `${cleanName} applied (${cleanSport} · ${cleanQual})`,
        link: '/admin',
        data: { applicationId: application._id, email: cleanEmail, sport: cleanSport, category: cleanCategory },
      });
    }
  } catch (notifyErr) {
    console.error('Failed to notify admins of coach application:', notifyErr);
  }

  res.status(201).json({
    success: true,
    message: 'Thank you! Your application has been submitted successfully.',
    application,
  });
});

// Admin: Get public coach applications
const getPublicCoachApplications = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const query = status ? { status } : {};
  const apps = await CoachApplication.find(query).populate('user', 'name email avatar').sort({ createdAt: -1 });
  res.json(apps);
});

export {
  applyAsCoach,
  getMyCoachProfile,
  updateCoachProfile,
  getApprovedCoaches,
  getCoachById,
  addCoachFeedback,
  deleteCoachFeedback,
  submitPublicCoachApplication,
  getPublicCoachApplications,
};