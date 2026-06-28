const express = require('express');
const cors = require('cors');
const multer = require('multer');
const dotenv = require('dotenv');
const pdfParse = require('pdf-parse'); 
const { GoogleGenerativeAI } = require('@google/generative-ai');

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const upload = multer({ storage: multer.memoryStorage() });

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.get('/', (req, res) => {
  res.send('Smart Resume Analyzer API is running!');
});

// Model Check karne ka Route
app.get('/api/models', async (req, res) => {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
    const data = await response.json();
    
    // Sirf models ke naam filter karke dikhayenge
    const modelNames = data.models ? data.models.map(m => m.name) : data;
    res.json({ available_models: modelNames });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch models" });
  }
});

// The Main API Route
app.post('/api/analyze', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a PDF file' });
    }

    const jobDescription = req.body.jobDescription;
    if (!jobDescription) {
      return res.status(400).json({ error: 'Please provide a Job Description' });
    }

    // 1. PDF se Text nikalna (Clean & Standard way)
    const pdfData = await pdfParse(req.file.buffer);
    const resumeText = pdfData.text;

    // 2. AI Prompt setup karna
    const prompt = `
      Act as an expert Applicant Tracking System (ATS). 
      Analyze the following Resume against the provided Job Description.
      
      Job Description: ${jobDescription}
      
      Resume Text: ${resumeText}
      
      Provide the result ONLY as a JSON object with the following strictly named keys:
      - "score" (a number from 1 to 100 indicating match percentage)
      - "matched_skills" (array of strings)
      - "missing_skills" (array of strings)
      - "feedback" (a short string with 2-3 sentences of overall advice)
      
      Do not include any other text, markdown formatting, or code blocks. Just the pure JSON object.
    `;

    // 3. Fallback Mechanism: Smartly try multiple models auto-magically
    const fallbackModels = [
      "gemini-2.5-flash", 
      "gemini-2.0-flash", 
      "gemini-1.5-flash", 
      "gemini-pro"
    ];

    let aiResponse = null;
    let successfulModel = "";

    for (const modelName of fallbackModels) {
      try {
        console.log(`Trying AI Model: ${modelName}...`);
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(prompt);
        aiResponse = result.response.text();
        successfulModel = modelName;
        console.log(`✅ Success with: ${successfulModel}`);
        break; // Jaise hi ek model chal jaye, loop rok do
      } catch (err) {
        console.log(`⚠️ Model ${modelName} failed or busy. Switching to next...`);
        // Error aane par loop agle model par chala jayega
      }
    }

    // Agar saare models fail ho gaye
    if (!aiResponse) {
      return res.status(503).json({ error: 'All AI models are currently too busy. Please try again in 2 minutes.' });
    }

    // Clean formatting if AI adds markdown code blocks
    aiResponse = aiResponse.replace(/```json/g, '').replace(/```/g, '').trim();

    // Convert string to JSON and send to frontend
    const finalData = JSON.parse(aiResponse);
    res.json(finalData);

  } catch (error) {
    console.error("AI Analysis Error:", error);
    res.status(500).json({ error: 'Failed to analyze resume' });
  }
});

app.listen(port, () => {
  console.log(`🚀 Server running on http://localhost:${port}`);
});