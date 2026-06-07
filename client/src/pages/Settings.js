import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";
import toast from "react-hot-toast";
import "./Settings.css";

export default function Settings() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    currency: user?.currency || "₹",
    monthlyBudget: user?.monthlyBudget || 18000,
    plan: user?.plan || "Student",
  });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.put("/auth/profile", form);
      updateUser(res.data.user);
      toast.success("Profile updated!");
    } catch {
      toast.error("Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const initials =
    user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U";

  return (
    <div className="settings-page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-sub">Manage your profile and preferences</p>
        </div>
      </div>

      <div className="settings-grid">
        <div className="card profile-card">
          <div className="profile-avatar">{initials}</div>
          <div className="profile-name">{user?.name}</div>
          <div className="profile-email">{user?.email}</div>
        </div>

        <div className="card">
          <div className="section-title" style={{ marginBottom: 16 }}>
            Profile Settings
          </div>
          <div className="settings-field">
            <label>Display Name</label>
            <input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="Your name"
            />
          </div>
          <div className="settings-field">
            <label>Currency Symbol</label>
            <select
              value={form.currency}
              onChange={(e) => set("currency", e.target.value)}
            >
              <option value="₹">₹ Indian Rupee</option>
              <option value="$">$ US Dollar</option>
              <option value="€">€ Euro</option>
              <option value="£">£ British Pound</option>
              <option value="¥">¥ Japanese Yen</option>
            </select>
          </div>
          <div className="settings-field">
            <label>Monthly Budget ({form.currency})</label>
            <input
              type="number"
              value={form.monthlyBudget}
              onChange={(e) => set("monthlyBudget", e.target.value)}
              min="0"
            />
          </div>
          <div className="settings-field">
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
            className="btn btn-dark"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>

        <div className="card info-card">
          <div className="section-title" style={{ marginBottom: 14 }}>
            Account Info
          </div>
          <div className="info-row">
            <span>Email-</span>
            <span>{user?.email}</span>
          </div>
          <div className="info-row">
            <span>Member since</span>
            <span>
              {new Date(user?.createdAt).toLocaleDateString("en-IN", {
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>
          <div className="info-row">
            <span>Plan</span>
            <span
              className="tag"
              style={{ background: "#E8F5E2", color: "#3B6D11" }}
            >
              {user?.plan || "Student"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
