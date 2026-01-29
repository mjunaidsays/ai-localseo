/**
 * GUEST USERS TABLE
 * Stores guest users who use "Try the product now" - these are NOT auth users
 * This prevents guest emails from polluting auth.users and causing signup conflicts
 */
create table if not exists guest_users (
  id uuid primary key default uuid_generate_v4(),
  email text not null unique,
  full_name text,
  source text default 'try_now',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  last_seen_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table guest_users enable row level security;

-- Allow anonymous inserts (for guest users from landing page)
-- This allows the API route to insert guest users using the anon key
-- Explicitly allow when user is anonymous (auth.uid() IS NULL) or authenticated
create policy "Anyone can insert guest users"
on guest_users
for insert
with check (auth.uid() IS NULL OR auth.role() = 'authenticated' OR auth.role() = 'service_role');

-- Only authenticated users (or service role) can read guest users
-- In practice, you'd query this via backend/admin tools, not client-side
create policy "Authenticated users can view guest users"
on guest_users
for select
using (auth.role() = 'authenticated' or auth.role() = 'service_role');

-- Allow updates to last_seen_at (for upsert behavior)
create policy "Anyone can update guest users"
on guest_users
for update
using (true)
with check (true);

-- Index for email lookups (upsert uses this)
create index if not exists guest_users_email_idx on guest_users(email);

-- Index for analytics queries
create index if not exists guest_users_created_at_idx on guest_users(created_at);
create index if not exists guest_users_last_seen_at_idx on guest_users(last_seen_at);
