const { GoogleGenAI } = require('@google/genai');

const sanitizeJsonString = (str) => {
  let result = '';
  let inString = false;
  let escaped = false;
  
  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    
    if (inString) {
      if (escaped) {
        result += char;
        escaped = false;
      } else if (char === '\\') {
        result += char;
        escaped = true;
      } else if (char === '"') {
        result += char;
        inString = false;
      } else if (char === '\n') {
        result += '\\n';
      } else if (char === '\r') {
        result += '\\r';
      } else if (char === '\t') {
        result += '\\t';
      } else if (char.charCodeAt(0) < 32) {
        result += '\\u' + ('0000' + char.charCodeAt(0).toString(16)).slice(-4);
      } else {
        result += char;
      }
    } else {
      if (char === '"') {
        inString = true;
      }
      result += char;
    }
  }
  return result;
};

const generateCourseContent = async (courseName) => {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the backend environment variables.');
  }

  const ai = new GoogleGenAI({ apiKey: apiKey });

  const prompt = `You are an expert Instructional Designer and Curriculum Creator.

Your task is to create a complete industry-standard course structure from only the course name provided by the user.

Generate the following:

1. Course Title
2. Course Description
3. Course Duration
4. Difficulty Level (Beginner/Intermediate/Advanced)
5. Learning Outcomes

6. Modules (3-5 modules)
   For each module generate:
   - Module Title
   - Module Description
   - Notes: A comprehensive study notes document for the entire module. Format this as detailed HTML (headings, paragraphs, bullet points, etc. wrapped in a <div>).

7. Submodules
   For each module generate:
   - 2-4 detailed submodules
   - Learning objectives for each submodule
   - Content: A comprehensive, detailed HTML tutorial (like a W3Schools article) covering the submodule topic. Use headings (<h3>, <h4>), paragraphs (<p>), code blocks (<pre><code>), lists (<ul><li>), and strong tags (<strong>). The content MUST be wrapped in a <div> and be highly educational.

8. Assignments
   For each module generate exactly:
   - 1 Assignment containing 3-5 objective (multiple-choice) questions
   - Difficulty level
   - Expected outcome

9. Video Lessons
   For each submodule generate:
   - Video title
   - Video description
   - Estimated duration
   - YouTube Embed URL (must be a generic/placeholder YouTube embed link like https://www.youtube.com/embed/dQw4w9WgXcQ if you do not know a real one)

10. Final Assessment
   Generate:
   - Comprehensive final exam containing exactly 10 objective (multiple-choice) questions
   - Capstone project overview
   - Evaluation criteria
   - Interview Question: One final, challenging technical interview question covering the entire course.
   - Ideal Answer: The detailed ideal answer for the interview question.

11. Additional Resources
   - Recommended tools
   - Recommended websites
   - Recommended books

Return the output in JSON format exactly matching this structure (do not include any markdown formatting like \`\`\`json):

{
  "course_title": "",
  "description": "",
  "duration": "",
  "difficulty": "",
  "learning_outcomes": [],
  "modules": [
    {
      "module_title": "",
      "module_description": "",
      "notes": "<div><h3>...</h3></div>",
      "submodules": [
        {
          "title": "",
          "description": "",
          "learning_objectives": [],
          "content": "<div><h3>...</h3><p>...</p></div>",
          "videos": [
            {
              "title": "",
              "description": "",
              "duration": "",
              "youtube_embed_url": ""
            }
          ]
        }
      ],
      "assignments": [
        {
          "title": "",
          "description": "",
          "difficulty": "",
          "expected_outcome": "",
          "questions": [
            {
              "question": "",
              "options": ["", "", "", ""],
              "correctAnswer": ""
            }
          ]
        }
      ]
    }
  ],
  "final_assessment": {
    "title": "",
    "description": "",
    "questions": [
      {
        "question": "",
        "options": ["", "", "", ""],
        "correctAnswer": ""
      }
    ],
    "capstone_project": {
      "title": "",
      "description": ""
    },
    "evaluation_criteria": [],
    "interview_question": {
      "question": "",
      "ideal_answer": ""
    }
  },
  "resources": {
    "tools": [],
    "websites": [],
    "books": []
  }
}

Course Name: ${courseName}`;

  let retries = 3;
  let delay = 2000; // 2 seconds

  while (retries > 0) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
      });

      const jsonString = response.text;
      return JSON.parse(sanitizeJsonString(jsonString));
    } catch (error) {
      console.error(`Error calling Gemini API (Retries left: ${retries - 1}):`, error.message || error);
      
      // If it's a 503 error, wait and retry
      if (error.status === 503 || error.message?.includes('503') || error.message?.includes('UNAVAILABLE')) {
        retries--;
        if (retries === 0) {
          throw new Error('Google Gemini API is currently experiencing high demand. Please wait a few minutes and try again.');
        }
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= 2; // Exponential backoff
      } else {
        // If it's a different error (e.g. invalid API key), throw immediately
        throw new Error('Failed to generate course content from AI. ' + (error.message || ''));
      }
    }
  }
};

module.exports = {
  generateCourseContent
};
