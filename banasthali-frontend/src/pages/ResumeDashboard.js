import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../App.css";

const companies = ["C-DAC", "NIC", "TCS", "Infosys", "Wipro"];

function ResumeDashboard() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [company, setCompany] = useState("C-DAC");
  const [loading, setLoading] = useState(false);
  const [activeAgent, setActiveAgent] = useState(-1);
  const [dragOver, setDragOver] = useState(false);

  const agents = [
    { icon: "🔍", name: "Researcher Agent", desc: "Analyzing resume & finding skill gaps" },
    { icon: "💻", name: "Coder Agent", desc: "Suggesting project improvements" },
    { icon: "📋", name: "Reviewer Agent", desc: "Creating 7-day preparation plan" },
  ];

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped?.type === "application/pdf") setFile(dropped);
    else alert("Please upload a PDF file!");
  };

  const handleSubmit = async () => {
    if (!file) {
      alert("Please upload a resume first!");
      return;
    }

    setLoading(true);
    setActiveAgent(0);

    const interval = setInterval(() => {
      setActiveAgent((prev) => {
        if (prev < 2) return prev + 1;
        clearInterval(interval);
        return prev;
      });
    }, 10000);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("company", company);

      const response = await axios.post("http://127.0.0.1:8000/analyze", formData);
      clearInterval(interval);
      setActiveAgent(-1);
      navigate("/report", { state: response.data });
    } catch (error) {
      clearInterval(interval);
      setActiveAgent(-1);
      alert("Error! Make sure backend is running.");
    }

    setLoading(false);
  };

  return (
    <div className="container">
      <div className="blob blob1"></div>
      <div className="blob blob2"></div>

      {/* Header */}
      <div className="header">
        <div className="badge">🎓 Banasthali Vidyapith</div>
        <h1>BVP-AIMS</h1>
        <p>📊 Resume Analysis Dashboard</p>
      </div>

      {/* Back */}
      <div className="btn-row">
        <button className="back-btn" onClick={() => navigate("/")}>
          ← Back to Home
        </button>
      </div>

      {/* Main Content */}
      <div className="rd-grid">

        {/* Left — Upload */}
        <div className="card">
          <h2>📄 Upload Your Resume</h2>
          <p>Select target company and upload resume for AI analysis</p>

          {/* Company Select */}
          <div className="company-select">
            <label>🏢 Target Company:</label>
            <div className="company-buttons">
              {companies.map((c) => (
                <button
                  key={c}
                  className={`company-btn ${company === c ? "selected" : ""}`}
                  onClick={() => setCompany(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Upload Box */}
          <div
            className={`upload-box ${dragOver ? "drag-active" : ""}`}
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
          >
            <input type="file" accept=".pdf" onChange={(e) => setFile(e.target.files[0])} id="fileInput" />
            <label htmlFor="fileInput">
              {file ? (
                <div>
                  <div style={{ fontSize: "2rem", marginBottom: "8px" }}>✅</div>
                  <div style={{ color: "#10b981", fontWeight: "700" }}>{file.name}</div>
                  <div style={{ color: "#6b7280", fontSize: "0.75rem", marginTop: "4px" }}>Click to change</div>
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: "2rem", marginBottom: "8px" }}>📄</div>
                  <div>Drop resume here or click to upload</div>
                  <div style={{ color: "#6b7280", fontSize: "0.75rem", marginTop: "4px" }}>PDF files only</div>
                </div>
              )}
            </label>
          </div>

          <button className="analyze-btn" onClick={handleSubmit} disabled={loading}>
            {loading ? (
              <span><span className="spinner-inline"></span> Analyzing...</span>
            ) : (
              `🚀 Analyze for ${company}`
            )}
          </button>
        </div>

        {/* Right — Agents + Info */}
        <div className="rd-right">

          {/* Agent Status */}
          <div className="card" style={{ marginBottom: "16px" }}>
            <h2>🤖 AI Agents</h2>
            <p>3 agents work together to analyze your profile</p>
            {agents.map((agent, i) => (
              <div
                key={i}
                className={`rd-agent ${activeAgent === i ? "rd-agent-active" : ""}`}
              >
                <span className="rd-agent-icon">{agent.icon}</span>
                <div>
                  <div className="rd-agent-name" style={{ color: activeAgent === i ? "#10b981" : "#e2e8f0" }}>
                    {agent.name}
                  </div>
                  <div className="rd-agent-desc">
                    {activeAgent === i ? (
                      <span style={{ color: "#10b981" }}>
                        <span className="status-dot" style={{ display: "inline-block", width: "6px", height: "6px", background: "#10b981", borderRadius: "50%", marginRight: "6px", animation: "pulse 1s infinite" }}></span>
                        Working...
                      </span>
                    ) : agent.desc}
                  </div>
                </div>
                <div className="rd-agent-num">0{i + 1}</div>
              </div>
            ))}
          </div>

          {/* What you get */}
          <div className="card">
            <h2>✨ What You Get</h2>
            {[
              { icon: "📊", text: "Resume score on 4 parameters" },
              { icon: "🎯", text: "Company-specific skill gaps" },
              { icon: "🚀", text: "Project improvement tips" },
              { icon: "📅", text: "7-day preparation plan" },
              { icon: "💡", text: "Senior advice & tips" },
              { icon: "📥", text: "Downloadable PDF report" },
            ].map((item, i) => (
              <div key={i} className="rd-feature">
                <span>{item.icon}</span>
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResumeDashboard;