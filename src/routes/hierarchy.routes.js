const express = require('express');
const {
  createDepartment, getDepartments, getDepartment, updateDepartment, deleteDepartment,
  createCategory, getCategories, getCategory, updateCategory, deleteCategory,
  createDomain, getDomains, getDomain, updateDomain, deleteDomain
} = require('../controllers/hierarchy.controller');
const { departmentValidation, categoryValidation, domainValidation } = require('../validations/hierarchy.validation');
const { validateRequest } = require('../middleware/validate.middleware');
const { protect, authorize, restrictAdminWrite } = require('../middleware/auth.middleware');

const router = express.Router();

// Publicly accessible via employees, but creation/updating is admin only
// If employees also need to be logged in, we apply protect to all.
router.use(protect);
router.use(restrictAdminWrite);

// --- Department Routes ---
router.route('/departments')
  .get(getDepartments)
  .post(authorize('admin'), departmentValidation, validateRequest, createDepartment);

router.route('/departments/:id')
  .get(getDepartment)
  .put(authorize('admin'), updateDepartment)
  .delete(authorize('admin'), deleteDepartment);

// --- Category Routes ---
router.route('/categories')
  .get(getCategories)
  .post(authorize('admin'), categoryValidation, validateRequest, createCategory);

router.route('/categories/:id')
  .get(getCategory)
  .put(authorize('admin'), updateCategory)
  .delete(authorize('admin'), deleteCategory);

// --- Domain Routes ---
router.route('/domains')
  .get(getDomains)
  .post(authorize('admin'), domainValidation, validateRequest, createDomain);

router.route('/domains/:id')
  .get(getDomain)
  .put(authorize('admin'), updateDomain)
  .delete(authorize('admin'), deleteDomain);

module.exports = router;
