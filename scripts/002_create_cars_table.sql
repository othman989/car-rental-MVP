-- Create cars table for fleet management
CREATE TABLE IF NOT EXISTS public.cars (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES public.agencies(id) ON DELETE CASCADE,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL,
  license_plate TEXT NOT NULL,
  color TEXT,
  fuel_type TEXT CHECK (fuel_type IN ('gasoline', 'diesel', 'electric', 'hybrid')),
  transmission TEXT CHECK (transmission IN ('manual', 'automatic')),
  seats INTEGER DEFAULT 5,
  daily_rate DECIMAL(10,2) NOT NULL,
  status TEXT DEFAULT 'available' CHECK (status IN ('available', 'rented', 'maintenance', 'out_of_service')),
  mileage INTEGER DEFAULT 0,
  photos TEXT[], -- Array of photo URLs
  features TEXT[], -- Array of car features
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS for cars
ALTER TABLE public.cars ENABLE ROW LEVEL SECURITY;

-- Create policies for cars
CREATE POLICY "cars_select_own_agency" ON public.cars 
  FOR SELECT USING (agency_id = auth.uid());

CREATE POLICY "cars_insert_own_agency" ON public.cars 
  FOR INSERT WITH CHECK (agency_id = auth.uid());

CREATE POLICY "cars_update_own_agency" ON public.cars 
  FOR UPDATE USING (agency_id = auth.uid());

CREATE POLICY "cars_delete_own_agency" ON public.cars 
  FOR DELETE USING (agency_id = auth.uid());
