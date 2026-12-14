# 🎓 Study Buddy AI

### ✨ Your Personal AI-Powered Learning Companion

> **Upload. Understand. Practice. Learn Smarter.**

Study Buddy AI is an intelligent learning platform that transforms study materials into interactive learning experiences using Artificial Intelligence.

It brings PDF-based learning, AI-powered summaries, document chat, quizzes, flashcards, and personal study tools together in one organized workspace.

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google_Gemini-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)

---

## 📌 01. Project Overview

Studying from lengthy PDFs, managing notes, revising important concepts, and preparing for examinations can be time-consuming.

**Study Buddy AI** is designed to make learning more efficient, interactive, and organized.

Students can upload their study materials and use AI-powered tools to understand concepts, generate summaries, ask questions, practice quizzes, and revise through flashcards.

The platform combines:

- Artificial Intelligence
- Retrieval-Augmented Generation (RAG)
- PDF text extraction
- Optical Character Recognition (OCR)
- Cloud-based authentication and storage

The goal is simple: make one platform that supports the complete study workflow.

---

## 🖥️ 02. Application Preview

Explore the different sections of Study Buddy AI.

### 🏠 Homepage

![Study Buddy AI Homepage](screenshots/homepage.webp)

### ✨ Homepage Features

![Study Buddy AI Homepage Features](screenshots/homepage-features.webp)

### 🔐 Authentication

![Study Buddy AI Login Page](screenshots/login.webp)

### 📊 Student Dashboard

![Study Buddy AI Dashboard](screenshots/dashboard.webp)

### 🧠 AI Study Tools

![Study Buddy AI Study Tools](screenshots/study-tools.webp)

### 📚 Learning Space

![Study Buddy AI Learning Space](screenshots/learning-space.webp)

---

## 🚀 03. Key Features

### 📄 1. PDF Upload and Management

- Upload PDF documents through the dashboard.
- Extract text from uploaded documents.
- Process scanned PDFs using OCR.
- View document details and extracted content.
- Open and delete uploaded documents.
- Store documents using Supabase Storage.

### 📝 2. AI-Powered Summarization

- Generate short summaries.
- Generate detailed summaries.
- Understand lengthy study materials efficiently.
- Extract important concepts and key information.
- Choose English or Hinglish output.

### 💬 3. Chat with PDF

- Ask questions about uploaded study materials.
- Retrieve relevant information using RAG.
- Generate answers grounded in document content.
- Display relevant page references.
- Offer an option to search outside the PDF when the document does not contain the requested information.
- Clearly distinguish external information from document-based answers.

### 📝 4. AI Quiz Generation

- Generate multiple-choice questions from study materials.
- Choose the number of questions.
- Practice with different difficulty levels.
- Submit answers and view your score.
- Review explanations and retry quizzes.

### 🗂️ 5. Smart Flashcards

- Automatically generate flashcards from study content.
- Revise important terms and concepts.
- Flip cards to reveal answers.
- Mark cards as **Know It** or **Review Again**.

### 📒 6. Personal Notes

- Create and manage personal study notes.
- Keep important information organized.
- Access saved notes from the learning workspace.

### 🔖 7. Bookmarks

- Save important learning content.
- Revisit bookmarked information.
- Keep useful study material accessible.

### 📈 8. Learning Progress

- Track learning activity.
- Monitor study progress.
- Maintain an organized learning routine.

### 🔑 9. Authentication and Data Persistence

- User authentication through Supabase.
- Google sign-in integration.
- Secure session management.
- Persistent user data through Supabase Database and Storage.
- Row Level Security (RLS) for protected database access.

---

## 🛠️ 04. Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 19, JavaScript |
| Build Tool | Vite 8 |
| Styling | CSS |
| Backend | Python, FastAPI |
| API Server | Uvicorn |
| AI Integration | Google Gemini API |
| RAG | FAISS, NumPy |
| PDF Processing | PyMuPDF |
| OCR | Tesseract, Pytesseract, Pillow |
| External Search | Tavily |
| Authentication | Supabase Auth |
| Database | Supabase PostgreSQL |
| File Storage | Supabase Storage |
| Frontend Integration | Supabase JavaScript Client |
| Version Control | Git, GitHub |

---

## 🏗️ 05. System Architecture

Study Buddy AI follows a frontend-backend architecture with cloud services for authentication, database management, and file storage.

```text
                    STUDY BUDDY AI
                           |
             +-------------+-------------+
             |                           |
        React Frontend                Supabase
             |                           |
        Vite Application           Authentication
             |                      PostgreSQL
             |                      File Storage
             |
        FastAPI Backend
             |
      +------+-------------------+
      |            |             |
   Gemini API   PDF / OCR      Tavily
                Processing      Search
      |
   AI Generation
      |
   RAG Pipeline
      |
   FAISS Retrieval
      |
   Relevant Document Context
      |
   Context-Grounded Answers
```

### ⚙️ How It Works

1. A student uploads a PDF through the React interface.
2. The frontend communicates with the FastAPI backend.
3. The backend extracts document text using PyMuPDF.
4. Scanned PDFs are processed using OCR.
5. Relevant document information is prepared for retrieval.
6. FAISS helps retrieve relevant content for document-based questions.
7. Gemini generates summaries, answers, quizzes, and flashcards.
8. Supabase manages authentication, database records, and file storage.

---

## 📂 06. Project Structure

```text
Study_Buddy_AI/
│
├── backend/
│   ├── main.py
│   ├── rag.py
│   └── test_rag.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── supabase.js
│   │
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── screenshots/
│   ├── homepage.webp
│   ├── homepage-features.webp
│   ├── login.webp
│   ├── dashboard.webp
│   ├── study-tools.webp
│   └── learning-space.webp
│
├── supabase/
│   ├── 001_study_pdf_storage_policies.sql
│   ├── 002_documents_table_rls.sql
│   ├── 003_summaries_table_rls.sql
│   ├── 004_document_processing_and_chunks.sql
│   ├── 005_flashcard_sets_table_rls.sql
│   ├── 006_personal_notes_table_rls.sql
│   ├── 007_quiz_attempts_table_rls.sql
│   └── 008_bookmarks_table_rls.sql
│
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```

---

## 💻 07. Getting Started

Follow these instructions to run Study Buddy AI locally.

### 📋 Prerequisites

Install the following tools:

- Python
- Node.js and npm
- Git
- Tesseract OCR
- Supabase account
- Google Gemini API key
- Tavily API key for external search functionality

### 1️⃣ Backend Setup

Open the project folder in VS Code and open a terminal.

Create a Python virtual environment:

```powershell
python -m venv venv
```

Activate the environment:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 2️⃣ Backend Environment Configuration

Create a `.env` file in the project root.

Use `.env.example` as a reference and add your own credentials.

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_SEARCH_MODEL=your_gemini_search_model

SUPABASE_URL=your_supabase_project_url
SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key

TAVILY_API_KEY=your_tavily_api_key

CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Never commit your actual `.env` file or expose private API keys.

### 3️⃣ Frontend Setup

Open a second terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install frontend dependencies:

```bash
npm install
```

Create a `.env` file inside the `frontend` directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
VITE_API_BASE_URL=http://127.0.0.1:8000
```

### 4️⃣ Supabase Configuration

Create a Supabase project and configure:

- Supabase Authentication.
- Google OAuth provider.
- PostgreSQL database.
- Supabase Storage buckets.
- Required Row Level Security policies.

The SQL scripts in the `supabase/` directory document the project's database and storage configuration.

**Important:** Review your existing Supabase configuration before executing any SQL script again.

### 5️⃣ Run the Backend

From the project root:

```bash
uvicorn backend.main:app --reload
```

Backend:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 6️⃣ Run the Frontend

From the frontend directory:

```bash
npm run dev
```

Open the application:

`http://localhost:5173`

Keep both the backend and frontend servers running while using the application.

---

## 🔌 08. API Overview

The backend exposes REST API endpoints for application functionality.

| Endpoint | Purpose |
|---|---|
| `/` | Backend welcome endpoint |
| `/health` | Backend health check |
| `/upload-pdf` | PDF upload and processing |
| `/docs` | Interactive API documentation |

Additional endpoints support AI summaries, PDF chat, quizzes, flashcards, notes, bookmarks, and other learning features.

For the complete and current API routes, request formats, and response details, refer to FastAPI Swagger documentation at `/docs`.

---

## 🛡️ 09. Security and Data Protection

Security is an important part of Study Buddy AI.

- Supabase Authentication manages user sessions.
- Row Level Security protects user-specific database records.
- Environment variables keep private API credentials outside source code.
- Backend API keys are not exposed in frontend code.
- Supabase Storage policies control file access.
- CORS configuration restricts permitted frontend origins.

**Never upload real secrets, private keys, or production credentials to GitHub.**

---

## 🧪 10. Testing and Validation

Development and local testing have been completed for the major application workflows.

| Test Area | Validation |
|---|---|
| Backend | Startup and health checks |
| Frontend | Production build |
| Code Quality | Frontend lint checks |
| Python Dependencies | Dependency consistency |
| PDF Processing | Upload and text extraction |
| OCR | Scanned PDF text extraction |
| AI Features | Study workflow testing |
| Authentication | Login and saved user data |

---

## 🔮 11. Future Improvements

Potential areas for future development:

- More advanced learning analytics.
- Improved study recommendations.
- Additional document formats.
- Enhanced quiz customization.
- More interactive learning experiences.
- Further performance improvements.

---

## ✅ 12. Project Status

**Development and Local Testing: Completed**

The core application features have been implemented and tested locally.

| Project Area | Status |
|---|---|
| Frontend Development | Completed |
| Backend Development | Completed |
| Supabase Integration | Completed |
| AI Integration | Completed |
| PDF Processing and OCR | Completed |
| RAG-Based PDF Chat | Completed |
| Quiz and Flashcards | Completed |
| Authentication | Completed |
| Local Testing | Completed |
| Repository Cleanup | Next Step |
| GitHub Publishing | Pending |
| Deployment | Pending |

**Next Milestone:** Final repository cleanup, GitHub publishing, deployment, and production validation.

---

## 💻 13. About the Author

# **Sonal Rai**

### Aspiring AI Engineer

Passionate about Artificial Intelligence, Python development, and building practical technology solutions.

Study Buddy AI represents a step towards creating useful AI-powered applications that solve real-world learning challenges.

---

## 🙌 14. Acknowledgements

Built with the support of these amazing technologies and platforms:

- [Google Gemini](https://ai.google.dev/)
- [React](https://react.dev/)
- [FastAPI](https://fastapi.tiangolo.com/)
- [Supabase](https://supabase.com/)
- [FAISS](https://github.com/facebookresearch/faiss)
- [Tesseract OCR](https://github.com/tesseract-ocr/tesseract)
- [Tavily](https://tavily.com/)

---

# 🎓 Study Buddy AI

### ✨ Making Learning Smarter, Simpler, and More Interactive.

**Learn better. Practice smarter. Grow further.**