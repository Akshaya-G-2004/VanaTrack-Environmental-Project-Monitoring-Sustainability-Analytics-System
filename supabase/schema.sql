-- VanaTrack Database Schema & Row Level Security (RLS)
-- Run this script in your Supabase Project -> SQL Editor

-- 1. Profiles table (linked to Supabase auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'member' check (role in ('admin', 'member')),
  created_at timestamptz not null default timezone('utc', now())
);

-- 2. Projects table
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0),
  location text not null check (char_length(trim(location)) > 0),
  category text not null check (
    category in (
      'Tree Plantation',
      'Waste Management',
      'Water Conservation',
      'Renewable Energy',
      'Biodiversity'
    )
  ),
  description text not null check (char_length(trim(description)) > 0),
  target_quantity numeric not null check (target_quantity > 0),
  achieved_quantity numeric not null default 0 check (
    achieved_quantity >= 0 and achieved_quantity <= target_quantity
  ),
  unit text not null check (char_length(trim(unit)) > 0),
  start_date date not null,
  end_date date not null check (end_date >= start_date),
  status text not null default 'active' check (status in ('active', 'completed')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_projects_category on public.projects(category);
create index if not exists idx_projects_status on public.projects(status);
create index if not exists idx_projects_updated_at on public.projects(updated_at desc);

-- 3. Helper function to check if current user is an Admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- 4. Trigger: automatically create a 'member' profile on user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    'member' -- Always default to least-privilege 'member'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 5. Trigger: enforce project business rules and updated_at timestamp
create or replace function public.enforce_project_business_rules()
returns trigger
language plpgsql
as $$
begin
  if new.achieved_quantity = new.target_quantity then
    new.status := 'completed';
  end if;

  if tg_op = 'UPDATE' then
    new.updated_at := timezone('utc', now());
  end if;

  return new;
end;
$$;

drop trigger if exists trg_projects_business_rules on public.projects;
create trigger trg_projects_business_rules
  before insert or update on public.projects
  for each row execute function public.enforce_project_business_rules();

-- 6. Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.projects enable row level security;

-- Profiles policies
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users can update own name without changing role" on public.profiles;
create policy "Users can update own name without changing role"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

-- Projects policies
drop policy if exists "Authenticated users can view projects" on public.projects;
create policy "Authenticated users can view projects"
  on public.projects
  for select
  to authenticated
  using (true);

drop policy if exists "Only admins can create projects" on public.projects;
create policy "Only admins can create projects"
  on public.projects
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Only admins can update projects" on public.projects;
create policy "Only admins can update projects"
  on public.projects
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Only admins can delete projects" on public.projects;
create policy "Only admins can delete projects"
  on public.projects
  for delete
  to authenticated
  using (public.is_admin());
