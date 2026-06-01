# 🎭 Mr & Mrs Farewell 2026 — Live Voting System

A real-time, elegant voting system for farewell events. Built to handle 200+ concurrent users with a luxury Red & Gold award-night aesthetic.

---

## 🌟 Features

### 👥 Audience / Voting Page (`/vote`)
- Live candidate list with smooth animations
- One vote per device per category (enforced via localStorage + backend)
- Real-time countdown timer
- Instant confirmation messages
- Fully mobile-responsive

### ⚙️ Admin Panel (`/admin`)
- Secure login (JWT-based)
- Add/remove candidates for Mr & Mrs categories
- Start/Stop voting with configurable timer (30s – 3 min)
- Live vote count & bar chart results (admin-only)
- Reset all votes
- Toggle result visibility for projector screen

### 📺 Projector Display (`/display`)
- Clean fullscreen view showing voting status
- Countdown timer
- Controlled result reveal by admin

---

## 🛠 Tech Stack

| Layer     | Tech                        |
|-----------|-----------------------------|
| Frontend  | React 18, Tailwind CSS, Socket.io-client |
| Backend   | Node.js, Express, Socket.io |
| Database  | MongoDB (Mongoose)          |
| Real-time | Socket.io                   |
| Auth      | JWT (jsonwebtoken)          |

---

## 📋 Prerequisites

- **Node.js** v18+ — https://nodejs.org
- **MongoDB** v6+ — https://www.mongodb.com/try/download/community
  - OR use MongoDB Atlas (free cloud): https://www.mongodb.com/atlas
- **npm** v9+ (comes with Node.js)

---

## 🚀 Setup & Installation

### Step 1: Extract the project

```bash
unzip farewell-voting.zip
cd farewell-voting
```

### Step 2: Set up the Backend

```bash
cd backend
npm install
```

Edit `.env` if needed (defaults shown):
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/farewell_voting
JWT_SECRET=farewell2026_super_secret_key_change_in_production
ADMIN_USERNAME=admin
ADMIN_PASSWORD=farewell2026
```

> If using MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string.

### Step 3: Set up the Frontend

```bash
cd ../frontend
npm install
```

Edit `.env` if your backend runs on a different port:
```
REACT_APP_API_URL=http://localhost:5000
```

---

## ▶️ Running the Application

### Terminal 1 — Start Backend

```bash
cd backend
npm start
# or for development with auto-reload:
npm run dev
```

You should see:
```
✅ MongoDB connected
🚀 Server running on port 5000
```

### Terminal 2 — Start Frontend

```bash
cd frontend
npm start
```

React will open at **http://localhost:3000**

---

## 🌐 Application URLs

| Page             | URL                              | Purpose                          |
|------------------|----------------------------------|----------------------------------|
| Home             | http://localhost:3000            | Navigation hub                   |
| Voting Page      | http://localhost:3000/vote       | Share this with your audience    |
| Admin Panel      | http://localhost:3000/admin      | Event organizer control panel    |
| Projector View   | http://localhost:3000/display    | Show on stage screen/projector   |

---

## 🔐 Default Admin Credentials

```
Username: admin
Password: farewell2026
```

> ⚠️ Change these in `backend/.env` before your event!

---

## 📱 Live Event Workflow

1. **Before the event:**
   - Open `/admin` and log in
   - Add all candidates under Mr. Farewell and Mrs. Farewell
   - Open `/display` on your projector/screen

2. **During voting:**
   - Share `/vote` URL or QR code with the audience
   - In admin panel, select duration (e.g. 60 seconds) and click **Start Voting**
   - Audience votes on their phones — countdown runs in real-time
   - Voting auto-stops when timer ends (confetti fires on admin screen! 🎉)

3. **Revealing winner:**
   - View results in the **Results** tab of admin panel
   - Click **Toggle Result Visibility** to show results on the projector screen

---

## 🌍 Deploying for Production (Optional)

### Backend on Railway / Render / Fly.io:
1. Push backend folder to GitHub
2. Connect to Railway or Render
3. Set environment variables from `.env`
4. Deploy — get your backend URL

### Frontend on Vercel / Netlify:
1. Set `REACT_APP_API_URL=https://your-backend-url.com` in `.env`
2. Run `npm run build` in frontend
3. Deploy the `build/` folder to Vercel/Netlify

---

## ⚡ Performance Notes

- Rate limiting: 100 req/min globally, 10 req/min for votes per IP
- Socket.io for real-time updates (no heavy polling)
- MongoDB compound index prevents duplicate votes at database level
- React builds to optimized static bundle — handles 200+ concurrent users easily

---

## 📁 Project Structure

```
farewell-voting/
├── backend/
│   ├── models/
│   │   ├── Candidate.js     # Candidate schema
│   │   ├── Vote.js          # Vote schema (unique index)
│   │   └── VotingSession.js # Session control schema
│   ├── routes/
│   │   ├── admin.js         # Protected admin API
│   │   └── voting.js        # Public voting API
│   ├── middleware/
│   │   └── auth.js          # JWT middleware
│   ├── server.js            # Express + Socket.io server
│   ├── .env                 # Environment config
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Header.js         # Branded header
    │   │   ├── CandidateCard.js  # Voting card
    │   │   ├── CountdownTimer.js # SVG ring timer
    │   │   └── ResultsChart.js   # Bar chart results
    │   ├── context/
    │   │   └── SocketContext.js  # Real-time socket
    │   ├── pages/
    │   │   ├── VotingPage.js     # Audience voting UI
    │   │   ├── AdminLogin.js     # Admin login
    │   │   ├── AdminDashboard.js # Full admin panel
    │   │   ├── AdminPage.js      # Auth wrapper
    │   │   └── DisplayPage.js    # Projector view
    │   ├── services/
    │   │   └── api.js            # Axios API client
    │   ├── utils/
    │   │   └── deviceId.js       # Device tracking
    │   ├── App.js                # Router
    │   └── index.css             # Global styles + theme
    ├── tailwind.config.js
    └── package.json
```

---

## 🐛 Troubleshooting

**MongoDB connection error:**
- Make sure MongoDB is running: `sudo systemctl start mongod` (Linux) or open MongoDB Compass
- Check your `MONGODB_URI` in `.env`

**Frontend can't reach backend:**
- Ensure backend is running on port 5000
- Check `REACT_APP_API_URL` in `frontend/.env`
- Check CORS settings in `backend/server.js`

**Votes not updating in real-time:**
- Socket.io falls back to polling automatically — this is normal
- Check browser console for connection errors

---

Made with ❤️ for Class of 2026
