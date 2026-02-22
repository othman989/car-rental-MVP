-- Create rentals table
CREATE TABLE IF NOT EXISTS public.rentals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES public.agencies(id) ON DELETE CASCADE,
  car_id UUID NOT NULL REFERENCES public.cars(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  pickup_location TEXT,
  return_location TEXT,
  daily_rate DECIMAL(10,2) NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  deposit_amount DECIMAL(10,2) DEFAULT 0,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'active', 'completed', 'cancelled')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS for rentals
ALTER TABLE public.rentals ENABLE ROW LEVEL SECURITY;

-- Create policies for rentals
CREATE POLICY "rentals_select_own_agency" ON public.rentals 
  FOR SELECT USING (agency_id = auth.uid());

CREATE POLICY "rentals_insert_own_agency" ON public.rentals 
  FOR INSERT WITH CHECK (agency_id = auth.uid());

CREATE POLICY "rentals_update_own_agency" ON public.rentals 
  FOR UPDATE USING (agency_id = auth.uid());

CREATE POLICY "rentals_delete_own_agency" ON public.rentals 
  FOR DELETE USING (agency_id = auth.uid());
