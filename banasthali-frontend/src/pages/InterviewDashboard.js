import { useNavigate } from "react-router-dom";
import "./InterviewDashboard.css";

const companies = [
  { name: "C-DAC", desc: "OS, C/C++, Networking, Embedded Systems", icon: "🖥️", questions: "10 Technical Questions" },
  { name: "NIC", desc: "Linux, Cybersecurity, SQL, Networking", icon: "🔒", questions: "10 Technical Questions" },
  { name: "TCS", desc: "Java, OOPs, SQL, DSA, NQT Pattern", icon: "💼", questions: "10 Technical Questions" },
  { name: "Infosys", desc: "Python/Java, Reasoning, InfyTQ Pattern", icon: "🚀", questions: "10 Technical Questions" },
  { name: "Wipro", desc: "Cloud, DevOps, NLTH Pattern, Coding", icon: "☁️", questions: "10 Technical Questions" },
];

function InterviewDashboard() {
  const navigate = useNavigate();

  return (
    <div className="id-container">
      <div className="id-blob id-blob1"></div>
      <div className="id-blob id-blob2"></div>

      {/* Header — Resume Dashboard jaisa */}
      <div className="id-header">
        <div className="id-badge">🎓 Banasthali Vidyapith</div>
        <h1 className="id-title">BVP-AIMS</h1>
        <p className="id-subtitle">🎤 Mock Interview Practice</p>
      </div>

      {/* Back Button — left side */}
      <div className="id-btn-row">
        <button className="id-back-btn" onClick={() => navigate("/")}>
          ← Back to Home
        </button>
      </div>

      {/* Info Cards */}
      <div className="id-info-row">
        {[
          { icon: "❓", label: "10 Questions", desc: "Per company" },
          { icon: "🤖", label: "AI Evaluation", desc: "Every answer scored" },
          { icon: "💡", label: "Model Answers", desc: "Learn the right way" },
          { icon: "📊", label: "Final Score", desc: "Out of 100" },
        ].map((item, i) => (
          <div key={i} className="id-info-card">
            <div className="id-info-icon">{item.icon}</div>
            <div className="id-info-label">{item.label}</div>
            <div className="id-info-desc">{item.desc}</div>
          </div>
        ))}
      </div>

      {/* Company Cards */}
      <div className="id-section-title">Choose Your Company</div>
      <div className="id-company-grid">
        {companies.map((c, i) => (
          <div
            key={i}
            className="id-company-card"
            onClick={() => navigate(`/mock-interview?company=${c.name}`)}
          >
            <div className="id-card-icon">{c.icon}</div>
            <div className="id-card-name">{c.name}</div>
            <div className="id-card-desc">{c.desc}</div>
            <div className="id-card-questions">{c.questions}</div>
            <div className="id-card-btn">Start Interview →</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default InterviewDashboard;