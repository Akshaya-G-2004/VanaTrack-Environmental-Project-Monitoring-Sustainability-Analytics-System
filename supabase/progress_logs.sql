-- VanaTrack Progress History (progress_logs) Table, RLS & Sample Monthly Data
-- Run this script in your Supabase Project -> SQL Editor

-- 1. Create progress_logs table (links to existing public.projects)
create table if not exists public.progress_logs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  achieved_value numeric not null check (achieved_value >= 0),
  recorded_date date not null default current_date,
  note text,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_progress_logs_project_date
  on public.progress_logs(project_id, recorded_date asc);

create index if not exists idx_progress_logs_recorded_date
  on public.progress_logs(recorded_date asc);

-- 2. Enable Row Level Security (RLS)
alter table public.progress_logs enable row level security;

drop policy if exists "Authenticated users can view progress logs" on public.progress_logs;
create policy "Authenticated users can view progress logs"
  on public.progress_logs
  for select
  to authenticated
  using (true);

drop policy if exists "Only admins can insert progress logs" on public.progress_logs;
create policy "Only admins can insert progress logs"
  on public.progress_logs
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
        and lower(role) = 'admin'
    )
  );

drop policy if exists "Only admins can update progress logs" on public.progress_logs;
create policy "Only admins can update progress logs"
  on public.progress_logs
  for update
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
        and lower(role) = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
        and lower(role) = 'admin'
    )
  );

drop policy if exists "Only admins can delete progress logs" on public.progress_logs;
create policy "Only admins can delete progress logs"
  on public.progress_logs
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
        and lower(role) = 'admin'
    )
  );

-- 3. Idempotent Sample Monthly History for Existing Projects
with seed_logs (project_name, recorded_date, achieved_value, note) as (
  values
    ('Bengaluru Tree Plantation', date '2026-07-15', 150, 'Initial monsoon planting drive'),
    ('Bengaluru Tree Plantation', date '2026-08-15', 280, 'Ward 12 and 14 saplings added'),
    ('Bengaluru Tree Plantation', date '2026-09-15', 390, 'Community volunteer weekend'),
    ('Bengaluru Tree Plantation', date '2026-10-15', 490, 'Park perimeter expansion'),
    ('Bengaluru Tree Plantation', date '2026-11-15', 600, 'Current milestone reached'),

    ('Lake Restoration Initiative', date '2026-07-15', 90, 'Desilting phase 1 completed'),
    ('Lake Restoration Initiative', date '2026-08-15', 175, 'Bund strengthening underway'),
    ('Lake Restoration Initiative', date '2026-09-15', 250, 'Wetland inlet cleared'),
    ('Lake Restoration Initiative', date '2026-10-15', 310, 'Native reed bed planted'),
    ('Lake Restoration Initiative', date '2026-11-15', 350, 'Water quality sampling passed'),

    ('Plastic Waste Reduction', date '2026-07-15', 650, 'Collection hubs launched'),
    ('Plastic Waste Reduction', date '2026-08-15', 1100, 'Market segregation drive'),
    ('Plastic Waste Reduction', date '2026-09-15', 1520, 'Partner recycler pickup'),
    ('Plastic Waste Reduction', date '2026-10-15', 1840, 'Apartment outreach complete'),
    ('Plastic Waste Reduction', date '2026-11-15', 2000, 'Target fully achieved'),

    ('Solar Village Initiative', date '2026-07-15', 10, 'Site surveys and pilot homes'),
    ('Solar Village Initiative', date '2026-08-15', 18, 'Phase 1 rooftop mounting'),
    ('Solar Village Initiative', date '2026-09-15', 26, 'Primary school array live'),
    ('Solar Village Initiative', date '2026-10-15', 36, 'Grid inverter commissioning'),
    ('Solar Village Initiative', date '2026-11-15', 45, '45 installations operational'),

    ('Biodiversity Conservation', date '2026-07-15', 60, 'Baseline species catalogued'),
    ('Biodiversity Conservation', date '2026-08-15', 110, 'Camera trap survey round 1'),
    ('Biodiversity Conservation', date '2026-09-15', 165, 'Flora corridor mapping'),
    ('Biodiversity Conservation', date '2026-10-15', 210, 'Avian migration logs added'),
    ('Biodiversity Conservation', date '2026-11-15', 250, 'Mid-term assessment done'),

    ('Urban Green Cover', date '2026-07-15', 400, 'Median avenue planting'),
    ('Urban Green Cover', date '2026-08-15', 750, 'Pocket park beds prepared'),
    ('Urban Green Cover', date '2026-09-15', 1080, 'School campus canopy drive'),
    ('Urban Green Cover', date '2026-10-15', 1350, 'Final watering lines installed'),
    ('Urban Green Cover', date '2026-11-15', 1500, 'Project completed on target')
)
insert into public.progress_logs (project_id, achieved_value, recorded_date, note)
select
  p.id,
  sl.achieved_value,
  sl.recorded_date,
  sl.note
from seed_logs sl
join public.projects p on lower(p.name) = lower(sl.project_name)
where not exists (
  select 1
  from public.progress_logs existing
  where existing.project_id = p.id
    and existing.recorded_date = sl.recorded_date
);
