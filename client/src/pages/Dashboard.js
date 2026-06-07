import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";
import StatCard from "../components/dashboard/StatCard";
import WeeklyChart from "../components/dashboard/WeeklyChart";
import DonutChart from "../components/dashboard/DonutChart";
import RecentTransactions from "../components/dashboard/RecentTransactions";
import BudgetProgress from "../components/dashboard/BudgetProgress";
import Chatbot from "../components/chatbot/Chatbot";
import AddTransactionModal from "../components/transactions/AddTransactionModal";
import "./Dashboard.css";

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [weekly, setWeekly] = useState([]);
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState(true);

  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  const fetchAll = useCallback(async () => {
    try {
      const [s, w, c, t, b] = await Promise.all([
        api.get(`/analytics/summary?month=${month}&year=${year}`),
        api.get(`/analytics/weekly?month=${month}&year=${year}`),
        api.get(`/analytics/by-category?month=${month}&year=${year}`),
        api.get(`/transactions?month=${month}&year=${year}&limit=6`),
        api.get(`/budgets?month=${month}&year=${year}`),
      ]);
      setSummary(s.data);
      setWeekly(w.data.data);
      setCategories(c.data.data);
      setTransactions(t.data.transactions);
      setBudgets(b.data.budgets);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const currency = user?.currency || "₹";
  const budget = user?.monthlyBudget || 0;
  const spent = summary?.totalExpense || 0;
  const remaining = budget - spent;
  const remainingPct = budget ? Math.round((remaining / budget) * 100) : 0;

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  if (loading)
    return (
      <div className="page-loading">
        <div className="loading-spinner" />
      </div>
    );

  return (
    <div className="dashboard fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub">
            {monthNames[month - 1]} {year} · Expense overview
          </p>
        </div>
        <div className="header-actions">
          <button className="btn btn-dark" onClick={() => setShowAdd(true)}>
            <i className="ti ti-plus" /> Add Expense
          </button>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="stats-row">
          <StatCard
            label="Total Spent"
            value={`${currency}${spent.toLocaleString()}`}
            badge={
              summary?.changeFromLastMonth > 0
                ? `+${summary.changeFromLastMonth}%`
                : `${summary?.changeFromLastMonth || 0}%`
            }
            badgeType={summary?.changeFromLastMonth > 0 ? "up" : "down"}
            sparkData={weekly.map((d) => d.total)}
          />
          <StatCard
            label="Monthly Budget"
            value={`${currency}${budget.toLocaleString()}`}
            badge={remainingPct > 30 ? "On track" : "Watch out"}
            badgeType={remainingPct > 30 ? "good" : "warn"}
            dark
            sparkData={weekly.map((d, i) =>
              Math.max(
                0,
                budget -
                  weekly.slice(0, i + 1).reduce((s, w) => s + w.total, 0),
              ),
            )}
          />
          <StatCard
            label="Remaining"
            value={`${remainingPct}%`}
            badge={`${currency}${Math.max(0, remaining).toLocaleString()}`}
            badgeType={remaining >= 0 ? "good" : "over"}
            valueColor={remaining >= 0 ? "#3B6D11" : "#E24B4A"}
            sparkData={weekly.map((d, i) => {
              const cumSpent = weekly
                .slice(0, i + 1)
                .reduce((s, w) => s + w.total, 0);
              return budget
                ? Math.max(0, ((budget - cumSpent) / budget) * 100)
                : 0;
            })}
          />
        </div>

        <div className="main-grid">
          <div className="left-col">
            <div className="card">
              <WeeklyChart data={weekly} currency={currency} />
            </div>
            <div className="card">
              <RecentTransactions
                transactions={transactions}
                currency={currency}
                onAdd={() => setShowAdd(true)}
                onRefresh={fetchAll}
              />
            </div>
          </div>

          <div className="right-col">
            <div className="card">
              <DonutChart data={categories} currency={currency} />
            </div>
            <div className="card">
              <BudgetProgress budgets={budgets} currency={currency} />
            </div>
            <div className="chatbot-wrapper">
              <Chatbot currency={currency} />
            </div>
          </div>
        </div>
      </div>

      {showAdd && (
        <AddTransactionModal
          onClose={() => setShowAdd(false)}
          onSaved={() => {
            setShowAdd(false);
            fetchAll();
          }}
        />
      )}
    </div>
  );
}
