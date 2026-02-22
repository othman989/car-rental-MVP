-- Create activity logs table for immutable audit trail
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES public.agencies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL, -- The agency user who performed the action
  action_type TEXT NOT NULL, -- e.g., 'car_created', 'rental_confirmed', 'customer_blacklisted'
  entity_type TEXT NOT NULL, -- e.g., 'car', 'rental', 'customer'
  entity_id UUID NOT NULL, -- ID of the affected entity
  old_values JSONB, -- Previous state (for updates)
  new_values JSONB, -- New state
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS for activity logs
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Create policies for activity logs (read-only for agencies)
CREATE POLICY "activity_logs_select_own_agency" ON public.activity_logs 
  FOR SELECT USING (agency_id = auth.uid());

-- No insert, update, or delete policies - logs are inserted via triggers/functions
