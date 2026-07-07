const mongoose = require('mongoose');
require('dotenv').config();

const Course = require('./src/models/Course');
const Module = require('./src/models/Module');
const Assignment = require('./src/models/Assignment');
const FinalAssignment = require('./src/models/FinalAssignment');

const seedAssignments = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Seed Final Assignments for all courses
    const courses = await Course.find();
    for (const course of courses) {
      const existingFA = await FinalAssignment.findOne({ courseId: course._id });
      if (!existingFA) {
        await FinalAssignment.create({
          courseId: course._id,
          title: `Final Capstone Project: ${course.name}`,
          description: `Complete the final capstone project to demonstrate your mastery of ${course.name}. Ensure you follow all guidelines and submit before the deadline.`,
          maxMarks: 100
        });
        console.log(`Added FinalAssignment to Course: ${course.name}`);
      }
    }

    // Seed Assignments for all modules
    const modules = await Module.find();
    for (const mod of modules) {
      const existingAssign = await Assignment.findOne({ moduleId: mod._id });
      if (!existingAssign) {
        await Assignment.create({
          moduleId: mod._id,
          title: `Module Quiz & Exercise: ${mod.name}`,
          description: `Complete the interactive exercise and short quiz for the ${mod.name} module.`,
          maxMarks: 50
        });
        console.log(`Added Assignment to Module: ${mod.name}`);
      }
    }

    console.log('Successfully seeded Assignments and Final Assignments!');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedAssignments();
