const express = require('express');
const {
  loginAdmin,
  createAdmin,
  createUser,
  getUsers,
  updateUser,
  deleteUser,
  getUserEvents,
  getRegistrations,
  updateRegistration,
  deleteRegistration,
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent
} = require('../controllers/admin.controller');
const { protect, authorize, restrictAdminWrite } = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/login', loginAdmin);

// Protect all routes below
router.use(protect);

// Create admin route (super_admin only)
router.post('/create-admin', authorize('super_admin'), createAdmin);

// Protect the rest of administrative routes below
router.use(authorize('admin'));
router.use(restrictAdminWrite);

router.post('/create-user', createUser);
router.get('/users', getUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/users/:id/events', getUserEvents);
router.get('/registrations', getRegistrations);
router.put('/registrations/:id', updateRegistration);
router.delete('/registrations/:id', deleteRegistration);

router.get('/events', getEvents);
router.post('/events', createEvent);
router.put('/events/:id', updateEvent);
router.delete('/events/:id', deleteEvent);

module.exports = router;
