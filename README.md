<div align="center">

# 🎯 Proedx

### **AI-Powered Career Readiness Platform**

> *Simulate. Analyze. Improve. Land the job.*

[![React](https://img.shields.io/badge/React-18.x-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Node.js](https://img.shields.io/badge/Node.js-20.x-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://mongodb.com)
[![Python](https://img.shields.io/badge/Python-Flask-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![AI Powered](https://img.shields.io/badge/AI-Powered-FF6B6B?style=for-the-badge&logo=openai&logoColor=white)](#)
[![Status](https://img.shields.io/badge/Status-Active-00C851?style=for-the-badge)](#)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

<br/>

[🚀 Live Demo](https://proed-x-ai.vercel.app) &nbsp;·&nbsp; [📖 Docs](#) &nbsp;·&nbsp; [🐛 Report Bug](https://github.com/Bharadwaj710/ProedX-AI/issues) &nbsp;·&nbsp; [✨ Request Feature](https://github.com/Bharadwaj710/ProedX-AI/issues)
</div>

---

## 🧠 The Problem

> **Most students fail interviews — not because they lack skills, but because they never practice in real conditions.**

Traditional preparation methods are broken:

- 📚 Mock interviews are static, scripted, and give zero behavioral feedback
- 🙈 No one tells you that you avoid eye contact or speak too fast under pressure
- 📉 No measurable career readiness score — students fly blind until the actual interview
- 🔁 Feedback loops are slow, manual, and inconsistent

---

## ✅ The Solution

**Proedx** puts every student through a simulated, AI-analyzed interview environment — and turns that experience into actionable intelligence.

- 🤖 LLM-generated questions tailored to role and domain
- 🎥 Video-based responses with real-time recording
- 🧬 Behavioral signals captured — eye contact, presence, confidence
- 📊 Career Readiness Score that actually means something
- 🎓 Personalized course recommendations to close skill gaps

> **One platform. Zero excuses. Interview-ready in weeks, not months.**

---

## 📸 Screenshots

<div align="center">

| Student Dashboard | AI Interview Session |
|:-:|:-:|
| <img src="ProedX/client/public/assets/Student-dash.png" width="420"/> | <img src="ProedX/client/public/assets/image_8369b8.png" width="420"/> |

| HR Portal | College Dashboard | Admin Panel |
|:-:|:-:|:-:|
| <img src="ProedX/client/public/assets/Hr-dash.png" width="280"/> | <img src="ProedX/client/public/assets/College-dash.png" width="280"/> | <img src="ProedX/client/public/assets/Admin-dash.png" width="280"/> |

</div>

---

## ⚡ Key Features

### 🎙️ AI-Driven Interview Engine
Role-specific interview questions generated dynamically via **Gemini LLM** — no two sessions are the same. Questions adapt based on domain, difficulty, and past performance.

### 🎥 Video Interview Recording
Students record video responses directly in-browser. Responses are stored securely and processed asynchronously by the AI pipeline.

### 📝 Speech-to-Text Transcription
Powered by **OpenAI Whisper**, every response is transcribed with high accuracy — enabling deep NLP-based evaluation of content quality, clarity, and relevance.

### 👁️ Behavioral Analysis Engine (Cheat-Detection Included)
Real-time computer vision powered by **OpenCV + MediaPipe** detects:
- Eye contact consistency
- Facial presence and attentiveness
- Confidence body language signals

### 📊 Career Readiness Score (CRS)
A proprietary composite score combining content quality, behavioral signals, fluency, and domain knowledge — giving students a single, trackable metric over time.

### 🎓 Personalized Learning Recommendations
AI-powered recommendation engine maps skill gaps to curated courses and resources — students know exactly what to work on next.

### 🏢 Role-Based Dashboards
Purpose-built experiences for every stakeholder:
| Role | Capabilities |
|------|-------------|
| **Student** | Take interviews, track CRS, view recommendations |
| **HR** | Review candidate scores, filter by readiness |
| **College** | Monitor cohort performance, placement insights |
| **Admin** | Manage platform, users, and question banks |

### 🔔 Real-Time Notifications
Instant alerts for interview completions, score updates, new recommendations, and HR activity — keeping every user in the loop.

---

## 🔄 How It Works

```
┌─────────────────────────────────────────────────────────────┐
│                     PROEDX USER FLOW                        │
└─────────────────────────────────────────────────────────────┘

  1. REGISTER / LOGIN
     └─ Role-based auth (Student / HR / College / Admin)

  2. INTERVIEW SESSION
     └─ Select role & domain
     └─ AI generates tailored questions (Gemini LLM)
     └─ Student records video responses in-browser

  3. AI PROCESSING PIPELINE
     └─ Whisper transcribes audio → text
     └─ LLM evaluates answer quality & relevance
     └─ OpenCV + MediaPipe analyze behavioral signals

  4. SCORING & INSIGHTS
     └─ Career Readiness Score (CRS) computed
     └─ Detailed breakdown per dimension
     └─ Historical trend tracking

  5. RECOMMENDATIONS
     └─ AI maps gaps → curated learning resources
     └─ Personalized roadmap generated

  6. STAKEHOLDER VIEWS
     └─ HR reviews shortlist by CRS
     └─ Colleges track cohort readiness
     └─ Admins manage platform-wide operations
```

---

## 🏗️ System Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│              React + Vite + Tailwind CSS + Framer Motion         │
└──────────────────────┬───────────────────────────────────────────┘
                       │  REST API
┌──────────────────────▼───────────────────────────────────────────┐
│                      API GATEWAY (Node.js / Express)             │
│         Auth · User Mgmt · Interview Mgmt · Notifications        │
└────────┬────────────────────────────┬────────────────────────────┘
         │                            │
         ▼                            ▼
┌────────────────┐          ┌─────────────────────────────────────┐
│  MongoDB Atlas │          │         AI MICROSERVICES (Flask)     │
│  (Primary DB)  │          │                                      │
│                │          │  ┌─────────────┐  ┌──────────────┐  │
│  Users         │          │  │  Whisper    │  │  Gemini LLM  │  │
│  Interviews    │          │  │  (STT)      │  │  (Q-Gen +    │  │
│  Scores        │          │  └─────────────┘  │   Eval)      │  │
│  Courses       │          │                   └──────────────┘  │
└────────────────┘          │  ┌──────────────────────────────┐   │
                            │  │  OpenCV + MediaPipe           │   │
                            │  │  (Behavioral Analysis)        │   │
                            │  └──────────────────────────────┘   │
                            └─────────────────────────────────────┘

         DEPLOYMENT
         ├── Frontend   →  Vercel  (CDN + Edge)
         ├── Backend    →  Render  (Node.js API)
         └── AI Service →  Render  (Flask / Python)
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, Tailwind CSS, Framer Motion |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB Atlas |
| **AI Runtime** | Python, Flask |
| **LLM** | Google Gemini API |
| **Speech-to-Text** | OpenAI Whisper |
| **Computer Vision** | OpenCV, MediaPipe |
| **Auth** | JWT + Role-based Access Control |
| **Deployment** | Vercel (Frontend), Render (Backend + AI) |

---

## ⚙️ Local Setup

### Prerequisites

- Node.js ≥ 18.x
- Python ≥ 3.9
- MongoDB Atlas URI
- Gemini API Key

---

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/proedx.git
cd proedx
```

### 2. Frontend Setup

```bash
cd client
npm install
cp .env.example .env          # Add your API base URL
npm run dev
```

### 3. Backend Setup

```bash
cd server
npm install
cp .env.example .env          # Add MongoDB URI, JWT secret, AI service URL
npm run dev
```

### 4. AI Service Setup

```bash
cd ai-service
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env          # Add Gemini API key
python app.py
```

### 5. Environment Variables

**`server/.env`**
```env
MONGO_URI=your_mongodb_atlas_uri
JWT_SECRET=your_jwt_secret
AI_SERVICE_URL=http://localhost:5001
PORT=5000
```

**`ai-service/.env`**
```env
GEMINI_API_KEY=your_gemini_api_key
```

**`client/.env`**
```env
VITE_API_BASE_URL=http://localhost:5000/api
```


## 👨‍💻 Author

<div align="center">

<img src="https://github.com/Bharadwaj710.png" width="100" style="border-radius:50%"/>

### Bharadwaj Donthikurthi

*Full-Stack Engineer · AI Enthusiast · Open Source Contributor*

<br/>

| Platform | Link |
|----------|------|
| 🔗 **GitHub** | [@Bharadwaj710](https://github.com/Bharadwaj710) |
| 💼 **LinkedIn** | [Connect →](https://www.linkedin.com/in/bharadwaj-donthikurthi-bb8696288/) |
| 🌐 **Portfolio** | [Visit My Portfolio](https://bharadwajportfolio.vercel.app/) |

</div>

---

## 📄 License

Distributed under the MIT License. See [LICENSE](LICENSE) for more information.

---

<div align="center">

### ⭐ If Proedx helped you or inspired you — drop a star. It means a lot.

[![Star this repo](https://img.shields.io/github/stars/Bharadwaj710/proedx?style=social)](../../stargazers)

*Built to close the gap between preparation and performance.*

**[🔝 Back to Top](#)**

</div>
