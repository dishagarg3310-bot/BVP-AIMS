import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../App.css";

function Login() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student"
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        const response = await axios.post(
          "http://127.0.0.1:8000/login",
          { email: form.email, password: form.password },
          { headers: { "Content-Type": "application/json" } }
        );

        if (response.data.status === "error") {
          setError(response.data.message);
        } else {
          localStorage.setItem("token", response.data.token);
          localStorage.setItem("user", JSON.stringify(response.data.user));
          
          if (response.data.user.role === "tpo") {
            navigate("/tpo-dashboard");
          } else {
            navigate("/");
          }
        }
      } else {
        const response = await axios.post(
          "http://127.0.0.1:8000/register",
          { name: form.name, email: form.email, password: form.password, role: form.role },
          { headers: { "Content-Type": "application/json" } }
        );

        if (response.data.status === "error") {
          setError(response.data.message);
        } else {
          localStorage.setItem("token", response.data.token);
          localStorage.setItem("user", JSON.stringify(response.data.user));
          navigate("/");
        }
      }
    } catch (error) {
      setError("Something went wrong! Make sure backend is running.");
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
        <p>Banasthali Vidyapith AI Placement & Internship Management System</p>
      </div>

      {/* Login Card */}
      <div className="card login-card">
        {/* Toggle */}
        <div className="login-toggle">
          <button
            className={`toggle-btn ${isLogin ? "active-toggle" : ""}`}
            onClick={() => { setIsLogin(true); setError(""); }}
          >
            Login
          </button>
          <button
            className={`toggle-btn ${!isLogin ? "active-toggle" : ""}`}
            onClick={() => { setIsLogin(false); setError(""); }}
          >
            Register
          </button>
        </div>

        <h2>{isLogin ? "👋 Welcome Back!" : "🎓 Join BVP-AIMS"}</h2>
        <p>{isLogin ? "Login to access your placement dashboard" : "Create your account to get started"}</p>

        {/* Error */}
        {error && <div className="error-msg">❌ {error}</div>}

        {/* Form */}
        {!isLogin && (
          <input
            className="input-field"
            type="text"
            name="name"
            placeholder="Full Name"
            value={form.name}
            onChange={handleChange}
          />
        )}

        <input
          className="input-field"
          type="email"
          name="email"
          placeholder="Email Address"
          value={form.email}
          onChange={handleChange}
        />

        <input
          className="input-field"
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
        />

        {!isLogin && (
          <div className="role-select">
            <label>I am a:</label>
            <div className="role-buttons">
              <button
                className={`role-btn ${form.role === "student" ? "role-active" : ""}`}
                onClick={() => setForm({ ...form, role: "student" })}
              >
                👩‍🎓 Student
              </button>
              <button
                className={`role-btn ${form.role === "tpo" ? "role-active" : ""}`}
                onClick={() => setForm({ ...form, role: "tpo" })}
              >
                👨‍💼 TPO Officer
              </button>
            </div>
          </div>
        )}

        <button
          className="analyze-btn"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <span><span className="spinner-inline"></span> Please wait...</span>
          ) : (
            isLogin ? "🚀 Login" : "✨ Create Account"
          )}
        </button>
      </div>
    </div>
  );
}

export default Login;