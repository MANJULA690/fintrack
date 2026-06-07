import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";
import toast from "react-hot-toast";
import AddTransactionModal from "../components/transactions/AddTransactionModal";
import "./Transactions.css";

const CATEGORIES = [
  "All",
  "Food",
  "Transport",
  "Shopping",
  "Health",
  "Entertainment",
  "Education",
  "Bills",
  "Other",
];
const CAT_BG = {
  Food: "#F0EFE9",
  Transport: "#E1F5EE",
  Shopping: "#F1EFE8",
  Health: "#FAECE7",
  Entertainment: "#FAEEDA",
  Education: "#E6F1FB",
  Bills: "#EAF3DE",
  Other: "#F1EFE8",
};
const CAT_COLOR = {
  Food: "#1A1A1A",
  Transport: "#3B6D11",
  Shopping: "#5F5E5A",
  Health: "#D85A30",
  Entertainment: "#854F0B",
  Education: "#185FA5",
  Bills: "#3B6D11",
  Other: "#888",
};

export default function Transactions() {
  const { user } = useAuth();
  const [txns, setTxns] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editTxn, setEditTxn] = useState(null);
  const [filter, setFilter] = useState({
    category: "All",
    type: "all",
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
  });
  const [page] = useState(1);
  const currency = user?.currency || "₹";

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        month: filter.month,
        year: filter.year,
        limit: 20,
        page,
      });
      if (filter.category !== "All") params.set("category", filter.category);
      if (filter.type !== "all") params.set("type", filter.type);
      const res = await api.get(`/transactions?${params}`);
      setTxns(res.data.transactions);
      setTotal(res.data.total);
    } catch {
      toast.error("Failed to load transactions");
    } finally {
      setLoading(false);
    }
  }, [filter, page]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this transaction?")) return;
    try {
      await api.delete(`/transactions/${id}`);
      toast.success("Deleted");
      fetch();
    } catch {
      toast.error("Failed");
    }
  };

  const formatDate = (d) =>
    new Date(d).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  return (
    <div className="transactions-page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Transactions</h1>
          <p className="page-sub">{total} total records</p>
        </div>
        <button className="btn btn-dark" onClick={() => setShowAdd(true)}>
          <i className="ti ti-plus" /> Add
        </button>
      </div>

      <div className="filters card">
        <div className="filter-group">
          <label>Month</label>
          <select
            value={filter.month}
            onChange={(e) =>
              setFilter((f) => ({ ...f, month: +e.target.value }))
            }
          >
            {months.map((m, i) => (
              <option key={i} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label>Year</label>
          <select
            value={filter.year}
            onChange={(e) =>
              setFilter((f) => ({ ...f, year: +e.target.value }))
            }
          >
            {[2024, 2025, 2026].map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label>Type</label>
          <select
            value={filter.type}
            onChange={(e) => setFilter((f) => ({ ...f, type: e.target.value }))}
          >
            <option value="all">All</option>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>
        <div className="filter-cats">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              className={`cat-filter-btn${filter.category === c ? " active" : ""}`}
              onClick={() => setFilter((f) => ({ ...f, category: c }))}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div style={{ padding: 40, textAlign: "center", color: "#999" }}>
            Loading...
          </div>
        ) : txns.length === 0 ? (
          <div
            style={{
              padding: 40,
              textAlign: "center",
              color: "#999",
              fontSize: 13,
            }}
          >
            No transactions found
          </div>
        ) : (
          <table className="txn-table">
            <thead>
              <tr>
                <th>Description</th>
                <th>Category</th>
                <th>Date</th>
                <th>Amount</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {txns.map((t) => (
                <tr key={t._id}>
                  <td>
                    <div className="txn-title">{t.title}</div>
                    {t.note && <div className="txn-note">{t.note}</div>}
                  </td>
                  <td>
                    <span
                      className="tag"
                      style={{
                        background: CAT_BG[t.category],
                        color: CAT_COLOR[t.category],
                      }}
                    >
                      {t.category}
                    </span>
                  </td>
                  <td style={{ color: "#888", fontSize: 13 }}>
                    {formatDate(t.date)}
                  </td>
                  <td
                    className={`mono txn-amt ${t.type === "expense" ? "neg" : "pos"}`}
                  >
                    {t.type === "expense" ? "-" : "+"}
                    {currency}
                    {t.amount.toLocaleString()}
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button
                        className="icon-btn"
                        onClick={() => setEditTxn(t)}
                      >
                        <i className="ti ti-edit" />
                      </button>
                      <button
                        className="icon-btn danger"
                        onClick={() => handleDelete(t._id)}
                      >
                        <i className="ti ti-trash" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {(showAdd || editTxn) && (
        <AddTransactionModal
          prefill={editTxn}
          onClose={() => {
            setShowAdd(false);
            setEditTxn(null);
          }}
          onSaved={() => {
            setShowAdd(false);
            setEditTxn(null);
            fetch();
          }}
        />
      )}
    </div>
  );
}
