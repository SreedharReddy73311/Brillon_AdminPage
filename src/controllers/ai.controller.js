const { generateCourseContent } = require('../services/ai.service');
const Course = require('../models/Course');
const Module = require('../models/Module');
const SubModule = require('../models/SubModule');
const Video = require('../models/Video');
const Assignment = require('../models/Assignment');
const FinalAssignment = require('../models/FinalAssignment');

exports.generateAndSaveCourse = async (req, res) => {
  try {
    const { courseName, domainId } = req.body;

    if (!courseName || !domainId) {
      return res.status(400).json({ error: 'Please provide both courseName and domainId' });
    }

    // 1. Generate JSON from AI
    const generatedData = await generateCourseContent(courseName);

    // 2. Create the Course
    const course = await Course.create({
      domainId,
      name: generatedData.course_title,
      description: generatedData.description,
      duration: generatedData.duration || '4 Weeks',
      instructor: 'AI Assistant', // Default instructor for AI generated
      totalModules: generatedData.modules ? generatedData.modules.length : 0,
      status: 'draft' // Keep as draft initially
    });

    // Asynchronously broadcast email to all users for the AI-generated course
    const { sendNewCourseEmailNotification } = require('../services/emailService');
    sendNewCourseEmailNotification(course).catch(err => 
      console.error('Failed to send AI course release email:', err.message)
    );

    // 3. Process Modules
    if (generatedData.modules && Array.isArray(generatedData.modules)) {
      for (let i = 0; i < generatedData.modules.length; i++) {
        const modData = generatedData.modules[i];
        
        const newModule = await Module.create({
          courseId: course._id,
          name: modData.module_title,
          order: i + 1,
          notes: modData.notes || ''
        });

        // Process SubModules
        if (modData.submodules && Array.isArray(modData.submodules)) {
          for (let j = 0; j < modData.submodules.length; j++) {
            const subModData = modData.submodules[j];

            const newSubModule = await SubModule.create({
              moduleId: newModule._id,
              name: subModData.title,
              content: subModData.content || '',
              order: j + 1
            });

            // Process Videos
            if (subModData.videos && Array.isArray(subModData.videos)) {
              for (let k = 0; k < subModData.videos.length; k++) {
                const videoData = subModData.videos[k];
                await Video.create({
                  subModuleId: newSubModule._id,
                  title: videoData.title,
                  description: videoData.description,
                  videoUrl: videoData.youtube_embed_url || 'https://www.youtube.com/embed/dQw4w9WgXcQ',
                  duration: videoData.duration || '10:00',
                  order: k + 1
                });
              }
            }
          }
        }

        // Process Assignments
        if (modData.assignments && Array.isArray(modData.assignments)) {
          for (let a = 0; a < modData.assignments.length; a++) {
            const assignData = modData.assignments[a];
            const questions = assignData.questions || assignData.objective_questions || (assignData.assignment && assignData.assignment.questions) || [];
            await Assignment.create({
              moduleId: newModule._id,
              title: assignData.title,
              description: `Type: ${assignData.type || 'Objective'} | Difficulty: ${assignData.difficulty} | Expected Outcome: ${assignData.expected_outcome}`,
              maxMarks: 100,
              questions: questions
            });
          }
        }
      }
    }

    // 4. Process Final Assessment
    if (generatedData.final_assessment) {
      let finalDescription = '';
      const fa = generatedData.final_assessment;
      if (fa.final_exam) {
        finalDescription += `Final Exam Info: ${JSON.stringify(fa.final_exam)}\n`;
      }
      if (fa.capstone_project) {
        finalDescription += `Capstone Project: ${JSON.stringify(fa.capstone_project)}\n`;
      }

      const finalQuestions = fa.questions || (fa.final_exam && fa.final_exam.questions) || [];

      await FinalAssignment.create({
        courseId: course._id,
        title: fa.title || 'Final Course Assessment',
        description: fa.description || finalDescription || 'Comprehensive final assessment.',
        maxMarks: 100,
        questions: finalQuestions,
        interviewQuestion: fa.interview_question?.question || '',
        idealAnswer: fa.interview_question?.ideal_answer || ''
      });
    }

    res.status(201).json({
      success: true,
      message: 'Course successfully generated and saved by AI!',
      data: course
    });

  } catch (err) {
    console.error('Error in generateAndSaveCourse:', err);
    res.status(500).json({ error: err.message || 'Failed to generate course' });
  }
};
