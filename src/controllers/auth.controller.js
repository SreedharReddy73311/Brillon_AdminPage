const authService = require('../services/auth.service');
const Admin = require('../models/Admin');
const User = require('../models/User');


// Helper to send token response
const sendTokenResponse = (user, statusCode, res) => {
  // Create token
  const token = user.getSignedJwtToken();

  res.status(statusCode).json({
    success: true,
    token
  });
};

exports.register = async (req, res, next) => {
  try {
    const user = await authService.registerUser(req.body);
    res.status(201).json({ success: true, message: 'Registration successful! Please check your email for your password.' });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await authService.loginUser(email, password);
    sendTokenResponse(user, 200, res);
  } catch (err) {
    // Custom error for invalid credentials
    res.status(401).json({ success: false, error: err.message });
  }
};

exports.unifiedLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Please provide email and password' });
    }

    // 1. Try to find Admin
    const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+password');
    if (admin) {
      const isMatch = await admin.matchPassword(password);
      if (isMatch) {
        return res.status(200).json({
          success: true,
          token: admin.getSignedJwtToken(),
          role: admin.role, // 'admin' or 'super_admin'
          name: admin.name
        });
      }
    }

    // 2. Try to find User
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (user) {
      const isMatch = await user.matchPassword(password);
      if (isMatch) {
        return res.status(200).json({
          success: true,
          token: user.getSignedJwtToken(),
          role: 'user',
          isFirstLogin: user.isFirstLogin
        });
      }
    }

    // 3. Neither matched
    return res.status(401).json({ success: false, error: 'Invalid credentials' });
  } catch (err) {
    next(err);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      data: req.user
    });
  } catch (err) {
    next(err);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await authService.changePassword(req.user.id, currentPassword, newPassword);
    sendTokenResponse(user, 200, res);
  } catch (err) {
    res.status(401).json({ success: false, error: err.message });
  }
};
