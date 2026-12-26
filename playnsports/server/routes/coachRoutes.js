import express from 'express';
import { protect, optionalProtect } from '../middleware/authMiddleware.js';
import {
  applyAsCoach,
  getMyCoachProfile,
  updateCoachProfile,
  getApprovedCoaches,
  getCoachById,
  addCoachFeedback,
  deleteCoachFeedback,
  submitPublicCoachApplication,
} from '../controllers/coachController.js';

const router = express.Router();

router.get('/', optionalProtect, getApprovedCoaches);
router.get('/me', protect, getMyCoachProfile);
router.get('/:id', optionalProtect, getCoachById);
router.post('/apply', protect, applyAsCoach);
router.post('/apply-public', submitPublicCoachApplication);
router.post('/join', submitPublicCoachApplication);
router.post('/:id/feedback', protect, addCoachFeedback);
router.delete('/:id/feedback/:feedbackId', protect, deleteCoachFeedback);
router.put('/me', protect, updateCoachProfile);

export default router;