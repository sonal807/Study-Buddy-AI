
-- 1. Add processing fields to existing documents table

ALTER TABLE public.documents
ADD COLUMN IF NOT EXISTS processing_status TEXT
DEFAULT 'uploaded';

ALTER TABLE public.documents
ADD COLUMN IF NOT EXISTS processing_error TEXT;

ALTER TABLE public.documents
ADD COLUMN IF NOT EXISTS processed_at TIMESTAMPTZ;


-- 2. Add a constraint for valid processing statuses

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'documents_processing_status_check'
    ) THEN
        ALTER TABLE public.documents
        ADD CONSTRAINT documents_processing_status_check
        CHECK (
            processing_status IN (
                'uploaded',
                'processing',
                'ready',
                'failed'
            )
        );
    END IF;
END $$;


-- 3. Mark existing documents with extracted text as ready

UPDATE public.documents
SET processing_status = 'ready'
WHERE extracted_text IS NOT NULL
AND processing_status = 'uploaded';


-- 4. Create table for PDF text chunks and embeddings

CREATE TABLE IF NOT EXISTS public.document_chunks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    document_id UUID NOT NULL
        REFERENCES public.documents(id)
        ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES auth.users(id)
        ON DELETE CASCADE,

    chunk_index INTEGER NOT NULL,
    content TEXT NOT NULL,

    page_start INTEGER,
    page_end INTEGER,

    embedding JSONB NOT NULL,

    created_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(document_id, chunk_index)
);


-- 5. Enable Row Level Security

ALTER TABLE public.document_chunks
ENABLE ROW LEVEL SECURITY;


-- 6. Create user-specific policies

CREATE POLICY "Users can view their own document chunks"
ON public.document_chunks
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()));


CREATE POLICY "Users can insert their own document chunks"
ON public.document_chunks
FOR INSERT
TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()));


CREATE POLICY "Users can delete their own document chunks"
ON public.document_chunks
FOR DELETE
TO authenticated
USING (user_id = (SELECT auth.uid()));


-- 7. Create indexes

CREATE INDEX IF NOT EXISTS document_chunks_document_id_idx
ON public.document_chunks(document_id);

CREATE INDEX IF NOT EXISTS document_chunks_user_id_idx
ON public.document_chunks(user_id);
