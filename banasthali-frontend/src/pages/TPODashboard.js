import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../App.css";

function TPODashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:8000/tpo-data");
      setData(response.data.data);
    } catch (error) {
      alert("Error! Make sure backend is running.");
    }
    setLoading(false);
  };

  // Company wise count
  const companyCount = data.reduce((acc, item) => {
    acc[item.company] = (acc[item.company] || 0) + 1;
    return acc;
  }, {});

  // Average scores
  const avgScores = () => {
    if (data.length === 0) return {};
    const total = data.reduce((acc, item) => {
      acc.technical = (acc.technical || 0) + (item.scores.technical || 0);
      acc.projects = (acc.projects || 0) + (item.scores.projects || 0);
      acc.communication = (acc.communication || 0) + (item.scores.communication || 0);
      acc.overall = (acc.overall || 0) + (item.scores.overall || 0);
      return acc;
    }, {});
    return {
      technical: Math.round(total.technical / data.length),
      projects: Math.round(total.projects / data.length),
      communication: Math.round(total.communication / data.length),
      overall: Math.round(total.overall / data.length),
    };
  };

  const avg = avgScores();
  const companies = ["C-DAC", "NIC", "TCS", "Infosys", "Wipro"];

  return (
    <div className="container">
      <div className="blob blob1"></div>
      <div className="blob blob2"></div>

      {/* Header */}
      <div className="header">
        <div className="badge">🎓 Banasthali Vidyapith</div>
        <h1>BVP-AIMS</h1>
        <p>TPO Dashboard — Placement Overview</p>
      </div>

      {/* Back Button */}
      <div className="btn-row">
        <button className="back-btn" onClick={() => navigate("/")}>
          ← Back to Home
        </button>
      </div>

      {loading ? (
        <div className="card" style={{ textAlign: "center" }}>
          <div className="spinner" style={{ margin: "0 auto 16px" }}></div>
          <p style={{ color: "#10b981" }}>Loading dashboard...</p>
        </div>
      ) : (
        <>
          {/* Stats Row */}
          <div className="tpo-stats-grid">
            <div className="tpo-stat-card">
              <div className="tpo-stat-number">{data.length}</div>
              <div className="tpo-stat-label">Total Analyses</div>
            </div>
            <div className="tpo-stat-card">
              <div className="tpo-stat-number">{avg.overall || 0}</div>
              <div className="tpo-stat-label">Avg Overall Score</div>
            </div>
            <div className="tpo-stat-card">
              <div className="tpo-stat-number">{Object.keys(companyCount).length}</div>
              <div className="tpo-stat-label">Companies Targeted</div>
            </div>
          </div>

          {/* Average Scores */}
          <div className="card">
            <h2>📊 Average Scores Across All Students</h2>
            <div className="score-grid" style={{ marginTop: "20px" }}>
              <div className="score-card">
                <div className="score-number">{avg.technical || 0}</div>
                <div className="score-label">Technical Skills</div>
                <div className="score-bar">
                  <div className="score-fill" style={{ width: `${avg.technical || 0}%` }}></div>
                </div>
              </div>
              <div className="score-card">
                <div className="score-number">{avg.projects || 0}</div>
                <div className="score-label">Projects</div>
                <div className="score-bar">
                  <div className="score-fill" style={{ width: `${avg.projects || 0}%` }}></div>
                </div>
              </div>
              <div className="score-card">
                <div className="score-number">{avg.communication || 0}</div>
                <div className="score-label">Communication</div>
                <div className="score-bar">
                  <div className="score-fill" style={{ width: `${avg.communication || 0}%` }}></div>
                </div>
              </div>
              <div className="score-card overall">
                <div className="score-number gold-text">{avg.overall || 0}</div>
                <div className="score-label">Overall Readiness</div>
                <div className="score-bar">
                  <div className="score-fill overall-fill" style={{ width: `${avg.overall || 0}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Company Wise Breakdown */}
          <div className="card">
            <h2>🏢 Company-wise Student Count</h2>
            <div style={{ marginTop: "20px" }}>
              {companies.map((c) => (
                <div key={c} className="company-bar-row">
                  <div className="company-bar-label">{c}</div>
                  <div className="company-bar-track">
                    <div
                      className="company-bar-fill"
                      style={{
                        width: data.length > 0
                          ? `${((companyCount[c] || 0) / data.length) * 100}%`
                          : "0%"
                      }}
                    ></div>
                  </div>
                  <div className="company-bar-count">
                    {companyCount[c] || 0} students
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Analyses */}
          <div className="card">
            <h2>🕐 Recent Analyses</h2>
            <div style={{ marginTop: "16px" }}>
              {data.length === 0 ? (
                <p style={{ color: "#6b7280", textAlign: "center" }}>
                  No analyses yet. Students need to analyze their resumes first.
                </p>
              ) : (
                [...data].reverse().slice(0, 10).map((item, i) => (
                  <div key={i} className="recent-item">
                    <div className="recent-company">{item.company}</div>
                    <div className="recent-scores">
                      Technical: {item.scores.technical || "?"} |
                      Projects: {item.scores.projects || "?"} |
                      Overall: {item.scores.overall || "?"}
                    </div>
                    <div className="recent-time">{item.timestamp}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default TPODashboard;