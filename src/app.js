const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { errorHandler } = require('./middleware/error.middleware');

// Routes imports
const authRoutes = require('./routes/auth.routes');
const hierarchyRoutes = require('./routes/hierarchy.routes');
const contentRoutes = require('./routes/content.routes');
const enrollmentRoutes = require('./routes/enrollment.routes');
const certificateRoutes = require('./routes/certificate.routes');
const adminRoutes = require('./routes/admin.routes');
const userRoutes = require('./routes/user.routes');
const aiRoutes = require('./routes/ai.routes');
const helperRoutes = require('./routes/helper.routes');
const noteRoutes = require('./routes/note.routes');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));

// Routes
app.use('/api/v1/auth', authRoutes); // Keep existing auth for old logic if any
app.use('/api/v1/hierarchy', hierarchyRoutes);
app.use('/api/v1/content', contentRoutes);
app.use('/api/v1/enrollments', enrollmentRoutes);
app.use('/api/v1/certificates', certificateRoutes);

// New Role-Based Event Routes
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/user', userRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/helper', helperRoutes);
app.use('/api/v1/notes', noteRoutes);
app.use('/api/v1/auth', userRoutes); // Mount for verify-email

// Base route
app.get('/', (req, res) => {
  res.status(200).json({ message: 'Welcome to the LMS API' });
});

// Handle undefined routes
app.use((req, res, next) => {
  const error = new Error(`Route ${req.originalUrl} not found`);
  error.statusCode = 404;
  next(error);
});

// Centralized error handling middleware
app.use(errorHandler);

module.exports = app;
