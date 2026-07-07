const crypto = require('crypto');
const User = require('../models/User');
const Event = require('../models/Event');
const Registration = require('../models/Registration');

// @desc    Verify email
// @route   GET /api/v1/auth/verify-email/:token
// @access  Public
exports.verifyEmail = async (req, res) => {
  try {
    // Get hashed token
    const verificationToken = crypto
      .createHash('sha256')
      .update(req.params.token)
      .digest('hex');

    const user = await User.findOne({
      verificationToken,
      verificationTokenExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ success: false, error: 'Invalid or expired token' });
    }

    // Set verified
    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpire = undefined;

    await user.save({ validateBeforeSave: false });

    res.status(200).json({ success: true, data: 'Email verified successfully. You can now log in.' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    User login
// @route   POST /api/v1/user/login
// @access  Public
exports.loginUser = async (req, res) => {
  try {
    const { email: rawEmail, password } = req.body;
    const email = rawEmail.toLowerCase();

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Please provide an email and password' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    if (!user.isVerified) {
      return res.status(401).json({ success: false, error: 'Please verify your email before logging in.' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const token = user.getSignedJwtToken();
    res.status(200).json({ 
      success: true, 
      token, 
      role: 'user', 
      isFirstLogin: user.isFirstLogin 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Change password
// @route   PUT /api/v1/user/change-password
// @access  Private/User
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, error: 'Please provide current and new password' });
    }

    const user = await User.findById(req.user.id).select('+password');
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    if (!(await user.matchPassword(currentPassword))) {
      return res.status(401).json({ success: false, error: 'Password is incorrect' });
    }

    user.password = newPassword;
    if (user.isFirstLogin) {
      user.isFirstLogin = false;
    }
    
    await user.save();

    const token = user.getSignedJwtToken();
    res.status(200).json({ success: true, token });
  } catch (error) {
    console.error("Change Password Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get all available events
// @route   GET /api/v1/events
// @access  Private/User
exports.getEvents = async (req, res) => {
  try {
    const events = await Event.find();
    res.status(200).json({ success: true, count: events.length, data: events });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Register for an event
// @route   POST /api/v1/events/register/:eventId
// @access  Private/User
exports.registerForEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ success: false, error: 'Event not found' });
    }

    const existingRegistration = await Registration.findOne({ userId: req.user.id, eventId: req.params.eventId });
    if (existingRegistration) {
      return res.status(400).json({ success: false, error: 'You are already registered for this event' });
    }

    const registration = await Registration.create({
      userId: req.user.id,
      eventId: req.params.eventId
    });

    res.status(201).json({ success: true, data: registration });
  } catch (error) {
    // Mongo duplicate key error handle
    if (error.code === 11000) {
      return res.status(400).json({ success: false, error: 'You are already registered for this event' });
    }
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get user's registered events
// @route   GET /api/v1/user/my-events
// @access  Private/User
exports.getMyEvents = async (req, res) => {
  try {
    const registrations = await Registration.find({ userId: req.user.id }).populate('eventId');
    res.status(200).json({ success: true, count: registrations.length, data: registrations });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
