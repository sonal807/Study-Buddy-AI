
CREATE TABLE public.bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

    document_id UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,

    document_filename TEXT NOT NULL,

    bookmark_type TEXT NOT NULL
        CHECK (bookmark_type IN ('pdf_page', 'pdf_text', 'chat_answer')),

    title TEXT NOT NULL DEFAULT '',

    content TEXT NOT NULL DEFAULT '',

    page_number INTEGER,

    citations JSONB NOT NULL DEFAULT '[]'::jsonb,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own bookmarks"
ON public.bookmarks
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own bookmarks"
ON public.bookmarks
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own bookmarks"
ON public.bookmarks
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

GRANT SELECT, INSERT, DELETE
ON public.bookmarks
TO authenticated;
