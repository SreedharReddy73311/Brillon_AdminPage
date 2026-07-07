const mongoose = require('mongoose');
require('dotenv').config();

const Department = require('./src/models/Department');
const Category = require('./src/models/Category');
const Domain = require('./src/models/Domain');
const Course = require('./src/models/Course');
const Module = require('./src/models/Module');
const SubModule = require('./src/models/SubModule');
const Video = require('./src/models/Video');

const seedHTMLCourse = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // 1. Create or Find Department
    let dept = await Department.findOne({ name: 'Technical' });
    if (!dept) {
      dept = await Department.create({ name: 'Technical', description: 'All technical and engineering related courses.' });
    }

    // 2. Create or Find Category
    let category = await Category.findOne({ name: 'Web Development' });
    if (!category) {
      category = await Category.create({ departmentId: dept._id, name: 'Web Development', description: 'Web application and site development.' });
    }

    // 3. Create or Find Domain
    let domain = await Domain.findOne({ name: 'HTML & CSS' });
    if (!domain) {
      domain = await Domain.create({ categoryId: category._id, name: 'HTML & CSS', description: 'The structure and styling of the web.' });
    }

    // 4. Create or Find Course
    let course = await Course.findOne({ name: 'HTML Complete Tutorial' });
    if (course) {
      console.log('Course already exists! Deleting old modules to re-seed...');
      await Module.deleteMany({ courseId: course._id });
    } else {
      course = await Course.create({
        domainId: domain._id,
        name: 'HTML Complete Tutorial',
        description: 'Learn HTML from scratch to advanced. This course covers everything from basic tags to forms, graphics, and APIs.',
        duration: '4 Weeks',
        instructor: 'Web Master',
        status: 'published'
      });
    }

    // --- MODULE 1: HTML Basics ---
    const mod1 = await Module.create({ courseId: course._id, name: 'HTML Basic', order: 1 });
    
    // SubModule 1.1: Introduction
    const subMod1_1 = await SubModule.create({ moduleId: mod1._id, name: 'HTML Introduction', order: 1 });
    await Video.create({ subModuleId: subMod1_1._id, title: 'What is HTML?', videoUrl: 'https://www.youtube.com/embed/pQN-pnXPaVg', duration: '10:00' });
    await Video.create({ subModuleId: subMod1_1._id, title: 'Setting up your Editor', videoUrl: 'https://www.youtube.com/embed/O7sbE1sEumY', duration: '15:30' });

    // SubModule 1.2: Elements
    const subMod1_2 = await SubModule.create({ moduleId: mod1._id, name: 'HTML Elements', order: 2 });
    await Video.create({ subModuleId: subMod1_2._id, title: 'Headings and Paragraphs', videoUrl: 'https://www.youtube.com/embed/kUMe1FH4CGY', duration: '12:45' });
    await Video.create({ subModuleId: subMod1_2._id, title: 'Attributes and Links', videoUrl: 'https://www.youtube.com/embed/kUMe1FH4CGY', duration: '08:20' });

    // --- MODULE 2: HTML Forms ---
    const mod2 = await Module.create({ courseId: course._id, name: 'HTML Forms', order: 2 });
    
    // SubModule 2.1: Basic Forms
    const subMod2_1 = await SubModule.create({ moduleId: mod2._id, name: 'Form Elements', order: 1 });
    await Video.create({ subModuleId: subMod2_1._id, title: 'Creating a Basic Form', videoUrl: 'https://www.youtube.com/embed/fNcJuPIZ2EQ', duration: '14:10' });
    await Video.create({ subModuleId: subMod2_1._id, title: 'Input Types', videoUrl: 'https://www.youtube.com/embed/fNcJuPIZ2EQ', duration: '09:50' });

    // --- MODULE 3: Advanced HTML ---
    const mod3 = await Module.create({ courseId: course._id, name: 'HTML Graphics & Media', order: 3 });
    
    // SubModule 3.1: Media
    const subMod3_1 = await SubModule.create({ moduleId: mod3._id, name: 'HTML Media', order: 1 });
    await Video.create({ subModuleId: subMod3_1._id, title: 'Audio and Video Tags', videoUrl: 'https://www.youtube.com/embed/8tPNiR2r358', duration: '11:20' });

    console.log('HTML Course successfully seeded!');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding data:', err);
    process.exit(1);
  }
};

seedHTMLCourse();
