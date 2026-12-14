# 🎨 Study Buddy AI — Frontend

The frontend of **Study Buddy AI** is built with React and Vite, providing a responsive and interactive learning workspace where users can upload study materials and access AI-powered learning tools.

## ✨ Features

- **Authentication:** User registration, login, Google sign-in integration, and password recovery.
- **Dashboard:** Central workspace for accessing documents and learning tools.
- **PDF Management:** Upload, view, and manage study documents.
- **AI Summaries:** Generate short and detailed summaries.
- **Chat with PDF:** Ask questions about uploaded documents.
- **Quizzes:** Practice with AI-generated MCQ quizzes.
- **Flashcards:** Review important concepts using interactive flashcards.
- **Personal Notes:** Create and manage study notes.
- **Bookmarks:** Save important learning content.
- **Learning Progress:** Track learning activity and progress.
- **Markdown Rendering:** Display formatted AI-generated responses.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend UI |
| Vite 8 | Development and build tool |
| JavaScript | Application logic |
| CSS | Styling and responsive layout |
| Supabase JS | Authentication and database integration |
| React Markdown | Markdown rendering |
| Remark GFM | Extended Markdown support |
| TUS Client | Resumable file uploads |

## 📁 Project Structure

```text
frontend/
│
├── public/
├── src/
│   ├── assets/
│   ├── App.jsx
│   ├── App.css
│   ├── Auth.jsx
│   ├── Auth.css
│   ├── Dashboard.css
│   ├── Upload.css
│   ├── Quiz.css
│   ├── Flashcard.css
│   ├── LearningSpace.css
│   ├── PersonalNotes.css
│   ├── ForgotPassword.jsx
│   ├── ResetPassword.jsx
│   ├── api.js
│   ├── supabase.js
│   ├── index.css
│   └── main.jsx
│
├── .env.example
├── package.json
├── package-lock.json
└── README.md
```

## ⚙️ Getting Started

### 1. Navigate to the Frontend

```bash
cd frontend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `frontend` directory using `.env.example` as a reference.

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Replace the placeholder values with your own configuration.

**Important:** Never commit your actual `.env` file or expose private API keys in frontend code.

### 4. Start the Development Server

```bash
npm run dev
```

Open the local URL displayed in the terminal, usually:

```text
http://localhost:5173
```

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Creates the production build |
| `npm run preview` | Previews the production build |
| `npm run lint` | Runs ESLint checks |

## 🔗 Application Integration

The frontend communicates with:

- **Supabase:** User authentication, database operations, and storage.
- **FastAPI Backend:** PDF processing and AI-powered learning operations.
- **Google Gemini:** AI capabilities are accessed through the backend.

## 🔐 Security

- Environment variables are used for application configuration.
- Private API keys are kept on the backend.
- Supabase authentication and database security policies protect user data.
- Actual environment files are excluded from Git.

## 🚀 Production Build

Generate an optimized production build:

```bash
npm run build
```

The production files are generated inside the `dist/` directory.

## 📌 Project Status

Frontend development and local testing have been completed. The application is prepared for GitHub publishing and production deployment.

---

**Part of the Study Buddy AI project — An AI-powered learning companion.**