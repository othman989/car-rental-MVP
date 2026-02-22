-- Create notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES public.agencies(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info' CHECK (type IN ('info', 'warning', 'error', 'success')),
  is_read BOOLEAN DEFAULT FALSE,
  entity_type TEXT, -- Optional: related entity type
  entity_id UUID, -- Optional: related entity ID
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS for notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Create policies for notifications
CREATE POLICY "notifications_select_own_agency" ON public.notifications 
  FOR SELECT USING (agency_id = auth.uid());

CREATE POLICY "notifications_update_own_agency" ON public.notifications 
  FOR UPDATE USING (agency_id = auth.uid());

CREATE POLICY "notifications_delete_own_agency" ON public.notifications 
  FOR DELETE USING (agency_id = auth.uid());
