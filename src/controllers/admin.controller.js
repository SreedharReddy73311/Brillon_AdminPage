const crypto = require('crypto');
const Admin = require('../models/Admin');
const User = require('../models/User');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { sendCredentialsEmail } = require('../services/emailService');

// @desc    Admin login
// @route   POST /api/v1/admin/login
// @access  Public
exports.loginAdmin = async (req, res) => {
  try {
    const { email: rawEmail, password } = req.body;
    const email = rawEmail.toLowerCase();

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Please provide an email and password' });
    }

    const admin = await Admin.findOne({ email }).select('+password');
    if (!admin) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const isMatch = await admin.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const token = admin.getSignedJwtToken();
    res.status(200).json({ success: true, token, role: admin.role, name: admin.name });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Create new admin (by Super Admin)
// @route   POST /api/v1/admin/create-admin
// @access  Private/SuperAdmin
exports.createAdmin = async (req, res) => {
  try {
    const { name, email, password, designation } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Please provide name, email, and password' });
    }

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email: email.toLowerCase() });
    if (existingAdmin) {
      return res.status(400).json({ success: false, error: 'Admin with this email already exists' });
    }

    const admin = new Admin({
      name,
      email,
      password,
      designation: designation || 'Entrepreneur',
      role: 'admin' // default new admins to 'admin' role
    });

    await admin.save();

    res.status(201).json({ success: true, data: { id: admin._id, name: admin.name, email: admin.email, role: admin.role } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Create new user (by Admin)
// @route   POST /api/v1/admin/create-user
// @access  Private/Admin
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, registerNumber } = req.body;

    if (!name || !email || !registerNumber) {
      return res.status(400).json({ success: false, error: 'Please provide name, email, and register number' });
    }

    // Use provided password or default to 123456
    const tempPassword = password || '123456';

    const user = new User({
      name,
      email,
      registerNumber,
      password: tempPassword,
      createdBy: req.user.id,
      isVerified: true // Admin created users are pre-verified
    });

    const verificationToken = user.getVerificationToken();

    await user.save();

    // Send email with credentials and verification link
    await sendCredentialsEmail(email, name, tempPassword, verificationToken);

    res.status(201).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/v1/admin/users
// @access  Private/Admin
exports.getUsers = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'admin') {
      query = { createdBy: req.user.id };
    }
    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update a user
// @route   PUT /api/v1/admin/users/:id
// @access  Private/Admin
exports.updateUser = async (req, res) => {
  try {
    const { name, email, role, registerNumber } = req.body;
    let user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    user = await User.findByIdAndUpdate(req.params.id, { name, email, role, registerNumber }, {
      new: true,
      runValidators: true
    }).select('-password');

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get user's registered events by admin
// @route   GET /api/v1/admin/users/:id/events
// @access  Private/Admin
exports.getUserEvents = async (req, res) => {
  try {
    const registrations = await Registration.find({ userId: req.params.id }).populate('eventId');
    res.status(200).json({ success: true, count: registrations.length, data: registrations });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Delete a user
// @route   DELETE /api/v1/admin/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    await user.deleteOne();

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get all registrations
// @route   GET /api/v1/admin/registrations
// @access  Private/Admin
exports.getRegistrations = async (req, res) => {
  try {
    let query = {};

    // If the user is an admin (entrepreneur), only show registrations for users they created
    if (req.user.role === 'admin') {
      const User = require('../models/User');
      const myUsers = await User.find({ createdBy: req.user.id }).select('_id');
      const userIds = myUsers.map(u => u._id);
      query = { userId: { $in: userIds } };
    }

    const registrations = await Registration.find(query)
      .populate('userId', 'name email')
      .populate('eventId', 'title name date location');
    
    res.status(200).json({ success: true, count: registrations.length, data: registrations });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update Registration
// @route   PUT /api/v1/admin/registrations/:id
// @access  Private/Admin
exports.updateRegistration = async (req, res) => {
  try {
    const { eventId } = req.body;
    let registration = await Registration.findById(req.params.id);

    if (!registration) {
      return res.status(404).json({ success: false, error: 'Registration not found' });
    }

    registration.eventId = eventId;
    await registration.save();

    res.status(200).json({ success: true, data: registration });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Delete Registration
// @route   DELETE /api/v1/admin/registrations/:id
// @access  Private/Admin
exports.deleteRegistration = async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);

    if (!registration) {
      return res.status(404).json({ success: false, error: 'Registration not found' });
    }

    await registration.deleteOne();

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get all events
// @route   GET /api/v1/admin/events
// @access  Private/Admin
exports.getEvents = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'admin') {
      query = { createdBy: req.user.id };
    }
    const events = await Event.find(query).sort({ date: -1 });
    res.status(200).json({ success: true, count: events.length, data: events });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Create Event
// @route   POST /api/v1/admin/events
// @access  Private/Admin
exports.createEvent = async (req, res) => {
  try {
    req.body.createdBy = req.user.id;
    const event = await Event.create(req.body);

    // Asynchronously broadcast email to all users
    const { sendNewEventEmailNotification } = require('../services/emailService');
    sendNewEventEmailNotification(event).catch(err => 
      console.error('Failed to send event scheduled email:', err.message)
    );

    res.status(201).json({ success: true, data: event });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update Event
// @route   PUT /api/v1/admin/events/:id
// @access  Private/Admin
exports.updateEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!event) return res.status(404).json({ success: false, error: 'Event not found' });
    res.status(200).json({ success: true, data: event });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Delete Event
// @route   DELETE /api/v1/admin/events/:id
// @access  Private/Admin
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ success: false, error: 'Event not found' });
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
