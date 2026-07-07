const User = require('../models/User');
const crypto = require('crypto');
const { sendCredentialsEmail } = require('../services/emailService');

exports.registerUser = async (userData) => {
  const { name, email, registerNumber, role } = userData;
  const tempPassword = crypto.randomBytes(4).toString('hex'); // Generate an 8-character password

  // Create user
  const user = await User.create({ name, email, registerNumber, password: tempPassword, role });

  // Generate verification token (if needed by your email service logic)
  const verificationToken = user.getVerificationToken();
  await user.save({ validateBeforeSave: false });

  try {
    await sendCredentialsEmail(email, name, tempPassword, verificationToken);
  } catch (err) {
    console.error('Error sending credentials email:', err);
  }

  return user;
};

exports.loginUser = async (rawEmail, password) => {
  const email = rawEmail.toLowerCase();
  // Check for user
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new Error('Invalid credentials');
  }

  // Check if password matches
  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    throw new Error('Invalid credentials');
  }

  return user;
};

exports.changePassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId).select('+password');
  
  if (!(await user.matchPassword(currentPassword))) {
    throw new Error('Password incorrect');
  }

  user.password = newPassword;
  await user.save();
  return user;
};
