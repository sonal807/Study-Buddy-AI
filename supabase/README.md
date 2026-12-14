# 🗄️ Study Buddy AI — Supabase

Study Buddy AI uses **Supabase** as its backend-as-a-service platform for authentication, PostgreSQL database management, file storage, and Row Level Security (RLS).

## ✨ Supabase Features

- **Authentication:** Manages user registration and login.
- **PostgreSQL Database:** Stores application data.
- **Supabase Storage:** Stores uploaded PDF documents and study files.
- **Row Level Security (RLS):** Protects user-specific data.
- **Access Policies:** Controls access to database records and storage objects.

## 🛠️ Technology

| Technology | Purpose |
|---|---|
| Supabase Auth | User authentication |
| PostgreSQL | Relational database |
| Supabase Storage | File storage |
| Row Level Security | Database access control |
| SQL | Database schema and policies |

## 📁 Project Structure

```text
supabase/
│
├── migrations/
│   ├── 001_study_pdf_storage_policies.sql
│   ├── 002_documents_table_rls.sql
│   ├── 003_summaries_table_rls.sql
│   ├── 004_document_processing_and_chunks.sql
│   ├── 005_flashcard_sets_table_rls.sql
│   ├── 006_personal_notes_table_rls.sql
│   ├── 007_quiz_attempts_table_rls.sql
│   └── 008_bookmarks_table_rls.sql
│
└── README.md
```

## 🗃️ Database Components

The database scripts cover:

- Documents
- Summaries
- Document processing and chunks
- Flashcard sets
- Personal notes
- Quiz attempts
- Bookmarks
- PDF storage policies

## 🔐 Row Level Security (RLS)

RLS policies help ensure users can access only the records permitted by their authentication identity.

Policies are configured for the relevant database tables and storage operations to protect user data.

## 📦 Storage

Supabase Storage is used for managing uploaded study files.

The project includes storage policies for PDF uploads, along with file size and MIME type restrictions configured in the Supabase project.

## ⚙️ Configuration

The frontend uses the following environment variables:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

The backend uses:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Never commit actual credentials or private secrets to GitHub.

## 📌 Database Setup

The SQL scripts in the `migrations/` directory document the database schema and security policies used by the project.

**Important:** These scripts have already been executed in the project's Supabase environment. Do not execute them again blindly, as some operations may already exist.

For a fresh environment, review the scripts and apply them in the appropriate order after checking the existing database objects and policies.

## 🔒 Security Notes

- Keep private API keys on the backend.
- Use the Supabase publishable key for client-side configuration.
- Enable and maintain appropriate RLS policies.
- Never expose service-role credentials in frontend code.
- Keep actual environment files out of version control.

## 📌 Project Status

Supabase authentication, database integration, storage configuration, and security policies have been configured and tested for the project.

---

**Part of the Study Buddy AI project — An AI-powered learning companion.**