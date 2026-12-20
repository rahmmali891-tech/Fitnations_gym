/*
# Create stores table

1. New Tables
- `stores`
  - `id` (uuid, primary key, default gen_random_uuid())
  - `code` (text, unique, not null) - public short code used to look up a store
  - `name` (text, not null) - display name of the store
  - `logo_url` (text, nullable) - optional logo image URL
  - `active` (boolean, not null, default true)
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on `stores`.
- This is a no-auth, shared demo app: grant SELECT/INSERT/UPDATE/DELETE to anon + authenticated.
- Policies allow anon + authenticated access because store data is intentionally public.
- Grant `service_role` SELECT so the store-check edge function can read by code.
*/

CREATE TABLE IF NOT EXISTS stores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  name text NOT NULL,
  logo_url text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE stores ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON stores TO anon, authenticated;
GRANT SELECT ON stores TO service_role;

DROP POLICY IF EXISTS "stores_select" ON stores;
CREATE POLICY "stores_select" ON stores FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "stores_insert" ON stores;
CREATE POLICY "stores_insert" ON stores FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "stores_update" ON stores;
CREATE POLICY "stores_update" ON stores FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "stores_delete" ON stores;
CREATE POLICY "stores_delete" ON stores FOR DELETE
TO anon, authenticated USING (true);
