
import { useState } from "react";
import "./App.css";

const sampleRequest =
  "Build a modern website for my clothing brand. It should have a homepage, product page, shopping cart and payment option. Make it mobile-friendly. I need it completed quickly.";

function App() {
  const [request, setRequest] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [brief, setBrief] = useState("");
  const [checkedTasks, setCheckedTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const confirmed = analysis?.confirmed || [];
  const unclear = analysis?.unclear || [];
  const missing = analysis?.missing || [];
  const questions = analysis?.questions || [];
  const tasks = analysis?.checklist || [];

  const createBrief = (data) => {
    const project = data.brief || {};

    return `PROJECT OVERVIEW

${project.projectOverview || "To be confirmed"}

CONFIRMED DELIVERABLES
${(project.deliverables || []).map((item) => "- " + item).join("\n") || "To be confirmed"}

CONFIRMED CONSTRAINTS
${(project.constraints || []).map((item) => "- " + item).join("\n") || "To be confirmed"}

UNRESOLVED DETAILS
${(project.unresolvedItems || []).map((item) => "- " + item).join("\n") || "To be confirmed"}

IMPORTANT: All unresolved details must be confirmed with the client before implementation.`;
  };

  // Analyze either the textarea request or a supplied sample request.
  const handleAnalyze = async (requestToAnalyze = request) => {
    const textToAnalyze = requestToAnalyze.trim();

    if (!textToAnalyze) {
      setError("Please paste a project request first.");
      return;
    }

    if (loading) return;

    setRequest(requestToAnalyze);
    setLoading(true);
    setError("");
    setAnalysis(null);
    setBrief("");
    setCheckedTasks([]);

    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";
      const response = await fetch(`${API_URL}/api/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ request: textToAnalyze }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Analysis failed. Please try again.");
      }

      if (
        !data ||
        !Array.isArray(data.confirmed) ||
        !Array.isArray(data.unclear) ||
        !Array.isArray(data.missing) ||
        !Array.isArray(data.questions) ||
        !Array.isArray(data.checklist) ||
        !data.brief
      ) {
        throw new Error(
          "The AI returned an unexpected response. Please try again."
        );
      }

      setAnalysis(data);
      setBrief(createBrief(data));

      setTimeout(() => {
        document.getElementById("analysis-results")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 300);
    } catch (err) {
      console.error("Analysis error:", err);

      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to the backend. Make sure your backend server is running on port 3001."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSample = () => {
    setRequest(sampleRequest);
    setAnalysis(null);
    setBrief("");
    setError("");
    setCheckedTasks([]);

    handleAnalyze(sampleRequest);
  };

  const toggleTask = (index) => {
    setCheckedTasks((previous) =>
      previous.includes(index)
        ? previous.filter((item) => item !== index)
        : [...previous, index]
    );
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      alert("Copied successfully!");
    } catch {
      alert("Copy failed. Please select and copy manually.");
    }
  };

  const copyChecklist = () => {
    copyText(tasks.map((task) => `- ${task}`).join("\n"));
  };

  const copyQuestions = () => {
    copyText(
      questions.map((question, index) => `${index + 1}. ${question}`).join("\n")
    );
  };

  return (
    <div className="app">
      <header className="navbar">
        <a className="brand" href="#home">
          <div className="brand-icon">B</div>
          <span>BriefReady</span>
        </a>

        <nav>
          <a href="#home">Home</a>
          <a href="#how-it-works">How it works</a>
          <a href="#about">About</a>
        </nav>

        <button
          className="nav-button"
          onClick={() => document.getElementById("request-box")?.focus()}
        >
          Get Started →
        </button>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="eyebrow">
            <span className="status-dot"></span>
            SMARTER PROJECT PLANNING
          </div>

          <h1>
            Turn vague requests into
            <span> crystal-clear briefs.</span>
          </h1>

          <p className="hero-description">
            Stop guessing what your clients mean. BriefReady transforms
            unclear project requests into structured, actionable project
            briefs.
          </p>

          <div className="trust-line">
            <span>✓</span> Clear requirements
            <span>✓</span> Fewer misunderstandings
            <span>✓</span> Better projects
          </div>
        </section>

        <section className="workspace">
          <div className="workspace-heading">
            <div>
              <span className="section-label">START YOUR ANALYSIS</span>
              <h2>What does your client need?</h2>
              <p>Paste the project request below to get started.</p>
            </div>
            <div className="ai-badge">✦ GEMINI AI POWERED</div>
          </div>

          <div className="input-card">
            <div className="input-header">
              <label htmlFor="request-box">CLIENT PROJECT REQUEST</label>
              <span>{request.length} characters</span>
            </div>

            <textarea
              id="request-box"
              placeholder="Paste your client's project request here..."
              value={request}
              onChange={(event) => {
                setRequest(event.target.value);
                setAnalysis(null);
                setError("");
              }}
            />

            <div className="input-footer">
              <button
                className="sample-button"
                onClick={handleSample}
                disabled={loading}
              >
                ↳ {loading ? "Analyzing sample..." : "Try a sample request"}
              </button>

              <button
                className="analyze-button"
                onClick={() => handleAnalyze()}
                disabled={loading}
              >
                {loading ? "Analyzing with Gemini..." : "Analyze Request →"}
              </button>
            </div>
          </div>

          {loading && (
            <p className="panel-description" role="status">
              Gemini is reviewing your request. This may take a few seconds...
            </p>
          )}

          {error && (
            <div className="result-panel" role="alert">
              <strong>Analysis could not be completed</strong>
              <p>{error}</p>
            </div>
          )}
        </section>

        {analysis && (
          <section className="results-section" id="analysis-results">
            <div className="results-heading">
              <div>
                <span className="section-label">PROJECT REVIEW</span>
                <h2>Your requirement analysis</h2>
                <p>
                  Review the requirements and resolve unanswered questions.
                </p>
              </div>
              <span className="demo-label">LIVE AI ANALYSIS · GEMINI</span>
            </div>

            <div className="summary-grid">
              <div className="summary-card confirmed-card">
                <span>✓</span>
                <strong>{confirmed.length}</strong>
                <p>Confirmed</p>
              </div>

              <div className="summary-card unclear-card">
                <span>?</span>
                <strong>{unclear.length}</strong>
                <p>Unclear</p>
              </div>

              <div className="summary-card missing-card">
                <span>!</span>
                <strong>{missing.length}</strong>
                <p>Missing</p>
              </div>
            </div>

            <div className="result-columns">
              <div className="result-panel">
                <div className="panel-heading">
                  <h3>✓ Confirmed requirements</h3>
                  <span className="result-count">{confirmed.length}</span>
                </div>

                {confirmed.length === 0 ? (
                  <p className="panel-description">
                    No confirmed requirements were identified.
                  </p>
                ) : (
                  confirmed.map((item, index) => (
                    <div className="requirement-item" key={index}>
                      <strong>{item.title}</strong>
                      <p>{item.description}</p>
                      <div className="evidence">
                        <span>Original evidence:</span> "{item.evidence}"
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="result-panel">
                <div className="panel-heading">
                  <h3>? Unclear requirements</h3>
                  <span className="result-count">{unclear.length}</span>
                </div>

                {unclear.length === 0 ? (
                  <p className="panel-description">
                    No unclear requirements were identified.
                  </p>
                ) : (
                  unclear.map((item, index) => (
                    <div className="requirement-item" key={index}>
                      <strong>{item.title}</strong>
                      <p>{item.description}</p>
                      <div className="evidence">
                        <span>Original evidence:</span> "{item.evidence}"
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="result-panel missing-panel">
              <div className="panel-heading">
                <h3>! Missing information</h3>
                <span className="result-count">{missing.length}</span>
              </div>

              <p className="panel-description">
                These details were not specified in the request.
              </p>

              {missing.length === 0 ? (
                <p>No missing information was identified.</p>
              ) : (
                <div className="missing-list">
                  {missing.map((item, index) => (
                    <div className="missing-item" key={index}>
                      <span>?</span>
                      <div>
                        {typeof item === "string" ? item : item.title}
                        {typeof item === "object" && item.description && (
                          <p>{item.description}</p>
                        )}
                      </div>
                      <small>To be confirmed</small>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="result-panel brief-panel">
              <div className="panel-heading">
                <div>
                  <span className="section-label">PROJECT DOCUMENT</span>
                  <h3>Editable project brief</h3>
                </div>
                <button
                  className="small-action"
                  onClick={() => copyText(brief)}
                >
                  Copy brief
                </button>
              </div>

              <p className="panel-description">
                Edit this brief before sharing it with your client.
              </p>

              <textarea
                className="brief-editor"
                value={brief}
                onChange={(event) => setBrief(event.target.value)}
                aria-label="Editable project brief"
              />
            </div>

            <div className="result-panel checklist-panel">
              <div className="panel-heading">
                <h3>Project checklist</h3>
                <span className="result-count">
                  {checkedTasks.length}/{tasks.length}
                </span>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${
                      tasks.length
                        ? (checkedTasks.length / tasks.length) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>

              {tasks.length === 0 ? (
                <p className="panel-description">
                  No confirmed checklist tasks were generated.
                </p>
              ) : (
                tasks.map((task, index) => (
                  <label className="checklist-item" key={index}>
                    <input
                      type="checkbox"
                      checked={checkedTasks.includes(index)}
                      onChange={() => toggleTask(index)}
                    />
                    <span
                      className={
                        checkedTasks.includes(index) ? "task-completed" : ""
                      }
                    >
                      {task}
                    </span>
                  </label>
                ))
              )}

              <button className="small-action" onClick={copyChecklist}>
                Copy checklist
              </button>
            </div>

            <div className="result-panel questions-panel">
              <div className="panel-heading">
                <h3>Questions to ask your client</h3>
                <span className="result-count">{questions.length}</span>
              </div>

              <p className="panel-description">
                Clarify these important details before beginning work.
              </p>

              {questions.map((question, index) => (
                <div className="question-item" key={index}>
                  <span>{index + 1}</span>
                  <p>{question}</p>
                </div>
              ))}

              <button className="small-action" onClick={copyQuestions}>
                Copy all questions
              </button>
            </div>

            <p className="demo-disclaimer">
              AI-generated analysis. Review all classifications and evidence
              before sharing the brief with your client.
            </p>
          </section>
        )}

        <section className="features" id="how-it-works">
          <div className="features-heading">
            <span className="section-label">HOW BRIEFREADY HELPS</span>
            <h2>From confusion to clarity.</h2>
            <p>
              Everything you need to understand a project before you build it.
            </p>
          </div>

          <div className="feature-grid">
            <article className="feature-card">
              <div className="feature-icon purple">✓</div>
              <h3>Confirmed Requirements</h3>
              <p>
                Identify what your client has clearly specified, with
                supporting evidence from their original request.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-icon orange">?</div>
              <h3>Unclear Requirements</h3>
              <p>
                Discover vague statements and details that need clarification.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-icon blue">!</div>
              <h3>Missing Information</h3>
              <p>
                Find unanswered questions about scope, deadlines, budget
                and deliverables.
              </p>
            </article>
          </div>
        </section>

        <section className="bottom-cta" id="about">
          <h2>Build with clarity. Deliver with confidence.</h2>
          <p>Start with a better understanding of every project.</p>
          <button
            onClick={() =>
              document.getElementById("request-box")?.focus()
            }
          >
            Create your project brief →
          </button>
        </section>
      </main>

      <footer>
        <div className="brand footer-brand">
          <div className="brand-icon">B</div>
          <span>BriefReady</span>
        </div>
        <p>Clarity before creativity.</p>
        <span>© 2026 BriefReady. Built for better projects.</span>
      </footer>
    </div>
  );
}

export default App;
