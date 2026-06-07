# 💸 FinTrak — Smart Expense Tracker

A full-stack MERN expense tracker with AI-powered insights, category budgets, visual analytics, and a AI-powered chatbot.

---

## 🚀 Quick Setup

### Prerequisites

- Node.js 18+
- MongoDB Atlas account (free tier works)
- Gemini or Groq API key (for AI chatbot)

---

### 1. Clone / Extract the project

```bash
cd fintrak
```

### 2. Install all dependencies

```bash
npm run install-all
```

### 3. Configure environment variables

Create `server/.env` and fill in:

```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/fintrak?retryWrites=true&w=majority
JWT_SECRET=any_random_secret_string_here
GEMINI_API_KEY=AIza...your_key_here or GROQ_API_KEY=gsk_your_key_here
CLIENT_URL=http://localhost:3000
```

**Get your keys:**

- MongoDB: https://www.mongodb.com/atlas → Create free cluster → Get connection string
- Go to aistudio.google.com → click "Get API Key" → Create API key → copy it or Go to console.groq.com → sign up → create API key → copy it

### 4. Start the app

```bash
npm run dev
```

This runs:

- **Backend** on `http://localhost:5000`
- **Frontend** on `http://localhost:3000`

Open `http://localhost:3000` in your browser — register an account and start tracking!

---

## 📁 Project Structure

```
fintrak/
├── server/                  # Node.js + Express API
│   ├── models/              # Mongoose schemas (User, Transaction, Budget)
│   ├── routes/              # REST API routes
│   │   ├── auth.js          # Register, login, profile
│   │   ├── transactions.js  # CRUD for transactions
│   │   ├── budgets.js       # Budget management
│   │   ├── analytics.js     # Charts & summary data
│   │   └── chat.js          # AI chatbot
│   ├── middleware/auth.js   # JWT middleware
│   └── index.js             # Entry point
│
└── client/                  # React frontend
    └── src/
        ├── components/      # Reusable components
        │   ├── layout/      # Sidebar + Layout
        │   ├── dashboard/   # StatCard, Charts, Transactions
        │   ├── transactions/# Add/Edit modal
        │   └── chatbot/     # AI chat widget
        ├── pages/           # Route-level pages
        │   ├── Dashboard.js
        │   ├── Transactions.js
        │   ├── Budgets.js
        │   ├── Analytics.js
        │   ├── Settings.js
        │   ├── Login.js
        │   └── Register.js
        ├── context/         # Auth context
        └── utils/api.js     # Axios instance
```

---

## ✨ Features

| Feature      | Details                                                        |
| ------------ | -------------------------------------------------------------- |
| Auth         | JWT register/login, protected routes                           |
| Transactions | Add/edit/delete, categorized, filterable                       |
| Budgets      | Per-category monthly limits with progress bars                 |
| Analytics    | Bar, line, donut charts + category breakdown table             |
| AI Chatbot   | AI-powered, knows your actual spending data                    |
| Dashboard    | Stat cards, weekly chart, recent transactions, budget progress |
| Settings     | Name, currency, monthly budget customization                   |

---

## 🛠 Tech Stack

- **Frontend:** React 18, React Router, Chart.js, Axios
- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT
- **AI:** Gemini or Groq
- **Styling:** Custom CSS (DM Sans font, clean light design)

---

## 🔧 Scripts

| Command               | Action                          |
| --------------------- | ------------------------------- |
| `npm run dev`         | Start both frontend and backend |
| `npm run server`      | Start only the backend          |
| `npm run client`      | Start only the frontend         |
| `npm run build`       | Build React for production      |
| `npm run install-all` | Install all dependencies        |
