-- ANINUEZ Supabase schema (prepared 9 Dec 2026, not yet applied)
-- Public visitors can READ published articles only.
-- Writes require a signed-in Supabase Auth user (the admin).
-- IMPORTANT: in Supabase Dashboard > Authentication > Providers > Email,
-- disable public sign-ups, then manually create ONE admin user.
-- Never expose the service_role key in the website.

create table if not exists public.articles (
  id text primary key,
  title text not null,
  category text not null check (category in ('anime','manga','manhwa','manhua','donghua','webnovel')),
  excerpt text not null default '',
  body jsonb not null default '[]'::jsonb,
  image text,
  author text not null default 'ANINUEZ Desk',
  tags jsonb not null default '[]'::jsonb,
  featured boolean not null default false,
  popularity integer not null default 0,
  status text not null default 'published' check (status in ('draft','published')),
  gradient text,
  visual_label text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists articles_category_idx on public.articles (category);
create index if not exists articles_created_idx on public.articles (created_at desc);

alter table public.articles enable row level security;

drop policy if exists "public read published" on public.articles;
create policy "public read published"
  on public.articles for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "admin insert" on public.articles;
create policy "admin insert"
  on public.articles for insert
  to authenticated
  with check (true);

drop policy if exists "admin update" on public.articles;
create policy "admin update"
  on public.articles for update
  to authenticated
  using (true) with check (true);

drop policy if exists "admin delete" on public.articles;
create policy "admin delete"
  on public.articles for delete
  to authenticated
  using (true);
