import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../App.css";
import "./InternshipMatcher.css";

const locations = ["Any", "Jaipur", "Delhi", "Noida", "Bangalore", "Hyderabad", "Mumbai"];

function InternshipMatcher() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [location, setLocation] = useState("Any");
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState(null);

  const handleSubmit = async () => {
    if (!file) {
      alert("Please upload your resume first!");
      return;
    }

    setLoading(true);
    setMatches(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("location", location);

      const response = await axios.post(
        "http://127.0.0.1:8000/internship-match",
        formData
      );

      setMatches(response.data.matches);
    } catch (error) {
      alert("Error! Make sure backend is running.");
    }

    setLoading(false);
  };

  // Matches parse karo
  const parseMatches = (text) => {
    const result = [];
    const blocks = text.split(/MATCH \d+:/g).filter(b => b.trim());
    blocks.forEach((block) => {
      const company = block.match(/Company:\s*(.+)/)?.[1]?.trim();
      const why = block.match(/Why matches your profile:\s*(.+)/)?.[1]?.trim()
                || block.match(/Why:\s*(.+)/)?.[1]?.trim();
      const loc = block.match(/Location:\s*(.+)/)?.[1]?.trim();
      const timing = block.match(/Timing:\s*(.+)/)?.[1]?.trim();
      const tip = block.match(/Preparation tip:\s*(.+)/)?.[1]?.trim();
      if (company) result.push({ company, why, location: loc, timing, tip });
    });
    return result;
  };

  return (
    // ✅ Yahan wrapper class lagayi — sirf is page ke styles apply honge
    <div className="internship-page">
      <div className="container">
        <div className="blob blob1"></div>
        <div className="blob blob2"></div>

        {/* Header */}
        <div className="header">
          <div className="badge">🎓 Banasthali Vidyapith</div>
          <h1>BVP-AIMS</h1>
          <p>🎯 Internship Company Matcher</p>
        </div>

        {/* Back Button */}
        <div className="btn-row">
          <button className="back-btn" onClick={() => navigate("/")}>
            ← Back to Home
          </button>
        </div>

        {/* Upload Section */}
        <div className="card">
          <h2>🎯 Find Your Best Internship Match</h2>
          <p>Upload resume + select location — AI will match you with Top 3 companies from 50+ options</p>

          {/* Location Select */}
          <div className="company-select">
            <label>📍 Location Preference:</label>
            <div className="company-buttons">
              {locations.map((l) => (
                <button
                  key={l}
                  className={`company-btn ${location === l ? "selected" : ""}`}
                  onClick={() => setLocation(l)}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          {/* Resume Upload */}
          <div className="upload-box">
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setFile(e.target.files[0])}
              id="fileInput"
            />
            <label htmlFor="fileInput">
              {file ? `✅ ${file.name}` : "📄 Click to Upload PDF Resume"}
            </label>
          </div>

          <button
            className="analyze-btn"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <span><span className="spinner-inline"></span> Finding Best Matches...</span>
            ) : (
              "🎯 Find My Best Companies"
            )}
          </button>
        </div>

        {/* Results */}
        {matches && (
          <>
            <div style={{ textAlign: "center", marginBottom: "20px", position: "relative", zIndex: 1 }}>
              <h2 style={{ color: "#f5c518", fontFamily: "'Playfair Display', serif" }}>
                🏆 Your Top 3 Matches
              </h2>
            </div>

            {parseMatches(matches).map((match, i) => (
              <div key={i} className={`card match-card match-${i + 1}`}>
                <div className="match-rank">#{i + 1}</div>
                <div className="match-company">{match.company}</div>
                <div className="match-details">
                  {match.why && (
                    <div className="match-detail-item">
                      <span className="match-icon">💡</span>
                      <span>{match.why}</span>
                    </div>
                  )}
                  {match.location && (
                    <div className="match-detail-item">
                      <span className="match-icon">📍</span>
                      <span>{match.location}</span>
                    </div>
                  )}
                  {match.timing && (
                    <div className="match-detail-item">
                      <span className="match-icon">🗓️</span>
                      <span>{match.timing}</span>
                    </div>
                  )}
                  {match.tip && (
                    <div className="match-detail-item">
                      <span className="match-icon">✏️</span>
                      <span>{match.tip}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

export default InternshipMatcher;