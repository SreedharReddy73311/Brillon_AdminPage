const mongoose = require('mongoose');
require('dotenv').config();

const Department = require('./src/models/Department');
const Category = require('./src/models/Category');
const Domain = require('./src/models/Domain');
const Course = require('./src/models/Course');
const Module = require('./src/models/Module');
const SubModule = require('./src/models/SubModule');
const Video = require('./src/models/Video');

const seedNonTechData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // 1. Non-Technical Department
    let dept = await Department.findOne({ name: 'Non-Technical' });
    if (!dept) dept = await Department.create({ name: 'Non-Technical', description: 'Business, Design, and Soft Skills.' });

    // 2. Categories
    let busCat = await Category.findOne({ name: 'Business & Management' });
    if (!busCat) busCat = await Category.create({ departmentId: dept._id, name: 'Business & Management', description: 'Management courses.' });

    let desCat = await Category.findOne({ name: 'Design' });
    if (!desCat) desCat = await Category.create({ departmentId: dept._id, name: 'Design', description: 'Creative Design' });

    let pdCat = await Category.findOne({ name: 'Personal Development' });
    if (!pdCat) pdCat = await Category.create({ departmentId: dept._id, name: 'Personal Development', description: 'Soft skills' });

    // 3. Domains
    let leadDomain = await Domain.findOne({ name: 'Leadership' });
    if (!leadDomain) leadDomain = await Domain.create({ categoryId: busCat._id, name: 'Leadership', description: 'Team Leadership' });

    let pmDomain = await Domain.findOne({ name: 'Project Management' });
    if (!pmDomain) pmDomain = await Domain.create({ categoryId: busCat._id, name: 'Project Management', description: 'Agile & Scrum' });

    let gdDomain = await Domain.findOne({ name: 'Graphic Design' });
    if (!gdDomain) gdDomain = await Domain.create({ categoryId: desCat._id, name: 'Graphic Design', description: 'Photoshop, Illustrator' });

    let uiuxDomain = await Domain.findOne({ name: 'UI/UX' });
    if (!uiuxDomain) uiuxDomain = await Domain.create({ categoryId: desCat._id, name: 'UI/UX', description: 'Figma, UX Research' });

    let commDomain = await Domain.findOne({ name: 'Communication' });
    if (!commDomain) commDomain = await Domain.create({ categoryId: pdCat._id, name: 'Communication', description: 'Speaking & Writing' });

    const createFullCourse = async (domainId, courseName, desc, modulesData) => {
      let course = await Course.findOne({ name: courseName });
      if (course) {
        await Module.deleteMany({ courseId: course._id });
      } else {
        course = await Course.create({
          domainId, name: courseName, description: desc, duration: '4 Weeks', instructor: 'Industry Expert', status: 'published'
        });
      }

      for (let i = 0; i < modulesData.length; i++) {
        const modData = modulesData[i];
        const mod = await Module.create({ courseId: course._id, name: modData.name, order: i + 1 });
        
        for (let j = 0; j < modData.subMods.length; j++) {
          const subData = modData.subMods[j];
          const subMod = await SubModule.create({ moduleId: mod._id, name: subData.name, order: j + 1 });
          
          for (let k = 0; k < subData.videos.length; k++) {
            const vidData = subData.videos[k];
            await Video.create({ subModuleId: subMod._id, title: vidData.title, videoUrl: vidData.url, duration: '15:00' });
          }
        }
      }
      console.log(`Seeded Course: ${courseName}`);
    };

    // Course 1: Leadership
    await createFullCourse(leadDomain._id, 'Effective Leadership Skills', 'Learn how to inspire and lead teams to success.', [
      { name: 'Leadership Foundations', subMods: [{ name: 'What makes a leader?', videos: [{ title: 'Leadership Styles', url: 'https://www.youtube.com/embed/zQzX3y_qLpM' }] }] },
      { name: 'Team Management', subMods: [{ name: 'Conflict Resolution', videos: [{ title: 'Handling Disputes', url: 'https://www.youtube.com/embed/KY5TWVz5Z9w' }] }] }
    ]);

    // Course 2: Agile PM
    await createFullCourse(pmDomain._id, 'Agile Project Management', 'Master Scrum, Kanban, and modern PM techniques.', [
      { name: 'Agile Basics', subMods: [{ name: 'Intro to Agile', videos: [{ title: 'Agile vs Waterfall', url: 'https://www.youtube.com/embed/Z9QbYZh1YXY' }] }] },
      { name: 'Scrum Framework', subMods: [{ name: 'Sprints & Roles', videos: [{ title: 'The Scrum Master', url: 'https://www.youtube.com/embed/9TycLR0TqFA' }] }] }
    ]);

    // Course 3: Graphic Design
    await createFullCourse(gdDomain._id, 'Photoshop Masterclass', 'Design stunning graphics and manipulate photos like a pro.', [
      { name: 'Photoshop Basics', subMods: [{ name: 'The Interface', videos: [{ title: 'Workspace Setup', url: 'https://www.youtube.com/embed/IyR_uYsRdPs' }] }] },
      { name: 'Layer Masking', subMods: [{ name: 'Advanced Masks', videos: [{ title: 'Masking Techniques', url: 'https://www.youtube.com/embed/S_B17E_vBtc' }] }] }
    ]);

    // Course 4: UI/UX Design
    await createFullCourse(uiuxDomain._id, 'UI/UX Design for Beginners', 'Learn Figma, wireframing, and user-centric design principles.', [
      { name: 'UX Fundamentals', subMods: [{ name: 'User Research', videos: [{ title: 'Creating Personas', url: 'https://www.youtube.com/embed/1mjdXoEitqU' }] }] },
      { name: 'UI with Figma', subMods: [{ name: 'Wireframing', videos: [{ title: 'Figma Basics', url: 'https://www.youtube.com/embed/c9Wg6Cb_YlU' }] }] }
    ]);

    // Course 5: Communication
    await createFullCourse(commDomain._id, 'Public Speaking 101', 'Overcome stage fright and deliver compelling presentations.', [
      { name: 'Preparation', subMods: [{ name: 'Structuring a Speech', videos: [{ title: 'The Hook', url: 'https://www.youtube.com/embed/i0a61wFaF8A' }] }] },
      { name: 'Delivery', subMods: [{ name: 'Body Language', videos: [{ title: 'Using Your Hands', url: 'https://www.youtube.com/embed/c2yZz5Rk4A8' }] }] }
    ]);

    console.log('Successfully seeded 5 NON-TECHNICAL courses!');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedNonTechData();
