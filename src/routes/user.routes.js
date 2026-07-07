const express = require('express');
const {
  loginUser,
  changePassword,
  getEvents,
  registerForEvent,
  getMyEvents,
  verifyEmail
} = require('../controllers/user.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

// Public routes
router.post('/login', loginUser);
router.get('/verify-email/:token', verifyEmail);

// Protected User routes
router.use(protect);
router.use(authorize('user', 'admin'));

router.put('/change-password', changePassword);
router.get('/events', getEvents);
router.post('/events/register/:eventId', registerForEvent);
router.get('/my-events', getMyEvents);

module.exports = router;
