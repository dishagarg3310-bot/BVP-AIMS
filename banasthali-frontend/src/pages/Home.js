import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

const problems = [
  {
    id: 1,
    emoji: "📊",
    title: "Am I Placement Ready?",
    desc: "Upload your resume and get AI-powered analysis — score, skill gaps, and personalized roadmap for your target company.",
    color: "#10b981",
    gradient: "linear-gradient(135deg, rgba(16,185,129,0.15), rgba(20,184,166,0.05))",
    border: "rgba(16,185,129,0.3)",
    path: "/resume-dashboard",
    tag: "Resume Analysis",
    stats: "30+ resume signals analyzed",
  },
  {
    id: 2,
    emoji: "🎤",
    title: "Am I Interview Ready?",
    desc: "Practice real company-specific interview questions and get detailed AI feedback on every answer with model answers.",
    color: "#60a5fa",
    gradient: "linear-gradient(135deg, rgba(96,165,250,0.15), rgba(59,130,246,0.05))",
    border: "rgba(96,165,250,0.3)",
    path: "/interview-dashboard",
    tag: "Mock Interview",
    stats: "10 questions per company",
  },
  {
    id: 3,
    emoji: "🎯",
    title: "Which Company Should I Choose?",
    desc: "Get AI-matched Top 3 companies from 50+ based on your resume skills and location preference with preparation tips.",
    color: "#f5c518",
    gradient: "linear-gradient(135deg, rgba(245,197,24,0.15), rgba(245,158,11,0.05))",
    border: "rgba(245,197,24,0.3)",
    path: "/internship-matcher",
    tag: "Internship Matcher",
    stats: "50+ companies database",
  },
  {
    id: 4,
    emoji: "📚",
    title: "What Should I Study?",
    desc: "Get a personalized 6-week learning roadmap to get selected in your dream company.",
    color: "#a855f7",
    gradient: "linear-gradient(135deg, rgba(168,85,247,0.15), rgba(139,92,246,0.05))",
    border: "rgba(168,85,247,0.3)",
    path: "/learning-path",
    tag: "Learning Path",
    stats: "Company-specific roadmap",
  },
];

function Home() {
  const navigate = useNavigate();
  const [visible, setVisible] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) setUser(JSON.parse(savedUser));

    // Cards one by one pop up
    problems.forEach((_, i) => {
      setTimeout(() => {
        setVisible((prev) => [...prev, i]);
      }, 300 + i * 200);
    });
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <div className="home-container">
      <div className="home-blob home-blob1"></div>
      <div className="home-blob home-blob2"></div>

      {/* Navbar */}
      <nav className="home-nav">
        <div className="home-nav-logo">
          <span className="home-logo-text">BVP-AIMS</span>
          <span className="home-logo-badge">Beta</span>
        </div>
        <div className="home-nav-right">
          <button className="home-nav-btn" onClick={() => navigate("/tpo-dashboard")}>
            📊 TPO Dashboard
          </button>
          {user ? (
            <>
              <span className="home-nav-user">👋 {user.name}</span>
              <button className="home-nav-logout" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <button className="home-nav-login" onClick={() => navigate("/login")}>
              Login / Register
            </button>
          )}
        </div>
      </nav>

      {/* Hero */}
      <div className="home-hero">
        <div className="home-hero-tag">🎓 Banasthali Vidyapith</div>
        <h1 className="home-hero-title">BVP-AIMS</h1>
        <p className="home-hero-subtitle">
          Banasthali Vidyapith AI Placement & Internship Management System
        </p>
        <p className="home-hero-desc">
          Select your problem — Get your personalized AI solution
        </p>
      </div>

      {/* Problem Cards */}
      <div className="home-cards-grid">
        {problems.map((problem, i) => (
          <div
            key={problem.id}
            className={`home-card ${visible.includes(i) ? "home-card-visible" : ""}`}
            style={{
              background: problem.gradient,
              borderColor: visible.includes(i) ? problem.border : "transparent",
            }}
            onClick={() => navigate(problem.path)}
          >
            {/* Tag */}
            <div className="home-card-tag" style={{ color: problem.color, borderColor: problem.border, background: `${problem.color}15` }}>
              {problem.tag}
            </div>

            {/* Emoji */}
            <div className="home-card-emoji">{problem.emoji}</div>

            {/* Title */}
            <h2 className="home-card-title" style={{ color: problem.color }}>
              {problem.title}
            </h2>

            {/* Desc */}
            <p className="home-card-desc">{problem.desc}</p>

            {/* Stats */}
            <div className="home-card-stats" style={{ color: problem.color }}>
              ✦ {problem.stats}
            </div>

            {/* Arrow */}
            <div className="home-card-arrow" style={{ color: problem.color }}>
              Get Started →
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="home-footer">
        <p>Built for Banasthali Vidyapith students • Powered by AI</p>
      </div>
    </div>
  );
}

export default Home;