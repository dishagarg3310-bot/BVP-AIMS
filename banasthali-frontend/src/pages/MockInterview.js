import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import "../App.css";
import "./MockInterview.css";

function MockInterview() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const company = params.get("company") || "C-DAC";

  const [loading, setLoading] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentQ, setCurrentQ] = useState(0);
  const [evaluation, setEvaluation] = useState(null);
  const [finalScore, setFinalScore] = useState(null);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    setLoading(true);
    setQuestions([]);
    setAnswers({});
    setCurrentQ(0);
    setEvaluation(null);
    setFinalScore(null);

    try {
      const formData = new FormData();
      formData.append("company", company);
      const response = await axios.post("http://127.0.0.1:8000/mock-interview", formData);
      const text = response.data.questions;
      const parsed = text
        .split("\n")
        .filter((line) => line.trim().match(/^Q\d+/i))
        .map((line) => line.replace(/^Q\d+[:.]\s*/i, "").trim())
        .filter((line) => line.length > 0);
      setQuestions(parsed);
    } catch (error) {
      alert("Error! Make sure backend is running.");
    }
    setLoading(false);
  };

  const handleAnswer = (index, value) => {
    setAnswers((prev) => ({ ...prev, [index]: value }));
  };

  const handleSubmit = async () => {
    const answeredCount = Object.values(answers).filter(a => a.trim()).length;
    if (answeredCount === 0) {
      alert("Please answer at least one question!");
      return;
    }
    setEvaluating(true);

    let qa = "";
    questions.forEach((q, i) => {
      qa += `Q${i + 1}: ${q}\n`;
      qa += `Answer: ${answers[i] || "No answer provided"}\n\n`;
    });

    try {
      const formData = new FormData();
      formData.append("company", company);
      formData.append("questions_and_answers", qa);
      const response = await axios.post("http://127.0.0.1:8000/evaluate-interview", formData);
      const evalText = response.data.evaluation;
      setEvaluation(evalText);
      const scoreMatch = evalText.match(/FINAL SCORE:\s*(\d+)\/100/i);
      if (scoreMatch) setFinalScore(parseInt(scoreMatch[1]));
    } catch (error) {
      alert("Error evaluating! Make sure backend is running.");
    }
    setEvaluating(false);
  };

  const parseEvaluation = (text) => {
    const sections = [];
    const lines = text.split("\n");
    let current = null;
    for (let line of lines) {
      line = line.replace(/\*\*/g, "").trim();
      if (line.match(/^Q\d+ EVALUATION:/i)) {
        if (current) sections.push(current);
        current = { qNum: line.match(/\d+/)?.[0], score: "", good: "", improve: "", model: "" };
      } else if (current) {
        if (line.toLowerCase().startsWith("score:")) current.score = line.replace(/^score:\s*/i, "");
        else if (line.toLowerCase().startsWith("what was good:")) current.good = line.replace(/^what was good:\s*/i, "");
        else if (line.toLowerCase().startsWith("improve:")) current.improve = line.replace(/^improve:\s*/i, "");
        else if (line.toLowerCase().startsWith("model answer:")) current.model = line.replace(/^model answer:\s*/i, "");
      }
    }
    if (current) sections.push(current);
    return sections;
  };

  const getFinalFeedback = (text) => {
    const feedback = text.match(/OVERALL FEEDBACK:\s*(.+)/i)?.[1] || "";
    const focus = text.match(/FOCUS AREA:\s*(.+)/i)?.[1] || "";
    return { feedback, focus };
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "#10b981";
    if (score >= 60) return "#f5c518";
    return "#f87171";
  };

  return (
    <div className="mock-page">
      <div className="container">
        <div className="blob blob1"></div>
        <div className="blob blob2"></div>

        {/* ── Header — Resume Dashboard jaisa ── */}
        <div className="header">
          <div className="badge">🎓 Banasthali Vidyapith</div>
          <h1>BVP-AIMS</h1>
          <p>🎤 {company} Mock Interview</p>
        </div>

        {/* ── Back button — left side, resume dashboard jaisa ── */}
        <div className="mock-top-bar">
          <button className="back-btn" onClick={() => navigate("/interview-dashboard")}>
            ← Change Company
          </button>
          {!evaluation && !loading && questions.length > 0 && (
            <button className="back-btn" onClick={fetchQuestions}>
              🔄 New Questions
            </button>
          )}
          {evaluation && (
            <button className="back-btn" onClick={() => navigate("/interview-dashboard")}>
              🏢 Try Another Company
            </button>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="card" style={{ textAlign: "center", padding: "50px" }}>
            <div style={{ fontSize: "3rem", marginBottom: "16px" }}>⏳</div>
            <p style={{ color: "#60a5fa", fontWeight: "600", fontSize: "1rem" }}>
              Generating {company} interview questions...
            </p>
            <p style={{ color: "#6b7280", fontSize: "0.85rem", marginTop: "8px" }}>
              AI is preparing real questions for you
            </p>
          </div>
        )}

        {/* Evaluation Result */}
        {evaluation && (
          <>
            <div className="card" style={{ textAlign: "center", marginBottom: "20px" }}>
              <h3 className="tab-title">🎯 {company} Interview Result</h3>
              {finalScore !== null && (
                <div style={{
                  fontSize: "4rem", fontWeight: "800",
                  color: getScoreColor(finalScore),
                  fontFamily: "'Playfair Display', serif",
                  marginBottom: "8px"
                }}>
                  {finalScore}/100
                </div>
              )}
              <div style={{ color: "#9ca3af", fontSize: "0.9rem", marginBottom: "20px" }}>
                {finalScore >= 80 ? "🔥 Excellent Performance!" :
                 finalScore >= 60 ? "👍 Good — Keep Practicing!" :
                 "💪 Keep Going — Practice More!"}
              </div>
              {(() => {
                const { feedback, focus } = getFinalFeedback(evaluation);
                return (
                  <>
                    {feedback && (
                      <div className="info-item green" style={{ textAlign: "left", marginBottom: "8px" }}>
                        <span>💬</span><span>{feedback}</span>
                      </div>
                    )}
                    {focus && (
                      <div className="info-item red" style={{ textAlign: "left" }}>
                        <span>🎯</span><span><strong>Focus On:</strong> {focus}</span>
                      </div>
                    )}
                  </>
                );
              })()}
              <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
                <button className="analyze-btn" onClick={fetchQuestions} style={{ flex: 1 }}>
                  🔄 Try Again — {company}
                </button>
              </div>
            </div>

            <div className="tab-panel">
              <h3 className="tab-title">📋 Detailed Feedback</h3>
              {parseEvaluation(evaluation).map((section, i) => (
                <div key={i} style={{ marginBottom: "20px" }}>
                  <div className="project-title-bar" style={{
                    borderLeft: `4px solid ${parseInt(section.score) >= 7 ? "#10b981" : parseInt(section.score) >= 5 ? "#f5c518" : "#f87171"}`,
                    background: "rgba(255,255,255,0.03)"
                  }}>
                    Q{section.qNum} — Score: {section.score}
                    <span style={{ float: "right", fontSize: "0.8rem", color: "#9ca3af" }}>
                      {questions[parseInt(section.qNum) - 1]?.substring(0, 50)}...
                    </span>
                  </div>
                  {section.good && <div className="info-item green"><span>✅</span><span>{section.good}</span></div>}
                  {section.improve && <div className="info-item red"><span>⚠️</span><span>{section.improve}</span></div>}
                  {section.model && <div className="info-item blue"><span>💡</span><span>{section.model}</span></div>}
                </div>
              ))}
            </div>
          </>
        )}

        {/* Questions */}
        {questions.length > 0 && !evaluation && !loading && (
          <>
            <div className="interview-progress">
              <span>Q {currentQ + 1} of {questions.length}</span>
              <div className="progress-bar">
                <div className="progress-fill"
                  style={{ width: `${(Object.values(answers).filter(a => a.trim()).length / questions.length) * 100}%` }}
                ></div>
              </div>
              <span style={{ color: "#60a5fa", fontSize: "0.8rem", fontWeight: "700" }}>
                {Object.values(answers).filter(a => a.trim()).length}/{questions.length} answered
              </span>
            </div>

            <div className="card">
              <div className="question-number">QUESTION {currentQ + 1}</div>
              <div className="question-text">{questions[currentQ]}</div>
              <textarea
                className="answer-box"
                placeholder="Type your answer here..."
                value={answers[currentQ] || ""}
                onChange={(e) => handleAnswer(currentQ, e.target.value)}
              />
              <div className="question-nav">
                <button className="nav-btn"
                  onClick={() => setCurrentQ((prev) => Math.max(0, prev - 1))}
                  disabled={currentQ === 0}>
                  ← Previous
                </button>
                {currentQ < questions.length - 1 ? (
                  <button className="nav-btn next" onClick={() => setCurrentQ((prev) => prev + 1)}>
                    Next →
                  </button>
                ) : (
                  <button className="nav-btn finish" onClick={handleSubmit} disabled={evaluating}>
                    {evaluating ? "⏳ Evaluating..." : "✅ Submit & Get Score"}
                  </button>
                )}
              </div>
            </div>

            <div className="card">
              <h2>📋 All Questions — {company}</h2>
              {questions.map((q, i) => (
                <div key={i}
                  className={`question-item ${currentQ === i ? "active-q" : ""} ${answers[i]?.trim() ? "answered" : ""}`}
                  onClick={() => setCurrentQ(i)}>
                  <span className="q-num">Q{i + 1}</span>
                  <span className="q-text">{q}</span>
                  {answers[i]?.trim() && <span className="q-done">✅</span>}
                </div>
              ))}
              <button className="analyze-btn" style={{ marginTop: "16px" }} onClick={handleSubmit} disabled={evaluating}>
                {evaluating ? <span><span className="spinner-inline"></span> AI Evaluating...</span> : "🎯 Submit & Get Score"}
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  );
}

export default MockInterview;