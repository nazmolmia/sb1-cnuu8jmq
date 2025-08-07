/*
  # Admin Panel Database Schema

  1. New Tables
    - `admin_users` - Admin user accounts with role-based access
    - `categories` - Book categories and subcategories
    - `inventory_alerts` - Low stock alerts and notifications
    - `sales_reports` - Generated sales reports and analytics
    - `audit_logs` - Admin action logging for security

  2. Enhanced Tables
    - Update `books` table with additional admin fields
    - Update `orders` table with admin processing fields
    - Add indexes for better performance

  3. Security
    - Enable RLS on all admin tables
    - Add policies for admin-only access
    - Create admin role management system
*/

-- Admin Users Table
CREATE TABLE IF NOT EXISTS admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin', 'manager', 'staff')),
  permissions jsonb DEFAULT '{}',
  is_active boolean DEFAULT true,
  last_login timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Categories Table (Enhanced)
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text,
  parent_id uuid REFERENCES categories(id) ON DELETE CASCADE,
  image_url text,
  sort_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  meta_title text,
  meta_description text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Inventory Alerts Table
CREATE TABLE IF NOT EXISTS inventory_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id uuid REFERENCES books(id) ON DELETE CASCADE,
  alert_type text NOT NULL CHECK (alert_type IN ('low_stock', 'out_of_stock', 'reorder')),
  threshold_value integer,
  current_stock integer,
  message text,
  is_resolved boolean DEFAULT false,
  resolved_at timestamptz,
  resolved_by uuid REFERENCES admin_users(id),
  created_at timestamptz DEFAULT now()
);

-- Sales Reports Table
CREATE TABLE IF NOT EXISTS sales_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  report_type text NOT NULL CHECK (report_type IN ('daily', 'weekly', 'monthly', 'yearly', 'custom')),
  start_date date NOT NULL,
  end_date date NOT NULL,
  total_orders integer DEFAULT 0,
  total_revenue decimal(12,2) DEFAULT 0,
  total_books_sold integer DEFAULT 0,
  report_data jsonb DEFAULT '{}',
  generated_by uuid REFERENCES admin_users(id),
  created_at timestamptz DEFAULT now()
);

-- Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid REFERENCES admin_users(id),
  action text NOT NULL,
  table_name text,
  record_id uuid,
  old_values jsonb,
  new_values jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamptz DEFAULT now()
);

-- Update Books Table with Admin Fields
DO $$
BEGIN
  -- Add admin-specific fields to books table
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'books' AND column_name = 'admin_notes') THEN
    ALTER TABLE books ADD COLUMN admin_notes text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'books' AND column_name = 'cost_price') THEN
    ALTER TABLE books ADD COLUMN cost_price decimal(10,2);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'books' AND column_name = 'profit_margin') THEN
    ALTER TABLE books ADD COLUMN profit_margin decimal(5,2);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'books' AND column_name = 'reorder_level') THEN
    ALTER TABLE books ADD COLUMN reorder_level integer DEFAULT 10;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'books' AND column_name = 'supplier_info') THEN
    ALTER TABLE books ADD COLUMN supplier_info jsonb DEFAULT '{}';
  END IF;
END $$;

-- Update Orders Table with Admin Fields
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'admin_notes') THEN
    ALTER TABLE orders ADD COLUMN admin_notes text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'processed_by') THEN
    ALTER TABLE orders ADD COLUMN processed_by uuid REFERENCES admin_users(id);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'processed_at') THEN
    ALTER TABLE orders ADD COLUMN processed_at timestamptz;
  END IF;
END $$;

-- Enable Row Level Security
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS Policies for Admin Access
CREATE POLICY "Admin users can manage admin accounts"
  ON admin_users
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au 
      WHERE au.id = auth.uid() 
      AND au.is_active = true 
      AND au.role IN ('super_admin', 'admin')
    )
  );

CREATE POLICY "Admins can manage categories"
  ON categories
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au 
      WHERE au.id = auth.uid() 
      AND au.is_active = true
    )
  );

CREATE POLICY "Admins can view inventory alerts"
  ON inventory_alerts
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au 
      WHERE au.id = auth.uid() 
      AND au.is_active = true
    )
  );

CREATE POLICY "Admins can manage sales reports"
  ON sales_reports
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au 
      WHERE au.id = auth.uid() 
      AND au.is_active = true
    )
  );

CREATE POLICY "Admins can view audit logs"
  ON audit_logs
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au 
      WHERE au.id = auth.uid() 
      AND au.is_active = true
    )
  );

-- Create Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_admin_users_email ON admin_users(email);
CREATE INDEX IF NOT EXISTS idx_admin_users_role ON admin_users(role);
CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
CREATE INDEX IF NOT EXISTS idx_inventory_alerts_book_id ON inventory_alerts(book_id);
CREATE INDEX IF NOT EXISTS idx_inventory_alerts_resolved ON inventory_alerts(is_resolved);
CREATE INDEX IF NOT EXISTS idx_sales_reports_dates ON sales_reports(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_audit_logs_admin_id ON audit_logs(admin_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);

-- Insert Sample Admin User (password: admin123)
INSERT INTO admin_users (email, password_hash, full_name, role) VALUES 
('admin@nazmolbookshop.com', '$2b$10$rOzJqQZQZQZQZQZQZQZQZu', 'Admin User', 'super_admin')
ON CONFLICT (email) DO NOTHING;

-- Insert Sample Categories
INSERT INTO categories (name, slug, description, sort_order) VALUES 
('Fiction', 'fiction', 'Fictional books and novels', 1),
('Non-Fiction', 'non-fiction', 'Educational and informational books', 2),
('Children', 'children', 'Books for children and young readers', 3),
('Academic', 'academic', 'Academic and educational textbooks', 4),
('Religious', 'religious', 'Religious and spiritual books', 5)
ON CONFLICT (slug) DO NOTHING;

-- Create Functions for Admin Operations
CREATE OR REPLACE FUNCTION generate_sales_report(
  p_start_date date,
  p_end_date date,
  p_admin_id uuid
) RETURNS uuid AS $$
DECLARE
  report_id uuid;
  total_orders_count integer;
  total_revenue_amount decimal(12,2);
  total_books_count integer;
  report_data_json jsonb;
BEGIN
  -- Calculate metrics
  SELECT 
    COUNT(*),
    COALESCE(SUM(total_amount), 0),
    COALESCE(SUM((SELECT SUM(quantity) FROM order_items oi WHERE oi.order_id = o.id)), 0)
  INTO total_orders_count, total_revenue_amount, total_books_count
  FROM orders o
  WHERE DATE(o.created_at) BETWEEN p_start_date AND p_end_date;
  
  -- Build detailed report data
  SELECT jsonb_build_object(
    'top_books', (
      SELECT jsonb_agg(
        jsonb_build_object(
          'book_id', b.id,
          'title', b.title,
          'author', b.author,
          'quantity_sold', SUM(oi.quantity),
          'revenue', SUM(oi.price * oi.quantity)
        )
      )
      FROM order_items oi
      JOIN books b ON b.id = oi.book_id
      JOIN orders o ON o.id = oi.order_id
      WHERE DATE(o.created_at) BETWEEN p_start_date AND p_end_date
      GROUP BY b.id, b.title, b.author
      ORDER BY SUM(oi.quantity) DESC
      LIMIT 10
    ),
    'daily_breakdown', (
      SELECT jsonb_agg(
        jsonb_build_object(
          'date', order_date,
          'orders', order_count,
          'revenue', daily_revenue
        )
      )
      FROM (
        SELECT 
          DATE(created_at) as order_date,
          COUNT(*) as order_count,
          SUM(total_amount) as daily_revenue
        FROM orders
        WHERE DATE(created_at) BETWEEN p_start_date AND p_end_date
        GROUP BY DATE(created_at)
        ORDER BY DATE(created_at)
      ) daily_stats
    )
  ) INTO report_data_json;
  
  -- Insert report
  INSERT INTO sales_reports (
    report_type,
    start_date,
    end_date,
    total_orders,
    total_revenue,
    total_books_sold,
    report_data,
    generated_by
  ) VALUES (
    'custom',
    p_start_date,
    p_end_date,
    total_orders_count,
    total_revenue_amount,
    total_books_count,
    report_data_json,
    p_admin_id
  ) RETURNING id INTO report_id;
  
  RETURN report_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create Function for Inventory Alerts
CREATE OR REPLACE FUNCTION check_inventory_levels() RETURNS void AS $$
BEGIN
  -- Insert low stock alerts
  INSERT INTO inventory_alerts (book_id, alert_type, threshold_value, current_stock, message)
  SELECT 
    id,
    'low_stock',
    reorder_level,
    stock_quantity,
    'Book "' || title || '" is running low on stock (' || stock_quantity || ' remaining)'
  FROM books
  WHERE stock_quantity <= reorder_level
    AND stock_quantity > 0
    AND NOT EXISTS (
      SELECT 1 FROM inventory_alerts ia 
      WHERE ia.book_id = books.id 
        AND ia.alert_type = 'low_stock' 
        AND ia.is_resolved = false
    );
  
  -- Insert out of stock alerts
  INSERT INTO inventory_alerts (book_id, alert_type, threshold_value, current_stock, message)
  SELECT 
    id,
    'out_of_stock',
    0,
    stock_quantity,
    'Book "' || title || '" is out of stock'
  FROM books
  WHERE stock_quantity = 0
    AND NOT EXISTS (
      SELECT 1 FROM inventory_alerts ia 
      WHERE ia.book_id = books.id 
        AND ia.alert_type = 'out_of_stock' 
        AND ia.is_resolved = false
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;