-- Online client intake forms (freshfacebyabby.com/intake and /intake/update).
--
-- Health information is sensitive: row-level security is on and there are NO
-- policies, so the anon key can neither read nor write this table. The website
-- inserts and reads only from server routes using the service role key.

create table if not exists client_intakes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  -- 'new' = new-client intake (pages 1-4), 'update' = returning-client quick update
  kind text not null default 'new' check (kind in ('new', 'update')),
  client_name text not null,
  email text,
  phone text,
  dob date,
  -- Every other answer, keyed by field id (see src/lib/intake-form.ts)
  answers jsonb not null default '{}'::jsonb,
  -- 'share' | 'anonymous' | 'no' (new-client form only)
  photo_consent text check (photo_consent in ('share', 'anonymous', 'no')),
  cancellation_ack boolean not null default false,
  signature_name text not null,
  signed_at timestamptz not null default now(),
  ip text,
  user_agent text,
  -- Linked automatically when the email matches an existing customer; optional.
  customer_id uuid references customers(id) on delete set null
);

create index if not exists client_intakes_created_at_idx on client_intakes (created_at desc);
create index if not exists client_intakes_email_idx on client_intakes (lower(email));
create index if not exists client_intakes_customer_id_idx on client_intakes (customer_id);

alter table client_intakes enable row level security;
-- Intentionally no policies: service role only.
