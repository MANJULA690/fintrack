const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Transaction = require("../models/Transaction");
const Budget = require("../models/Budget");

// POST /api/chat
router.post("/", auth, async (req, res) => {
  try {
    const { message, history = [] } = req.body;
    if (!message) return res.status(400).json({ message: "Message required" });

    const geminiKey = process.env.GEMINI_API_KEY;
    const groqKey = process.env.GROQ_API_KEY;

    if (!geminiKey && !groqKey) {
      return res
        .status(500)
        .json({
          message:
            "No AI API key set. Add GEMINI_API_KEY or GROQ_API_KEY to server/.env",
        });
    }

    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);

    const [transactions, budgets, summary] = await Promise.all([
      Transaction.find({ user: req.user._id, date: { $gte: start, $lte: end } })
        .sort({ date: -1 })
        .limit(20),
      Budget.find({ user: req.user._id, month, year }),
      Transaction.aggregate([
        {
          $match: {
            user: req.user._id,
            type: "expense",
            date: { $gte: start, $lte: end },
          },
        },
        { $group: { _id: "$category", total: { $sum: "$amount" } } },
      ]),
    ]);

    const totalExpense = summary.reduce((s, d) => s + d.total, 0);
    const spendMap = {};
    summary.forEach((s) => {
      spendMap[s._id] = s.total;
    });

    const cur = req.user.currency || "₹";
    const budgetSummary = budgets.map((b) => ({
      category: b.category,
      limit: b.limit,
      spent: spendMap[b.category] || 0,
      remaining: b.limit - (spendMap[b.category] || 0),
    }));

    const recentTxns = transactions
      .slice(0, 10)
      .map(
        (t) =>
          `${t.type === "expense" ? "-" : "+"}${cur}${t.amount} | ${t.category} | ${t.title} | ${new Date(t.date).toLocaleDateString()}`,
      )
      .join("\n");

    const systemPrompt = `You are FinTrak, a smart and friendly personal finance assistant. Be concise (2-3 sentences unless asked for detail), practical and supportive.

User: ${req.user.name}
Monthly budget: ${cur}${req.user.monthlyBudget || 0}
Total spent this month: ${cur}${totalExpense.toFixed(0)}
Remaining: ${cur}${((req.user.monthlyBudget || 0) - totalExpense).toFixed(0)}
Category budgets: ${budgetSummary.length ? budgetSummary.map((b) => `${b.category} ${cur}${b.spent}/${cur}${b.limit}`).join(", ") : "none set"}
Recent transactions: ${recentTxns || "none yet"}`;

    let reply = "";

    // --- Gemini (preferred if key exists) ---
    if (geminiKey) {
      const contents = [];
      history.slice(-6).forEach((m) => {
        contents.push({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        });
      });
      contents.push({ role: "user", parts: [{ text: message }] });

      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`;
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { maxOutputTokens: 300, temperature: 0.7 },
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        console.error("Gemini error:", response.status, JSON.stringify(data));
        return res
          .status(500)
          .json({
            message: `Gemini error: ${data?.error?.message || "Unknown"}`,
          });
      }
      reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "No response";

      // --- Groq fallback ---
    } else if (groqKey) {
      const messages = [
        { role: "system", content: systemPrompt },
        ...history
          .slice(-6)
          .map((m) => ({
            role: m.role === "assistant" ? "assistant" : "user",
            content: m.content,
          })),
        { role: "user", content: message },
      ];
      const response = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${groqKey}`,
          },
          body: JSON.stringify({
            model: "llama-3.1-8b-instant",
            messages,
            max_tokens: 300,
          }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        console.error("Groq error:", response.status, JSON.stringify(data));
        return res
          .status(500)
          .json({
            message: `Groq error: ${data?.error?.message || "Unknown"}`,
          });
      }
      reply = data.choices?.[0]?.message?.content || "No response";
    }

    res.json({ reply });
  } catch (err) {
    console.error("Chat error:", err);
    res.status(500).json({ message: `Server error: ${err.message}` });
  }
});

module.exports = router;
