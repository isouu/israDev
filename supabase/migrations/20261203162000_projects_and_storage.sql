create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  legacy_id text unique,
  title text not null,
  discipline text not null,
  description text not null,
  image_url text not null default '',
  additional_image_urls text[] not null default '{}',
  live_url text not null default '',
  repo_url text not null default '',
  technologies text[] not null default '{}',
  features text[] not null default '{}',
  sort_order integer not null default 1 check (sort_order between 0 and 1000),
  published boolean not null default false,
  owner_id uuid references auth.users(id) on delete set null,
  legacy_owner_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  legacy_data jsonb not null default '{}'::jsonb
);

create index if not exists projects_published_order_idx
  on public.projects (published, sort_order, created_at);

grant usage on schema public to anon, authenticated;

create table if not exists public.project_admin (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null unique references auth.users(id) on delete cascade
);

alter table public.project_admin enable row level security;
revoke all on public.project_admin from anon, authenticated;

create or replace function public.is_project_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.project_admin
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_project_admin() from public;
grant execute on function public.is_project_admin() to anon, authenticated;

create or replace function public.set_project_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
before update on public.projects
for each row execute function public.set_project_updated_at();

alter table public.projects enable row level security;

drop policy if exists "Published projects are visible to visitors" on public.projects;
create policy "Published projects are visible to visitors"
on public.projects
for select
to anon, authenticated
using (
  published = true
  or public.is_project_admin()
);

drop policy if exists "Only admins can create projects" on public.projects;
create policy "Only admins can create projects"
on public.projects
for insert
to authenticated
with check (public.is_project_admin());

drop policy if exists "Only admins can update projects" on public.projects;
create policy "Only admins can update projects"
on public.projects
for update
to authenticated
using (public.is_project_admin())
with check (public.is_project_admin());

drop policy if exists "Only admins can delete projects" on public.projects;
create policy "Only admins can delete projects"
on public.projects
for delete
to authenticated
using (public.is_project_admin());

revoke select on public.projects from anon, authenticated;
revoke insert, update, delete on public.projects from anon, authenticated;
grant select (
  id,
  title,
  discipline,
  description,
  image_url,
  additional_image_urls,
  live_url,
  repo_url,
  technologies,
  features,
  sort_order,
  published,
  created_at,
  updated_at
) on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;

insert into storage.buckets (id, name, public)
values ('project-images', 'project-images', false)
on conflict (id) do update set public = false;

drop policy if exists "Published project images are readable" on storage.objects;
create policy "Published project images are readable"
on storage.objects
for select
to anon, authenticated
using (
  bucket_id = 'project-images'
  and exists (
    select 1
    from public.projects
    where projects.id::text = (storage.foldername(name))[1]
      and (
        projects.published = true
        or public.is_project_admin()
      )
  )
);

drop policy if exists "Only admins can manage project images" on storage.objects;
create policy "Only admins can manage project images"
on storage.objects
for all
to authenticated
using (
  bucket_id = 'project-images'
  and public.is_project_admin()
)
with check (
  bucket_id = 'project-images'
  and public.is_project_admin()
);

do $$
begin
  alter publication supabase_realtime add table public.projects;
exception
  when duplicate_object then null;
end;
$$;

-- Assign the single existing administrator from the Supabase SQL editor using
-- that account's exact email. Do not expose this table to client-side writes.
-- insert into public.project_admin (user_id)
-- select id from auth.users where lower(email) = lower('REPLACE_WITH_ADMIN_EMAIL');
-- Also disable public sign-ups in Supabase Auth project settings.
