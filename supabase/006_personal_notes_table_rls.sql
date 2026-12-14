
CREATE TABLE public.personal_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES auth.users(id)
        ON DELETE CASCADE,

    title TEXT NOT NULL DEFAULT 'Untitled Note',

    content TEXT NOT NULL DEFAULT '',

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.personal_notes
ENABLE ROW LEVEL SECURITY;

-- Allow users to view only their own notes
CREATE POLICY "Users can view their own notes"
ON public.personal_notes
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Allow users to create their own notes
CREATE POLICY "Users can create their own notes"
ON public.personal_notes
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Allow users to update only their own notes
CREATE POLICY "Users can update their own notes"
ON public.personal_notes
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Allow users to delete only their own notes
CREATE POLICY "Users can delete their own notes"
ON public.personal_notes
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Grant permissions to authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE
ON public.personal_notes TO authenticated;
