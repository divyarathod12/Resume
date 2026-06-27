import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase request size limit to handle uploaded files (PDFs/Images/etc.) in Base64
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

// Lazy initializer for the GoogleGenAI instance to prevent startup crashes when GEMINI_API_KEY is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in the Settings > Secrets panel of the AI Studio UI.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Full response schema to guide Gemini 3.5 Flash output structured JSON
const resumeAnalysisResponseSchema = {
  type: Type.OBJECT,
  properties: {
    overallScore: { type: Type.INTEGER, description: "Overall evaluation score of the resume, from 0 to 100." },
    atsCompatibilityScore: { type: Type.INTEGER, description: "ATS Compatibility rating from 0 to 100." },
    contentQualityScore: { type: Type.INTEGER, description: "Content Quality rating from 0 to 100." },
    impactScore: { type: Type.INTEGER, description: "Impact Rating based on action verbs and quantifiable metrics, from 0 to 100." },
    skillsMatchScore: { type: Type.INTEGER, description: "Skills and keywords layout optimization rating, from 0 to 100." },
    grammarReadabilityScore: { type: Type.INTEGER, description: "Grammar, passive vs active voice, and layout spacing score, from 0 to 100." },
    
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of 3 to 5 clear, high-impact strengths identified in the resume."
    },
    areasForImprovement: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of 3 to 5 key structural or content areas that require revision."
    },
    missingKeywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Industry-standard keywords or technologies that are typically expected but missing."
    },
    atsRecommendations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Specific formatting recommendations (e.g. headers, fonts, tables, graphics guidance) to optimize for ATS scanners."
    },
    
    detailedSuggestions: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING, description: "Deep-dive feedback and rewrite examples for Professional Summary or Objective." },
        experience: { type: Type.STRING, description: "Specific bullet-by-bullet formulas or restructuring guidelines for Work Experience." },
        projects: { type: Type.STRING, description: "Guidance on outlining personal or work projects with technologies and metrics." },
        skills: { type: Type.STRING, description: "Optimal categorization and design advice for Technical and Soft Skills sections." },
        education: { type: Type.STRING, description: "Formatting and structure guidelines for Education, certifications, and academic details." }
      },
      required: ["summary", "experience", "projects", "skills", "education"]
    },
    
    recruiterVerdict: {
      type: Type.OBJECT,
      properties: {
        interviewReady: { type: Type.STRING, description: "Is this resume ready to land interviews? Must be 'Yes', 'No', or 'Almost' with brief explanation." },
        estimatedAtsPassRate: { type: Type.INTEGER, description: "Estimated percentage likelihood of successfully passing standard filters (e.g. 85)." },
        top3Improvements: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "The top 3 high-priority improvements the candidate should make to drastically bump up their score."
        }
      },
      required: ["interviewReady", "estimatedAtsPassRate", "top3Improvements"]
    },
    
    jobMatch: {
      type: Type.OBJECT,
      properties: {
        jobMatchScore: { type: Type.INTEGER, description: "The comparison match score against the job description from 0 to 100. Set to 0 if no job description is supplied." },
        missingJobKeywords: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific terms/technologies from the job description not present on the resume." },
        missingJobSkills: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Core competencies or soft skills from the job description absent from the resume." },
        missingJobQualifications: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Required certs, degree tiers, or experience duration requisites from the job description not met." },
        matchAnalysis: { type: Type.STRING, description: "Critical appraisal explaining how well the resume matches this job role and gaps." }
      },
      required: ["jobMatchScore", "missingJobKeywords", "missingJobSkills", "missingJobQualifications", "matchAnalysis"]
    }
  },
  required: [
    "overallScore", "atsCompatibilityScore", "contentQualityScore", "impactScore", 
    "skillsMatchScore", "grammarReadabilityScore", "strengths", "areasForImprovement", 
    "missingKeywords", "atsRecommendations", "detailedSuggestions", "recruiterVerdict",
    "jobMatch"
  ]
};

// API Endpoint to perform AI analysis
app.post("/api/analyze-resume", async (req, res) => {
  try {
    const { resumeText, resumeFile, jobDescription } = req.body;

    // Check if at least some resume material is provided
    if (!resumeText && !resumeFile) {
      return res.status(400).json({ error: "Please provide either resume text or upload an acceptable resume file." });
    }

    const ai = getGeminiClient();

    const parts: any[] = [];

    // Log input metadata (safely)
    console.log("Analyzing resume submission...");

    if (resumeFile && resumeFile.base64) {
      console.log(`Filing input supplied: Mode = file, MIME = ${resumeFile.mimeType}`);
      parts.push({
        inlineData: {
          mimeType: resumeFile.mimeType,
          data: resumeFile.base64
        }
      });
    }

    if (resumeText && resumeText.trim().length > 0) {
      console.log(`Filing text input supplied: Mode = copy-paste string (Length = ${resumeText.length})`);
      parts.push({
        text: `--- PRIMARY RESUME CONTENT ---\n\n${resumeText}\n\n---`
      });
    }

    if (jobDescription && jobDescription.trim().length > 0) {
      console.log(`Job description evaluation supplied (Length = ${jobDescription.length})`);
      parts.push({
        text: `--- TARGET JOB DESCRIPTION TO COMPARE AGAINST ---\n\n${jobDescription}\n\n---`
      });
    }

    // Main structural instructions to Gemini for comprehensive evaluation
    parts.push({
      text: `You are an elite, senior ATS (Applicant Tracking System) Resume Analyzer, Technical Recruiter, and professional Career Coach.
Analyze the provided resume material rigorously and produce a structured, professional evaluation report.

Core Evaluation criteria:
- **ATS Compatibility**: Check standard headers, parsing-friendliness, avoid graphical sliders/charts, correct headings, formatting.
- **Content Quality**: Review professional summary presence, completeness of histories, impact metrics.
- **Impact Score**: Action-oriented phrasing, metrics, quantified statistics, business accomplishments rather than dry chore lists.
- **Skills Match**: General technical & tool coverage, soft skills.
- **Grammar & Readability**: Clear voice, sentence structuring, layout readability.

If Job Description text is provided in the prompt, perform the following:
1. Compare resume capabilities against requirements.
2. Calculate a rigorous Job Match Score (0 - 100).
3. Identify relevant missing keywords, skills, qualifications.
4. Provide a professional match analysis.

If NO Job Description is provided, populate 'jobMatch' with default values: jobMatchScore=0, empty arrays for missing keywords/skills/qualifications, and let 'matchAnalysis' explain: "Please paste a target Job Description to see detailed comparison analytics."

Be highly technical and direct. Avoid generic, empty platitudes. Return a JSON object complying with the required schema.`
    });

    // Request analysis with high-demand retry and fallback capability
    console.log("[Gemini API] Requesting resume ATS analysis with resilience fallback support...");
    const modelsToTry = ["gemini-3.5-flash", "gemini-3.5-flash", "gemini-flash-latest"];
    let lastError: any = null;
    let response: any = null;

    for (let attempt = 0; attempt < modelsToTry.length; attempt++) {
      const currentModel = modelsToTry[attempt];
      console.log(`[Gemini API] Dispatching content request. Model: ${currentModel}, Attempt: ${attempt + 1}/${modelsToTry.length}`);
      try {
        response = await ai.models.generateContent({
          model: currentModel,
          contents: parts,
          config: {
            systemInstruction: "You are an expert ATS (Applicant Tracking System) evaluator and recruiter. Your feedback must be thorough, precise, actionable, and strictly formatted as JSON.",
            responseMimeType: "application/json",
            responseSchema: resumeAnalysisResponseSchema,
            temperature: 0.2 // Lower temp for factual, highly precise grading & feedback
          }
        });
        if (response && response.text) {
          console.log(`[Gemini API] Success using model: ${currentModel} on attempt ${attempt + 1}`);
          break;
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`[Gemini API] Error on attempt ${attempt + 1} with model ${currentModel}: ${err.message || err}`);
        if (attempt < modelsToTry.length - 1) {
          const delay = (attempt + 1) * 1500;
          console.log(`[Gemini API] Retrying in ${delay}ms...`);
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }

    if (!response || !response.text) {
      throw lastError || new Error("Failed to generate content from any available Gemini model instances.");
    }

    const parsedText = response.text;

    const data = JSON.parse(parsedText);
    res.json(data);

  } catch (error: any) {
    console.error("Analysis route error:", error);
    res.status(500).json({ error: error.message || "An error occurred during resume analysis processing." });
  }
});

// Configure Vite middleware and asset pathways
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: any, res: any) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Resume Analyzer Server active on port ${PORT}`);
  });
}

startServer();
