-- Create storage bucket for car photos
INSERT INTO storage.buckets (id, name, public) 
VALUES ('car-photos', 'car-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policy for car photos
CREATE POLICY "Agency can upload car photos" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'car-photos' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Anyone can view car photos" ON storage.objects
  FOR SELECT USING (bucket_id = 'car-photos');

CREATE POLICY "Agency can update their car photos" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'car-photos' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Agency can delete their car photos" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'car-photos' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );
