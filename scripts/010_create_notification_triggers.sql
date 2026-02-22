-- Function to create notifications for important events
CREATE OR REPLACE FUNCTION create_notification(
    p_agency_id UUID,
    p_title TEXT,
    p_message TEXT,
    p_type TEXT DEFAULT 'info',
    p_entity_type TEXT DEFAULT NULL,
    p_entity_id UUID DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    notification_id UUID;
BEGIN
    INSERT INTO public.notifications (
        agency_id,
        title,
        message,
        type,
        entity_type,
        entity_id
    ) VALUES (
        p_agency_id,
        p_title,
        p_message,
        p_type,
        p_entity_type,
        p_entity_id
    ) RETURNING id INTO notification_id;
    
    RETURN notification_id;
END;
$$ LANGUAGE plpgsql;

-- Function to handle car-related notifications
CREATE OR REPLACE FUNCTION notify_car_events()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        -- New car added
        PERFORM create_notification(
            NEW.agency_id,
            'New Car Added',
            'A new ' || NEW.make || ' ' || NEW.model || ' (' || NEW.license_plate || ') has been added to your fleet.',
            'success',
            'cars',
            NEW.id
        );
    ELSIF TG_OP = 'UPDATE' THEN
        -- Car status changed
        IF OLD.status != NEW.status THEN
            PERFORM create_notification(
                NEW.agency_id,
                'Car Status Updated',
                NEW.make || ' ' || NEW.model || ' (' || NEW.license_plate || ') status changed from ' || OLD.status || ' to ' || NEW.status || '.',
                CASE 
                    WHEN NEW.status = 'maintenance' THEN 'warning'
                    WHEN NEW.status = 'out_of_service' THEN 'error'
                    ELSE 'info'
                END,
                'cars',
                NEW.id
            );
        END IF;
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Function to handle customer-related notifications
CREATE OR REPLACE FUNCTION notify_customer_events()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        -- New customer registered
        PERFORM create_notification(
            NEW.agency_id,
            'New Customer Registered',
            NEW.first_name || ' ' || NEW.last_name || ' has been registered as a new customer.',
            'success',
            'customers',
            NEW.id
        );
    ELSIF TG_OP = 'UPDATE' THEN
        -- Customer blacklisted
        IF NOT OLD.is_blacklisted AND NEW.is_blacklisted THEN
            PERFORM create_notification(
                NEW.agency_id,
                'Customer Blacklisted',
                NEW.first_name || ' ' || NEW.last_name || ' has been added to the blacklist. Reason: ' || COALESCE(NEW.blacklist_reason, 'No reason provided'),
                'warning',
                'customers',
                NEW.id
            );
        -- Customer removed from blacklist
        ELSIF OLD.is_blacklisted AND NOT NEW.is_blacklisted THEN
            PERFORM create_notification(
                NEW.agency_id,
                'Customer Removed from Blacklist',
                NEW.first_name || ' ' || NEW.last_name || ' has been removed from the blacklist.',
                'info',
                'customers',
                NEW.id
            );
        END IF;
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Function to handle rental-related notifications
CREATE OR REPLACE FUNCTION notify_rental_events()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        -- New rental created
        PERFORM create_notification(
            NEW.agency_id,
            'New Rental Booking',
            'A new rental booking has been created for ' || to_char(NEW.start_date, 'Mon DD, YYYY') || ' to ' || to_char(NEW.end_date, 'Mon DD, YYYY') || '.',
            'info',
            'rentals',
            NEW.id
        );
    ELSIF TG_OP = 'UPDATE' THEN
        -- Rental status changed
        IF OLD.status != NEW.status THEN
            PERFORM create_notification(
                NEW.agency_id,
                'Rental Status Updated',
                'Rental booking status changed from ' || OLD.status || ' to ' || NEW.status || '.',
                CASE 
                    WHEN NEW.status = 'confirmed' THEN 'success'
                    WHEN NEW.status = 'cancelled' THEN 'warning'
                    WHEN NEW.status = 'completed' THEN 'success'
                    ELSE 'info'
                END,
                'rentals',
                NEW.id
            );
        END IF;
        
        -- Check for overdue rentals
        IF NEW.status = 'active' AND NEW.end_date < CURRENT_DATE THEN
            PERFORM create_notification(
                NEW.agency_id,
                'Overdue Rental',
                'Rental booking is overdue. Expected return date was ' || to_char(NEW.end_date, 'Mon DD, YYYY') || '.',
                'error',
                'rentals',
                NEW.id
            );
        END IF;
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create triggers for notifications
CREATE TRIGGER notify_car_events_trigger
    AFTER INSERT OR UPDATE ON public.cars
    FOR EACH ROW EXECUTE FUNCTION notify_car_events();

CREATE TRIGGER notify_customer_events_trigger
    AFTER INSERT OR UPDATE ON public.customers
    FOR EACH ROW EXECUTE FUNCTION notify_customer_events();

CREATE TRIGGER notify_rental_events_trigger
    AFTER INSERT OR UPDATE ON public.rentals
    FOR EACH ROW EXECUTE FUNCTION notify_rental_events();

-- Function to clean up old notifications (run periodically)
CREATE OR REPLACE FUNCTION cleanup_old_notifications()
RETURNS void AS $$
BEGIN
    -- Delete read notifications older than 30 days
    DELETE FROM public.notifications 
    WHERE is_read = true 
    AND created_at < NOW() - INTERVAL '30 days';
    
    -- Delete unread notifications older than 90 days
    DELETE FROM public.notifications 
    WHERE is_read = false 
    AND created_at < NOW() - INTERVAL '90 days';
END;
$$ LANGUAGE plpgsql;
