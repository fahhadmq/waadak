create table if not exists public.promises (
  id uuid primary key,
  goal varchar(240) not null,
  created_at timestamptz not null default now(),
  review_status text check (review_status in ('done','working','not_started')),
  reviewed_at timestamptz
);

-- Keep direct browser access disabled. Only the serverless API uses the service role key.
alter table public.promises enable row level security;
