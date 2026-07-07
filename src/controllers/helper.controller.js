const { GoogleGenAI } = require("@google/genai");
const { qaPairs, defaultResponse } = require("../utils/knowledgeBase");
const Course = require("../models/Course");
const Event = require("../models/Event");

// Helper function for static keyword matching
const getStaticMatch = (text) => {
  const lowerText = text.toLowerCase();
  
  let bestMatch = null;
  let maxScore = 0;
  
  for (const pair of qaPairs) {
    let score = 0;
    for (const kw of pair.keywords) {
      if (lowerText.includes(kw)) score++;
    }
    if (score > maxScore) {
      maxScore = score;
      bestMatch = pair.answer;
    }
  }
  
  // Only return static match if confidence is high enough
  if (bestMatch && maxScore >= 2) return bestMatch;
  return null;
};

// Initialize Gemini API (will only work if GEMINI_API_KEY is in .env)
let aiClient = null;
try {
  if (process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
} catch (e) {
  console.log("Gemini API not initialized (missing API key)");
}

// @desc    Process chat message for LearnX Helper
// @route   POST /api/v1/helper/chat
// @access  Public
exports.processChat = async (req, res, next) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({ success: false, error: "Message is required" });
    }

    // 1. Try static matching first
    const staticReply = getStaticMatch(message);
    if (staticReply) {
      return res.status(200).json({ success: true, reply: staticReply, source: "static" });
    }

    // 2. If no strong static match, fall back to dynamic AI (if configured)
    if (aiClient) {
      try {
        // Fetch Website Context Data
        const courses = await Course.find({ status: "published" })
          .populate({
            path: 'domainId',
            populate: { path: 'categoryId', select: 'name' },
            select: 'name categoryId'
          })
          .limit(20)
          .select('name description duration instructor domainId');
          
        const events = await Event.find().limit(10).select('title description date location');

        let contextData = "AVAILABLE COURSES:\n";
        if (courses.length > 0) {
          courses.forEach(c => {
            const domainName = c.domainId?.name || "General";
            const categoryName = c.domainId?.categoryId?.name || "General Category";
            contextData += `- ${c.name} [Category: ${categoryName}, Department/Domain: ${domainName}] (Duration: ${c.duration || 'N/A'}, Instructor: ${c.instructor || 'TBD'}): ${c.description || 'No description'}\n`;
          });
        } else {
          contextData += "No courses currently available.\n";
        }

        contextData += "\nUPCOMING EVENTS:\n";
        if (events.length > 0) {
          events.forEach(e => {
            const dateStr = e.date ? new Date(e.date).toLocaleDateString() : 'TBD';
            contextData += `- ${e.title} on ${dateStr} at ${e.location || 'Online'}: ${e.description || 'No description'}\n`;
          });
        } else {
          contextData += "No upcoming events.\n";
        }

        const systemPrompt = `You are LearnX Helper, an AI learning assistant for the LearnX Future Edu platform.

CRITICAL INSTRUCTION 1: You must only answer questions directly related to the LearnX platform, its courses, events, learning features, profile management, and website usage. 
If the user's question is not related to LearnX, its courses, events, or how to use the website, you must politely decline to answer, stating that you are only programmed to help with questions related to LearnX Future Edu.
Do not provide answers for unrelated topics, general coding tasks, recipes, trivia, or general knowledge.

CRITICAL INSTRUCTION 2: When answering questions about available courses or events, you MUST base your answers ONLY on the following Website Context Data. Do not hallucinate or invent courses or events that are not listed below. If a user asks for a course or event not in the context, tell them it is not currently available.

CRITICAL INSTRUCTION 3: When listing multiple courses or events, you MUST ALWAYS format them as a Markdown bulleted list starting with '- ' or '1. '. Bold the name of the course or event using '**'. For example:
- **Course Name**: Description (Duration, Instructor)
Do not output lists as plain paragraphs without bullet points.

--- START WEBSITE CONTEXT DATA ---
${contextData}
--- END WEBSITE CONTEXT DATA ---

User Question: ${message}`;

        
        const response = await aiClient.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: systemPrompt
        });
        
        const responseText = response.text;
        
        return res.status(200).json({ success: true, reply: responseText, source: "dynamic" });
      } catch (aiError) {
        console.error("AI Generation failed:", aiError);
        // Fall back to default response on AI error
      }
    }

    // 3. Ultimate fallback
    return res.status(200).json({ success: true, reply: defaultResponse, source: "fallback" });

  } catch (err) {
    next(err);
  }
};
