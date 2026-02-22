-- Add IP address and user agent tracking to activity logs
ALTER TABLE public.activity_logs 
ADD COLUMN IF NOT EXISTS ip_address INET,
ADD COLUMN IF NOT EXISTS user_agent TEXT;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_activity_logs_agency_id ON public.activity_logs(agency_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON public.activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_entity_type ON public.activity_logs(entity_type);
CREATE INDEX IF NOT EXISTS idx_activity_logs_action_type ON public.activity_logs(action_type);

-- Enhanced logging function with IP and user agent
CREATE OR REPLACE FUNCTION log_activity_enhanced()
RETURNS TRIGGER AS $$
BEGIN
    -- Insert activity log with enhanced tracking
    INSERT INTO public.activity_logs (
        agency_id,
        user_id,
        action_type,
        entity_type,
        entity_id,
        old_values,
        new_values,
        ip_address,
        user_agent
    ) VALUES (
        COALESCE(NEW.agency_id, OLD.agency_id),
        auth.uid(),
        CASE 
            WHEN TG_OP = 'INSERT' THEN TG_TABLE_NAME || '_created'
            WHEN TG_OP = 'UPDATE' THEN TG_TABLE_NAME || '_updated'
            WHEN TG_OP = 'DELETE' THEN TG_TABLE_NAME || '_deleted'
        END,
        TG_TABLE_NAME,
        COALESCE(NEW.id, OLD.id),
        CASE WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD) ELSE to_jsonb(OLD) END,
        CASE WHEN TG_OP = 'DELETE' THEN NULL ELSE to_jsonb(NEW) END,
        inet_client_addr(),
        current_setting('request.headers', true)::json->>'user-agent'
    );
    
    RETURN COALESCE(NEW, OLD);
END;
$$ language 'plpgsql';

-- Update triggers to use enhanced logging
DROP TRIGGER IF EXISTS log_cars_activity ON public.cars;
DROP TRIGGER IF EXISTS log_customers_activity ON public.customers;
DROP TRIGGER IF EXISTS log_rentals_activity ON public.rentals;

CREATE TRIGGER log_cars_activity_enhanced 
    AFTER INSERT OR UPDATE OR DELETE ON public.cars 
    FOR EACH ROW EXECUTE FUNCTION log_activity_enhanced();

CREATE TRIGGER log_customers_activity_enhanced 
    AFTER INSERT OR UPDATE OR DELETE ON public.customers 
    FOR EACH ROW EXECUTE FUNCTION log_activity_enhanced();

CREATE TRIGGER log_rentals_activity_enhanced 
    AFTER INSERT OR UPDATE OR DELETE ON public.rentals 
    FOR EACH ROW EXECUTE FUNCTION log_activity_enhanced();
