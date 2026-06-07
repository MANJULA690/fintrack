import React, { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Layout.css";

const navItems = [
  { to: "/", icon: "ti-layout-dashboard", label: "Dashboard", exact: true },
  { to: "/transactions", icon: "ti-list-check", label: "Transactions" },
  { to: "/budgets", icon: "ti-wallet", label: "Budgets" },
  { to: "/analytics", icon: "ti-chart-bar", label: "Analytics" },
  { to: "/settings", icon: "ti-settings", label: "Settings" },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const initials =
    user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className={`layout ${collapsed ? "collapsed" : ""}`}>
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="logo">
            <div className="logo-icon">
              <i className="ti ti-leaf" />
            </div>
            {!collapsed && <span className="logo-text">FinTrack</span>}
          </div>

          <div className="user-block">
            <div className="avatar">{initials}</div>
            {!collapsed && (
              <div className="user-info">
                <span className="user-name">{user?.name}</span>
                <span className="user-plan">
                  {user?.plan || "Student"} plan
                </span>
              </div>
            )}
          </div>
        </div>

        <nav className="nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              className={({ isActive }) =>
                `nav-item${isActive ? " active" : ""}`
              }
            >
              <i className={`ti ${item.icon}`} />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item logout-btn" onClick={handleLogout}>
            <i className="ti ti-logout" />
            {!collapsed && <span>Log out</span>}
          </button>
          <button
            className="collapse-btn"
            onClick={() => setCollapsed(!collapsed)}
          >
            <i
              className={`ti ${collapsed ? "ti-chevron-right" : "ti-chevron-left"}`}
            />
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
