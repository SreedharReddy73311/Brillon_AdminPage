const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Admin = require('../models/Admin');

// Protect routes
exports.protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    // Set token from Bearer token in header
    token = req.headers.authorization.split(' ')[1];
  }

  // Make sure token exists
  if (!token) {
    return res.status(401).json({ success: false, error: 'Not authorized to access this route' });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check role from token and fetch from corresponding collection
    if (decoded.role === 'admin' || decoded.role === 'super_admin') {
      req.user = await Admin.findById(decoded.id);
    } else {
      req.user = await User.findById(decoded.id);
    }

    if (!req.user) {
       return res.status(401).json({ success: false, error: 'User not found for this token' });
    }

    next();
  } catch (err) {
    return res.status(401).json({ success: false, error: 'Not authorized to access this route' });
  }
};

// Grant access to specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    // If 'admin' is authorized, 'super_admin' should also be authorized
    const allowedRoles = [...roles];
    if (allowedRoles.includes('admin') && !allowedRoles.includes('super_admin')) {
      allowedRoles.push('super_admin');
    }

    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        error: `User role ${req.user ? req.user.role : 'Unknown'} is not authorized to access this route` 
      });
    }
    next();
  };
};

// Restrict regular admin from making write operations (POST, PUT, DELETE) except for specific endpoints
exports.restrictAdminWrite = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    const isCreateUser = req.method === 'POST' && (req.originalUrl.endsWith('/create-user') || req.originalUrl.endsWith('/users'));
    const isEventAction = req.originalUrl.includes('/events') || req.originalUrl.includes('/registrations');
    const isReadRequest = req.method === 'GET';
    
    if (!isReadRequest && !isCreateUser && !isEventAction) {
      return res.status(403).json({
        success: false,
        error: `Regular admins are not authorized to perform write operations on this resource`
      });
    }
  }
  next();
};

