# MockPrep AI — Production MERN AI Mock Interview Platform

An end-to-end, full-stack AI Mock Interview platform built on the MERN stack with provider-switchable AI (Ollama default, Google Gemini, Groq, and Whisper fallback), browser-native speech recognition & text-to-speech, camera delivery diagnostics, and role-based portals for **Students**, **Companies**, and **Administrators**.

---

## 1. Architecture & Folder Structure

```
d:/AI Mock/
├── backend/
│   ├── config/
│   ├── controllers/
│   │   ├── adminController.js         # Stats, user status approval/blocking, course CRUD, question bank CRUD, sessions & messages
│   │   ├── authController.js          # JWT auth, bcrypt password hashing, student/company registration & login
│   │   ├── companyController.js       # Profile, interview templates CRUD, AI questions generation, candidate results, shortlist, video reports
│   │   ├── publicController.js        # Public courses catalog, slug lookup, contact inquiry form, featured highlight
│   │   └── studentController.js       # Profile, resume parsing, text interview sessions, AI video interviews, progress, 7-day study plan, quick drills
│   ├── middleware/
│   │   ├── auth.js                    # authenticate & authorize(...roles) middleware, status check
│   │   ├── errorHandler.js            # Centralized error handler
│   │   ├── rateLimiter.js             # Express rate limiters for auth, general API, AI, uploads, and contact
│   │   └── upload.js                  # In-memory Multer storage for PDF/DOCX resumes and audio recordings
│   ├── models/
│   │   ├── CompanyProfile.js
│   │   ├── ContactMessage.js
│   │   ├── Course.js
│   │   ├── InterviewSession.js
│   │   ├── InterviewTemplate.js
│   │   ├── Question.js
│   │   ├── SkillProgress.js
│   │   ├── StudentProfile.js
│   │   ├── StudyPlan.js
│   │   ├── User.js
│   │   └── VideoSession.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── companyRoutes.js
│   │   ├── publicRoutes.js
│   │   └── studentRoutes.js
│   ├── scripts/
│   │   └── seed.js                    # Database seed: Admin, Google, Amazon, Stripe (pending), Students, Courses, Question Bank, Sample Sessions
│   ├── services/
│   │   └── aiService.js               # Switchable AI Layer (Ollama / Gemini / Groq / Whisper) with JSON validation, fallback resilience, clamping 0-10
│   ├── .env                           # Server environment variables
│   ├── .env.example
│   ├── package.json
│   └── server.js                      # Express server entrypoint, Helmet, CORS, MongoDB connection
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js               # Axios instance with Bearer JWT interceptor & 401 redirect handling
│   │   ├── components/
│   │   │   └── common/
│   │   │       ├── Badge.jsx          # Color-coded pill badges for roles, status, difficulty, weakness levels
│   │   │       ├── Button.jsx         # Accessible primary indigo, secondary, outline, danger, loading button
│   │   │       ├── Card.jsx           # White 14px radius card with 1px border
│   │   │       ├── Footer.jsx         # Public footer with sitemap links
│   │   │       ├── LoadingSpinner.jsx # Animated SVG loader
│   │   │       ├── Navbar.jsx         # Responsive top navigation with auth state
│   │   │       ├── ProtectedRoute.jsx # Role-based route guard
│   │   │       └── Sidebar.jsx        # 220px white left sidebar for dashboards
│   │   ├── context/
│   │   │   └── AuthContext.jsx        # Auth state, login/register, token management, role helper flags
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   ├── AdminCoursesPage.jsx     # Course catalog CRUD with modal
│   │   │   │   ├── AdminDashboardPage.jsx   # 4 Stat cards, Recharts sessions chart, pending company approvals
│   │   │   │   ├── AdminMessagesPage.jsx    # Contact submissions review
│   │   │   │   ├── AdminQuestionsPage.jsx   # Question bank CRUD with filters
│   │   │   │   ├── AdminSessionsPage.jsx    # Platform interview audit (text & video)
│   │   │   │   └── AdminUsersPage.jsx       # User management (approve/reject/block/unblock)
│   │   │   ├── auth/
│   │   │   │   ├── LoginPage.jsx            # Split screen with indigo panel, Student/Company/Admin tabs & demo quick-fill
│   │   │   │   └── RegisterPage.jsx         # Student / Company registration with approval notice
│   │   │   ├── company/
│   │   │   │   ├── CompanyCandidateDetailPage.jsx # Candidate answer breakdown, AI scores, shortlist/reject, shared video reports
│   │   │   │   ├── CompanyDashboardPage.jsx       # Published templates, attempts, avg score, top-candidate leaderboard
│   │   │   │   ├── CompanyProfilePage.jsx         # Organization details, tech stacks, hiring focus
│   │   │   │   ├── CompanyResultsPage.jsx         # Candidate evaluations list
│   │   │   │   └── CompanyTemplatesPage.jsx       # Template CRUD with instant AI question generator
│   │   │   ├── public/
│   │   │   │   ├── AboutPage.jsx            # Mission, team story, 3 value cards
│   │   │   │   ├── ContactPage.jsx          # Contact inquiry form saving to ContactMessage
│   │   │   │   ├── CoursesPage.jsx          # Search and category filter (technical, core-cs, soft-skills, video)
│   │   │   │   └── HomePage.jsx             # Hero with sample AI card on indigo-tint, 3-step process, popular courses 3x2 grid, about us, CTA banner
│   │   │   └── student/
│   │   │       ├── StudentBrowsePage.jsx          # Explore company assessments & tracks
│   │   │       ├── StudentDashboardPage.jsx       # Overview, metrics, skill snapshot, recommended tests
│   │   │       ├── StudentHistoryPage.jsx         # Unified history for text and video rounds
│   │   │       ├── StudentInterviewResultPage.jsx # Overall score, per-question cards, AI overall feedback
│   │   │       ├── StudentProfilePage.jsx         # In-memory resume upload & extraction, target roles, skill chips
│   │   │       ├── StudentStudyPlanPage.jsx       # 7-day interactive AI study plan with 3 practice drills per weak skill
│   │   │       ├── StudentTextInterviewPage.jsx   # Text mock interview: countdown timer, progress, TTS read-aloud, mic speech-to-text, instant AI evaluation, follow-up
│   │   │       ├── StudentVideoInterviewPage.jsx  # Dark room: AI avatar tile with question captions, self-view, live WPM, filler word counter, eye focus, adaptive turns
│   │   │       ├── StudentVideoReportPage.jsx     # Content score, delivery score, turn breakdown, company share toggle
│   │   │       └── StudentVideoSetupPage.jsx      # Resume snapshot, domain selection, live webcam/mic check with audio meter, recording consent
│   │   ├── App.jsx                    # Application route table
│   │   ├── index.css                  # Tailwind styles & Inter typography
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js             # Design tokens: Primary indigo #4F46E5, dark #3730A3, tint #EEF2FF, deep brand panel #312E81, page background #F6F7FB
│   └── vite.config.js                 # Proxy /api to backend port 5000
└── README.md
```

---

## 2. Test Credentials Created by Seed Script

| Portal Role | Name | Email | Password | Status & Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | System Administrator | `admin@mockinterview.com` | `Admin@123` | Full administrative control & platform analytics |
| **Company** | Google Recruiter | `recruiter@google.com` | `Google@123` | Active company with pre-configured templates & candidates |
| **Company** | Amazon Talent | `talent@amazon.com` | `Amazon@123` | Active company with pre-configured templates |
| **Company** | Stripe Recruiter | `hiring@stripe.com` | `Stripe@123` | **Pending Approval** (Use Admin portal to approve or reject) |
| **Student** | Alex Chen | `alex@student.com` | `Student@123` | Loaded with parsed resume data, completed sessions & skill scores |
| **Student** | Priya Sharma | `priya@student.com` | `Student@123` | Active student account |

*Tip: The login page includes quick-fill buttons to populate credentials for any role in one click.*

---

## 3. Installation & Setup Instructions

### Prerequisites
1. **Node.js**: v18.0.0 or higher (`node -v`)
2. **MongoDB**: Local MongoDB instance running on `mongodb://127.0.0.1:27017/mockinterview`
3. *(Optional)* **Ollama**: For free local AI model execution.

---

### Step 1: Start MongoDB
If using local MongoDB on Windows:
```bash
# Start MongoDB daemon (adjust path if installed in another directory)
& "C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --dbpath "D:\AI Mock\mongodb-data" --port 27017 --bind_ip 127.0.0.1
```

---

### Step 2: (Optional) Install & Configure Ollama
To use local offline AI execution:
1. Download Ollama from [https://ollama.com](https://ollama.com).
2. Open terminal and pull the recommended model:
   ```bash
   ollama pull llama3.1
   ```
3. Ollama will run locally at `http://localhost:11434`.

*Note: The platform features automated provider fallback. If Ollama or an API key is not present, the AI service automatically provides comprehensive, company-aware heuristic evaluations so every feature works out of the box.*

---

### Step 3: Backend Setup
```bash
cd "D:\AI Mock\backend"

# Install backend dependencies
npm install

# Configure environment variables (configured by default in .env)
# Review .env:
# PORT=5000
# MONGO_URI=mongodb://127.0.0.1:27017/mockinterview
# JWT_SECRET=supersecretjwtkey_mockprep_ai_2026_secure
# AI_PROVIDER=ollama
# OLLAMA_MODEL=llama3.1

# Seed database with admin, companies, courses, question bank, and students
npm run seed

# Start backend server
npm start
```
The backend server runs on `http://localhost:5000`.

---

### Step 4: Frontend Setup
In a new terminal window:
```bash
cd "D:\AI Mock\frontend"

# Install frontend dependencies
npm install

# Start Vite development server
npm run dev
```
The frontend application will be live at `http://localhost:5173`.

---

## 4. Key Highlights & Features Implemented

1. **Free Switchable AI Layer (`backend/services/aiService.js`)**:
   - Provider switchable via `.env` (`ollama`, `gemini`, `groq`).
   - JSON-only prompt enforcement, Markdown code-fence stripping, retry on invalid JSON, and safe fallbacks.
   - All 8 required functions implemented: `extractResume`, `generateQuestions`, `generateResumeQuestions`, `evaluateAnswer`, `nextTurn`, `generateFollowUp`, `generateStudyPlan`, `generateOverallFeedback`, plus Groq Whisper audio transcription.
   - Scores strictly clamped to `0-10`.

2. **Security & Privacy Rules**:
   - Resumes uploaded via Multer in-memory storage buffer: raw documents are parsed in RAM and discarded immediately (zero unencrypted files left on disk).
   - Video sessions feature client-side browser speech capture with explicit user consent.
   - Company candidate viewers can **only** inspect a student's video interview report if `sharedWithCompany === true`.

3. **Student Text Interview**:
   - Top progress bar, countdown timer, question card with Web Speech API text-to-speech read-aloud.
   - Speech-to-text mic input via `webkitSpeechRecognition`.
   - Real-time AI evaluation card displaying score, strengths, weaknesses, model executive answer, and tactical tips.
   - On-demand AI follow-up questions.

4. **AI Video Interview Room (Dark Layout)**:
   - Dark slate `#0F172A` theme with `#1E293B` panels.
   - Large animated AI avatar tile with live question captions.
   - Real-time client-side delivery metrics: speaking pace (WPM), filler word counter ("um", "uh", "like", "you know"), and eye focus tracking.
   - Adaptive `nextTurn` decisioning (followup vs next resume question).

5. **Weak Areas Radar & AI 7-Day Study Plan**:
   - Color-coded skill bars (Red <5, Amber 5-7, Green >7).
   - Recharts progress trajectory trend line.
   - Interactive 7-day study plan with 3 practice drills per weak skill and on-demand answer evaluation.

---

## 5. Black & Blue Theme & Motion Animation Guide

The entire platform is styled in an elite **Black & Blue** aesthetic with motion powered by `motion/react` (Motion v14) and smooth scroll via `lenis`.

### Color Architecture
- **Page Canvas:** `#05070D`
- **Section Surfaces:** `#0B1120`
- **Card Surfaces:** `#0F172A`
- **Borders:** `#1E293B`
- **Primary Blue:** `#2563EB` | **Bright Blue:** `#3B82F6` | **Light Blue:** `#60A5FA` | **Deep Navy:** `#0A1A44`
- **Glow Shadow:** `rgba(59, 130, 246, 0.35)`
- **Text:** `#F1F5F9` | **Muted Text:** `#94A3B8`
- **Status Indicators:** Success `#22C55E`, Warning `#F59E0B`, Danger `#EF4444`

### Catalogue of Animations

| Animation | Component / Page | Implementation |
| :--- | :--- | :--- |
| **Scroll Progress Bar** | Fixed top of public pages | `useScroll().scrollYProgress` driven through `useSpring` |
| **Glass Navbar Transition** | Header on scroll | Transitions from transparent to blurred `#05070D/90` with border after `40px` scroll |
| **Hero Word-by-Word Reveal** | `HomePage.jsx` Hero | Staggered fade-up per word (`wordStagger` & `wordVariant`) |
| **Parallax Hero Banner** | `HomePage.jsx` Hero | `useTransform` slows content scroll while gently fading opacity |
| **3D Pointer Tilt Card** | `TiltCard.jsx` on Hero & sample cards | Pointer `mousemove` transforms `rotateX` and `rotateY` via springs |
| **Sticky Timeline Progress** | `HomePage.jsx` "How It Works" | Sticky container with scroll-filled vertical progress bar |
| **In-View Course Card Stagger** | `HomePage.jsx`, `CoursesPage.jsx` | `whileInView` with `staggerContainer(0.08)` and spring hover lift |
| **Sliding Columns** | `HomePage.jsx`, `AboutPage.jsx` | Staggered `slideFromLeft` and `slideFromRight` with viewport triggers |
| **Stat Counter Numbers** | All Dashboards & About Page | `AnimatedNumber.jsx` animates `0 -> target` when scrolled into view |
| **Sliding Tab Indicators** | `Sidebar.jsx`, `LoginPage.jsx`, `AdminSessionsPage.jsx`, `StudentHistoryPage.jsx`, `StudentStudyPlanPage.jsx` | Shared `layoutId` pill indicator sliding between active items |
| **Interactive Buttons** | Everywhere (`Button.jsx`) | While tap scale `0.97`, hover scale `1.02` with glow |
| **Radar Skill Progress Bars** | `StudentDashboardPage.jsx`, `StudentWeakAreasPage.jsx` | Bars animate smoothly from `width: 0%` to target `%` upon entering view |
| **Weak Skill Soft Pulse** | `StudentWeakAreasPage.jsx` | Subtle CSS pulse on flagged `<5.0` skills |
| **Route Transitions** | `App.jsx` | `<AnimatePresence mode="wait">` with fade and slide (`y: 8 -> 0 -> -8`) under `250ms` |
| **Modals & Overlays** | Admin, Company & Drill Modals | `scaleIn` spring entrance with dark backdrop blur |
| **AI Avatar Speaking Pulse** | `StudentVideoInterviewPage.jsx` | Avatar pulses with a blue glowing ring (`ring-8 ring-brand/40 shadow-glow`) while speaking |
| **Live Recording Dot** | `StudentVideoInterviewPage.jsx` | Glowing pulsing red indicator with audio reactivity |
| **Transcript Fade-In** | `StudentVideoInterviewPage.jsx` | Transcript lines fade and enter as speech arrives |

### Accessibility & How to Turn Animations Off

All animations strictly respect user preferences:

1. **System Reduced Motion (OS Level)**:
   - The entire app is wrapped with:
     ```jsx
     <MotionConfig reducedMotion="user">
     ```
   - When a user enables **"Reduce motion"** in Windows Settings (or macOS Accessibility), Motion automatically disables all transform and position animations, replacing them with simple, instant opacity transitions.

2. **Programmatic / Custom Toggle**:
   - To disable Lenis smooth scroll globally, set `lenis: false` or remove the `useLenis` hook in `HomePage.jsx`.
   - To disable transitions on individual components, pass `reducedMotion="always"` to `<MotionConfig reducedMotion="always">` in `frontend/src/App.jsx`.


