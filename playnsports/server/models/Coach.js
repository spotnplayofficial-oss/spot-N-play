import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String, required: true, trim: true },
    userAvatar: { type: String, default: '' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    expertiseRating: { type: Number, min: 1, max: 5, default: 5 },
    communicationRating: { type: Number, min: 1, max: 5, default: 5 },
    punctualityRating: { type: Number, min: 1, max: 5, default: 5 },
    outcomeTags: [{ type: String, trim: true }],
    comment: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

const coachSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: {
      type: String,
      enum: ['coach', 'physiotherapist'],
      default: 'coach',
    },
    fullName: { type: String, required: true },
    username: { type: String, required: true, unique: true },
    phone: { type: String, default: '' },
    hidePhoneNumber: { type: Boolean, default: true },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['male', 'female', 'other'] },
    state: { type: String, default: '' },
    city: { type: String, default: '' },
    country: { type: String, default: 'India' },
    sport: {
      type: String,
      enum: [
        'football', 'cricket', 'basketball', 'tennis', 'badminton', 'volleyball',
        'boxing', 'hockey', 'kabaddi', 'kho kho', 'pickleball', 'table tennis',
        'squash', 'handball', 'futsal', 'rugby', 'athletics', 'wrestling',
        'weightlifting', 'yoga', 'skating', 'chess', 'carrom', 'archery',
        'shooting', 'cycling', 'box cricket', 'box football', 'esports',
        'physiotherapy', 'sports medicine', 'strength & conditioning', 'other',
      ],
      required: true,
    },
    sportsCovered: [{ type: String, trim: true }],
    experience: { type: Number, required: true },
    coachingLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'professional'],
      required: true,
    },
    degreeOrLicense: { type: String, default: '' },
    registrationNumber: { type: String, default: '' },
    certifications: { type: String, default: '' },
    specializations: [{ type: String, trim: true }],
    ageGroups: [{ type: String, trim: true }],
    sessionModes: [{ type: String, trim: true }],
    languages: { type: String, default: 'English, Hindi' },
    clinicOrAcademyName: { type: String, default: '' },
    locationAddress: { type: String, default: '' },
    availableDays: [{ type: String, trim: true }],
    workingHours: { type: String, default: '' },
    achievements: { type: String, default: '' },
    bio: { type: String, default: '' },
    hourlyRate: { type: Number, default: 0 },
    freeAssessment: { type: Boolean, default: false },
    avatar: { type: String, default: '' },
    feedbacks: [feedbackSchema],
    averageRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    rejectionReason: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Coach', coachSchema);
