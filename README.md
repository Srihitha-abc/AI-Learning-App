# 🎓 LearnAI - AI-Powered Learning Platform

A full-stack MERN application that combines AI tutoring, adaptive practice, document learning, flashcards, coding labs, mock tests, and comprehensive analytics into a single modern EdTech platform.

## ✨ Features

### For Students
- **AI Tutor** — Chat with an AI tutor for concept explanations, debugging help, and exam prep
- **Quiz & Adaptive Practice** — AI-generated quizzes that adapt difficulty to your skill level
- **Document Learning** — Upload PDFs/PPTs and get AI summaries, key points, and Q&A
- **AI Flashcards** — Generate flashcards from topics with flip animations and progress tracking
- **Coding Lab** — Write and run code with Monaco editor + AI coding tutor
- **Mock Tests** — Timed exams with detailed analysis and topic-wise performance
- **My Progress** — Analytics dashboard with charts, recommendations, and achievements
- **Gamification** — XP, levels, streaks, badges, and daily challenges

### For Teachers
- Course management and creation
- Student performance monitoring
- AI-powered quiz generation
- Class analytics

### For Admins
- User management (students, teachers)
- Platform analytics and monitoring
- Role-based access control

## 🛠️ Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Recharts, Monaco Editor, Framer Motion
- **Backend:** Node.js, Express.js, Mongoose
- **Database:** MongoDB (Atlas or local)
- **Auth:** JWT + bcryptjs
- **AI:** Google Gemini API (with mock mode fallback)

## 📁 Project Structure

```
ai-learning-platform/
├── client/                    # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   │   └── layout/        # Sidebar, StudentLayout
│   │   ├── context/           # AuthContext
│   │   ├── pages/             # All page components
│   │   │   ├── auth/          # Login, Register
│   │   │   ├── dashboard/     # Student, Teacher, Admin dashboards
│   │   │   ├── tutor/         # AI Tutor
│   │   │   ├── quiz/          # Quiz & Adaptive Practice
│   │   │   ├── documents/     # Document Learning
│   │   │   ├── flashcards/    # Flashcards
│   │   │   ├── coding/        # Coding Lab
│   │   │   ├── mocktests/     # Mock Tests
│   │   │   ├── progress/      # My Progress / Analytics
│   │   │   ├── profile/       # Profile
│   │   │   └── settings/      # Settings
│   │   ├── services/          # API service
│   │   └── utils/
│   ├── package.json
│   └── vite.config.js
├── server/                    # Express Backend
│   ├── src/
│   │   ├── config/            # DB config
│   │   ├── controllers/       # Route handlers
│   │   ├── middleware/         # Auth, role checks
│   │   ├── models/            # Mongoose models
│   │   ├── routes/            # API routes
│   │   ├── utils/             # AI helper
│   │   ├── seed.js            # Demo data seeder
│   │   └── server.js          # Entry point
│   ├── uploads/               # Uploaded documents
│   └── package.json
├── package.json               # Root package.json (concurrently)
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- MongoDB (local or Atlas)

### 1. MongoDB Setup

**Local MongoDB:**
```bash
# MongoDB should be running on default port 27017
mongod
```

**MongoDB Atlas:**
1. Create a free account at [mongodb.com](https://mongodb.com)
2. Create a cluster
3. Get the connection string
4. Use it as `MONGODB_URI` in `server/.env`

### 2. Installation

```bash
# Install root dependencies
npm install

# Install all dependencies
npm run install:all

# Or install separately
cd server && npm install
cd ../client && npm install
```

### 3. Environment Variables

Create `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/ai-learning-platform
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRE=7d
AI_API_KEY=your_ai_api_key_here
AI_API_URL=https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

> **Note:** The app works without an AI API key using mock responses. Add your Gemini API key for real AI-powered features.

### 4. Seed Demo Data

```bash
npm run seed
```

### 5. Start Development

```bash
# Start both frontend and backend
npm run dev

# Or start separately:
# Terminal 1 - Backend
cd server && npm run dev

# Terminal 2 - Frontend
cd client && npm run dev
```

### 6. Access the App

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000

## 🔑 Demo Credentials

| Role    | Email                | Password    |
|---------|----------------------|-------------|
| Student | student@learnai.com  | student123  |
| Teacher | teacher@learnai.com  | teacher123  |
| Admin   | admin@learnai.com    | admin123    |

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` — Register new user
- `POST /api/auth/login` — Login
- `GET /api/auth/me` — Get current user

### AI
- `POST /api/ai/tutor` — Chat with AI tutor
- `POST /api/ai/generate-quiz` — Generate quiz questions
- `POST /api/ai/coding-help` — Get coding assistance
- `POST /api/ai/summarize-document` — Summarize document
- `POST /api/ai/generate-flashcards` — Generate flashcards

### Quizzes
- `GET /api/quizzes` — List quizzes
- `POST /api/quizzes` — Create quiz (teacher)
- `POST /api/quizzes/:id/submit` — Submit quiz

### Practice
- `POST /api/practice/start` — Start practice session
- `POST /api/practice/:id/submit` — Submit practice

### Documents
- `POST /api/documents/upload` — Upload document
- `GET /api/documents` — List documents
- `POST /api/documents/:id/summarize` — AI summarize
- `POST /api/documents/:id/ask` — Ask about document

### Flashcards
- `GET /api/flashcards` — List decks
- `POST /api/flashcards/generate` — Generate with AI
- `PUT /api/flashcards/:id/card` — Update card status

### Coding
- `POST /api/coding/run` — Run code
- `POST /api/coding/submit` — Submit code

### Mock Tests
- `GET /api/mock-tests` — List tests
- `POST /api/mock-tests/:id/submit` — Submit test

### Analytics
- `GET /api/analytics/student` — Student analytics
- `GET /api/analytics/teacher` — Teacher analytics

### Admin
- `GET /api/admin/users` — List users
- `PUT /api/admin/users/:id` — Update user
- `GET /api/admin/analytics` — Platform analytics

## 🤖 AI API Configuration

The platform uses **Google Gemini** for AI features. To enable:

1. Get an API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Add it to `server/.env`:
   ```
   AI_API_KEY=your_key_here
   ```
3. The app will automatically use real AI when the key is provided
4. Without a key, it falls back to intelligent mock responses

## 💻 Code Execution

The Coding Lab uses a **mock execution mode** by default. The code is structured so a real sandboxed execution service (like Judge0, Piston, or Docker) can be connected by modifying `server/src/controllers/codingController.js`.

## 🔧 Troubleshooting

**MongoDB connection error:**
- Ensure MongoDB is running locally or check your Atlas connection string
- Default local: `mongodb://127.0.0.1:27017/ai-learning-platform`

**Port already in use:**
- Change `PORT` in `server/.env` or stop the conflicting process

**Build errors:**
- Run `npm run install:all` to reinstall dependencies
- Check Node.js version (18+)

**AI features not working:**
- Add your Gemini API key to `server/.env`
- The app works with mock responses without an API key

## 📄 License

MIT License
