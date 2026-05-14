import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Report from "./pages/Report";
import MockInterview from "./pages/MockInterview";
import TPODashboard from "./pages/TPODashboard";
import InternshipMatcher from "./pages/InternshipMatcher";
import Login from "./pages/Login";
import RecommendedProjects from "./pages/RecommendedProjects";
import ResumeDashboard from "./pages/ResumeDashboard";
import InterviewDashboard from "./pages/InterviewDashboard";
import LearningPath from "./pages/LearningPath";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Home />} />
        <Route path="/resume-dashboard" element={<ResumeDashboard />} />
        <Route path="/report" element={<Report />} />
        <Route path="/interview-dashboard" element={<InterviewDashboard />} />
        <Route path="/mock-interview" element={<MockInterview />} />
        <Route path="/tpo-dashboard" element={<TPODashboard />} />
        <Route path="/internship-matcher" element={<InternshipMatcher />} />
        <Route path="/recommended-projects" element={<RecommendedProjects />} />
        <Route path="/learning-path" element={<LearningPath />} />
      </Routes>
    </Router>
  );
}

export default App;