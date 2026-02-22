-- ============================================
-- MULTI-AGENCY CAR RENTAL MARKETPLACE SCHEMA
-- ============================================

-- First, let's understand the existing structure and extend it
-- The existing system has individual agencies managing their own cars
-- We'll extend this to support a B2B marketplace

-- ============================================
-- AGENCY PROFILES AND VERIFICATION
-- ============================================

-- Extend the existing auth.users to include agency information
CREATE TABLE IF NOT EXISTS agency_profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  business_name TEXT NOT NULL,
  business_type TEXT NOT NULL CHECK (business_type IN ('rental_agency', 'car_dealership', 'peer_to_peer')),
  registration_number TEXT UNIQUE,
  tax_id TEXT,
  phone_number TEXT,
  website TEXT,
  description TEXT,
  logo_url TEXT,
  cover_image_url TEXT,

  -- Address
  street_address TEXT,
  city TEXT NOT NULL,
  state_province TEXT,
  postal_code TEXT,
  country TEXT NOT NULL DEFAULT 'MA',

  -- Business hours
  business_hours JSONB, -- Store opening/closing times for each day

  -- Verification status
  is_verified BOOLEAN DEFAULT FALSE,
  verification_documents JSONB, -- Array of document URLs
  verification_status TEXT DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  verification_notes TEXT,
  verified_at TIMESTAMPTZ,

  -- Subscription and billing
  subscription_plan TEXT DEFAULT 'free' CHECK (subscription_plan IN ('free', 'pro', 'pro_plus')),
  subscription_status TEXT DEFAULT 'active' CHECK (subscription_status IN ('active', 'cancelled', 'suspended')),
  subscription_expires_at TIMESTAMPTZ,

  -- Marketplace settings
  allow_car_sharing BOOLEAN DEFAULT FALSE,
  commission_rate DECIMAL(5,2) DEFAULT 10.00, -- Commission taken by marketplace
  minimum_rating DECIMAL(3,2) DEFAULT 0.0,

  -- Stats and metrics
  total_cars INTEGER DEFAULT 0,
  total_bookings INTEGER DEFAULT 0,
  average_rating DECIMAL(3,2) DEFAULT 0.0,
  total_revenue DECIMAL(12,2) DEFAULT 0.00,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- MARKETPLACE CARS (Enhanced existing cars table)
-- ============================================

-- If the cars table doesn't exist, create it
CREATE TABLE IF NOT EXISTS cars (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  agency_id UUID REFERENCES agency_profiles(id) ON DELETE CASCADE,

  -- Basic vehicle information
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL,
  trim TEXT,
  license_plate TEXT UNIQUE NOT NULL,
  vin TEXT UNIQUE,
  color TEXT,
  interior_color TEXT,

  -- Vehicle specifications
  vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('sedan', 'suv', 'hatchback', 'coupe', 'convertible', 'truck', 'van', 'luxury', 'sports', 'electric', 'hybrid')),
  fuel_type TEXT NOT NULL CHECK (fuel_type IN ('gasoline', 'diesel', 'electric', 'hybrid', 'lpg')),
  transmission TEXT NOT NULL CHECK (transmission IN ('manual', 'automatic', 'cvt')),
  drivetrain TEXT CHECK (drivetrain IN ('fwd', 'rwd', 'awd', '4wd')),
  doors INTEGER CHECK (doors > 0),
  seats INTEGER NOT NULL CHECK (seats > 0),

  -- Performance and efficiency
  engine TEXT,
  horsepower INTEGER,
  torque INTEGER,
  fuel_economy_city DECIMAL(5,2),
  fuel_economy_highway DECIMAL(5,2),
  fuel_economy_combined DECIMAL(5,2),
  battery_range INTEGER, -- For electric vehicles

  -- Features and amenities
  features JSONB, -- Array of features like 'GPS', 'Bluetooth', 'Cruise Control', etc.
  amenities JSONB, -- Array of amenities like 'Child Seat', 'Ski Rack', etc.
  safety_features JSONB, -- Array of safety features

  -- Location
  location_address TEXT,
  location_city TEXT NOT NULL,
  location_state TEXT,
  location_postal_code TEXT,
  location_country TEXT DEFAULT 'MA',
  location_latitude DECIMAL(10, 8),
  location_longitude DECIMAL(11, 8),
  airport_pickup BOOLEAN DEFAULT FALSE,
  hotel_delivery BOOLEAN DEFAULT FALSE,

  -- Pricing
  daily_rate DECIMAL(10,2) NOT NULL,
  weekly_rate DECIMAL(10,2),
  monthly_rate DECIMAL(10,2),
  deposit_required DECIMAL(10,2) DEFAULT 0.00,
  mileage_included INTEGER DEFAULT 200, -- Per day
  additional_mileage_rate DECIMAL(10,2) DEFAULT 0.50, -- Per km

  -- Availability and status
  status TEXT DEFAULT 'available' CHECK (status IN ('available', 'rented', 'maintenance', 'out_of_service', 'reserved')),
  is_available_for_sharing BOOLEAN DEFAULT FALSE,
  minimum_rental_days INTEGER DEFAULT 1,
  maximum_rental_days INTEGER DEFAULT 365,
  advance_notice_days INTEGER DEFAULT 0, -- How many days in advance can be booked

  -- Photos and documents
  photos JSONB, -- Array of photo URLs
  documents JSONB, -- Array of document URLs (registration, insurance, etc.)

  -- Insurance and coverage
  insurance_provider TEXT,
  insurance_policy_number TEXT,
  insurance_coverage JSONB, -- Details of coverage
  insurance_expires_at DATE,

  -- Maintenance
  last_maintenance_date DATE,
  next_maintenance_date DATE,
  mileage INTEGER DEFAULT 0,

  -- Marketplace settings
  commission_rate DECIMAL(5,2), -- Override agency default if needed
  instant_booking BOOLEAN DEFAULT FALSE,
  requires_approval BOOLEAN DEFAULT TRUE,

  -- Ratings and reviews
  average_rating DECIMAL(3,2) DEFAULT 0.0,
  total_reviews INTEGER DEFAULT 0,
  total_trips INTEGER DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- CAR SHARING AND MARKETPLACE
-- ============================================

-- Table for cars that are shared between agencies
CREATE TABLE IF NOT EXISTS shared_cars (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  car_id UUID REFERENCES cars(id) ON DELETE CASCADE,
  owner_agency_id UUID REFERENCES agency_profiles(id) ON DELETE CASCADE,

  -- Sharing settings
  sharing_type TEXT NOT NULL CHECK (sharing_type IN ('exclusive', 'non-exclusive')),
  commission_rate DECIMAL(5,2) NOT NULL, -- Commission for the marketplace
  owner_commission DECIMAL(5,2) NOT NULL, -- What the owner gets
  is_active BOOLEAN DEFAULT TRUE,

  -- Geographic restrictions
  allowed_cities JSONB, -- Array of cities where this car can be rented
  pickup_locations JSONB, -- Array of pickup location IDs
  delivery_available BOOLEAN DEFAULT FALSE,
  delivery_fee DECIMAL(10,2) DEFAULT 0.00,

  -- Availability
  availability_blocked_dates JSONB, -- Array of blocked date ranges
  minimum_notice_hours INTEGER DEFAULT 24, -- Minimum notice for bookings

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- BOOKINGS AND RESERVATIONS
-- ============================================

CREATE TABLE IF NOT EXISTS bookings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  booking_reference TEXT UNIQUE NOT NULL, -- Human-readable reference

  -- Car and agency information
  car_id UUID REFERENCES cars(id) ON DELETE RESTRICT,
  owner_agency_id UUID REFERENCES agency_profiles(id) ON DELETE RESTRICT,
  renting_agency_id UUID REFERENCES agency_profiles(id) ON DELETE RESTRICT,

  -- Customer information (if direct customer booking)
  customer_name TEXT,
  customer_email TEXT,
  customer_phone TEXT,
  customer_address TEXT,
  customer_id_number TEXT,
  customer_driving_license TEXT,

  -- Booking details
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  pickup_location TEXT,
  dropoff_location TEXT,
  pickup_time TIME NOT NULL,
  dropoff_time TIME NOT NULL,

  -- Pricing
  daily_rate DECIMAL(10,2) NOT NULL,
  total_days INTEGER NOT NULL,
  base_amount DECIMAL(10,2) NOT NULL,
  additional_fees JSONB, -- Array of additional fees with descriptions
  insurance_fee DECIMAL(10,2) DEFAULT 0.00,
  delivery_fee DECIMAL(10,2) DEFAULT 0.00,
  taxes JSONB, -- Array of taxes
  total_amount DECIMAL(10,2) NOT NULL,
  deposit_amount DECIMAL(10,2) DEFAULT 0.00,

  -- Status and workflow
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'active', 'completed', 'cancelled', 'no_show')),
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded', 'partial_refund')),
  payment_method TEXT,

  -- Mileage and condition
  start_mileage INTEGER,
  end_mileage INTEGER,
  fuel_level_start TEXT CHECK (fuel_level_start IN ('empty', '1/4', '1/2', '3/4', 'full')),
  fuel_level_end TEXT CHECK (fuel_level_end IN ('empty', '1/4', '1/2', '3/4', 'full')),
  condition_notes_start TEXT,
  condition_notes_end TEXT,
  damage_photos JSONB, -- Photos before and after rental

  -- Commission and revenue sharing
  marketplace_commission DECIMAL(10,2) DEFAULT 0.00,
  owner_commission DECIMAL(10,2) DEFAULT 0.00,
  renting_agency_commission DECIMAL(10,2) DEFAULT 0.00,

  -- Reviews and ratings
  car_rating INTEGER CHECK (car_rating >= 1 AND car_rating <= 5),
  customer_service_rating INTEGER CHECK (customer_service_rating >= 1 AND customer_service_rating <= 5),
  overall_rating INTEGER CHECK (overall_rating >= 1 AND overall_rating <= 5),
  review_text TEXT,
  review_response TEXT,

  -- Cancellation
  cancellation_reason TEXT,
  cancellation_policy TEXT,
  cancellation_fee DECIMAL(10,2) DEFAULT 0.00,
  cancelled_by TEXT, -- 'customer', 'agency', 'marketplace'
  cancelled_at TIMESTAMPTZ,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- CAR AVAILABILITY CALENDAR
-- ============================================

CREATE TABLE IF NOT EXISTS car_availability (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  car_id UUID REFERENCES cars(id) ON DELETE CASCADE,

  -- Date range
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,

  -- Availability status
  status TEXT NOT NULL CHECK (status IN ('available', 'blocked', 'booked', 'maintenance')),
  reason TEXT, -- Reason for blocking/unavailability
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL, -- If booked, reference the booking

  -- Pricing adjustments (for seasonal pricing)
  daily_rate_override DECIMAL(10,2), -- Override the default daily rate
  minimum_stay_override INTEGER, -- Override minimum stay requirements

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Ensure no overlapping availability entries
  UNIQUE(car_id, start_date, end_date)
);

-- ============================================
-- AGENCY REVIEWS AND RATINGS
-- ============================================

CREATE TABLE IF NOT EXISTS agency_reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,

  -- Who is reviewing whom
  reviewer_agency_id UUID REFERENCES agency_profiles(id) ON DELETE CASCADE,
  reviewed_agency_id UUID REFERENCES agency_profiles(id) ON DELETE CASCADE,
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,

  -- Review content
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  review_response TEXT,

  -- Review categories
  communication_rating INTEGER CHECK (communication_rating >= 1 AND communication_rating <= 5),
  vehicle_quality_rating INTEGER CHECK (vehicle_quality_rating >= 1 AND vehicle_quality_rating <= 5),
  value_for_money_rating INTEGER CHECK (value_for_money_rating >= 1 AND value_for_money_rating <= 5),
  punctuality_rating INTEGER CHECK (punctuality_rating >= 1 AND punctuality_rating <= 5),

  -- Status
  is_visible BOOLEAN DEFAULT TRUE,
  is_verified BOOLEAN DEFAULT FALSE, -- Verified as a legitimate review

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Prevent duplicate reviews for the same booking
  UNIQUE(reviewer_agency_id, reviewed_agency_id, booking_id)
);

-- ============================================
-- MARKETPLACE MESSAGES AND COMMUNICATIONS
-- ============================================

CREATE TABLE IF NOT EXISTS marketplace_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,

  -- Participants
  sender_id UUID REFERENCES agency_profiles(id) ON DELETE CASCADE,
  recipient_id UUID REFERENCES agency_profiles(id) ON DELETE CASCADE,
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,

  -- Message content
  subject TEXT,
  message TEXT NOT NULL,
  message_type TEXT DEFAULT 'general' CHECK (message_type IN ('general', 'booking_inquiry', 'booking_confirmation', 'cancellation', 'dispute', 'system')),

  -- Status
  is_read BOOLEAN DEFAULT FALSE,
  is_archived BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMPTZ,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- REVENUE SHARING AND FINANCIALS
-- ============================================

CREATE TABLE IF NOT EXISTS revenue_sharing (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,

  -- Related booking
  booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,

  -- Financial breakdown
  total_booking_amount DECIMAL(10,2) NOT NULL,
  marketplace_commission DECIMAL(10,2) NOT NULL,
  owner_agency_share DECIMAL(10,2) NOT NULL,
  renting_agency_share DECIMAL(10,2) NOT NULL,

  -- Payment status
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'processed', 'failed', 'refunded')),
  processed_at TIMESTAMPTZ,
  payout_reference TEXT,

  -- Commission rates used
  marketplace_commission_rate DECIMAL(5,2) NOT NULL,
  owner_commission_rate DECIMAL(5,2) NOT NULL,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- MARKETPLACE ANALYTICS AND REPORTING
-- ============================================

CREATE TABLE IF NOT EXISTS marketplace_analytics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,

  -- Time period
  date DATE NOT NULL,
  period_type TEXT NOT NULL CHECK (period_type IN ('daily', 'weekly', 'monthly')),

  -- Agency-specific analytics
  agency_id UUID REFERENCES agency_profiles(id) ON DELETE CASCADE,

  -- Metrics
  total_bookings INTEGER DEFAULT 0,
  total_cars_shared INTEGER DEFAULT 0,
  total_revenue DECIMAL(12,2) DEFAULT 0.00,
  marketplace_commission_earned DECIMAL(12,2) DEFAULT 0.00,
  average_rating DECIMAL(3,2) DEFAULT 0.0,
  utilization_rate DECIMAL(5,2) DEFAULT 0.0, -- Percentage of cars utilized

  -- Breakdown by source
  direct_bookings INTEGER DEFAULT 0,
  marketplace_bookings INTEGER DEFAULT 0,
  inter_agency_bookings INTEGER DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT NOW(),

  -- Prevent duplicate entries for the same period
  UNIQUE(agency_id, date, period_type)
);

-- ============================================
-- NOTIFICATIONS SYSTEM
-- ============================================

CREATE TABLE IF NOT EXISTS notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,

  -- Recipient
  agency_id UUID REFERENCES agency_profiles(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE, -- Specific user if needed

  -- Notification content
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  notification_type TEXT NOT NULL CHECK (notification_type IN ('booking_request', 'booking_confirmed', 'booking_cancelled', 'payment_received', 'review_received', 'system_alert', 'marketing')),

  -- Related entities
  booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
  car_id UUID REFERENCES cars(id) ON DELETE CASCADE,

  -- Status
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMPTZ,

  -- Delivery
  email_sent BOOLEAN DEFAULT FALSE,
  sms_sent BOOLEAN DEFAULT FALSE,
  push_sent BOOLEAN DEFAULT FALSE,

  -- Action links
  action_url TEXT,
  action_text TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- BLACKLIST AND TRUST SYSTEM
-- ============================================

CREATE TABLE IF NOT EXISTS customer_blacklist (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,

  -- Customer identification
  customer_id_number TEXT NOT NULL,
  customer_name TEXT,
  customer_email TEXT,
  customer_phone TEXT,

  -- Blacklist details
  reason TEXT NOT NULL,
  severity TEXT DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  incident_date DATE,

  -- Who blacklisted
  agency_id UUID REFERENCES agency_profiles(id) ON DELETE CASCADE,

  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  expires_at DATE, -- If temporary

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Prevent duplicate entries
  UNIQUE(customer_id_number, agency_id)
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Agency profiles
CREATE INDEX IF NOT EXISTS idx_agency_profiles_city ON agency_profiles(city);
CREATE INDEX IF NOT EXISTS idx_agency_profiles_verification ON agency_profiles(is_verified, verification_status);
CREATE INDEX IF NOT EXISTS idx_agency_profiles_subscription ON agency_profiles(subscription_plan, subscription_status);

-- Cars
CREATE INDEX IF NOT EXISTS idx_cars_agency ON cars(agency_id);
CREATE INDEX IF NOT EXISTS idx_cars_location ON cars(location_city, location_state);
CREATE INDEX IF NOT EXISTS idx_cars_type_fuel ON cars(vehicle_type, fuel_type);
CREATE INDEX IF NOT EXISTS idx_cars_price_range ON cars(daily_rate);
CREATE INDEX IF NOT EXISTS idx_cars_sharing ON cars(is_available_for_sharing, status);
CREATE INDEX IF NOT EXISTS idx_cars_rating ON cars(average_rating DESC);
CREATE INDEX IF NOT EXISTS idx_cars_features ON cars USING GIN(features);

-- Bookings
CREATE INDEX IF NOT EXISTS idx_bookings_car ON bookings(car_id);
CREATE INDEX IF NOT EXISTS idx_bookings_owner ON bookings(owner_agency_id);
CREATE INDEX IF NOT EXISTS idx_bookings_renter ON bookings(renting_agency_id);
CREATE INDEX IF NOT EXISTS idx_bookings_dates ON bookings(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status, payment_status);
CREATE INDEX IF NOT EXISTS idx_bookings_reference ON bookings(booking_reference);

-- Car availability
CREATE INDEX IF NOT EXISTS idx_availability_car ON car_availability(car_id);
CREATE INDEX IF NOT EXISTS idx_availability_dates ON car_availability(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_availability_status ON car_availability(status);

-- Reviews
CREATE INDEX IF NOT EXISTS idx_reviews_agency ON agency_reviews(reviewed_agency_id);
CREATE INDEX IF NOT EXISTS idx_reviews_rating ON agency_reviews(rating DESC);
CREATE INDEX IF NOT EXISTS idx_reviews_booking ON agency_reviews(booking_id);

-- Messages
CREATE INDEX IF NOT EXISTS idx_messages_participants ON marketplace_messages(sender_id, recipient_id);
CREATE INDEX IF NOT EXISTS idx_messages_booking ON marketplace_messages(booking_id);
CREATE INDEX IF NOT EXISTS idx_messages_unread ON marketplace_messages(recipient_id, is_read);

-- Analytics
CREATE INDEX IF NOT EXISTS idx_analytics_agency_date ON marketplace_analytics(agency_id, date);
CREATE INDEX IF NOT EXISTS idx_analytics_period ON marketplace_analytics(period_type, date);

-- Notifications
CREATE INDEX IF NOT EXISTS idx_notifications_agency ON notifications(agency_id, is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(notification_type, created_at);

-- Blacklist
CREATE INDEX IF NOT EXISTS idx_blacklist_customer ON customer_blacklist(customer_id_number);
CREATE INDEX IF NOT EXISTS idx_blacklist_agency ON customer_blacklist(agency_id);

-- ============================================
-- TRIGGERS AND FUNCTIONS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply the trigger to all relevant tables
CREATE TRIGGER update_agency_profiles_updated_at BEFORE UPDATE ON agency_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_cars_updated_at BEFORE UPDATE ON cars FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_shared_cars_updated_at BEFORE UPDATE ON shared_cars FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_car_availability_updated_at BEFORE UPDATE ON car_availability FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_agency_reviews_updated_at BEFORE UPDATE ON agency_reviews FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_marketplace_messages_updated_at BEFORE UPDATE ON marketplace_messages FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_revenue_sharing_updated_at BEFORE UPDATE ON revenue_sharing FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_notifications_updated_at BEFORE UPDATE ON notifications FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_customer_blacklist_updated_at BEFORE UPDATE ON customer_blacklist FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to generate booking reference
CREATE OR REPLACE FUNCTION generate_booking_reference()
RETURNS TEXT AS $$
DECLARE
  ref TEXT;
  exists BOOLEAN;
BEGIN
  LOOP
    ref := 'LK' || to_char(NOW(), 'YYMMDD') || lpad(floor(random() * 10000)::text, 4, '0');
    SELECT EXISTS(SELECT 1 FROM bookings WHERE booking_reference = ref) INTO exists;
    IF NOT exists THEN
      EXIT;
    END IF;
  END LOOP;
  RETURN ref;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE agency_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE cars ENABLE ROW LEVEL SECURITY;
ALTER TABLE shared_cars ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE car_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE agency_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE revenue_sharing ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_blacklist ENABLE ROW LEVEL SECURITY;

-- Agency profiles policies
CREATE POLICY "Users can view their own agency profile" ON agency_profiles FOR SELECT USING (id = auth.uid());
CREATE POLICY "Users can update their own agency profile" ON agency_profiles FOR UPDATE USING (id = auth.uid());
CREATE POLICY "Users can insert their own agency profile" ON agency_profiles FOR INSERT WITH CHECK (id = auth.uid());

-- Cars policies
CREATE POLICY "Agencies can view their own cars" ON cars FOR SELECT USING (agency_id = auth.uid());
CREATE POLICY "Agencies can update their own cars" ON cars FOR UPDATE USING (agency_id = auth.uid());
CREATE POLICY "Agencies can insert their own cars" ON cars FOR INSERT WITH CHECK (agency_id = auth.uid());
CREATE POLICY "Agencies can delete their own cars" ON cars FOR DELETE USING (agency_id = auth.uid());
CREATE POLICY "Verified agencies can view shared cars" ON cars FOR SELECT USING (is_available_for_sharing = true AND status = 'available');

-- Bookings policies
CREATE POLICY "Agencies can view their own bookings" ON bookings FOR SELECT USING (owner_agency_id = auth.uid() OR renting_agency_id = auth.uid());
CREATE POLICY "Agencies can update their own bookings" ON bookings FOR UPDATE USING (owner_agency_id = auth.uid() OR renting_agency_id = auth.uid());
CREATE POLICY "Agencies can create bookings" ON bookings FOR INSERT WITH CHECK (owner_agency_id = auth.uid() OR renting_agency_id = auth.uid());

-- Additional policies for other tables would be added here...

-- ============================================
-- SAMPLE DATA AND INITIALIZATION
-- ============================================

-- Insert sample marketplace analytics periods (this would typically be done by a scheduled job)
-- This is just to show the structure
-- INSERT INTO marketplace_analytics (date, period_type, agency_id) VALUES
--   (CURRENT_DATE, 'daily', (SELECT id FROM agency_profiles LIMIT 1));

-- ============================================
-- VIEWS FOR COMMON QUERIES
-- ============================================

-- View for marketplace cars with agency information
CREATE OR REPLACE VIEW marketplace_cars_view AS
SELECT
  c.*,
  ap.business_name,
  ap.city as agency_city,
  ap.is_verified as agency_verified,
  ap.average_rating as agency_rating,
  sc.sharing_type,
  sc.commission_rate,
  sc.owner_commission
FROM cars c
JOIN agency_profiles ap ON c.agency_id = ap.id
LEFT JOIN shared_cars sc ON c.id = sc.car_id AND sc.is_active = true
WHERE c.status = 'available' AND (c.is_available_for_sharing = true OR c.agency_id = auth.uid());

-- View for agency statistics
CREATE OR REPLACE VIEW agency_stats_view AS
SELECT
  ap.id,
  ap.business_name,
  COUNT(c.id) as total_cars,
  COUNT(CASE WHEN c.is_available_for_sharing = true THEN 1 END) as shared_cars,
  COUNT(b.id) as total_bookings,
  COALESCE(AVG(c.average_rating), 0) as average_car_rating,
  COALESCE(AVG(ar.rating), 0) as average_agency_rating,
  COALESCE(SUM(rs.total_booking_amount), 0) as total_revenue
FROM agency_profiles ap
LEFT JOIN cars c ON ap.id = c.agency_id
LEFT JOIN bookings b ON ap.id = b.owner_agency_id
LEFT JOIN agency_reviews ar ON ap.id = ar.reviewed_agency_id
LEFT JOIN revenue_sharing rs ON b.id = rs.booking_id
GROUP BY ap.id, ap.business_name;