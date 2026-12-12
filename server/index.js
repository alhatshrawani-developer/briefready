
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: "50kb" }));

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error("Missing GEMINI_API_KEY in server environment.");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });

const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

// Wait helper
const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// Retry Gemini when temporary errors occur
async function generateWithRetry(prompt) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await ai.models.generateContent({
        model: MODEL,
        contents: prompt,
        config: {
          temperature: 0.1,
          responseMimeType: "application/json"
        }
      });
    } catch (error) {
      const message = String(error.message || "");
      const status = Number(error.status || error.code);

      const temporaryError =
        status === 503 ||
        status === 429 ||
        /UNAVAILABLE|high demand|RESOURCE_EXHAUSTED/i.test(message);

      if (!temporaryError || attempt === 2) {
        throw error;
      }

      console.log(
        `Gemini temporarily unavailable. Retry ${attempt + 1}/2...`
      );

      await sleep(1500 * (attempt + 1));
    }
  }

  throw new Error("Gemini could not complete the analysis.");
}

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "BriefReady backend is running."
  });
});

// Analyze client project request
app.post("/api/analyze", async (req, res) => {
  try {
    const requestText = req.body?.request;

    if (typeof requestText !== "string" || !requestText.trim()) {
      return res.status(400).json({
        error: "Please provide a project request."
      });
    }

    if (requestText.length > 10000) {
      return res.status(400).json({
        error: "Project request must be under 10,000 characters."
      });
    }

    const prompt = `
You are BriefReady, a strict and evidence-based project requirement analyst.

Analyze the following client request.

CLIENT REQUEST:
"""
${requestText}
"""

RULES:

1. CONFIRMED REQUIREMENTS
- Include only details explicitly requested by the client.
- Every confirmed item MUST contain an exact quotation copied from the request.
- Never invent pages, features, technologies or deliverables.
- Example: "Build a modern website" confirms that a website is requested, but does not confirm its pages or features.

2. UNCLEAR REQUIREMENTS
- Identify details mentioned by the client that lack sufficient explanation.
- Examples: modern, professional, user-friendly, quickly, affordable.
- Every unclear item MUST contain exact evidence from the request.
- Explain what needs clarification.

3. MISSING INFORMATION
- Identify important project information that has not been provided.
- Consider project purpose, target audience, pages, features, content, branding, budget, deadline, technology and hosting.
- Include only relevant missing information.
- Never present missing information as a confirmed requirement.

4. ASSUMPTION FIREWALL
- Never convert assumptions or recommendations into client requirements.
- Do not assume login, payments, databases, dashboards or other features.
- Do not invent deliverables.

5. CLIENT QUESTIONS
- Generate clear questions addressing actual unclear and missing information.
- Prioritize important scope decisions.
- Avoid duplicate questions.
- Maximum 7 questions.

6. PROJECT BRIEF
- Use confirmed information only.
- Do not add invented pages, features or technologies.
- Put unresolved information under unresolvedItems.
- Prefix unresolved information with "To be confirmed:".

7. PROJECT CHECKLIST
- Generate tasks only for specific, actionable deliverables explicitly requested by the client.
- Each task must relate to a confirmed requirement.
- Do not generate generic tasks such as "Plan the website" or "Build the project".
- If no actionable deliverables are explicitly confirmed, return an empty checklist.
- Do not convert vague descriptions into implementation tasks.

Return ONLY valid JSON in this exact structure:

{
  "confirmed": [
    {
      "title": "Requirement name",
      "description": "What the client explicitly requested",
      "evidence": "Exact phrase copied from the request"
    }
  ],
  "unclear": [
    {
      "title": "Requirement name",
      "description": "What needs clarification",
      "evidence": "Exact phrase copied from the request"
    }
  ],
  "missing": [
    {
      "title": "Missing information",
      "description": "Why this information needs confirmation"
    }
  ],
  "questions": [
    "A clear question to ask the client"
  ],
  "brief": {
    "projectOverview": "A short overview based only on confirmed information",
    "deliverables": [],
    "constraints": [],
    "unresolvedItems": []
  },
  "checklist": []
}

If there are no items in a category, return an empty array.
`;

    // Generate response with automatic retry
    const response = await generateWithRetry(prompt);

    const rawText = response.text;

    if (!rawText) {
      throw new Error("Gemini returned an empty response.");
    }

    let result;

    try {
      let cleanedText = rawText
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "");

      cleanedText = cleanedText.replace(
        /^(\s*)\\?-\s*(?="[^"]+"\s*:)/gm,
        "$1"
      );

      result = JSON.parse(cleanedText);
    } catch (parseError) {
      console.error("Invalid Gemini JSON:", rawText);
      console.error("JSON parsing error:", parseError.message);

      throw new Error("Gemini returned invalid JSON. Please try again.");
    }

    // Verify exact evidence
    const verifiedConfirmed = (result.confirmed || []).filter(
      (item) =>
        typeof item.evidence === "string" &&
        item.evidence.length > 0 &&
        requestText.includes(item.evidence)
    );

    const verifiedUnclear = (result.unclear || []).filter(
      (item) =>
        typeof item.evidence === "string" &&
        item.evidence.length > 0 &&
        requestText.includes(item.evidence)
    );

    // Prepare safe response
    const safeResult = {
      confirmed: verifiedConfirmed,

      unclear: verifiedUnclear,

      missing: Array.isArray(result.missing)
        ? result.missing
        : [],

      questions: Array.isArray(result.questions)
        ? result.questions
        : [],

      brief: result.brief || {
        projectOverview: "To be confirmed",
        deliverables: [],
        constraints: [],
        unresolvedItems: []
      },

      checklist: Array.isArray(result.checklist)
        ? result.checklist
            .map((item) =>
              typeof item === "string" ? item : item?.task
            )
            .filter(Boolean)
        : []
    };

    return res.json(safeResult);

  } catch (error) {
    console.error("Analysis error:", error);

    const message = String(error.message || "");
    const status = Number(error.status || error.code);

    const temporaryError =
      status === 503 ||
      status === 429 ||
      /UNAVAILABLE|high demand|RESOURCE_EXHAUSTED/i.test(message);

    return res.status(temporaryError ? 503 : 500).json({
      error: temporaryError
        ? "Gemini AI is temporarily busy. Please try again in a minute."
        : "Unable to analyze the request. Please try again."
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`BriefReady backend running on port ${PORT}`);
});
