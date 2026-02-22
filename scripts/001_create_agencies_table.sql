-- Create agencies table for car rental agencies
CREATE TABLE IF NOT EXISTS public.agencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  city TEXT,
  country TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS for agencies
ALTER TABLE public.agencies ENABLE ROW LEVEL SECURITY;

-- Create policies for agencies
CREATE POLICY "agencies_select_own" ON public.agencies 
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "agencies_update_own" ON public.agencies 
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "agencies_insert_own" ON public.agencies 
  FOR INSERT WITH CHECK (auth.uid() = id);
