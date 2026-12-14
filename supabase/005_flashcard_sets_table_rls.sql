
-- Create Flashcard Sets table
CREATE TABLE public.flashcard_sets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES auth.users(id)
        ON DELETE CASCADE,

    document_id UUID NOT NULL
        REFERENCES public.documents(id)
        ON DELETE CASCADE,

    title TEXT NOT NULL,

    language TEXT NOT NULL DEFAULT 'english'
        CHECK (language IN ('english', 'hinglish')),

    cards JSONB NOT NULL
        CHECK (jsonb_typeof(cards) = 'array'),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.flashcard_sets
ENABLE ROW LEVEL SECURITY;

-- Users can view only their own flashcards
CREATE POLICY "Users can view their own flashcards"
ON public.flashcard_sets
FOR SELECT
USING (auth.uid() = user_id);

-- Users can create their own flashcards
CREATE POLICY "Users can create their own flashcards"
ON public.flashcard_sets
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can delete their own flashcards
CREATE POLICY "Users can delete their own flashcards"
ON public.flashcard_sets
FOR DELETE
USING (auth.uid() = user_id);

-- Indexes for faster lookups
CREATE INDEX idx_flashcard_sets_user_id
ON public.flashcard_sets(user_id);

CREATE INDEX idx_flashcard_sets_document_id
ON public.flashcard_sets(document_id);
