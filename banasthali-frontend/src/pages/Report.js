import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import "../App.css";

function Report() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state;
  const [activeTab, setActiveTab] = useState("technical");

  if (!result) {
    navigate("/");
    return null;
  }

  const parseScore = (text) => {
    const scores = {};
    const lines = text.split("\n");
    lines.forEach((line) => {
      if (line.toLowerCase().includes("technical skills") && line.includes("/100"))
        scores.technical = line.match(/(\d+)\/100/)?.[1];
      if (line.toLowerCase().includes("projects") && line.includes("/100"))
        scores.projects = line.match(/(\d+)\/100/)?.[1];
      if (line.toLowerCase().includes("communication") && line.includes("/100"))
        scores.communication = line.match(/(\d+)\/100/)?.[1];
      if (line.toLowerCase().includes("overall readiness") && line.includes("/100"))
        scores.overall = line.match(/(\d+)\/100/)?.[1];
    });
    return scores;
  };

  const scores = parseScore(result.analysis);

  const parseSection = (text, startKeyword, endKeywords) => {
    const lines = text.split("\n");
    let capturing = false;
    const parsed = [];
    for (let line of lines) {
      const upperLine = line.toUpperCase().trim();
      const upperKeyword = startKeyword.toUpperCase().trim();
      if (upperLine.includes(upperKeyword)) {
        capturing = true;
        continue;
      }
      if (capturing) {
        const shouldStop = endKeywords.some(k =>
          upperLine.includes(k.toUpperCase().trim()) && upperLine.length < 50
        );
        if (shouldStop) break;
        const clean = line.replace(/\*\*/g, "").trim();
        if (clean.length > 2) parsed.push(clean);
      }
    }
    return parsed;
  };

  const scoreReasons = parseSection(result.analysis, "SCORE REASONS", ["STRENGTHS", "SKILL GAPS"]);
  const strengths = parseSection(result.analysis, "STRENGTHS", ["SKILL GAPS", "SENIOR ADVICE"]);
  const skillGaps = parseSection(result.analysis, "SKILL GAPS", ["SENIOR ADVICE", "PROJECT IMPROVEMENTS", "7-DAY"]);
  const projectImprovements = parseSection(result.analysis, "PROJECT IMPROVEMENTS", ["RECOMMENDED", "7-DAY"]);
  const recommendedProjects = parseSection(result.analysis, "RECOMMENDED PROJECTS", ["7-DAY", "SENIOR"]);
  const seniorAdvice = parseSection(result.analysis, "SENIOR ADVICE:", ["7-DAY", "PROJECT IMP", "SCORE", "RECOMMENDED", "COMMUNICATION"]);
  const dayPlan = parseSection(result.analysis, "7-DAY PLAN:", ["SENIOR ADVICE", "COMMUNICATION", "---"]);
  const communicationTips = parseSection(result.analysis, "COMMUNICATION TIPS:", ["SENIOR ADVICE", "7-DAY", "---"]);

  // Skill gaps group karo
  const groupedGaps = () => {
    const gaps = [];
    let currentGap = null;
    skillGaps.forEach((line) => {
      const isGapName = line.match(/^-?\s*gap\s*\d+:/i) || line.startsWith("- Gap") || line.startsWith("Gap");
      const isWhy = line.toLowerCase().includes("why") && line.toLowerCase().includes("needs it");
      const isHow = line.toLowerCase().startsWith("how to learn");
      if (isGapName) {
        if (currentGap) gaps.push(currentGap);
        currentGap = { name: line.replace(/^-?\s*gap\s*\d+:\s*/i, "").trim(), why: "", how: "" };
      } else if (isWhy && currentGap) {
        currentGap.why = line.replace(/^why [^:]+:\s*/i, "").trim();
      } else if (isHow && currentGap) {
        currentGap.how = line.replace(/^how to learn:\s*/i, "").trim();
      }
    });
    if (currentGap) gaps.push(currentGap);
    return gaps;
  };

  const renderProjectLine = (p, i) => {
    const isProjectLine = p.match(/^\d+\.\s*project:/i) || p.toLowerCase().startsWith("project:");
    const isCurrentLine = p.toLowerCase().startsWith("current:");
    const isAddLine = p.toLowerCase().startsWith("add for");
    const isWhyLine = p.toLowerCase().startsWith("why");
    const isHowLine = p.toLowerCase().startsWith("how to");

    if (isProjectLine) return (
      <div key={i} className="project-title-bar">
        🗂️ {p.replace(/^\d+\.\s*/i, "").replace(/^project:\s*/i, "")}
      </div>
    );
    if (isCurrentLine) return (
      <div key={i} className="info-item blue">
        <span className="label-tag label-project">Current</span>
        <span>{p.replace(/^current:\s*/i, "")}</span>
      </div>
    );
    if (isAddLine) return (
      <div key={i} className="info-item green">
        <span className="label-tag label-strength">Add</span>
        <span>{p.replace(/^add for [^:]+:\s*/i, "")}</span>
      </div>
    );
    if (isWhyLine) return (
      <div key={i} className="info-item yellow">
        <span className="label-tag label-advice">Why</span>
        <span>{p.replace(/^why [^:]+:\s*/i, "")}</span>
      </div>
    );
    if (isHowLine) return (
      <div key={i} className="info-item red">
        <span className="label-tag label-gap">How</span>
        <span>{p.replace(/^how to add:\s*/i, "")}</span>
      </div>
    );
    return (
      <div key={i} className="info-item blue">
        <span className="label-tag label-project">Step</span>
        <span>{p}</span>
      </div>
    );
  };

  return (
    <div className="container">
      <div className="blob blob1"></div>
      <div className="blob blob2"></div>

      {/* Header */}
      <div className="header">
        <div className="badge">🎓 Banasthali Vidyapith</div>
        <h1>BVP-AIMS</h1>
        <p>Analysis Report — {result.company}</p>
      </div>

      {/* Buttons Row */}
      <div className="btn-row">
        <button className="back-btn" onClick={() => navigate("/")}>
          ← Back to Home
        </button>
        <a href={`http://127.0.0.1:8000/download-report/${result.company}`} target="_blank" rel="noreferrer" className="download-btn">
          📥 Download PDF Report
        </a>
      </div>

      {/* Score Cards */}
      <div className="score-grid">
        {[
          { key: "technical", label: "Technical Skills", isOverall: false },
          { key: "projects", label: "Projects", isOverall: false },
          { key: "communication", label: "Communication", isOverall: false },
          { key: "overall", label: `Overall ${result.company} Readiness`, isOverall: true },
        ].map(({ key, label, isOverall }) => (
          <div
            key={key}
            className={`score-card clickable ${isOverall ? "overall" : ""} ${activeTab === key ? "card-active" : ""}`}
            onClick={() => setActiveTab(key)}
          >
            <div className={`score-number ${isOverall ? "gold-text" : ""}`}>
              {scores[key] || "?"}
            </div>
            <div className="score-label">{label}</div>
            <div className="score-bar">
              <div
                className={`score-fill ${isOverall ? "overall-fill" : ""}`}
                style={{ width: `${scores[key] || 0}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>

      {/* Extra Tab Buttons */}
      <div className="tab-bar" style={{ display: "flex" }}>
        <button
          className={`tab-btn ${activeTab === "plan" ? "tab-active" : ""}`}
          onClick={() => setActiveTab("plan")}
        >
          📅 7-Day Plan
        </button>
        <button
          className={`tab-btn ${activeTab === "advice" ? "tab-active" : ""}`}
          onClick={() => setActiveTab("advice")}
        >
          💡 Senior Advice
        </button>
        <button
          className={`tab-btn`}
          onClick={() => navigate("/recommended-projects", {
            state: { projects: recommendedProjects, company: result.company }
          })}
        >
          ⭐ Recommended Projects
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">

        {/* Technical Skills Tab */}
        {activeTab === "technical" && (
          <div className="tab-panel">
            <h3 className="tab-title">📊 Technical Skills Analysis</h3>

            {scoreReasons.length > 0 && (
              <div className="section-block">
                <h4 className="section-heading">🔍 Score Breakdown</h4>
                {scoreReasons.map((line, i) => (
                  <p key={i} className="section-line">{line}</p>
                ))}
              </div>
            )}

            {strengths.length > 0 && (
              <div className="section-block">
                <h4 className="section-heading">💪 Your Strengths</h4>
                {strengths.map((s, i) => (
                  <div key={i} className="info-item green">
                    <span className="label-tag label-strength">Strength {i + 1}</span>
                    <span>{s}</span>
                  </div>
                ))}
              </div>
            )}

            {groupedGaps().length > 0 && (
              <div className="section-block">
                <h4 className="section-heading">🎯 Skill Gaps for {result.company}</h4>
                {groupedGaps().map((gap, i) => (
                  <div key={i} style={{ marginBottom: "16px" }}>
                    <div className="project-title-bar" style={{ borderLeft: "4px solid #f87171", background: "rgba(239,68,68,0.08)" }}>
                      ⚠️ Gap {i + 1}: {gap.name}
                    </div>
                    {gap.why && (
                      <div className="info-item yellow">
                        <span className="label-tag label-advice">WHY</span>
                        <span>{gap.why}</span>
                      </div>
                    )}
                    {gap.how && (
                      <div className="info-item green">
                        <span className="label-tag label-strength">How to Learn</span>
                        <span>{gap.how}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Projects Tab */}
        {activeTab === "projects" && (
          <div className="tab-panel">
            <h3 className="tab-title">🚀 Project Analysis</h3>
            {projectImprovements.length > 0 && (
              <div className="section-block">
                <h4 className="section-heading">🔧 Improve Existing Projects</h4>
                {projectImprovements.map((p, i) => renderProjectLine(p, i))}
              </div>
            )}
          </div>
        )}

        {/* Communication Tab */}
        {activeTab === "communication" && (
          <div className="tab-panel">
            <h3 className="tab-title">💬 Communication Score</h3>

            {scoreReasons.filter(l => l.toLowerCase().includes("communication")).length > 0 && (
              <div className="section-block">
                <h4 className="section-heading">🔍 AI Analysis — Your Resume</h4>
                {scoreReasons
                  .filter(l => l.toLowerCase().includes("communication"))
                  .map((l, i) => (
                    <p key={i} className="section-line">{l}</p>
                  ))}
              </div>
            )}

            {communicationTips.length > 0 && (
              <div className="section-block">
                <h4 className="section-heading">📝 How to Improve — Personalized</h4>
                {communicationTips.map((tip, i) => (
                  <div key={i} className="info-item green">
                    <span className="label-tag label-strength">Tip {i + 1}</span>
                    <span>{tip.replace(/^tip \d+:\s*/i, "")}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Overall Tab */}
        {activeTab === "overall" && (
          <div className="tab-panel">
            <h3 className="tab-title">🎯 Overall {result.company} Readiness</h3>
            <div className="section-block">
              <h4 className="section-heading">📊 Score Summary</h4>
              {[
                { label: "Technical Skills", score: scores.technical },
                { label: "Projects", score: scores.projects },
                { label: "Communication", score: scores.communication },
                { label: "Overall Readiness", score: scores.overall },
              ].map((item, i) => (
                <div key={i} className="summary-row">
                  <span className="summary-label">{item.label}</span>
                  <div className="summary-bar">
                    <div className="summary-fill" style={{ width: `${item.score || 0}%` }}></div>
                  </div>
                  <span className="summary-score">{item.score || "?"}/100</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7-Day Plan Tab */}
        {activeTab === "plan" && (
          <div className="tab-panel">
            <h3 className="tab-title">📅 7-Day Preparation Plan for {result.company}</h3>
            <div className="section-block">
              <h4 className="section-heading">📌 Your Personalized Plan</h4>
              {dayPlan.length > 0 ? (
                dayPlan.map((day, i) => (
                  <div key={i} className="day-item">
                    <span className="label-tag label-day">Day {i + 1}</span>
                    <span>{day}</span>
                  </div>
                ))
              ) : (
                <p className="section-line">Run analysis to get your personalized plan!</p>
              )}
            </div>
          </div>
        )}

        {/* Senior Advice Tab */}
        {activeTab === "advice" && (
          <div className="tab-panel">
            <h3 className="tab-title">💡 Senior Advice for {result.company}</h3>
            <div className="section-block">
              <h4 className="section-heading">🎓 From a Senior Who Cleared {result.company}</h4>
              {seniorAdvice.length > 0 ? (
                seniorAdvice.map((advice, i) => (
                  <div key={i} className="info-item yellow">
                    <span className="label-tag label-advice">Tip {i + 1}</span>
                    <span>{advice.replace(/^tip \d+:\s*/i, "")}</span>
                  </div>
                ))
              ) : (
                <p className="section-line">Run analysis to get personalized senior advice!</p>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default Report;