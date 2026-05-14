import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./LearningPath.css";

const companies = ["C-DAC", "NIC", "TCS", "Infosys", "Wipro"];

const roadmaps = {
  "C-DAC": [
    { week: "Week 1", topic: "C Programming & Pointers", resource: "Let Us C — Yashavant Kanetkar", why: "C-DAC's core test is C-based" },
    { week: "Week 2", topic: "Linux & Shell Scripting", resource: "Linux Command Line — William Shotts", why: "C-DAC projects run on Linux servers" },
    { week: "Week 3", topic: "OS Concepts", resource: "GATE lectures — Ravindrababu Ravula (YouTube)", why: "Written test has GATE-level OS questions" },
    { week: "Week 4", topic: "Computer Networks", resource: "Computer Networks — Tanenbaum", why: "Networking is tested heavily in C-DAC" },
    { week: "Week 5", topic: "DSA in C/C++", resource: "GeeksForGeeks DSA", why: "Coding round requires strong DSA" },
    { week: "Week 6", topic: "Mock Tests + GATE Practice", resource: "GATE Overflow website", why: "Final preparation for written test" },
  ],
  "NIC": [
    { week: "Week 1", topic: "Linux Administration", resource: "Linux Foundation free courses", why: "NIC Tier-2 heavily tests Linux" },
    { week: "Week 2", topic: "Cybersecurity Basics", resource: "Cybrary free courses", why: "NIC handles government security" },
    { week: "Week 3", topic: "SQL & Databases", resource: "W3Schools SQL + HackerRank SQL", why: "NIC manages large government databases" },
    { week: "Week 4", topic: "Networking Protocols", resource: "Cisco Networking Academy", why: "NIC manages national network infrastructure" },
    { week: "Week 5", topic: "Open Source Tools", resource: "GitHub open source projects", why: "NIC uses open source exclusively" },
    { week: "Week 6", topic: "Government Tech + Mock Test", resource: "NIC previous year papers", why: "Understand NIC's domain" },
  ],
  "TCS": [
    { week: "Week 1", topic: "Java Fundamentals", resource: "Java Brains YouTube channel", why: "TCS primarily uses Java" },
    { week: "Week 2", topic: "SQL & DBMS", resource: "W3Schools + LeetCode SQL", why: "TCS NQT has database questions" },
    { week: "Week 3", topic: "DSA — Arrays, Trees, Graphs", resource: "LeetCode Easy-Medium problems", why: "TCS NQT coding section" },
    { week: "Week 4", topic: "OOPs Concepts", resource: "Java OOPs — Telusko YouTube", why: "TCS interviews focus on OOPs" },
    { week: "Week 5", topic: "Aptitude & Verbal", resource: "TCS NQT mock tests — PrepInsta", why: "NQT has verbal + reasoning section" },
    { week: "Week 6", topic: "TCS NQT Full Mock Test", resource: "TCS iON portal", why: "Simulate real exam environment" },
  ],
  "Infosys": [
    { week: "Week 1", topic: "InfyTQ Certification", resource: "InfyTQ official portal", why: "InfyTQ certification boosts selection chances" },
    { week: "Week 2", topic: "Python Basics", resource: "Python.org docs + Codecademy", why: "Infosys uses Python heavily" },
    { week: "Week 3", topic: "Logical Reasoning", resource: "IndiaBix logical reasoning", why: "Infosys aptitude has heavy reasoning" },
    { week: "Week 4", topic: "OOPs + Java", resource: "Infosys Springboard courses", why: "Infosys training is Java-based" },
    { week: "Week 5", topic: "Communication Skills", resource: "Infosys HR questions prep", why: "Infosys gives weight to communication" },
    { week: "Week 6", topic: "Infosys Mock Test", resource: "PrepInsta Infosys mock", why: "Final simulation" },
  ],
  "Wipro": [
    { week: "Week 1", topic: "Cloud Basics — AWS/Azure", resource: "AWS free tier + YouTube", why: "Wipro is cloud-focused company" },
    { week: "Week 2", topic: "DevOps Basics", resource: "FreeCodeCamp DevOps tutorial", why: "Wipro NLTH elite track needs DevOps" },
    { week: "Week 3", topic: "DSA + Coding", resource: "HackerRank 30 days of code", why: "NLTH has strong coding round" },
    { week: "Week 4", topic: "Aptitude — NLTH Pattern", resource: "PrepInsta Wipro NLTH mock", why: "NLTH pattern is different from others" },
    { week: "Week 5", topic: "Docker Basics", resource: "Docker official docs", why: "Wipro uses containers extensively" },
    { week: "Week 6", topic: "Wipro NLTH Mock Test", resource: "Wipro NLTH previous papers", why: "Final preparation" },
  ],
};

function LearningPath() {
  const navigate = useNavigate();
  const [company, setCompany] = useState("C-DAC");

  return (
    <div className="lp-container">
      <div className="lp-blob lp-blob1"></div>
      <div className="lp-blob lp-blob2"></div>

      {/* Header — Resume Dashboard jaisa */}
      <div className="lp-header">
        <div className="lp-badge">🎓 Banasthali Vidyapith</div>
        <h1 className="lp-title">BVP-AIMS</h1>
        <p className="lp-subtitle">📚 Learning Path</p>
      </div>

      {/* Back Button — left side */}
      <div className="lp-btn-row">
        <button className="lp-back-btn" onClick={() => navigate("/")}>
          ← Back to Home
        </button>
      </div>

      {/* Company Select */}
      <div className="lp-company-row">
        {companies.map((c) => (
          <button
            key={c}
            className={`lp-company-btn ${company === c ? "lp-selected" : ""}`}
            onClick={() => setCompany(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Roadmap */}
      <div className="lp-roadmap">
        <div className="lp-roadmap-title">
          📍 6-Week Roadmap for {company}
        </div>

        {roadmaps[company].map((item, i) => (
          <div key={i} className="lp-week-card">
            <div className="lp-week-left">
              <div className="lp-week-num">{i + 1}</div>
              <div className="lp-week-line"></div>
            </div>
            <div className="lp-week-content">
              <div className="lp-week-label">{item.week}</div>
              <div className="lp-week-topic">{item.topic}</div>
              <div className="lp-week-why">
                <span className="lp-why-tag">WHY</span>
                {item.why}
              </div>
              <div className="lp-week-resource">
                <span className="lp-res-tag">📖 Resource</span>
                {item.resource}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default LearningPath;