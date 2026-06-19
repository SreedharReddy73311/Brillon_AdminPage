import React, { useState, useEffect } from 'react';
import AdminCourseDataStore from './AdminCourseDataStore';

import CourseForm from './CourseForm';
import ModuleForm from './ModuleForm';
import SubModuleForm from './SubModuleForm';      
import SubSubModuleForm from './SubSubModuleForm';  
import VideoForm from './VideoForm';
import AssignmentForm from './AssignmentForm';
import CourseEnrollmentModal from './CourseEnrollmentModal';
import HierarchyEnrollmentModal from './HierarchyEnrollmentModal';

import styles from './AdminCourses.module.css';

export default function AdminCourses({ token, onLogTrigger, theme }) {
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [selectedCatId, setSelectedCatId] = useState('');
  const [selectedDomId, setSelectedDomId] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedModuleId, setSelectedModuleId] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState('');
  const [hideDeeperForms, setHideDeeperForms] = useState(false);
  const [activeStep, setActiveStep] = useState(1);

  // Course enrollment tracking states
  const [showEnrollmentModal, setShowEnrollmentModal] = useState(false);
  const [enrolledCount, setEnrolledCount] = useState(0);

  // Gemini AI Generation States
  const [geminiKey, setGeminiKey] = useState(() => localStorage.getItem('brillon_gemini_api_key') || '');
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [generationLogs, setGenerationLogs] = useState([]);
  const [numModulesToGenerate, setNumModulesToGenerate] = useState(2);
  const [selectedModel, setSelectedModel] = useState('gemini-2.5-flash');
  const [useBackendProxy, setUseBackendProxy] = useState(() => {
    const saved = localStorage.getItem('brillon_use_backend_proxy');
    return saved === null ? true : saved === 'true';
  });
  const [proxyUrl, setProxyUrl] = useState(() => {
    return localStorage.getItem('brillon_backend_proxy_url') || 'http://localhost:5000';
  });

  const [counts, setCounts] = useState({ departments: 0, categories: 0, domains: 0, tracks: 0 });
  const [activeMetricView, setActiveMetricView] = useState('departments'); 
  const [treeListData, setTreeListData] = useState([]);
  const [loadingMetrics, setLoadingMetrics] = useState(false);

  const [departmentsList, setDepartmentsList] = useState([]);
  const [categoriesList, setCategoriesList] = useState([]);
  const [domainsList, setDomainsList] = useState([]);
  const [tracksList, setTracksList] = useState([]);

  const [editingItem, setEditingItem] = useState(null);
  const [editNameValue, setEditNameValue] = useState('');
  const [selectedDetailsItem, setSelectedDetailsItem] = useState(null);

  useEffect(() => {
    if (!selectedCourseId || !token) {
      setEnrolledCount(0);
      return;
    }
    let active = true;
    const fetchCount = async () => {
      try {
        const headers = { 'Authorization': `Bearer ${token}` };
        const response = await fetch(`https://brillon-tasks-1.onrender.com/api/v1/enrollments/course/${selectedCourseId}`, { headers });
        if (response.ok && active) {
          const resData = await response.json();
          const list = Array.isArray(resData) ? resData : (resData.data || resData.enrollments || []);
          setEnrolledCount(list.length);
        }
      } catch (e) {
        console.error("Failed to query enrollment count:", e);
      }
    };
    fetchCount();
    return () => {
      active = false;
    };
  }, [selectedCourseId, token]);

  const themeClass = theme === 'dark' ? styles.darkTheme : styles.lightTheme;

  const fetchDashboardMetricsAndTree = async () => {
    setLoadingMetrics(true);
    try {
      const fetchOptions = { headers: { 'Authorization': `Bearer ${token}` } };

      let deps = [];
      try {
        const rDeps = await fetch('https://brillon-tasks-1.onrender.com/api/v1/hierarchy/departments', fetchOptions);
        if (rDeps.ok) {
          const depsData = await rDeps.json();
          deps = Array.isArray(depsData) ? depsData : depsData.departments || depsData.data || [];
        } else {
          console.warn(`Departments fetch returned status: ${rDeps.status}`);
        }
      } catch (e) {
        console.error("Failed fetching departments:", e);
      }

      let cats = [];
      try {
        const rCats = await fetch('https://brillon-tasks-1.onrender.com/api/v1/hierarchy/categories', fetchOptions);
        if (rCats.ok) {
          const catsData = await rCats.json();
          cats = Array.isArray(catsData) ? catsData : catsData.categories || catsData.data || [];
        } else {
          console.warn(`Categories fetch returned status: ${rCats.status}`);
        }
      } catch (e) {
        console.error("Failed fetching categories:", e);
      }

      let doms = [];
      try {
        const rDoms = await fetch('https://brillon-tasks-1.onrender.com/api/v1/hierarchy/domains', fetchOptions);
        if (rDoms.ok) {
          const domsData = await rDoms.json();
          doms = Array.isArray(domsData) ? domsData : domsData.domains || domsData.data || [];
        } else {
          console.warn(`Domains fetch returned status: ${rDoms.status}`);
        }
      } catch (e) {
        console.error("Failed fetching domains:", e);
      }

      let tracks = [];
      // NOTE: The deployed Render backend does not currently implement the GET /hierarchy/tracks route 
      // (it returns 404 Route Not Found). We initialize tracks as a clean empty array directly to 
      // prevent browser console GET 404 errors.
      tracks = [];

      setCounts({
        departments: deps.length,
        categories: cats.length,
        domains: doms.length,
        tracks: tracks.length
      });

      setDepartmentsList(deps);
      setCategoriesList(cats);
      setDomainsList(doms);
      setTracksList(tracks);

      if (activeMetricView === 'departments') setTreeListData(deps);
      if (activeMetricView === 'categories') setTreeListData(cats);
      if (activeMetricView === 'domains') setTreeListData(doms);
      if (activeMetricView === 'tracks') setTreeListData(tracks);

    } catch (err) {
      console.error("Failed compiling dashboard statistics cards summary:", err);
    } finally {
      setLoadingMetrics(false);
    }
  };

  useEffect(() => {
    fetchDashboardMetricsAndTree();
  }, [activeMetricView]);

  // CRUD handlers moved inside the render callback to have access to local fetchCourses state

  return (
    <AdminCourseDataStore token={token}>
      {({
        courses, modules, subModules, videos, assignments,
        fetchCourses, fetchModules, fetchSubModules, fetchVideosAndAssignments,
        createCourse, createModule, createSubModule, createVideo, createAssignment,
        createDepartment, createCategory, createDomain, createTrack
      }) => {

        useEffect(() => {
          fetchCourses(); 
        }, [fetchCourses]);

        useEffect(() => {
          if (activeMetricView === 'courses') {
            setTreeListData(courses);
          }
        }, [activeMetricView, courses]);

        const handleUpdateItemSubmit = async (e) => {
          e.preventDefault();
          if (!editingItem) return;

          try {
            const isCourse = activeMetricView === 'courses';
            const url = isCourse 
              ? `https://brillon-tasks-1.onrender.com/api/v1/content/courses/${editingItem._id || editingItem.id}`
              : `https://brillon-tasks-1.onrender.com/api/v1/hierarchy/${activeMetricView}/${editingItem._id || editingItem.id}`;
            
            const body = isCourse
              ? {
                  name: editNameValue,
                  description: editingItem.description || 'Administrative training modules.',
                  duration: editingItem.duration || '6 Weeks',
                  instructor: editingItem.instructor || 'LMS Instructors Staff',
                  status: editingItem.status || 'published'
                }
              : { name: editNameValue };

            const response = await fetch(url, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify(body)
            });

            if (response.ok) {
              alert('✏️ Record updated successfully!');
              setEditingItem(null);
              fetchDashboardMetricsAndTree();
              if (isCourse && fetchCourses) {
                fetchCourses();
              }
            } else {
              alert('✕ Update rejected: check endpoint validation constraints.');
            }
          } catch (err) {
            console.error(err);
            alert('✕ Network failure during update operation.');
          }
        };

        const handleDeleteItemClick = async (itemId, itemName) => {
          if (window.confirm(`Are you sure you want to permanently erase "${itemName}" from ${activeMetricView}?`)) {
            try {
              const isCourse = activeMetricView === 'courses';
              const url = isCourse
                ? `https://brillon-tasks-1.onrender.com/api/v1/content/courses/${itemId}`
                : `https://brillon-tasks-1.onrender.com/api/v1/hierarchy/${activeMetricView}/${itemId}`;

              const response = await fetch(url, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
              });

              if (response.ok) {
                alert('🗑️ Record completely dropped from collection views.');
                fetchDashboardMetricsAndTree();
                if (isCourse && fetchCourses) {
                  fetchCourses();
                }
              } else {
                alert('✕ Deletion Error: Server rejected operation request.');
              }
            } catch (err) {
              console.error(err);
              alert('✕ Network failure during deletion sequence.');
            }
          }
        };

        const handleDeptSelect = (id) => {
          setSelectedDeptId(id);
          setSelectedCatId('');
          setSelectedDomId('');
          setSelectedCourseId('');
          setSelectedModuleId('');
          setSelectedTopicId('');
          if (id) {
            setActiveStep(2);
          } else {
            setActiveStep(1);
          }
        };

        const handleCatSelect = (id) => {
          setSelectedCatId(id);
          setSelectedDomId('');
          setSelectedCourseId('');
          setSelectedModuleId('');
          setSelectedTopicId('');
          if (id) {
            setActiveStep(3);
          } else {
            setActiveStep(2);
          }
        };

        const handleDomSelect = (id) => {
          setSelectedDomId(id);
          setSelectedCourseId('');
          setSelectedModuleId('');
          setSelectedTopicId('');
          if (id) {
            setActiveStep(4);
          } else {
            setActiveStep(3);
          }
        };

        const handleCourseSelect = (id) => {
          setSelectedCourseId(id);
          setSelectedModuleId('');
          setSelectedTopicId('');
          if (id) {
            fetchModules(id);
            setActiveStep(5);
          } else {
            setActiveStep(4);
          }
        };

        const handleModuleSelect = (id) => {
          setSelectedModuleId(id);
          setSelectedTopicId('');
          if (id) {
            fetchSubModules(id);
          }
        };

        const handleTopicSelect = (id) => {
          setSelectedTopicId(id);
          if (id && selectedModuleId) {
            fetchVideosAndAssignments(id, selectedModuleId); 
          }
        };

        const steps = [
          { number: 1, label: 'Department', isCompleted: !!selectedDeptId, isUnlocked: true },
          { number: 2, label: 'Category', isCompleted: !!selectedCatId, isUnlocked: !!selectedDeptId },
          { number: 3, label: 'Domain', isCompleted: !!selectedDomId, isUnlocked: !!selectedCatId },
          { number: 4, label: 'Tasks', isCompleted: !!selectedCourseId, isUnlocked: !!selectedDomId },
          { number: 5, label: 'Modules', isCompleted: !!selectedModuleId, isUnlocked: !!selectedCourseId }
        ];

        let progressPercent = 0;
        if (selectedModuleId) {
          progressPercent = 100;
        } else if (selectedCourseId) {
          progressPercent = 75;
        } else if (selectedDomId) {
          progressPercent = 50;
        } else if (selectedCatId) {
          progressPercent = 25;
        }

        const handleStepClick = (stepNum) => {
          if (steps[stepNum - 1].isUnlocked) {
            setActiveStep(stepNum);
          } else {
            alert('Please complete the previous selection steps first!');
          }
        };

        const handleAIGeneration = async (promptText, courseIdOverride = null) => {
          const targetCourseId = courseIdOverride || selectedCourseId;
          if (!targetCourseId) return alert("Please select a Course Task first!");
          if (!useBackendProxy && !geminiKey) {
            alert("Please set your Gemini API Key in the settings panel first!");
            setIsConfigOpen(true);
            return;
          }
          
          const topic = promptText || "Web Development";
          setAiLoading(true);
          setGenerationLogs([]);
          const addLog = (msg) => {
            setGenerationLogs(prev => [...prev, msg]);
            if (onLogTrigger) onLogTrigger(msg);
          };

          const sourceInfo = useBackendProxy 
            ? `secure backend server at "${proxyUrl}"` 
            : `direct browser API client (using ${selectedModel})`;
          addLog(`🤖 AI Engine: Requesting curriculum generation for topic "${topic}" via ${sourceInfo}...`);

          try {
            let generatedData;

            if (useBackendProxy) {
              const resProxy = await fetch(`${proxyUrl}/api/generate`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                  topic,
                  numModules: numModulesToGenerate,
                  model: selectedModel
                })
              });

              if (!resProxy.ok) {
                const errData = await resProxy.json().catch(() => ({}));
                throw new Error(errData.error || `Proxy backend returned status ${resProxy.status}. Ensure the backend server is running.`);
              }

              generatedData = await resProxy.json();
            } else {
              const prompt = `You are an expert curriculum designer and educator.
Generate a structured learning curriculum for the topic: "${topic}".
Generate exactly ${numModulesToGenerate} modules.
For each module:
1. Provide a clear "name" for the module.
2. Provide exactly 2 "topics" (sub-modules) under the module. Each topic must have a "name" and a simulated "video" resource.
3. For the simulated "video" resource, provide a "title" and a valid educational video link. You can suggest a general Youtube embed link or standard watch link (e.g., "https://www.youtube.com/watch?v=dQw4w9WgXcQ" or a video ID you know matches learning content, otherwise use "https://www.youtube.com/watch?v=dQw4w9WgXcQ" as a fallback).
4. Provide a practice "assignment". It should have a "title", a clear "description" outlining a coding project or assignment task, and "maxMarks" (set to 100).
5. Provide a "quiz" as a separate assessment. To ensure it is recognized as a quiz, the "title" MUST contain the word "Quiz" (e.g. "Module 1 Assessment Quiz"). The quiz must contain a "questions" array of 3-5 multiple choice questions. Set "maxMarks" to 100.

Your response must be a single, valid JSON object containing a "modules" array. Do not include markdown code block formatting (like \`\`\`json ... \`\`\`) in your response, just the raw JSON.

JSON Schema format:
{
  "modules": [
    {
      "name": "string",
      "topics": [
        {
          "name": "string",
          "video": {
            "title": "string",
            "url": "string"
          }
        }
      ],
      "assignment": {
        "title": "string",
        "description": "string",
        "maxMarks": number
      },
      "quiz": {
        "title": "string",
        "questions": [
          {
            "question": "string",
            "options": {
              "A": "string",
              "B": "string",
              "C": "string",
              "D": "string"
            },
            "correctAnswer": "string",
            "explanation": "string"
          }
        ],
        "maxMarks": number
      }
    }
  ]
}`;

              const resGemini = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${geminiKey}`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                  contents: [{
                    parts: [{ text: prompt }]
                }],
                generationConfig: {
                  responseMimeType: "application/json"
                }
              })
            });

            if (!resGemini.ok) {
              const errData = await resGemini.json().catch(() => ({}));
              throw new Error(errData.error?.message || `Gemini API returned status ${resGemini.status}`);
            }

            const dataGemini = await resGemini.json();
            const textResponse = dataGemini.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!textResponse) {
              throw new Error("No response text returned from Gemini API");
            }

            try {
              generatedData = JSON.parse(textResponse);
            } catch (parseErr) {
              console.error("Failed to parse Gemini JSON output:", textResponse);
              throw new Error("Gemini response was not valid JSON. Please try again.");
            }
          }

          const generatedModules = generatedData.modules;
          if (!Array.isArray(generatedModules) || generatedModules.length === 0) {
            throw new Error("Generated data does not contain a 'modules' array or it is empty.");
          }

          addLog(`✓ Received syllabus curriculum with ${generatedModules.length} modules! Beginning database import...`);

          for (let i = 0; i < generatedModules.length; i++) {
            const m = generatedModules[i];
            addLog(`⏳ Creating Module ${i + 1}/${generatedModules.length}: "${m.name}"...`);
            
            const modulePayload = {
              courseId: targetCourseId,
              name: m.name,
              order: modules.length + i + 1
            };
            
            const moduleRes = await fetch(`https://brillon-tasks-1.onrender.com/api/v1/content/modules`, { 
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              }, 
              body: JSON.stringify(modulePayload)
            });
            const moduleData = await moduleRes.json();
            if (!moduleRes.ok) throw new Error(moduleData.error || `Failed to create module "${m.name}"`);

            const moduleId = moduleData.data?._id || moduleData._id || moduleData.id;

            // Insert Topics (Sub-modules)
            if (Array.isArray(m.topics)) {
              for (let j = 0; j < m.topics.length; j++) {
                const t = m.topics[j];
                addLog(`  └─ Topic ${j + 1}/${m.topics.length}: "${t.name}"...`);
                
                const submodulePayload = {
                  moduleId,
                  name: t.name,
                  order: j + 1
                };
                const submoduleRes = await fetch(`https://brillon-tasks-1.onrender.com/api/v1/content/sub-modules`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                  }, 
                  body: JSON.stringify(submodulePayload)
                });
                const submoduleData = await submoduleRes.json();
                const subModuleId = submoduleData.data?._id || submoduleData._id || submoduleData.id;

                if (subModuleId && t.video) {
                  addLog(`    └─ Attaching Video: "${t.video.title}"...`);
                  await fetch(`https://brillon-tasks-1.onrender.com/api/v1/content/videos`, {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${token}`
                    }, 
                    body: JSON.stringify({
                      subModuleId,
                      title: t.video.title,
                      videoUrl: t.video.url || "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
                    })
                  });
                }
              }
            }

            // Insert Assignment
            if (m.assignment) {
              addLog(`  └─ Posting Practice Assignment: "${m.assignment.title}"...`);
              await fetch(`https://brillon-tasks-1.onrender.com/api/v1/content/assignments`, { 
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`
                }, 
                body: JSON.stringify({
                  moduleId,
                  title: m.assignment.title,
                  description: m.assignment.description,
                  maxMarks: m.assignment.maxMarks || 100
                })
              });
            }

            // Insert Quiz (as another Assignment record with 'Quiz' in the title)
            if (m.quiz) {
              let quizTitle = m.quiz.title;
              if (!quizTitle.toLowerCase().includes('quiz')) {
                quizTitle = `${quizTitle} Quiz`;
              }
              const quizDesc = Array.isArray(m.quiz.questions)
                ? JSON.stringify(m.quiz.questions)
                : m.quiz.description || "";

              addLog(`  └─ Posting Module Quiz: "${quizTitle}"...`);
              await fetch(`https://brillon-tasks-1.onrender.com/api/v1/content/assignments`, { 
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`
                }, 
                body: JSON.stringify({
                  moduleId,
                  title: quizTitle,
                  description: quizDesc,
                  maxMarks: m.quiz.maxMarks || 100
                })
              });
            }
          }

          addLog(`🎉 AI Engine: Successfully generated and loaded course content for "${topic}"!`);
          if (targetCourseId === selectedCourseId) {
            alert("🤖 LLM Content Generator has populated the course syllabus, videos, and assignments successfully!");
            fetchModules(selectedCourseId);
          }
          return true;
        } catch (err) {
          console.error(err);
          addLog(`❌ AI Engine Failure: ${err.message}`);
          alert(`AI generation encountered an error: ${err.message}`);
          return false;
        } finally {
          setAiLoading(false);
        }
      };

      const handleFullDomainCurriculumGeneration = async (domId) => {
        const domainObj = domainsList.find(d => d._id === domId || d.id === domId);
        if (!domainObj) return alert("Please select a Domain first!");

        const domainName = domainObj.name;
        setAiLoading(true);
        setGenerationLogs([]);
        const addLog = (msg) => {
          setGenerationLogs(prev => [...prev, msg]);
          if (onLogTrigger) onLogTrigger(msg);
        };

        addLog(`🤖 AI Engine: Starting full curriculum generation for Domain: "${domainName}"...`);

        try {
          let coursesData;

          if (useBackendProxy) {
            const res = await fetch(`${proxyUrl}/api/generate-courses`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ domainName, model: selectedModel })
            });
            if (!res.ok) {
              const errData = await res.json().catch(() => ({}));
              throw new Error(errData.error || `Failed to generate courses. Server status: ${res.status}`);
            }
            coursesData = await res.json();
          } else {
            // Direct browser call
            if (!geminiKey) {
              alert("Please set your Gemini API Key in the settings panel first!");
              setIsConfigOpen(true);
              setAiLoading(false);
              return;
            }
            const prompt = `You are an expert curriculum designer.
Generate exactly 3 core course tasks for the learning domain: "${domainName}".
For each course:
1. Provide a clear "name" (e.g. "Introduction to React" or "Advanced Machine Learning").
2. Provide a brief "description" outlining the course content.

Your response must be a single, valid JSON object containing a "courses" array. Do not include markdown code block formatting (like \`\`\`json ... \`\`\`) in your response, just the raw JSON.

JSON Schema format:
{
  "courses": [
    {
      "name": "string",
      "description": "string"
    }
  ]
}`;
            const resGemini = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${geminiKey}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { responseMimeType: "application/json" }
              })
            });
            if (!resGemini.ok) {
              const errData = await resGemini.json().catch(() => ({}));
              throw new Error(errData.error?.message || `Gemini API returned status ${resGemini.status}`);
            }
            const dataGemini = await resGemini.json();
            const textResponse = dataGemini.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!textResponse) throw new Error("No response text returned from Gemini API");

            let cleanedText = textResponse.trim();
            if (cleanedText.startsWith("```")) {
              cleanedText = cleanedText.replace(/^```(json)?\s*/i, "").replace(/```$/, "").trim();
            }
            coursesData = JSON.parse(cleanedText);
          }

          const generatedCourses = coursesData.courses;
          if (!Array.isArray(generatedCourses) || generatedCourses.length === 0) {
            throw new Error("Generated courses list is empty or not in the correct format.");
          }

          addLog(`✓ Received ${generatedCourses.length} core courses from AI! Setting up Tracks parent...`);

          // 1. Establish track
          let trackId = "";
          const existingTrack = tracksList.find(t => t.domainId === domId);
          if (existingTrack) {
            trackId = existingTrack._id || existingTrack.id;
          } else {
            addLog(`⚙️ Creating implicit Track parent for Domain "${domainName}"...`);
            const newTrack = await createTrack({
              name: `${domainName} Track`,
              description: `Auto-generated track parent for ${domainName}`,
              domainId: domId
            });
            if (newTrack) {
              trackId = newTrack.data?._id || newTrack._id || newTrack.id;
              await fetchDashboardMetricsAndTree();
            } else {
              throw new Error("Failed to auto-generate track parent inside database hierarchy.");
            }
          }

          if (!trackId) throw new Error("Could not resolve parent track ID.");

          // 2. Loop courses
          for (let i = 0; i < generatedCourses.length; i++) {
            const course = generatedCourses[i];
            addLog(`⏳ [Course ${i + 1}/${generatedCourses.length}]: Creating Course: "${course.name}"...`);

            // Create Course in backend
            const courseRes = await fetch(`https://brillon-tasks-1.onrender.com/api/v1/content/courses`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify({
                trackId,
                domainId: domId,
                name: course.name,
                description: course.description,
                duration: "6 Weeks",
                instructor: "LMS Instructors Staff",
                status: "published"
              })
            });
            
            const courseData = await courseRes.json();
            if (!courseRes.ok) throw new Error(courseData.error || `Failed to create course "${course.name}"`);

            const courseId = courseData.data?._id || courseData._id || courseData.id;

            // Generate syllabus (modules, videos, assignments, quizzes) for this course
            addLog(`⏳ [Course ${i + 1}/${generatedCourses.length}]: Generating complete syllabus for "${course.name}"...`);
            await handleAIGeneration(course.name, courseId);
          }

          addLog(`🎉 AI Engine: Full curriculum generation for Domain "${domainName}" completed successfully!`);
          alert("🤖 Full Domain Curriculum generated successfully!\nIncludes 3 Courses with Modules, Topics, Videos, Assignments, and Quizzes.");
          await fetchCourses();
        } catch (err) {
          console.error(err);
          addLog(`❌ AI Curriculum Generation Failure: ${err.message}`);
          alert(`Curriculum generation failed: ${err.message}`);
        } finally {
          setAiLoading(false);
        }
      };

        return (
          <div className={`${styles.workspaceWrapper} ${themeClass}`}>
            
            <div className={styles.metricsGrid}>
              <div 
                onClick={() => setActiveMetricView('departments')}
                className={`${styles.metricCard} ${activeMetricView === 'departments' ? styles.metricCardActive : ''}`}
              >
                <div className={styles.metricLabel}>IT / Non-IT Streams</div>
                <div className={styles.metricValue}>{counts.departments}</div>
                <span className={styles.metricActionHint}>Click to view table</span>
              </div>

              <div 
                onClick={() => setActiveMetricView('categories')}
                className={`${styles.metricCard} ${activeMetricView === 'categories' ? styles.metricCardActive : ''}`}
              >
                <div className={styles.metricLabel}>Sub Courses</div>
                <div className={styles.metricValue}>{counts.categories}</div>
                <span className={styles.metricActionHint}>Click to view table</span>
              </div>

              <div 
                onClick={() => setActiveMetricView('domains')}
                className={`${styles.metricCard} ${activeMetricView === 'domains' ? styles.metricCardActive : ''}`}
              >
                <div className={styles.metricLabel}>Ssub Courses</div>
                <div className={styles.metricValue}>{counts.domains}</div>
                <span className={styles.metricActionHint}>Click to view table</span>
              </div>

              <div 
                onClick={() => setActiveMetricView('tracks')}
                className={`${styles.metricCard} ${activeMetricView === 'tracks' ? styles.metricCardActive : ''}`}
              >
                <div className={styles.metricLabel}>Sub Sub Branches</div>
                <div className={styles.metricValue}>{counts.tracks}</div>
                <span className={styles.metricActionHint}>Click to view table</span>
              </div>

              <div 
                onClick={() => setActiveMetricView('courses')}
                className={`${styles.metricCard} ${activeMetricView === 'courses' ? styles.metricCardActive : ''}`}
              >
                <div className={styles.metricLabel}>Course Tasks</div>
                <div className={styles.metricValue}>{courses.length}</div>
                <span className={styles.metricActionHint}>Click to view table</span>
              </div>
            </div>

            <div className={`${styles.courseCard} ${styles.tableCardContainer}`}>
              <div className={styles.tableHeaderArea}>
                <h3 className={styles.tableMainTitle}>
                  All Managed Nodes: {activeMetricView}
                </h3>
                <span className={styles.tableBadgeCount}>
                  {treeListData.length} items verified
                </span>
              </div>
              
              {loadingMetrics ? (
                <p className={styles.loadingMessageText}>Querying schema registries...</p>
              ) : treeListData.length === 0 ? (
                <p className={styles.loadingMessageText}>No data matching collection records found inside this node group.</p>
              ) : (
                <div className={styles.tableScrollerWrapper}>
                  <table className={styles.hierarchyDataTable}>
                    <thead>
                      <tr className={styles.tableHeadBorder}>
                        <th>#</th>
                        <th>Title Structural Name</th>
                        <th>Database Unique ID</th>
                        <th>Object Model Type</th>
                        <th>Status</th>
                        <th className={styles.textAlignCenter}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {treeListData.map((item, index) => (
                        <tr key={item._id || index} className={`${styles.tableRowBorder} ${index % 2 === 0 ? '' : styles.tableRowDarkZebra}`}>
                          <td className={styles.indexColumnCell}>{index + 1}</td>
                          <td className={styles.boldTitleColumnCell}>{item.name}</td>
                          <td className={styles.monospaceIdColumnCell}>{item._id || 'N/A'}</td>
                          <td><span className={styles.pillBadgeType}>{activeMetricView.slice(0, -1)}</span></td>
                          <td><span className={styles.pillBadgeStatus}>LIVE</span></td>
                          <td>
                            <div className={styles.tableActionBtnFlex}>
                              <button 
                                type="button" 
                                onClick={() => { 
                                  setSelectedDetailsItem({
                                    id: item._id || item.id,
                                    name: item.name,
                                    type: activeMetricView.slice(0, -1)
                                  });
                                }} 
                                className={styles.tableBtnEdit} 
                                style={{ background: '#10b981' }}
                              >
                                📋 Details
                              </button>
                              <button onClick={() => { setEditingItem(item); setEditNameValue(item.name || ''); }} className={styles.tableBtnEdit}>Edit</button>
                              <button onClick={() => handleDeleteItemClick(item._id || item.id, item.name)} className={styles.tableBtnDelete}>Delete</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {editingItem && (
              <div className={styles.modalOverlay}>
                <div className={styles.modalCard}>
                  <h3 className={styles.modalTitle}>Update Context Layer Title</h3>
                  <form onSubmit={handleUpdateItemSubmit}>
                    <div className={`${styles.courseFormGroup} ${styles.marginBottomMedium}`}>
                      <label className={styles.courseLabel}>Target Record Identification String</label>
                      <input type="text" className={`${styles.courseInput} ${styles.disabledInputOverride}`} value={editingItem._id || editingItem.id} disabled />
                    </div>
                    <div className={`${styles.courseFormGroup} ${styles.marginBottomLarge}`}>
                      <label className={styles.courseLabel}>Modify Asset Name</label>
                      <input type="text" className={styles.courseInput} value={editNameValue} onChange={(e) => setEditNameValue(e.target.value)} required />
                    </div>
                    <div className={styles.modalActionsBox}>
                      <button type="button" className={styles.modalBtnCancel} onClick={() => setEditingItem(null)}>Cancel</button>
                      <button type="submit" className={styles.modalBtnConfirm}>Save Updates</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            <div className={styles.courseCard}>
              <h3 className={styles.courseTitle}>⚙️ Course Content Hierarchy Manager</h3>
              
              {/* Stepper Progress Bar */}
              <div className={styles.stepperContainer}>
                <div className={styles.stepperProgressLine} />
                <div 
                  className={styles.stepperProgressLineActive} 
                  style={{ width: `${progressPercent === 100 ? 'calc(100% - 6rem)' : progressPercent === 75 ? 'calc(75% - 4.5rem)' : progressPercent === 50 ? 'calc(50% - 3rem)' : progressPercent === 25 ? 'calc(25% - 1.5rem)' : '0px'}` }}
                />
                {steps.map((step) => {
                  let dotClass = styles.stepDot;
                  let labelClass = styles.stepLabel;
                  
                  if (activeStep === step.number) {
                    dotClass += ` ${styles.stepDotActive}`;
                    labelClass += ` ${styles.stepLabelActive}`;
                  } else if (step.isCompleted) {
                    dotClass += ` ${styles.stepDotCompleted}`;
                    labelClass += ` ${styles.stepLabelCompleted}`;
                  } else if (!step.isUnlocked) {
                    dotClass += ` ${styles.stepDotDisabled}`;
                  }
                  
                  return (
                    <div 
                      key={step.number} 
                      className={styles.stepItem}
                      onClick={() => handleStepClick(step.number)}
                    >
                      <div className={dotClass}>
                        {step.isCompleted ? '✓' : step.number}
                      </div>
                      <div className={labelClass}>
                        {step.label}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Wizard Content Area */}
              <div className={styles.wizardContainer}>
                {activeStep === 1 && (
                  <div className={styles.wizardStepContent}>
                    <h4 className={styles.wizardStepTitle}>Step 1: Department Selection</h4>
                    <div className={styles.courseFormGroup}>
                      <label className={styles.courseLabel}>Select Department</label>
                      <select className={styles.courseInput} value={selectedDeptId} onChange={(e) => handleDeptSelect(e.target.value)}>
                        <option value="">-- Choose Department --</option>
                        {departmentsList.map(d => (
                          <option key={d._id || d.id} value={d._id || d.id}>{d.name}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className={styles.wizardDivider}>Or Create New Department</div>
                    
                    <div className={styles.wizardFormContainer}>
                      <form onSubmit={async (e) => {
                        e.preventDefault();
                        const name = e.target.deptName.value;
                        const desc = e.target.deptDesc.value || "LMS Department";
                        const res = await createDepartment({ name, description: desc });
                        if (res) {
                          e.target.reset();
                          await fetchDashboardMetricsAndTree();
                          const createdId = res.data?._id || res._id || res.id;
                          if (createdId) handleDeptSelect(createdId);
                          if (onLogTrigger) onLogTrigger(`✓ Successfully created Department: ${name}`);
                        }
                      }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '0.75rem' }}>
                          <input type="text" name="deptName" placeholder="New Department Title" className={styles.courseInput} required />
                          <textarea name="deptDesc" placeholder="Description (Optional)" className={styles.courseInput} style={{ minHeight: '60px', fontFamily: 'inherit' }} />
                        </div>
                        <button type="submit" className={styles.courseButton}>Add Department</button>
                      </form>
                    </div>
                  </div>
                )}

                {activeStep === 2 && (
                  <div className={styles.wizardStepContent}>
                    <h4 className={styles.wizardStepTitle}>Step 2: Category Selection</h4>
                    <div className={styles.courseFormGroup}>
                      <label className={styles.courseLabel}>Select Category</label>
                      <select className={styles.courseInput} value={selectedCatId} disabled={!selectedDeptId} onChange={(e) => handleCatSelect(e.target.value)}>
                        <option value="">-- Choose Category --</option>
                        {categoriesList.filter(c => c.departmentId === selectedDeptId).map(c => (
                          <option key={c._id || c.id} value={c._id || c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className={styles.wizardDivider}>Or Add Category to Department</div>
                    
                    <div className={styles.wizardFormContainer}>
                      <form onSubmit={async (e) => {
                        e.preventDefault();
                        const name = e.target.catName.value;
                        const desc = e.target.catDesc.value || "LMS Category";
                        const res = await createCategory({ name, description: desc, departmentId: selectedDeptId });
                        if (res) {
                          e.target.reset();
                          await fetchDashboardMetricsAndTree();
                          const createdId = res.data?._id || res._id || res.id;
                          if (createdId) handleCatSelect(createdId);
                          if (onLogTrigger) onLogTrigger(`✓ Successfully created Category: ${name}`);
                        }
                      }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '0.75rem' }}>
                          <input type="text" name="catName" placeholder="New Category Title" className={styles.courseInput} required disabled={!selectedDeptId} />
                          <textarea name="catDesc" placeholder="Description (Optional)" className={styles.courseInput} style={{ minHeight: '60px', fontFamily: 'inherit' }} disabled={!selectedDeptId} />
                        </div>
                        <button type="submit" className={styles.courseButton} disabled={!selectedDeptId}>Add Category</button>
                      </form>
                    </div>
                  </div>
                )}

                {activeStep === 3 && (
                  <div className={styles.wizardStepContent}>
                    <h4 className={styles.wizardStepTitle}>Step 3: Domain Selection</h4>
                    <div className={styles.courseFormGroup}>
                      <label className={styles.courseLabel}>Select Domain</label>
                      <select className={styles.courseInput} value={selectedDomId} disabled={!selectedCatId} onChange={(e) => handleDomSelect(e.target.value)}>
                        <option value="">-- Choose Domain --</option>
                        {domainsList.filter(d => d.categoryId === selectedCatId).map(d => (
                          <option key={d._id || d.id} value={d._id || d.id}>{d.name}</option>
                        ))}
                      </select>
                    </div>

                    {selectedDomId && (
                      <div style={{ marginTop: '1rem', marginBottom: '1.5rem', background: 'rgba(139, 92, 246, 0.05)', border: '1px dashed #a78bfa', padding: '1rem', borderRadius: '8px' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#7c3aed', display: 'block', marginBottom: '0.5rem' }}>
                          🤖 AI Full Curriculum Generator
                        </span>
                        <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.8rem', color: '#6d28d9', lineHeight: '1.4' }}>
                          Generate an end-to-end learning path (Track, 3 Courses, Modules, Video references, Assignments, and Quizzes with correct answers) automatically for the selected Domain.
                        </p>
                        <button
                          type="button"
                          onClick={() => handleFullDomainCurriculumGeneration(selectedDomId)}
                          className={styles.courseButton}
                          style={{ background: '#7c3aed', color: '#fff', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', width: '100%' }}
                          disabled={aiLoading}
                        >
                          {aiLoading ? '🤖 Generating Curriculum...' : '🤖 Generate Curriculum via AI'}
                        </button>
                      </div>
                    )}
                    
                    <div className={styles.wizardDivider}>Or Add Domain to Category</div>
                    
                    <div className={styles.wizardFormContainer}>
                      <form onSubmit={async (e) => {
                        e.preventDefault();
                        const name = e.target.domName.value;
                        const desc = e.target.domDesc.value || "LMS Domain";
                        const res = await createDomain({ name, description: desc, categoryId: selectedCatId });
                        if (res) {
                          e.target.reset();
                          await fetchDashboardMetricsAndTree();
                          const createdId = res.data?._id || res._id || res.id;
                          if (createdId) handleDomSelect(createdId);
                          if (onLogTrigger) onLogTrigger(`✓ Successfully created Domain: ${name}`);
                        }
                      }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '0.75rem' }}>
                          <input type="text" name="domName" placeholder="New Domain Title" className={styles.courseInput} required disabled={!selectedCatId} />
                          <textarea name="domDesc" placeholder="Description (Optional)" className={styles.courseInput} style={{ minHeight: '60px', fontFamily: 'inherit' }} disabled={!selectedCatId} />
                        </div>
                        <button type="submit" className={styles.courseButton} disabled={!selectedCatId}>Add Domain</button>
                      </form>
                    </div>
                  </div>
                )}

                {activeStep === 4 && (
                  <div className={styles.wizardStepContent}>
                    <h4 className={styles.wizardStepTitle}>Step 4: Tasks Selection (Course)</h4>
                    <div className={styles.courseFormGroup}>
                      <label className={styles.courseLabel}>Select Task/Course</label>
                      <select className={styles.courseInput} value={selectedCourseId} disabled={!selectedDomId} onChange={(e) => handleCourseSelect(e.target.value)}>
                        <option value="">-- Choose Course Task --</option>
                        {(() => {
                          const domainTrackIds = tracksList
                            .filter(t => t.domainId === selectedDomId)
                            .map(t => t._id || t.id);
                          return courses.filter(c => {
                            const cTrackId = c.trackId && typeof c.trackId === 'object' ? c.trackId._id || c.trackId.id : c.trackId;
                            return domainTrackIds.includes(cTrackId) || c.domainId === selectedDomId;
                          }).map(c => (
                            <option key={c._id || c.id} value={c._id || c.id}>{c.name}</option>
                          ));
                        })()}
                      </select>
                    </div>

                    {selectedCourseId && (
                      <div style={{
                        marginTop: '1rem',
                        padding: '1.25rem',
                        background: theme === 'dark' ? '#1e293b' : '#f8fafc',
                        border: theme === 'dark' ? '1px solid #334155' : '1px solid #e2e8f0',
                        borderRadius: '8px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.75rem',
                        boxSizing: 'border-box'
                      }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#3b82f6' }}>
                          ℹ️ Selected Course Info & Registrations
                        </span>
                        {(() => {
                          const currentCourse = courses.find(c => (c._id || c.id) === selectedCourseId);
                          if (!currentCourse) return null;
                          return (
                            <>
                              <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: '600' }}>
                                Course Name: <span style={{ fontWeight: 'normal' }}>{currentCourse.name}</span>
                              </p>
                              <p style={{ margin: 0, fontSize: '0.85rem', color: theme === 'dark' ? '#94a3b8' : '#64748b', lineHeight: '1.4' }}>
                                Description: {currentCourse.description}
                              </p>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                                <span style={{ fontSize: '0.85rem', fontWeight: '700', color: theme === 'dark' ? '#34d399' : '#059669' }}>
                                  👥 Registered Students: {enrolledCount}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setShowEnrollmentModal(true)}
                                  className={styles.courseButton}
                                  style={{
                                    margin: 0,
                                    padding: '0.45rem 1rem',
                                    fontSize: '0.8rem',
                                    background: '#3b82f6',
                                    color: '#ffffff',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontWeight: 'bold',
                                    transition: 'background-color 0.15s'
                                  }}
                                >
                                  📋 View Enrolled Users & Events
                                </button>
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    )}

                    <div className={styles.wizardDivider}>Or Create New Course Task</div>
                    
                    <div className={styles.wizardFormContainer}>
                      <CourseForm 
                        createCourse={async (courseInput) => {
                          if (!selectedDomId) return alert("Please select a Domain first!");
                          
                          const courseName = typeof courseInput === 'object' && courseInput !== null ? courseInput.name : courseInput;
                          const courseDesc = typeof courseInput === 'object' && courseInput !== null && courseInput.description ? courseInput.description : `Administrative training modules for ${courseName}.`;
                          const courseDur = typeof courseInput === 'object' && courseInput !== null && courseInput.duration ? courseInput.duration : "6 Weeks";
                          const courseInst = typeof courseInput === 'object' && courseInput !== null && courseInput.instructor ? courseInput.instructor : "LMS Instructors Staff";
                          const courseStatus = typeof courseInput === 'object' && courseInput !== null && courseInput.status ? courseInput.status : "published";

                          let trackId = "";
                          const existingTrack = tracksList.find(t => t.domainId === selectedDomId);
                          if (existingTrack) {
                            trackId = existingTrack._id || existingTrack.id;
                          } else {
                            const selectedDomObj = domainsList.find(d => d._id === selectedDomId || d.id === selectedDomId) || {};
                            const domName = selectedDomObj.name || "Domain";
                            if (onLogTrigger) onLogTrigger(`⚙️ Creating implicit Track parent for Domain "${domName}"...`);
                            const newTrack = await createTrack({
                              name: `${domName} Track`,
                              description: `Auto-generated track parent for ${domName}`,
                              domainId: selectedDomId
                            });
                            if (newTrack) {
                              trackId = newTrack.data?._id || newTrack._id || newTrack.id;
                              await fetchDashboardMetricsAndTree();
                            } else {
                              alert("Failed to auto-generate track parent.");
                              return false;
                            }
                          }

                          if (!trackId) return false;

                          const success = await createCourse({
                            trackId,
                            domainId: selectedDomId,
                            name: courseName,
                            description: courseDesc,
                            duration: courseDur,
                            instructor: courseInst,
                            status: courseStatus
                          });

                          if (success) {
                            if (onLogTrigger) onLogTrigger(`✓ Successfully created Course: ${courseName}`);
                            await fetchCourses();
                            return true;
                          }
                          return false;
                        }} 
                        theme={theme} 
                        onLogTrigger={onLogTrigger} 
                        noCardWrapper={true} 
                      />
                    </div>
                  </div>
                )}

                {activeStep === 5 && (
                  <div className={styles.wizardStepContent}>
                    <h4 className={styles.wizardStepTitle}>Step 5: Modules Selection</h4>
                    <div className={styles.courseFormGroup}>
                      <label className={styles.courseLabel}>Select Module</label>
                      <select className={styles.courseInput} value={selectedModuleId} disabled={!selectedCourseId} onChange={(e) => handleModuleSelect(e.target.value)}>
                        <option value="">-- Choose Module --</option>
                        {Array.isArray(modules) && modules.map(m => (
                          <option key={m._id || m.id} value={m._id || m.id}>{m.name}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className={styles.wizardDivider}>Or Add Module to Course Task</div>
                    
                    <div className={styles.wizardFormContainer}>
                      <ModuleForm 
                        selectedCourseId={selectedCourseId} 
                        modulesCount={modules.length} 
                        createModule={createModule} 
                        hideDeeperForms={hideDeeperForms}
                        onToggleDeeper={() => setHideDeeperForms(!hideDeeperForms)}
                        theme={theme}
                        onLogTrigger={onLogTrigger}
                        noCardWrapper={true}
                      />
                    </div>

                    <div className={styles.wizardDivider} style={{ color: '#8b5cf6', borderColor: '#c084fc' }}>🤖 AI Smart Generator Options</div>
                    
                    <div className={styles.wizardFormContainer} style={{ background: 'rgba(139, 92, 246, 0.05)', border: '1px dashed #a78bfa', padding: '1rem', borderRadius: '8px', position: 'relative' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#7c3aed' }}>Gemini AI Configuration</span>
                        <button 
                          type="button" 
                          onClick={() => setIsConfigOpen(!isConfigOpen)} 
                          style={{ background: 'none', border: 'none', color: '#6d28d9', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem', textDecoration: 'underline' }}
                        >
                          ⚙️ {isConfigOpen ? 'Hide Settings' : 'Configure Connection'}
                        </button>
                      </div>

                      {isConfigOpen && (
                        <div style={{ background: theme === 'dark' ? '#1e293b' : '#ffffff', border: '1px solid #cbd5e1', padding: '0.75rem', borderRadius: '6px', marginBottom: '0.75rem' }}>
                          
                          <div className={styles.courseFormGroup} style={{ marginBottom: '0.75rem' }}>
                            <label className={styles.courseLabel} style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
                              <input 
                                type="checkbox" 
                                checked={useBackendProxy} 
                                onChange={(e) => {
                                  setUseBackendProxy(e.target.checked);
                                  localStorage.setItem('brillon_use_backend_proxy', e.target.checked ? 'true' : 'false');
                                }} 
                              />
                              Use Secure Backend Proxy Server (Hides API Key)
                            </label>
                          </div>

                          {useBackendProxy ? (
                            <div className={styles.courseFormGroup} style={{ marginBottom: '0.5rem' }}>
                              <label className={styles.courseLabel} style={{ fontSize: '0.75rem' }}>Backend Proxy URL</label>
                              <input 
                                type="text" 
                                value={proxyUrl} 
                                placeholder="e.g. http://localhost:5000" 
                                className={styles.courseInput}
                                onChange={(e) => {
                                  setProxyUrl(e.target.value);
                                  localStorage.setItem('brillon_backend_proxy_url', e.target.value);
                                }} 
                              />
                              <small style={{ fontSize: '0.7rem', color: '#64748b' }}>
                                Runs on port 5000 by default. Set up in the <code>ai-backend</code> directory.
                              </small>
                            </div>
                          ) : (
                            <div className={styles.courseFormGroup} style={{ marginBottom: '0.5rem' }}>
                              <label className={styles.courseLabel} style={{ fontSize: '0.75rem' }}>Gemini API Key</label>
                              <input 
                                type="password" 
                                value={geminiKey} 
                                placeholder="Enter API Key from Google AI Studio" 
                                className={styles.courseInput}
                                onChange={(e) => {
                                  setGeminiKey(e.target.value);
                                  localStorage.setItem('brillon_gemini_api_key', e.target.value);
                                }} 
                              />
                              <small style={{ fontSize: '0.7rem', color: '#64748b' }}>
                                Get a free API Key from <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" style={{ color: '#3b82f6', textDecoration: 'underline' }}>Google AI Studio</a>.
                              </small>
                            </div>
                          )}
                          
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                            <div className={styles.courseFormGroup}>
                              <label className={styles.courseLabel} style={{ fontSize: '0.75rem' }}>Model</label>
                              <select className={styles.courseInput} value={selectedModel} onChange={(e) => setSelectedModel(e.target.value)} style={{ padding: '0.4rem 0.5rem', fontSize: '0.8rem' }}>
                                <option value="gemini-2.5-flash">Gemini 2.5 Flash (Recommended)</option>
                                <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
                              </select>
                            </div>
                            <div className={styles.courseFormGroup}>
                              <label className={styles.courseLabel} style={{ fontSize: '0.75rem' }}>Modules Count</label>
                              <input 
                                type="number" 
                                min="1" 
                                max="5" 
                                value={numModulesToGenerate} 
                                onChange={(e) => setNumModulesToGenerate(parseInt(e.target.value) || 2)} 
                                className={styles.courseInput} 
                                style={{ padding: '0.4rem 0.5rem', fontSize: '0.8rem' }}
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.85rem', color: '#6d28d9', lineHeight: '1.4' }}>
                        Input a learning topic keyword prompt. The LLM AI Engine will automatically generate {numModulesToGenerate} complete modules, with multiple lectures, video links, quizzes, and practice assignments loaded in the backend database.
                      </p>
                      
                      <form onSubmit={async (e) => {
                        e.preventDefault();
                        const prompt = e.target.aiPrompt.value;
                        if (!prompt) return;
                        e.target.aiPrompt.value = "";
                        await handleAIGeneration(prompt);
                      }}>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <input 
                            type="text" 
                            name="aiPrompt" 
                            placeholder="e.g. React Router V6, Docker Containers..." 
                            className={styles.courseInput} 
                            required 
                            disabled={!selectedCourseId || aiLoading} 
                          />
                          <button 
                            type="submit" 
                            className={styles.courseButton} 
                            style={{ background: '#7c3aed', color: '#fff', border: 'none', minWidth: '130px', display: 'flex', alignItems: 'center', justifyContent: 'center' }} 
                            disabled={!selectedCourseId || aiLoading}
                          >
                            {aiLoading ? 'Generating...' : 'Generate Syllabus'}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
              
              {generationLogs.length > 0 && (
                <div style={{ margin: '1rem 1.5rem', background: '#0f172a', border: '1px solid #334155', padding: '0.75rem', borderRadius: '6px', maxHeight: '180px', overflowY: 'auto', fontFamily: 'monospace', fontSize: '0.75rem', color: '#38bdf8' }}>
                  <div style={{ fontWeight: 'bold', borderBottom: '1px solid #334155', paddingBottom: '0.25rem', marginBottom: '0.25rem', color: '#a78bfa' }}>
                    AI Generation Live Console:
                  </div>
                  {generationLogs.map((log, index) => (
                    <div key={index} style={{ marginBottom: '0.15rem', whiteSpace: 'pre-wrap' }}>{log}</div>
                  ))}
                </div>
              )}
            </div>

            {selectedModuleId && (
              <div className={`${styles.courseCard}`} style={{ marginTop: '1.5rem' }}>
                <h3 className={styles.courseTitle}>📚 Manage Module Topics & Lectures</h3>
                
                <div className={styles.courseFormGroup}>
                  <label className={styles.courseLabel}>Select Topic (Sub-Module)</label>
                  <select className={styles.courseInput} value={selectedTopicId} onChange={(e) => handleTopicSelect(e.target.value)}>
                    <option value="">-- Choose Topic --</option>
                    {Array.isArray(subModules) && subModules.map(sm => (
                      <option key={sm._id || sm.id} value={sm._id || sm.id}>{sm.name}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.wizardDivider}>Or Add New Topic to Module</div>
                
                <div className={styles.wizardFormContainer}>
                  <SubModuleForm 
                    selectedModuleId={selectedModuleId} 
                    subModulesCount={subModules.length} 
                    createSubModule={createSubModule} 
                    theme={theme}
                    onLogTrigger={onLogTrigger}
                    noCardWrapper={true}
                  />
                </div>
              </div>
            )}

            {selectedModuleId && selectedTopicId && (
              <div className={styles.formsGrid}>
                <VideoForm selectedSubModuleId={selectedTopicId} selectedModuleId={selectedModuleId} createVideo={createVideo} fetchVideosAndAssignments={fetchVideosAndAssignments} theme={theme} onLogTrigger={onLogTrigger} />
                <AssignmentForm selectedModuleId={selectedModuleId} selectedSubModuleId={selectedTopicId} createAssignment={createAssignment} fetchVideosAndAssignments={fetchVideosAndAssignments} theme={theme} onLogTrigger={onLogTrigger} />
              </div>
            )}

            {selectedModuleId && selectedTopicId && !hideDeeperForms && (
              <div className={`${styles.courseCard} ${styles.assetsBorder}`}>
                <h3 className={styles.courseTitle}>🎬 Active Content Units for Topic Node</h3>
                <div className={styles.assetsFlex}>
                  <div>
                    <strong className={styles.blockStrongHeading}>Attached Videos ({videos.length}):</strong>
                    {videos.length === 0 ? <p className={styles.emptyNotice}>No video links found.</p> : (
                      <ul className={styles.assetUnorderedList}>{videos.map((v, i) => <li key={i}>📹 {v.title} – <a href={v.videoUrl} className={styles.themedAnchorLink} target="_blank" rel="noreferrer">{v.videoUrl}</a></li>)}</ul>
                    )}
                  </div>
                  <div>
                    <strong className={styles.blockStrongHeading}>Module Assessment Protocols ({assignments.length}):</strong>
                    {assignments.length === 0 ? <p className={styles.emptyNotice}>No assignments issued.</p> : (
                      <ul className={styles.assetUnorderedList}>{assignments.map((a, i) => <li key={i}>📝 <strong>{a.title}</strong>: {a.description} ({a.maxMarks} Marks)</li>)}</ul>
                    )}
                  </div>
                </div>
              </div>
            )}

            {showEnrollmentModal && selectedCourseId && (
              <CourseEnrollmentModal 
                courseId={selectedCourseId}
                courseName={courses.find(c => (c._id || c.id) === selectedCourseId)?.name || 'Course'}
                token={token}
                onClose={() => setShowEnrollmentModal(false)}
                theme={theme}
              />
            )}

            {selectedDetailsItem && (
              <HierarchyEnrollmentModal 
                type={selectedDetailsItem.type}
                itemId={selectedDetailsItem.id}
                itemName={selectedDetailsItem.name}
                courses={courses}
                tracksList={tracksList}
                domainsList={domainsList}
                categoriesList={categoriesList}
                departmentsList={departmentsList}
                token={token}
                onClose={() => setSelectedDetailsItem(null)}
                theme={theme}
              />
            )}

          </div>
        );
      }}
    </AdminCourseDataStore>
  );
}
