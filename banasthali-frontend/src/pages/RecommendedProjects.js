import { useLocation, useNavigate } from "react-router-dom";
import "../App.css";

function RecommendedProjects() {
  const location = useLocation();
  const navigate = useNavigate();
  const { projects, company } = location.state || {};

  if (!projects) {
    navigate("/");
    return null;
  }

  const renderLine = (p, i) => {
    const isNameLine = p.match(/^\d+\.\s*project name:/i) || p.toLowerCase().startsWith("project name:");
    const isWhyFits = p.toLowerCase().startsWith("why this fits");
    const isWhatLine = p.toLowerCase().startsWith("what to build:");
    const isTechLine = p.toLowerCase().startsWith("tech stack:");
    const isNewLine = p.toLowerCase().startsWith("new to learn:");
    const isWhyLove = p.toLowerCase().startsWith("why") && p.toLowerCase().includes("love");
    const isTimeLine = p.toLowerCase().startsWith("time to build:");

    if (isNameLine) return (
      <div key={i} className="project-title-bar recommended-bar">
        ⭐ {p.replace(/^\d+\.\s*/i, "").replace(/^project name:\s*/i, "")}
      </div>
    );
    if (isWhyFits) return (
      <div key={i} className="info-item green">
        <span className="label-tag label-strength">Fits You</span>
        <span>{p.replace(/^why this fits you:\s*/i, "")}</span>
      </div>
    );
    if (isWhatLine) return (
      <div key={i} className="info-item blue">
        <span className="label-tag label-project">Build</span>
        <span>{p.replace(/^what to build:\s*/i, "")}</span>
      </div>
    );
    if (isTechLine) return (
      <div key={i} className="info-item blue">
        <span className="label-tag label-project">Tech Stack</span>
        <span>{p.replace(/^tech stack:\s*/i, "")}</span>
      </div>
    );
    if (isNewLine) return (
      <div key={i} className="info-item red">
        <span className="label-tag label-gap">New to Learn</span>
        <span>{p.replace(/^new to learn:\s*/i, "")}</span>
      </div>
    );
    if (isWhyLove) return (
      <div key={i} className="info-item yellow">
        <span className="label-tag label-advice">Why {company} Loves It</span>
        <span>{p.replace(/^why [^:]+:\s*/i, "")}</span>
      </div>
    );
    if (isTimeLine) return (
      <div key={i} className="info-item green">
        <span className="label-tag label-strength">Time to Build</span>
        <span>{p.replace(/^time to build:\s*/i, "")}</span>
      </div>
    );
    return (
      <div key={i} className="info-item yellow">
        <span className="label-tag label-recommended">Info</span>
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
        <p>Recommended Projects for {company}</p>
      </div>

      {/* Back Button */}
      <div className="btn-row">
        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Back to Report
        </button>
      </div>

      {/* Projects */}
      <div className="tab-panel">
        <h3 className="tab-title">💡 Projects Recommended for {company}</h3>
        <p className="section-line" style={{ marginBottom: "20px" }}>
          These projects are specifically chosen based on your existing tech stack and {company}'s requirements.
        </p>
        <div className="section-block">
          {projects.map((p, i) => renderLine(p, i))}
        </div>
      </div>
    </div>
  );
}

export default RecommendedProjects;