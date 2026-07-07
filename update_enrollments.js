const mongoose = require('mongoose');
require('dotenv').config();

const Enrollment = require('./src/models/Enrollment');
const Course = require('./src/models/Course');
const Domain = require('./src/models/Domain');
const Category = require('./src/models/Category');

const updateExistingEnrollments = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const enrollments = await Enrollment.find({});
    for (const enr of enrollments) {
      if (!enr.departmentId) {
        const course = await Course.findById(enr.courseId);
        if (course) {
          const domain = await Domain.findById(course.domainId);
          const category = await Category.findById(domain ? domain.categoryId : null);
          
          enr.domainId = course.domainId;
          enr.categoryId = domain ? domain.categoryId : null;
          enr.departmentId = category ? category.departmentId : null;
        }
      }
      // Set initial noOfModulesCompleted
      enr.noOfModulesCompleted = enr.completedModules.length;
      await enr.save();
    }
    console.log('Updated existing enrollments successfully');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

updateExistingEnrollments();
