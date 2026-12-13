# BriefReady 🚀
### AI-Powered Client Requirement Analysis

BriefReady is an AI-powered web application that transforms unstructured client project requests into clear, structured and actionable project briefs.

It helps developers and project teams understand what clients actually need before starting development.

## ✨ Key Features

- **AI Requirement Analysis:** Analyzes client requests using Google Gemini AI.
- **Confirmed Requirements:** Identifies requirements explicitly mentioned by the client.
- **Unclear Requirements:** Highlights ambiguous details that need clarification.
- **Missing Requirements:** Identifies important information that the client has not provided.
- **Project Brief Generator:** Generates an editable, structured project brief.
- **Clarification Questions:** Suggests questions to ask clients.
- **Project Checklist:** Creates a checklist to help organize project work.
- **Progress Tracking:** Tracks checklist completion.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend user interface |
| Vite | Frontend development and build |
| CSS | Styling and responsive design |
| Node.js | Backend runtime |
| Express.js | Backend API |
| Google Gemini API | AI-powered requirement analysis |

## ⚙️ How It Works

1. Enter a client's project request.
2. Submit the request for AI analysis.
3. Review confirmed, unclear and missing requirements.
4. Generate and edit the project brief.
5. Review clarification questions.
6. Use the project checklist to organize the work.

## 💻 Run Locally

### Prerequisites
- Node.js
- npm
- Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/alhatshrawani-developer/briefready.git
cd briefready
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Never upload your actual API key to GitHub.

### 4. Start the backend

Open a terminal and run:

```bash
npm run server
```

### 5. Start the frontend

Open another terminal and run:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 🎯 Project Goal

BriefReady aims to reduce misunderstandings between clients and developers by turning vague project ideas into clear requirements and actionable plans.

## 🚀 Future Improvements — Round 3

1. Smarter detection of conflicting and ambiguous requirements.
2. Interactive client clarification and dynamic brief updates.
3. Exportable professional project briefs and implementation plans.

## 🚀 Live Demo

**Try BriefReady here:** https://briefready-lac-chi.vercel.app

BriefReady is an AI-powered application that transforms unstructured client project requests into structured requirement analysis using Google Gemini.


## 👩‍💻 Built For

**TryHackingMe Hackathon**

**Project:** BriefReady


