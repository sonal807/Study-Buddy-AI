-- 1. Allow users to upload PDFs only into their own folder
CREATE POLICY "Users can upload their own PDFs"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'study-pdfs'
    AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
);

-- 2. Allow users to view only their own PDFs
CREATE POLICY "Users can view their own PDFs"
ON storage.objects
FOR SELECT
TO authenticated
USING (
    bucket_id = 'study-pdfs'
    AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
);

-- 3. Allow users to delete only their own PDFs
CREATE POLICY "Users can delete their own PDFs"
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'study-pdfs'
    AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
);