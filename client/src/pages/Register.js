import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import "./Auth.css";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    monthlyBudget: 15000,
    plan: "Student",
  });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.password)
      return toast.error("Fill in all fields");
    if (form.password.length < 6)
      return toast.error("Password must be at least 6 characters");
    setLoading(true);
    try {
      await register(form);
      navigate("/");
    } catch (e) {
      toast.error(e.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <div className="auth-logo">
            <i className="ti ti-leaf" />
          </div>
          <span>FinTrack</span>
        </div>
        <h1 className="auth-headline">
          Start tracking
          <br />
          smarter today.
        </h1>
        <p className="auth-tagline">
          Join thousands of students and professionals who control their
          spending with FinTrack.
        </p>
        <div className="auth-features">
          {[
            "Free to get started",
            "AI chatbot included",
            "Visual analytics",
            "Budget alerts",
          ].map((f) => (
            <div key={f} className="auth-feature">
              <i className="ti ti-check" />
              {f}
            </div>
          ))}
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <div className="auth-card-title">Create account</div>
          <div className="auth-card-sub">Set up your FinTrack in seconds</div>

          <div className="auth-field">
            <label>Full Name</label>
            <input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="enter your full name"
            />
          </div>
          <div className="auth-field">
            <label>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <div className="auth-field">
            <label>Password</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => set("password", e.target.value)}
              placeholder="Min 6 characters"
            />
          </div>
          <div className="auth-field">
            <label>Monthly Budget (₹)</label>
            <input
              type="number"
              value={form.monthlyBudget}
              onChange={(e) => set("monthlyBudget", e.target.value)}
              placeholder="15000"
              min="0"
            />
          </div>
          <div className="auth-field">
            <label>Plan</label>
            <div className="plan-toggle">
              {["Student", "Professional", "Personal"].map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`plan-btn${form.plan === p ? " active" : ""}`}
                  onClick={() => set("plan", p)}
                >
                  {p === "Student" ? "🎓" : p === "Professional" ? "💼" : "🏠"}{" "}
                  {p}
                </button>
              ))}
            </div>
          </div>

          <button
            className="auth-btn"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>

          <div className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
