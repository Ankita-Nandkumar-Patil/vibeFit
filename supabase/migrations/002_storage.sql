-- Create storage bucket for wardrobe images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'wardrobe-images',
  'wardrobe-images',
  true,
  5242880, -- 5MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/heif', 'image/heic']
) ON CONFLICT (id) DO UPDATE SET
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- RLS policies for storage
CREATE POLICY "Authenticated users can upload to own folder" ON storage.objects
  FOR INSERT 
  WITH CHECK (
    bucket_id = 'wardrobe-images' 
    AND auth.uid()::text = (string_to_array(name, '/'))[1]
  );

CREATE POLICY "Users can view own images" ON storage.objects
  FOR SELECT
  USING (
    bucket_id = 'wardrobe-images'
    AND auth.uid()::text = (string_to_array(name, '/'))[1]
  );

CREATE POLICY "Users can update own images" ON storage.objects
  FOR UPDATE
  USING (
    bucket_id = 'wardrobe-images'
    AND auth.uid()::text = (string_to_array(name, '/'))[1]
  );

CREATE POLICY "Users can delete own images" ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'wardrobe-images'
    AND auth.uid()::text = (string_to_array(name, '/'))[1]
  );

-- Public read access for shared outfits (optional)
CREATE POLICY "Public can view shared images" ON storage.objects
  FOR SELECT
  USING (
    bucket_id = 'wardrobe-images'
    AND (string_to_array(name, '/'))[2] = 'public'
  );