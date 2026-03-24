# Quizora - AI Powered Proctored Quiz Platform 🚀

Quizora is a modern, high-fidelity SaaS web application designed to completely revolutionize academic testing. Built with the full MERN stack and powered by AI, Quizora allows faculty to generate comprehensive quizzes instantly from a single prompt or uploaded document, while providing students with a strict, beautifully animated proctored testing environment.

## ✨ Features

**For Faculty:**
- 🤖 **AI Quiz Generation:** Automatically generate questions from ANY topic using Groq (`llama-3.3-70b-versatile`).
- 📄 **Document Extraction:** Upload a PDF or DOCX file and instantly convert it into a quiz.
- 🎨 **Student Dashboard:** Beautiful 3D interactive dashboard utilizing Framer Motion.
- 📊 **Real-Time Analytics:** Analyze student performance with interactive charts and export results directly to Excel.
- ✉️ **SMTP Integration:** Distribute secure quiz links straight to student inboxes.

**For Students:**
- 🛡️ **Secure Proctoring Engine:** Strict fullscreen enforcement. Detects tab switching, window blurring, and bans developer tools shortcuts. Auto-submits on 3 violations.
- ⏱️ **Active Timer:** Built-in countdown clock with pulsing color alerts.
- ⭐ **Engaging Score Reveal:** Celebrate high scores with an animated SVG drawing ring and a custom Confetti explosion.

## 🛠️ Technology Stack

| Frontend | Backend | AI / Parsing |
| :--- | :--- | :--- |
| React, Vite | Node.js, Express | Groq SDK (`llama-3`) |
| Tailwind CSS | MongoDB, Mongoose | Mammoth (DOCX parser) |
| Framer Motion | JSON Web Tokens (JWT) | pdf-parse (PDF parser) |
| Lucide React | Nodemailer, Helmet | xlsx (Excel generator) |

---

## 🚀 Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yakshit0511/Quizora.git
   cd Quizora
   ```

2. **Install Backend Dependencies:**
   ```bash
   cd server
   npm install
   ```

3. **Install Frontend Dependencies:**
   ```bash
   cd ../client
   npm install
   ```

4. **Environment Variables Configuration:**
   Create a `.env` file in the `server` directory using the `.env.example` format:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/Quizora
   JWT_SECRET=super_secret_jwt_key
   GROQ_API_KEY=gsk_your_groq_api_key

   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your_email@gmail.com
   SMTP_PASS=your_app_password
   ```

5. **Start the Application:**
   Run the development servers concurrently (or open two terminal tabs):
   
   **Terminal 1 (Backend):**
   ```bash
   cd server
   npm run dev
   ```
   **Terminal 2 (Frontend):**
   ```bash
   cd client
   npm run dev
   ```

## 🔒 Production Readiness
The application uses `express-rate-limit` and `helmet` for basic request security and payload dimensioning. By configuring `NODE_ENV=production`, the Express server will automatically route and securely serve the `dist` folder directly natively.

---
**License**: MIT
