const mongoose = require('mongoose');
require('dotenv').config();

const Department = require('./src/models/Department');
const Category = require('./src/models/Category');
const Domain = require('./src/models/Domain');
const Course = require('./src/models/Course');
const Module = require('./src/models/Module');
const SubModule = require('./src/models/SubModule');
const Video = require('./src/models/Video');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // 1. Technical Department
    let dept = await Department.findOne({ name: 'Technical' });
    if (!dept) dept = await Department.create({ name: 'Technical', description: 'All technical courses.' });

    // 2. Categories
    let webCat = await Category.findOne({ name: 'Web Development' });
    if (!webCat) webCat = await Category.create({ departmentId: dept._id, name: 'Web Development', description: 'Web Dev' });

    let dsCat = await Category.findOne({ name: 'Data Science' });
    if (!dsCat) dsCat = await Category.create({ departmentId: dept._id, name: 'Data Science', description: 'Data Science' });

    // 3. Domains
    let htmlDomain = await Domain.findOne({ name: 'HTML & CSS' });
    if (!htmlDomain) htmlDomain = await Domain.create({ categoryId: webCat._id, name: 'HTML & CSS', description: 'HTML & CSS' });

    let jsDomain = await Domain.findOne({ name: 'JavaScript' });
    if (!jsDomain) jsDomain = await Domain.create({ categoryId: webCat._id, name: 'JavaScript', description: 'JavaScript' });

    let reactDomain = await Domain.findOne({ name: 'Frontend Frameworks' });
    if (!reactDomain) reactDomain = await Domain.create({ categoryId: webCat._id, name: 'Frontend Frameworks', description: 'React, Vue, etc.' });

    let nodeDomain = await Domain.findOne({ name: 'Backend Engineering' });
    if (!nodeDomain) nodeDomain = await Domain.create({ categoryId: webCat._id, name: 'Backend Engineering', description: 'Node.js, Python, etc.' });

    let pythonDomain = await Domain.findOne({ name: 'Python' });
    if (!pythonDomain) pythonDomain = await Domain.create({ categoryId: dsCat._id, name: 'Python', description: 'Python programming' });

    const createFullCourse = async (domainId, courseName, desc, modulesData) => {
      let course = await Course.findOne({ name: courseName });
      if (course) {
        await Module.deleteMany({ courseId: course._id });
      } else {
        course = await Course.create({
          domainId, name: courseName, description: desc, duration: '6 Weeks', instructor: 'Tech Expert', status: 'published'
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
            await Video.create({ subModuleId: subMod._id, title: vidData.title, videoUrl: vidData.url, duration: '12:00' });
          }
        }
      }
      console.log(`Seeded Course: ${courseName}`);
    };

    // Course 1: Advanced CSS
    await createFullCourse(htmlDomain._id, 'Advanced CSS & Sass', 'Master CSS Grid, Flexbox, and Sass preprocessor.', [
      { name: 'CSS Flexbox', subMods: [{ name: 'Flex Containers', videos: [{ title: 'Flex Direction', url: 'https://www.youtube.com/embed/kUMe1FH4CGY' }, { title: 'Flex Wrap', url: 'https://www.youtube.com/embed/kUMe1FH4CGY' }] }] },
      { name: 'CSS Grid', subMods: [{ name: 'Grid Layouts', videos: [{ title: 'Grid Template Columns', url: 'https://www.youtube.com/embed/jV8B24rSN5o' }] }] }
    ]);

    // Course 2: JavaScript Mastery
    await createFullCourse(jsDomain._id, 'JavaScript Mastery', 'Deep dive into modern ES6+ JavaScript, closures, and promises.', [
      { name: 'JS Fundamentals', subMods: [{ name: 'Variables & Scope', videos: [{ title: 'Let vs Const vs Var', url: 'https://www.youtube.com/embed/sjyJRL5PcSs' }] }] },
      { name: 'Asynchronous JS', subMods: [{ name: 'Promises', videos: [{ title: 'Async/Await in 10 minutes', url: 'https://www.youtube.com/embed/V_Kr9OSfDeU' }] }] }
    ]);

    // Course 3: React.js Crash Course
    await createFullCourse(reactDomain._id, 'React.js Crash Course', 'Learn React 18, Hooks, Context API, and State Management.', [
      { name: 'React Basics', subMods: [{ name: 'Components & JSX', videos: [{ title: 'What is a Component?', url: 'https://www.youtube.com/embed/bMknfKXIFA8' }, { title: 'Writing JSX', url: 'https://www.youtube.com/embed/bMknfKXIFA8' }] }] },
      { name: 'React Hooks', subMods: [{ name: 'useState & useEffect', videos: [{ title: 'Mastering useState', url: 'https://www.youtube.com/embed/O6P86uwfdR0' }] }] }
    ]);

    // Course 4: Node.js Backend Engineering
    await createFullCourse(nodeDomain._id, 'Node.js Backend Engineering', 'Build fast, scalable REST APIs with Node, Express, and MongoDB.', [
      { name: 'Express Basics', subMods: [{ name: 'Routing', videos: [{ title: 'Creating Express Server', url: 'https://www.youtube.com/embed/L72fhGm1tfE' }] }] },
      { name: 'Database', subMods: [{ name: 'MongoDB', videos: [{ title: 'Mongoose Models', url: 'https://www.youtube.com/embed/DZBGEVgL2eE' }] }] }
    ]);

    // Course 5: Python Data Science
    await createFullCourse(pythonDomain._id, 'Python Data Science', 'Data analysis, visualization, and machine learning with Python.', [
      { name: 'Pandas & NumPy', subMods: [{ name: 'DataFrames', videos: [{ title: 'Intro to Pandas', url: 'https://www.youtube.com/embed/vmEHCJofslg' }] }] },
      { name: 'Matplotlib', subMods: [{ name: 'Data Visualization', videos: [{ title: 'Plotting Charts', url: 'https://www.youtube.com/embed/DAQNHzOcO5A' }] }] }
    ]);

    console.log('Successfully seeded 5 new courses!');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedData();
