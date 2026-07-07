const Department = require('../models/Department');
const Category = require('../models/Category');
const Domain = require('../models/Domain');


// --- Department Services ---
exports.createDepartment = async (data) => await Department.create(data);
exports.getDepartments = async () => await Department.find().populate('categories');
exports.getDepartmentById = async (id) => await Department.findById(id).populate('categories');
exports.updateDepartment = async (id, data) => await Department.findByIdAndUpdate(id, data, { new: true, runValidators: true });
exports.deleteDepartment = async (id) => {
  const department = await Department.findById(id);
  if (department) await department.remove();
  return department;
};

// --- Category Services ---
exports.createCategory = async (data) => await Category.create(data);
exports.getCategories = async (filter = {}) => await Category.find(filter).populate('domains');
exports.getCategoryById = async (id) => await Category.findById(id).populate('domains');
exports.updateCategory = async (id, data) => await Category.findByIdAndUpdate(id, data, { new: true, runValidators: true });
exports.deleteCategory = async (id) => {
  const category = await Category.findById(id);
  if (category) await category.remove();
  return category;
};

// --- Domain Services ---
exports.createDomain = async (data) => await Domain.create(data);
exports.getDomains = async (filter = {}) => await Domain.find(filter).populate('courses');
exports.getDomainById = async (id) => await Domain.findById(id).populate('courses');
exports.updateDomain = async (id, data) => await Domain.findByIdAndUpdate(id, data, { new: true, runValidators: true });
exports.deleteDomain = async (id) => {
  const domain = await Domain.findById(id);
  if (domain) await domain.remove();
  return domain;
};
