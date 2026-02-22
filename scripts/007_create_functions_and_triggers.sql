-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add updated_at triggers to all tables
CREATE TRIGGER update_agencies_updated_at BEFORE UPDATE ON public.agencies 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cars_updated_at BEFORE UPDATE ON public.cars 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON public.customers 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rentals_updated_at BEFORE UPDATE ON public.rentals 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to log activities
CREATE OR REPLACE FUNCTION log_activity()
RETURNS TRIGGER AS $$
BEGIN
    -- Insert activity log
    INSERT INTO public.activity_logs (
        agency_id,
        user_id,
        action_type,
        entity_type,
        entity_id,
        old_values,
        new_values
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
        CASE WHEN TG_OP = 'DELETE' THEN NULL ELSE to_jsonb(NEW) END
    );
    
    RETURN COALESCE(NEW, OLD);
END;
$$ language 'plpgsql';

-- Add activity logging triggers
CREATE TRIGGER log_cars_activity AFTER INSERT OR UPDATE OR DELETE ON public.cars 
    FOR EACH ROW EXECUTE FUNCTION log_activity();

CREATE TRIGGER log_customers_activity AFTER INSERT OR UPDATE OR DELETE ON public.customers 
    FOR EACH ROW EXECUTE FUNCTION log_activity();

CREATE TRIGGER log_rentals_activity AFTER INSERT OR UPDATE OR DELETE ON public.rentals 
    FOR EACH ROW EXECUTE FUNCTION log_activity();
