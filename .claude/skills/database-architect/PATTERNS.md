# Advanced Database Patterns Reference

## Index Optimization

### Composite Indexes
```sql
-- Order matters: most selective column first for equality,
-- range columns last
CREATE INDEX idx_orders_status_created
    ON orders(status, created_at DESC);

-- Query benefits: WHERE status = 'pending' ORDER BY created_at DESC
```

### Partial Indexes
```sql
-- Only index active records (smaller, faster)
CREATE INDEX idx_users_active_email
    ON users(email)
    WHERE status = 'active';

-- Only index non-null values
CREATE INDEX idx_products_sku
    ON products(sku)
    WHERE sku IS NOT NULL;
```

### Expression Indexes
```sql
-- Index on lowercase for case-insensitive search
CREATE INDEX idx_users_email_lower
    ON users(LOWER(email));

-- Index on date part for date-based queries
CREATE INDEX idx_events_date
    ON events(DATE(created_at));
```

### Covering Indexes (Index-Only Scans)
```sql
-- Include columns to avoid table lookup
CREATE INDEX idx_orders_user_summary
    ON orders(user_id)
    INCLUDE (status, total, created_at);
```

## Query Optimization Patterns

### Pagination
```sql
-- BAD: OFFSET is slow for large offsets
SELECT * FROM items ORDER BY id LIMIT 20 OFFSET 10000;

-- GOOD: Keyset pagination (cursor-based)
SELECT * FROM items
WHERE id > $last_seen_id
ORDER BY id
LIMIT 20;

-- For complex sorting:
SELECT * FROM items
WHERE (created_at, id) < ($last_created_at, $last_id)
ORDER BY created_at DESC, id DESC
LIMIT 20;
```

### Batch Operations
```sql
-- BAD: Individual inserts
INSERT INTO items (name) VALUES ('a');
INSERT INTO items (name) VALUES ('b');

-- GOOD: Batch insert
INSERT INTO items (name)
VALUES ('a'), ('b'), ('c')
ON CONFLICT (name) DO UPDATE SET updated_at = NOW();
```

### Avoiding N+1
```sql
-- BAD: Fetching related data in loop
-- for each order: SELECT * FROM items WHERE order_id = ?

-- GOOD: Single query with JOIN
SELECT o.*, i.*
FROM orders o
LEFT JOIN items i ON i.order_id = o.id
WHERE o.user_id = $1;

-- Or use lateral join for top-N per group
SELECT o.*, top_items.*
FROM orders o
CROSS JOIN LATERAL (
    SELECT * FROM items
    WHERE order_id = o.id
    ORDER BY created_at DESC
    LIMIT 5
) top_items;
```

## RLS Advanced Patterns

### Role-Based Access
```sql
-- Users table with role
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin', 'moderator'))
);

-- Helper function for role check
CREATE OR REPLACE FUNCTION auth.user_role()
RETURNS TEXT AS $$
    SELECT role FROM users WHERE id = auth.uid()
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- Policy using role
CREATE POLICY "Admins can view all"
    ON sensitive_data FOR SELECT
    USING (auth.user_role() = 'admin');
```

### Team/Organization Access
```sql
CREATE TABLE team_members (
    team_id UUID REFERENCES teams(id),
    user_id UUID REFERENCES auth.users(id),
    role TEXT NOT NULL DEFAULT 'member',
    PRIMARY KEY (team_id, user_id)
);

-- Helper function
CREATE OR REPLACE FUNCTION auth.user_teams()
RETURNS SETOF UUID AS $$
    SELECT team_id FROM team_members WHERE user_id = auth.uid()
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- Policy for team resources
CREATE POLICY "Team members can access"
    ON team_resources FOR SELECT
    USING (team_id IN (SELECT auth.user_teams()));
```

### Time-Based Access
```sql
CREATE POLICY "Access during business hours"
    ON reports FOR SELECT
    USING (
        auth.uid() = user_id
        AND EXTRACT(HOUR FROM NOW() AT TIME ZONE 'UTC') BETWEEN 9 AND 17
    );
```

### Hierarchical Access
```sql
-- Using ltree for hierarchies
CREATE EXTENSION IF NOT EXISTS ltree;

CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    path ltree NOT NULL,
    name TEXT NOT NULL
);

-- Policy: access own department and descendants
CREATE POLICY "Access department tree"
    ON documents FOR SELECT
    USING (
        department_path <@ (
            SELECT path FROM user_departments
            WHERE user_id = auth.uid()
        )
    );
```

## Data Integrity Patterns

### Immutable Records
```sql
-- Prevent updates to finalized records
CREATE OR REPLACE FUNCTION prevent_update_finalized()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.status = 'finalized' THEN
        RAISE EXCEPTION 'Cannot modify finalized records';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER prevent_finalized_update
    BEFORE UPDATE ON invoices
    FOR EACH ROW
    EXECUTE FUNCTION prevent_update_finalized();
```

### Referential Integrity with Soft Deletes
```sql
-- Prevent deletion if referenced by active records
CREATE OR REPLACE FUNCTION check_active_references()
RETURNS TRIGGER AS $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM orders
        WHERE customer_id = OLD.id AND deleted_at IS NULL
    ) THEN
        RAISE EXCEPTION 'Cannot delete customer with active orders';
    END IF;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;
```

### Computed Columns
```sql
-- Generated column for derived data
ALTER TABLE orders ADD COLUMN total_with_tax DECIMAL(10,2)
    GENERATED ALWAYS AS (subtotal * (1 + tax_rate)) STORED;

-- Useful for: full name, search vectors, normalized values
```

### Counter Caches
```sql
-- Denormalized count for performance
ALTER TABLE users ADD COLUMN posts_count INTEGER NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION update_posts_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE users SET posts_count = posts_count + 1 WHERE id = NEW.user_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE users SET posts_count = posts_count - 1 WHERE id = OLD.user_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER maintain_posts_count
    AFTER INSERT OR DELETE ON posts
    FOR EACH ROW
    EXECUTE FUNCTION update_posts_count();
```

## Migration Strategies

### Adding NOT NULL to Existing Column
```sql
-- Step 1: Add default, backfill
ALTER TABLE users ADD COLUMN status TEXT DEFAULT 'active';
UPDATE users SET status = 'active' WHERE status IS NULL;

-- Step 2: Add constraint (after backfill complete)
ALTER TABLE users ALTER COLUMN status SET NOT NULL;
```

### Renaming Columns (Zero Downtime)
```sql
-- Step 1: Add new column
ALTER TABLE users ADD COLUMN full_name TEXT;

-- Step 2: Backfill
UPDATE users SET full_name = name WHERE full_name IS NULL;

-- Step 3: Application uses both columns (reads new, writes both)
-- Step 4: Remove old column after deployment complete
ALTER TABLE users DROP COLUMN name;
```

### Adding Indexes Concurrently
```sql
-- Won't lock the table
CREATE INDEX CONCURRENTLY idx_orders_customer
    ON orders(customer_id);
```

## Supabase-Specific Patterns

### Storage Integration
```sql
-- Reference storage objects
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    storage_path TEXT NOT NULL,
    bucket_id TEXT NOT NULL DEFAULT 'documents',
    user_id UUID NOT NULL REFERENCES auth.users(id),
    CONSTRAINT valid_storage_path CHECK (storage_path ~ '^[a-zA-Z0-9/_-]+$')
);
```

### Realtime Optimization
```sql
-- Enable realtime only on specific tables
-- In Supabase dashboard or via API

-- Optimize payload size
CREATE PUBLICATION supabase_realtime FOR TABLE
    orders (id, status, updated_at);  -- Only needed columns
```

### Edge Function Integration
```sql
-- Webhook trigger for edge functions
CREATE OR REPLACE FUNCTION notify_edge_function()
RETURNS TRIGGER AS $$
BEGIN
    PERFORM net.http_post(
        url := 'https://your-project.supabase.co/functions/v1/webhook',
        body := json_build_object('record', NEW, 'type', TG_OP)::text,
        headers := '{"Content-Type": "application/json"}'::jsonb
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```
