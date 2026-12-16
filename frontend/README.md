# LearnHub LMS — Complete Developer Guide & README

**LearnHub LMS** (also branded as *LeanHub LMS*) is a full-stack, Hybrid AI-Powered Learning Management System built on the **MERN** stack (MongoDB, Express, React/Vite, Node.js) with **MongoDB Atlas Vector Search**, **OpenRouter LLM embeddings/RAG**, **M-Pesa Daraja STK Push**, **Google OAuth 2.0**, and **Brevo/Nodemailer OTP authentication**.

---

## 1. Architecture & Tech Stack

### Frontend
- **Framework:** React 18 + Vite (`@vitejs/plugin-react`)
- **Styling:** Tailwind CSS v4 (`@import "tailwindcss";` + `@custom-variant dark`), glassmorphism UI, full mobile/tablet/desktop responsiveness
- **Routing:** `react-router-dom` with role-based `ProtectedRoute` guards and `DashboardRedirect`
- **State / Storage:** React hooks, `localStorage` (`user_data`, `user`, `jwt_token`, `token`, `theme`), `sessionStorage` (password reset email/token)
- **Icons & Charts:** `lucide-react`, `recharts`
- **HTTP Client:** `axios` with centralized instance (`src/api/axios.js`)
- **Modals:** `react-dom` `createPortal` for overlays/modals
- **Theme:** Custom `useTheme` hook (`src/hooks/useTheme.js`)
- **Session Security:** `SessionManager` component auto-logs out inactive users after 1 minute (`IDLE_TIMEOUT = 60 * 1000`)

### Backend
- **Runtime:** Node.js + Express (`backend/server.js`)
- **Database:** MongoDB + Mongoose (MongoDB Atlas)
- **Auth:** JWT (`jsonwebtoken`), `bcryptjs`, 6-digit email OTP (10-minute expiry), Password reset OTP + `resetToken` (15-minute expiry), Passport (`passport-google-oauth20`, `passport-facebook`, TikTok OAuth), Express sessions (`express-session`)
- **Email Delivery:**
  - **Local:** `nodemailer` via Gmail SMTP (`EMAIL_USER`, `EMAIL_APP_PASSWORD`)
  - **Production (Render):** `axios` HTTP API to **Brevo** (`BREVO_API_KEY`, `BREVO_SENDER_EMAIL`) because Render free tier blocks/restricts Gmail SMTP
- **File Uploads:** `multer` (`backend/uploads/`), static served at `/uploads`
- **AI / RAG:** `pdf-parse` + chunking + `openai` SDK targeting **OpenRouter** (`text-embedding-3-small`) storing embeddings in `CourseChunk` for MongoDB Atlas Vector Search + `/api/ai/general-chat`
- **Payments:** Safaricom M-Pesa Daraja Sandbox STK Push + webhook callback + status polling
- **Messaging:** MongoDB-backed polling chat (3-second interval) across all roles
- **Deployment:** Backend containerized with Docker on **Render**; Frontend hosted on **Vercel**

---

## 2. Project Structure

```text
myone/
├── backend/
│   ├── controllers/
│   │   ├── aiController.js
│   │   ├── authController.js
│   │   ├── courseController.js
│   │   └── mpesaController.js
│   ├── middleware/
│   │   ├── authMiddleware.js        # protect, authorize (RBAC)
│   │   └── mpesaAuth.js             # M-Pesa OAuth token generator
│   ├── models/
│   │   ├── Staff.js                 # Users (admin/instructor/student) + profile/OTP/reset fields
│   │   ├── Course.js                # Courses + enrolledStudents + video/document/textContent
│   │   ├── CourseChunk.js           # PDF text chunks + vector embeddings
│   │   ├── Transaction.js           # M-Pesa transactions
│   │   ├── AcademicRecord.js        # Assignments, Attendance, Final Scores/Grades
│   │   └── Message.js               # Chat messages
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── courseRoutes.js
│   │   ├── mpesaRoutes.js
│   │   ├── aiRoutes.js
│   │   ├── academicRoutes.js
│   │   ├── messageRoutes.js
│   │   ├── searchRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── labRoutes.js
│   │   └── settingRoutes.js
│   ├── utils/
│   │   └── sendEmail.js             # Hybrid Nodemailer (local) + Brevo API (production)
│   ├── uploads/                     # Uploaded videos, PDFs, profile avatars
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js             # Axios instance using VITE_API_BASE_URL + JWT interceptor
│   │   ├── assets/
│   │   ├── Auth/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── OtpVerification.jsx
│   │   │   └── ForgotPassword.jsx
│   │   ├── components/
│   │   │   ├── DashboardRedirect.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── SessionManager.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── hooks/
│   │   │   └── useTheme.js
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboard.jsx
│   │   │   │   ├── AdminUsers.jsx
│   │   │   │   ├── AdminCourses.jsx
│   │   │   │   ├── AdminPayments.jsx
│   │   │   │   ├── AdminSettings.jsx
│   │   │   │   └── AdminRBAC.jsx
│   │   │   ├── instructor/
│   │   │   │   ├── InstructorDashboard.jsx
│   │   │   │   ├── MyCourses.jsx
│   │   │   │   ├── CreateCourse.jsx
│   │   │   │   └── CourseDetailInstructor.jsx
│   │   │   ├── student/
│   │   │   │   ├── StudentDashboard.jsx
│   │   │   │   ├── MyCourses.jsx
│   │   │   │   ├── CourseDetailStudent.jsx
│   │   │   │   ├── Payments.jsx
│   │   │   │   └── Certificates.jsx
│   │   │   └── Shared/
│   │   │       ├── Attendance.jsx
│   │   │       ├── Assignments.jsx
│   │   │       ├── Results.jsx
│   │   │       ├── Messages.jsx
│   │   │       ├── Profile.jsx
│   │   │       ├── VirtualLab.jsx
│   │   │       ├── AIAssistant.jsx
│   │   │       └── Calendar.jsx
│   │   ├── utils/
│   │   │   └── authApi.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── vercel.json
│   ├── vite.config.js
│   └── package.json
│
└── docker-compose.yaml
```

---

## 3. Core Features by Role

### Authentication & Security (All Roles)
- Email/password registration (`POST /api/auth/register`) with password strength meter
- 2FA login flow: `POST /api/auth/login` → sends 6-digit OTP → `POST /api/auth/verify-otp` → returns JWT + user
- Forgot password flow: `POST /api/auth/forgot-password` → `POST /api/auth/verify-reset-otp` → `POST /api/auth/reset-password`
- Google OAuth 2.0 (`GET /auth/google` → `/auth/google/callback`) with `proxy: true`
- Animated 90%-viewport Cyber Earth Sphere canvas + revolving neon `LearnHub` badges + ultra-transparent glassmorphism auth forms
- Role-Based Access Control: `admin`, `instructor`, `student`
- `SessionManager`: automatic logout after 1 minute of inactivity (clears storage and redirects to `/login`)
- Dark/Light theme toggle persisted in `localStorage`

### Admin Portal (`/admin/*`)
- **Dashboard (`/admin/dashboard`):** Stats cards, Revenue AreaChart, AI Usage BarChart, Attendance/Payments/Results PieCharts, global search dropdown (`/api/search?q=`), quick views as Instructor/Student, clickable *Manage Results*, *Publish/PDF*, *Grading Dashboard*, and *Course & Module Creation* cards
- **User Management (`/admin/users`):** Lists all users (`/api/auth/admin/users`), filters via `?q=`
- **Courses (`/admin/courses`):** Lists all courses (`/api/courses`), filters via `?q=`
- **Payments (`/admin/payments`), Settings (`/admin/settings`), RBAC System (`/admin/rbac`)**
- Shared access: Attendance, Assignments, Results, Messages, Profile, Virtual Lab, AI Assistant, Calendar

### Instructor Portal (`/instructor/*`)
- **Dashboard (`/instructor/dashboard`):** Course stats, enrollment pie, clickable *Mark Attendance Today* and *Student Questions from AI* cards
- **My Courses (`/instructor/courses`):** Grid of created courses, status badges
- **Create Course (`/instructor/courses/create`):** Title, description, category, price, **Text Content/Notes**, Video upload, PDF upload (PDFs auto-vectorized for AI)
- **Course Detail / Edit (`/instructor/courses/:id`):** View enrolled students, edit title/description/category/price/textContent, replace or delete video/PDF, new PDF re-vectorizes chunks
- Shared access: Attendance (mark Present/Absent/Late per enrolled student), Assignments (create assignments for all enrolled students & grade with score/letter grade), Results (publish final score & final grade), Messages, Profile, Virtual Lab, AI Assistant, Calendar
- Switch Dashboard link (`/dashboard`) + Logout button in sidebar

### Student Portal (`/student/*`)
- **Dashboard (`/student/dashboard`):** Course progress, M-Pesa STK Push quick pay, Virtual Lab summary, AI Teaching Assistant chat (`/api/ai/general-chat`)
- **My Courses (`/student/courses`):** Browse available courses and enroll (`POST /api/courses/:courseId/enroll`)
- **Course Player (`/student/courses/:id`):** Switch between **Video Lesson**, **Reading Material (PDF)** iframe, and **Text Notes**, plus clickable **Course Modules** menu
- **Payments (`/student/payments`):** M-Pesa STK Push initiation
- **Certificates (`/student/certificates`):** Checks **M-Pesa payment status** AND **final grade ≥ 50%**. Polls every 4 seconds after STK Push until payment is confirmed. Unlocks printable **Certificate of Completion** modal (Print / Save as PDF)
- Shared access: Assignments (view details/grades), Results (Recharts bar chart + breakdown), Messages, Profile, Virtual Lab, AI Assistant, Calendar

---

## 4. Database Models

### `Staff` (`models/Staff.js`)
- `email`, `password` (bcrypt hashed pre-save), `googleId`, `facebookId`, `tiktokId`
- `name`, `department`, `role` (`admin` | `instructor` | `student`), `checkedIn`
- Profile fields: `phone`, `bio`, `avatar` (path `/uploads/...`)
- OTP & reset fields: `otp`, `otpExpiry`, `isVerified`, `resetOtp`, `resetOtpExpiry`, `resetToken`, `resetTokenExpiry`

### `Course` (`models/Course.js`)
- `title`, `description`, `category`, `price`, `instructorId` (ref `Staff`)
- `enrolledStudents` (`[ObjectId]` ref `Staff`)
- `videoUrl`, `documentUrl`, `textContent`, `status` (`Published` / `Draft`)

### `CourseChunk` (`models/CourseChunk.js`)
- `courseId`, `text`, `embedding` (`[Number]`) — vectorized PDF chunks for RAG

### `Transaction` (`models/Transaction.js`)
- `merchantRequestID`, `checkoutRequestID`, `resultCode` (`-1` pending, `0` success), `resultDesc`, `amount`, `mpesaReceiptNumber`, `phoneNumber`, `transactionDate`, `courseId`, `studentId`

### `AcademicRecord` (`models/AcademicRecord.js`)
- `studentId`, `courseId`, `instructorId`
- `assignments`: `[{ title, dueDate, status: Pending|Submitted|Graded|Locked, score, grade }]`
- `attendance`: `[{ date, status: Present|Absent|Late }]`
- `finalScore`, `finalGrade`

### `Message` (`models/Message.js`)
- `sender` (ref `Staff`), `receiver` (ref `Staff`), `text`

---

## 5. Backend API Reference

### Auth (`/api/auth`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/register` | Create staff/student & send OTP |
| POST | `/login` | Validate credentials & send 2FA OTP |
| POST | `/verify-otp` | Verify login OTP → JWT + user |
| POST | `/forgot-password` | Send reset OTP |
| POST | `/verify-reset-otp` | Verify reset OTP → `resetToken` |
| POST | `/reset-password` | Set new password |
| PUT | `/profile` | Update `name`, `phone`, `bio`, avatar (`protect` + Multer) |
| PUT | `/change-password` | Change password using `oldPassword` + `newPassword` |
| POST | `/logout` | Destroy session & clear cookie |
| GET | `/admin/users` | Admin list of users |

### Courses (`/api/courses`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/` | Create course (video/document multipart + textContent); vectorizes PDF |
| PUT | `/:courseId` | Update course; supports `removeVideo=true`, `removeDocument=true`, new files |
| GET | `/` | All published courses |
| GET | `/instructor/:instructorId` | Courses by instructor |
| GET | `/instructor/course/:courseId` | Instructor course detail with populated students |
| GET | `/:courseId` | Course by ID |
| POST | `/:courseId/enroll` | Student enrolls |

### Academic (`/api/academic`)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/my-records` | Student's own or Instructor's records |
| POST | `/create-assignment` | Create assignment for all enrolled students |
| PUT | `/grade-assignment/:recordId/:assignmentId` | Grade assignment (`score`, `grade`) |
| POST | `/mark-attendance` | Mark `Present`/`Absent`/`Late` |
| PUT | `/grade-final/:recordId` | Publish `finalScore`, `finalGrade` |

### M-Pesa (`/api/mpesa`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/stkpush` | Initiate STK Push & save pending Transaction (`resultCode: -1`) |
| POST | `/callback` | Daraja webhook; updates Transaction to `resultCode: 0` with receipt |
| GET | `/status/:studentId/:courseId` | Checks latest transaction; returns `{ paid: true/false, receipt }` |

### Messaging (`/api/messages`)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/contacts` | All users except self |
| GET | `/:userId` | Chat history between self and user |
| POST | `/` | Send message |

### Search (`/api/search`)
- `GET /api/search?q=term` — case-insensitive regex search across `Staff` (name/email) and `Course` (title/category)

### AI (`/api/ai`)
- Course RAG vector search endpoints + `/api/ai/general-chat` (used by Student Dashboard)

### Labs & Settings
- `/api/labs` (Virtual Labs CRUD)
- `/api/settings` (Admin settings)
- `/api/admin/*` (Admin utilities)
- `GET /health` → returns `200 OK` (used by Render health check & keep-alive cron)

---

## 6. Environment Variables

### Backend (`backend/.env` / Render Environment)
```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/<db>
JWT_SECRET=your_jwt_secret
SESSION_SECRET=your_session_secret

# URLs (no trailing slash!)
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:5000

# Local Email (Nodemailer Gmail SMTP)
EMAIL_USER=you@gmail.com
EMAIL_APP_PASSWORD=your_16_char_gmail_app_password

# Production Email (Brevo API — used automatically when BREVO_API_KEY is present)
BREVO_API_KEY=xkeysib-xxxxxxxx
BREVO_SENDER_EMAIL=your-verified-sender@gmail.com

# AI (OpenRouter)
OPENROUTER_API_KEY=sk-or-v1-xxxxxxxx

# Google OAuth
GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxxx

# Facebook / TikTok (optional if used)
FACEBOOK_APP_ID=
FACEBOOK_APP_SECRET=
FACEBOOK_CALLBACK_URL=
TIKTOK_CLIENT_KEY=
TIKTOK_CLIENT_SECRET=

# M-Pesa Daraja Sandbox
MPESA_CONSUMER_KEY=
MPESA_CONSUMER_SECRET=
MPESA_SHORTCODE=174379
MPESA_PASSKEY=
MPESA_CALLBACK_URL=https://<backend-url>/api/mpesa/callback
```

### Frontend (`frontend/.env` / Vercel Environment)
```env
VITE_BACKEND_URL=http://localhost:5000
VITE_API_BASE_URL=http://localhost:5000/api
```
For production (Vercel):
```env
VITE_BACKEND_URL=https://<your-backend>.onrender.com
VITE_API_BASE_URL=https://<your-backend>.onrender.com/api
```

---

## 7. Local Development Setup

### Prerequisites
- Node.js 18/20+
- MongoDB Atlas cluster (with Vector Search index on `CourseChunk.embedding` for AI RAG)
- OpenRouter API key
- Google Cloud OAuth Client (Web application)
- Ngrok (for M-Pesa callback testing locally)
- Gmail App Password for local OTP emails

### 1. Backend
```bash
cd backend
npm install
# create .env with variables above (do NOT set BREVO_API_KEY locally so Nodemailer is used)
npm run dev        # runs nodemon server.js on port 5000
```
Verify: `GET http://localhost:5000/` → `{"message":"API is running..."}`

### 2. Frontend
```bash
cd frontend
npm install
# create .env with VITE_BACKEND_URL=http://localhost:5000 and VITE_API_BASE_URL=http://localhost:5000/api
npm run dev        # runs Vite on http://localhost:5173
```

### 3. Google OAuth Local Setup
In Google Cloud Console → Credentials → OAuth 2.0 Client ID → **Authorized redirect URIs**:
- `http://localhost:5000/auth/google/callback`
- `https://<your-render-backend>/auth/google/callback`

Also add **Authorized JavaScript origins**:
- `http://localhost:5173`
- `https://<your-vercel-frontend>.vercel.app`

### 4. M-Pesa Local Testing
Expose backend with Ngrok and set `MPESA_CALLBACK_URL=https://<ngrok-url>/api/mpesa/callback`. STK push callback updates pending transaction to `resultCode: 0`.

---

## 8. Production Deployment

### Backend on Render (Docker)
- **Root/Directory:** `backend`
- **Dockerfile (`backend/Dockerfile`):**
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 10000
CMD ["npm", "start"]
```
- `package.json` must have `"start": "node server.js"`
- `server.js` must bind to `0.0.0.0`:
```javascript
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => console.log(`[Server] Running on port ${PORT}`));
```
- Define `BACKEND_URL` with the **exact** Render service URL and `FRONTEND_URL` with the Vercel URL.
- Register `GET /health` route before fallback 404 handlers.
- In Render Settings → **Health Check Path:** `/health`.

### Email in Production (Brevo)
Render free tier cannot reliably send Gmail SMTP. `backend/utils/sendEmail.js` automatically switches:
- If `BREVO_API_KEY` is set → sends via `https://api.brevo.com/v3/smtp/email` with `BREVO_SENDER_EMAIL`.
- Otherwise → uses Nodemailer Gmail SMTP.

### Frontend on Vercel
- **Root Directory:** `frontend`
- **Framework Preset:** `Vite` (or `Other` with Build Command `npm run build`, Output Directory `dist`)
- **`frontend/vercel.json`:**
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```
This fixes 404 "Not Found" when Google OAuth redirects to `/dashboard?token=...`.

### Keep Render Backend Awake (Free Tier Cold-Start Fix)
Render free instances spin down after inactivity (causing 50s cold start and OAuth callback timeouts). Use **cron-job.org**:
- **URL:** `https://<your-render-backend>/health`
- **Schedule:** Every 5 minutes
- **Enable job:** ON

---

## 9. Troubleshooting & Production Gotchas

| Symptom | Cause | Fix |
|---|---|---|
| Google OAuth `Error 400: redirect_uri_mismatch` | Callback URI in Google Console mismatch | Ensure exact match `${BACKEND_URL}/auth/google/callback` (no trailing slash, exact `http`/`https` and domain spelling) |
| Google OAuth returns plain text `Not Found` | 1. Render service asleep/cold start; 2. `BACKEND_URL` typo; 3. Missing `proxy: true`; 4. Route after fallback 404 | 1. Keep `/health` pinged via cron-job.org; 2. Verify exact Render URL spelling (`leonce-myonelms` vs `leonce-myone-lms`); 3. Set `proxy: true` in `GoogleStrategy`; 4. Place OAuth routes before fallback 404 |
| Vercel 404 after OAuth redirect | SPA rewrite missing | Add `vercel.json` rewrite `/(.*) -> /index.html` and set Root Directory to `frontend` |
| Render deploy fails health check | Docker `EXPOSE 5000` mismatch or port binding | Use `EXPOSE 10000`, `app.listen(PORT, '0.0.0.0')`, and `/health` route |
| Login works locally but OTP fails on Render | Gmail SMTP blocked on Render | Configure `BREVO_API_KEY` + `BREVO_SENDER_EMAIL` on Render |
| Certificate still shows "Unpaid" after payment | Callback not received or polling timed out | Ensure Ngrok/Render `MPESA_CALLBACK_URL` is live and `cron-job.org` keeps backend awake; click Refresh or wait for 4s polling |
| Sidebar blinks when navigating | Outer wrapper padding/gap mismatch | All pages use `flex flex-col md:flex-row p-4 md:p-0 gap-4 md:gap-0 relative` and inner `flex-1 w-full min-w-0 overflow-y-auto h-screen p-0 md:p-6 relative z-10` |
| Real mobile shows desktop layout | Mobile browser "Desktop site" enabled or viewport missing | Ensure `index.html` has `<meta name="viewport" content="width=device-width, initial-scale=1.0" />` and disable Desktop site on phone |
| Avatar image broken after upload | `/uploads/` relative path resolves to frontend | Frontend prepends backend origin for `/uploads/` paths |

---

## 10. Security Notes
- Do **not** commit `.env` files to Git.
- JWT tokens expire in `1d`; client-side `SessionManager` enforces 1-minute inactivity logout.
- Passwords are hashed via `bcryptjs` pre-save hook in `Staff` model.
- RBAC enforced both in React (`ProtectedRoute`) and Express (`protect` + `authorize(...roles)`).
- M-Pesa callback endpoints are public webhooks validated by matching `CheckoutRequestID` to pending `Transaction`.