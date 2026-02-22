-- Create customers table
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES public.agencies(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  date_of_birth DATE,
  license_number TEXT NOT NULL,
  license_expiry DATE,
  address TEXT,
  city TEXT,
  country TEXT,
  is_blacklisted BOOLEAN DEFAULT FALSE,
  blacklist_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(agency_id, email),
  UNIQUE(agency_id, license_number)
);

-- Enable RLS for customers
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

-- Create policies for customers
CREATE POLICY "customers_select_own_agency" ON public.customers 
  FOR SELECT USING (agency_id = auth.uid());

CREATE POLICY "customers_insert_own_agency" ON public.customers 
  FOR INSERT WITH CHECK (agency_id = auth.uid());

CREATE POLICY "customers_update_own_agency" ON public.customers 
  FOR UPDATE USING (agency_id = auth.uid());

CREATE POLICY "customers_delete_own_agency" ON public.customers 
  FOR DELETE USING (agency_id = auth.uid());
