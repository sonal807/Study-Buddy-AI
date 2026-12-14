# ⚙️ Study Buddy AI — Backend

The backend of **Study Buddy AI** is built with FastAPI and Python. It handles PDF processing, text extraction, OCR, AI-powered learning operations, and communication with external services.

## ✨ Core Responsibilities

- **PDF Processing:** Accepts uploaded PDF documents and extracts their text.
- **Text Extraction:** Uses PyMuPDF to extract text from digital PDFs.
- **OCR Processing:** Uses Tesseract OCR and Pillow to process scanned PDF pages.
- **AI Integration:** Connects with Google Gemini for AI-powered learning features.
- **RAG Pipeline:** Uses FAISS and NumPy for retrieval-based document question answering.
- **PDF Chat:** Retrieves relevant document content to support context-based answers.
- **External Search:** Supports external information retrieval through Tavily.
- **Supabase Integration:** Connects with Supabase services for application data operations.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| FastAPI | REST API framework |
| Uvicorn | ASGI server |
| PyMuPDF | PDF text extraction |
| Tesseract OCR | Scanned document text recognition |
| Pillow | Image processing |
| Google Gemini | AI-powered responses |
| FAISS | Vector similarity search |
| NumPy | Numerical operations |
| Supabase | Backend data integration |
| Tavily | External search integration |
| Python-dotenv | Environment configuration |

## 📁 Project Structure

```text
backend/
│
├── main.py
├── rag.py
├── test_rag.py
└── README.md
```

The backend uses the root-level `requirements.txt` for Python dependencies.

## ⚙️ Getting Started

### 1. Navigate to the Project Root

Run backend commands from the main project directory:

```bash
cd Study_Buddy_AI
```

### 2. Activate the Virtual Environment

**Windows PowerShell:**

```powershell
.\venv\Scripts\Activate.ps1
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Install Tesseract OCR

Tesseract OCR must be installed separately on the system for scanned PDF processing.

Make sure the Tesseract executable is available to the backend environment.

### 5. Configure Environment Variables

Create the root `.env` file using the root `.env.example` as a reference.

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_SEARCH_MODEL=your_gemini_search_model
SUPABASE_URL=your_supabase_project_url
SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
TAVILY_API_KEY=your_tavily_api_key
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Replace the placeholder values with your actual configuration.

**Security:** Never commit the actual `.env` file or expose private API keys.

## 🚀 Running the Backend

From the project root, run:

```bash
uvicorn backend.main:app --reload
```

The backend runs locally at:

```text
http://127.0.0.1:8000
```

## 📚 API Documentation

FastAPI automatically provides interactive API documentation.

| Documentation | URL |
|---|---|
| Swagger UI | `http://127.0.0.1:8000/docs` |
| ReDoc | `http://127.0.0.1:8000/redoc` |

### Verified Core Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend home endpoint |
| GET | `/health` | Health check |
| POST | `/upload-pdf` | Uploads a PDF and processes its text |

## 🧠 Retrieval-Augmented Generation (RAG)

Study Buddy AI uses a Retrieval-Augmented Generation approach to support document-based question answering.

The general workflow:

1. Extract text from the uploaded PDF.
2. Process document content for retrieval.
3. Use FAISS to identify relevant content.
4. Retrieve relevant document context.
5. Generate an AI response using the retrieved information.

PDF-based answers are intended to remain grounded in the uploaded document, with page references. External information is kept separate from document-derived content.

## 🔐 Security

- Sensitive credentials are stored in environment variables.
- Private API keys are handled by the backend.
- CORS is configured through environment settings.
- Supabase security policies help protect application data.
- File validation and upload size checks are applied during PDF processing.

## 🧪 Testing

The backend includes RAG-related tests in `test_rag.py`.

The health endpoint can also be used to check whether the backend is responding.

## 📌 Project Status

Backend development and local testing have been completed. The backend is prepared for GitHub publishing and production deployment.

---

**Part of the Study Buddy AI project — An AI-powered learning companion.**