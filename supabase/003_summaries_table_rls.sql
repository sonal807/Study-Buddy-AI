
CREATE TABLE public.summaries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,

    document_id UUID NOT NULL
        REFERENCES public.documents(id) ON DELETE CASCADE,

    summary_type TEXT NOT NULL
        CHECK (summary_type IN ('short', 'detailed')),

    language TEXT NOT NULL
        CHECK (language IN ('english', 'hinglish')),

    content TEXT NOT NULL,

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.summaries
ENABLE ROW LEVEL SECURITY;

-- Users can view their own summaries
CREATE POLICY "Users can view their own summaries"
ON public.summaries
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()));

-- Users can insert their own summaries
CREATE POLICY "Users can insert their own summaries"
ON public.summaries
FOR INSERT
TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()));

-- Users can delete their own summaries
CREATE POLICY "Users can delete their own summaries"
ON public.summaries
FOR DELETE
TO authenticated
USING (user_id = (SELECT auth.uid()));

-- Index for faster user-wise summary retrieval
CREATE INDEX summaries_user_id_idx
ON public.summaries(user_id);

CREATE INDEX summaries_document_id_idx
ON public.summaries(document_id);
