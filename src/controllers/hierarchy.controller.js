const hierarchyService = require('../services/hierarchy.service');

// --- Department Controllers ---
exports.createDepartment = async (req, res, next) => {
  try {
    const department = await hierarchyService.createDepartment(req.body);
    res.status(201).json({ success: true, data: department });
  } catch (err) { next(err); }
};

exports.getDepartments = async (req, res, next) => {
  try {
    const departments = await hierarchyService.getDepartments();
    res.status(200).json({ success: true, count: departments.length, data: departments });
  } catch (err) { next(err); }
};

exports.getDepartment = async (req, res, next) => {
  try {
    const department = await hierarchyService.getDepartmentById(req.params.id);
    if (!department) return res.status(404).json({ success: false, error: 'Department not found' });
    res.status(200).json({ success: true, data: department });
  } catch (err) { next(err); }
};

exports.updateDepartment = async (req, res, next) => {
  try {
    const department = await hierarchyService.updateDepartment(req.params.id, req.body);
    if (!department) return res.status(404).json({ success: false, error: 'Department not found' });
    res.status(200).json({ success: true, data: department });
  } catch (err) { next(err); }
};

exports.deleteDepartment = async (req, res, next) => {
  try {
    const department = await hierarchyService.deleteDepartment(req.params.id);
    if (!department) return res.status(404).json({ success: false, error: 'Department not found' });
    res.status(200).json({ success: true, data: {} });
  } catch (err) { next(err); }
};

// --- Category Controllers ---
exports.createCategory = async (req, res, next) => {
  try {
    const category = await hierarchyService.createCategory(req.body);
    res.status(201).json({ success: true, data: category });
  } catch (err) { next(err); }
};

exports.getCategories = async (req, res, next) => {
  try {
    let filter = {};
    if (req.query.departmentId) filter.departmentId = req.query.departmentId;
    const categories = await hierarchyService.getCategories(filter);
    res.status(200).json({ success: true, count: categories.length, data: categories });
  } catch (err) { next(err); }
};

exports.getCategory = async (req, res, next) => {
  try {
    const category = await hierarchyService.getCategoryById(req.params.id);
    if (!category) return res.status(404).json({ success: false, error: 'Category not found' });
    res.status(200).json({ success: true, data: category });
  } catch (err) { next(err); }
};

exports.updateCategory = async (req, res, next) => {
  try {
    const category = await hierarchyService.updateCategory(req.params.id, req.body);
    if (!category) return res.status(404).json({ success: false, error: 'Category not found' });
    res.status(200).json({ success: true, data: category });
  } catch (err) { next(err); }
};

exports.deleteCategory = async (req, res, next) => {
  try {
    const category = await hierarchyService.deleteCategory(req.params.id);
    if (!category) return res.status(404).json({ success: false, error: 'Category not found' });
    res.status(200).json({ success: true, data: {} });
  } catch (err) { next(err); }
};

// --- Domain Controllers ---
exports.createDomain = async (req, res, next) => {
  try {
    // Optionally verify category exists
    const domain = await hierarchyService.createDomain(req.body);
    res.status(201).json({ success: true, data: domain });
  } catch (err) { next(err); }
};

exports.getDomains = async (req, res, next) => {
  try {
    let filter = {};
    if (req.query.categoryId) filter.categoryId = req.query.categoryId;
    const domains = await hierarchyService.getDomains(filter);
    res.status(200).json({ success: true, count: domains.length, data: domains });
  } catch (err) { next(err); }
};

exports.getDomain = async (req, res, next) => {
  try {
    const domain = await hierarchyService.getDomainById(req.params.id);
    if (!domain) return res.status(404).json({ success: false, error: 'Domain not found' });
    res.status(200).json({ success: true, data: domain });
  } catch (err) { next(err); }
};

exports.updateDomain = async (req, res, next) => {
  try {
    const domain = await hierarchyService.updateDomain(req.params.id, req.body);
    if (!domain) return res.status(404).json({ success: false, error: 'Domain not found' });
    res.status(200).json({ success: true, data: domain });
  } catch (err) { next(err); }
};

exports.deleteDomain = async (req, res, next) => {
  try {
    const domain = await hierarchyService.deleteDomain(req.params.id);
    if (!domain) return res.status(404).json({ success: false, error: 'Domain not found' });
    res.status(200).json({ success: true, data: {} });
  } catch (err) { next(err); }
};

// END
