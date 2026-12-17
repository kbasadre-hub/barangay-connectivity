create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text not null default '',
  purok text,
  address text,
  contact_number text,
  role text not null default 'resident' check (role in ('resident', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.announcements (
  id bigint generated always as identity primary key,
  title text not null,
  body text not null,
  category text not null default 'General'
    check (category in ('General', 'Event', 'Health', 'Safety', 'Emergency')),
  is_published boolean not null default true,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.document_requests (
  id bigint generated always as identity primary key,
  resident_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  document_type text not null check (document_type in (
    'Barangay Clearance',
    'Certificate of Residency',
    'Certificate of Indigency',
    'Business Clearance'
  )),
  purpose text not null,
  status text not null default 'Pending' check (status in (
    'Pending',
    'Processing',
    'Ready for Pickup',
    'Released',
    'Rejected'
  )),
  remarks text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.concerns (
  id bigint generated always as identity primary key,
  resident_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  category text not null check (category in (
    'Infrastructure',
    'Peace and Order',
    'Sanitation',
    'Health',
    'Noise',
    'Other'
  )),
  subject text not null,
  details text not null,
  location text,
  status text not null default 'Open'
    check (status in ('Open', 'In Progress', 'Resolved', 'Closed')),
  admin_reply text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists document_requests_resident_idx
  on public.document_requests (resident_id, created_at desc);
create index if not exists concerns_resident_idx
  on public.concerns (resident_id, created_at desc);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, purok)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.raw_user_meta_data ->> 'purok'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists document_requests_updated_at on public.document_requests;
create trigger document_requests_updated_at
before update on public.document_requests
for each row execute function public.set_updated_at();

drop trigger if exists concerns_updated_at on public.concerns;
create trigger concerns_updated_at
before update on public.concerns
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.announcements enable row level security;
alter table public.document_requests enable row level security;
alter table public.concerns enable row level security;

drop policy if exists "View own profile or admin views all" on public.profiles;
create policy "View own profile or admin views all"
on public.profiles for select to authenticated
using ((select auth.uid()) = id or (select public.is_admin()));

drop policy if exists "Update own profile" on public.profiles;
create policy "Update own profile"
on public.profiles for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

drop policy if exists "Anyone can view published announcements" on public.announcements;
create policy "Anyone can view published announcements"
on public.announcements for select to anon, authenticated
using (is_published or (select public.is_admin()));

drop policy if exists "Admins can add announcements" on public.announcements;
create policy "Admins can add announcements"
on public.announcements for insert to authenticated
with check ((select public.is_admin()));

drop policy if exists "Admins can edit announcements" on public.announcements;
create policy "Admins can edit announcements"
on public.announcements for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Admins can delete announcements" on public.announcements;
create policy "Admins can delete announcements"
on public.announcements for delete to authenticated
using ((select public.is_admin()));

drop policy if exists "View own requests or admin views all" on public.document_requests;
create policy "View own requests or admin views all"
on public.document_requests for select to authenticated
using ((select auth.uid()) = resident_id or (select public.is_admin()));

drop policy if exists "Residents can add own requests" on public.document_requests;
create policy "Residents can add own requests"
on public.document_requests for insert to authenticated
with check ((select auth.uid()) = resident_id);

drop policy if exists "Admins can update requests" on public.document_requests;
create policy "Admins can update requests"
on public.document_requests for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Residents can cancel own pending requests" on public.document_requests;
create policy "Residents can cancel own pending requests"
on public.document_requests for delete to authenticated
using ((select auth.uid()) = resident_id and status = 'Pending');

drop policy if exists "View own concerns or admin views all" on public.concerns;
create policy "View own concerns or admin views all"
on public.concerns for select to authenticated
using ((select auth.uid()) = resident_id or (select public.is_admin()));

drop policy if exists "Residents can add own concerns" on public.concerns;
create policy "Residents can add own concerns"
on public.concerns for insert to authenticated
with check ((select auth.uid()) = resident_id);

drop policy if exists "Admins can update concerns" on public.concerns;
create policy "Admins can update concerns"
on public.concerns for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

grant select on public.announcements to anon, authenticated;
grant insert, update, delete on public.announcements to authenticated;

grant select on public.profiles to authenticated;
grant update (full_name, purok, address, contact_number) on public.profiles to authenticated;

grant select, delete on public.document_requests to authenticated;
grant insert (document_type, purpose) on public.document_requests to authenticated;
grant update (status, remarks) on public.document_requests to authenticated;

grant select on public.concerns to authenticated;
grant insert (category, subject, details, location) on public.concerns to authenticated;
grant update (status, admin_reply) on public.concerns to authenticated;

grant select, insert, update, delete
on public.profiles, public.announcements, public.document_requests, public.concerns
to service_role;

grant usage, select on all sequences in schema public to authenticated, service_role;
grant execute on function public.is_admin() to anon, authenticated, service_role;
