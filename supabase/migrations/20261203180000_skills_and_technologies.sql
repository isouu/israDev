create table if not exists public.skill_groups (
  id uuid primary key default gen_random_uuid(),
  category text not null check (char_length(btrim(category)) between 1 and 80),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  description text not null default '' check (char_length(description) <= 1000),
  sort_order integer not null default 0 check (sort_order between 0 and 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (category, title)
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.skill_groups(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  sort_order integer not null default 0 check (sort_order between 0 and 1000),
  created_at timestamptz not null default now(),
  unique (group_id, name)
);

create index if not exists skills_group_order_idx
  on public.skills (group_id, sort_order, name);

grant select on public.skill_groups, public.skills to anon, authenticated;
grant insert, update, delete on public.skill_groups, public.skills to authenticated;

alter table public.skill_groups enable row level security;
alter table public.skills enable row level security;

drop policy if exists "Skill groups are visible to visitors" on public.skill_groups;
create policy "Skill groups are visible to visitors"
on public.skill_groups
for select
to anon, authenticated
using (true);

drop policy if exists "Only admins can create skill groups" on public.skill_groups;
create policy "Only admins can create skill groups"
on public.skill_groups
for insert
to authenticated
with check (public.is_project_admin());

drop policy if exists "Only admins can update skill groups" on public.skill_groups;
create policy "Only admins can update skill groups"
on public.skill_groups
for update
to authenticated
using (public.is_project_admin())
with check (public.is_project_admin());

drop policy if exists "Only admins can delete skill groups" on public.skill_groups;
create policy "Only admins can delete skill groups"
on public.skill_groups
for delete
to authenticated
using (public.is_project_admin());

drop policy if exists "Skills are visible to visitors" on public.skills;
create policy "Skills are visible to visitors"
on public.skills
for select
to anon, authenticated
using (true);

drop policy if exists "Only admins can create skills" on public.skills;
create policy "Only admins can create skills"
on public.skills
for insert
to authenticated
with check (public.is_project_admin());

drop policy if exists "Only admins can update skills" on public.skills;
create policy "Only admins can update skills"
on public.skills
for update
to authenticated
using (public.is_project_admin())
with check (public.is_project_admin());

drop policy if exists "Only admins can delete skills" on public.skills;
create policy "Only admins can delete skills"
on public.skills
for delete
to authenticated
using (public.is_project_admin());

drop trigger if exists skill_groups_set_updated_at on public.skill_groups;
create trigger skill_groups_set_updated_at
before update on public.skill_groups
for each row execute function public.set_project_updated_at();

insert into public.skill_groups (category, title, description, sort_order)
values
  ('AI & ML', 'AI & Machine Learning', 'Building intelligent models, LLM-powered applications, and data-driven solutions.', 1),
  ('Frontend & Mobile', 'Frontend & Mobile', 'Web and mobile apps built with modern frameworks.', 2),
  ('UI & Backend', 'UI/UX Design', 'Clean interfaces, user flows, and design systems.', 3),
  ('UI & Backend', 'Backend & Tools', 'Server APIs, databases, and developer workflows.', 4)
on conflict (category, title) do nothing;

with seed_items (category, title, name, sort_order) as (
  values
    ('AI & ML', 'AI & Machine Learning', 'Python', 1),
    ('AI & ML', 'AI & Machine Learning', 'Machine Learning', 2),
    ('AI & ML', 'AI & Machine Learning', 'Deep Learning', 3),
    ('AI & ML', 'AI & Machine Learning', 'PyTorch', 4),
    ('AI & ML', 'AI & Machine Learning', 'TensorFlow', 5),
    ('AI & ML', 'AI & Machine Learning', 'Scikit-Learn', 6),
    ('AI & ML', 'AI & Machine Learning', 'Pandas', 7),
    ('AI & ML', 'AI & Machine Learning', 'NumPy', 8),
    ('AI & ML', 'AI & Machine Learning', 'Computer Vision', 9),
    ('AI & ML', 'AI & Machine Learning', 'NLP', 10),
    ('AI & ML', 'AI & Machine Learning', 'LLMs', 11),
    ('AI & ML', 'AI & Machine Learning', 'RAG', 12),
    ('Frontend & Mobile', 'Frontend & Mobile', 'React', 1),
    ('Frontend & Mobile', 'Frontend & Mobile', 'Next.js', 2),
    ('Frontend & Mobile', 'Frontend & Mobile', 'Vue', 3),
    ('Frontend & Mobile', 'Frontend & Mobile', 'Flutter', 4),
    ('Frontend & Mobile', 'Frontend & Mobile', 'JavaScript', 5),
    ('Frontend & Mobile', 'Frontend & Mobile', 'TypeScript', 6),
    ('Frontend & Mobile', 'Frontend & Mobile', 'Tailwind CSS', 7),
    ('Frontend & Mobile', 'Frontend & Mobile', 'Vite', 8),
    ('UI & Backend', 'UI/UX Design', 'Figma', 1),
    ('UI & Backend', 'UI/UX Design', 'Design Systems', 2),
    ('UI & Backend', 'UI/UX Design', 'Wireframing', 3),
    ('UI & Backend', 'UI/UX Design', 'Prototyping', 4),
    ('UI & Backend', 'Backend & Tools', 'Node.js', 1),
    ('UI & Backend', 'Backend & Tools', 'Express', 2),
    ('UI & Backend', 'Backend & Tools', 'REST APIs', 3),
    ('UI & Backend', 'Backend & Tools', 'SQL', 4),
    ('UI & Backend', 'Backend & Tools', 'NoSQL', 5),
    ('UI & Backend', 'Backend & Tools', 'Git & GitHub', 6)
)
insert into public.skills (group_id, name, sort_order)
select groups.id, seed_items.name, seed_items.sort_order
from seed_items
join public.skill_groups as groups
  on groups.category = seed_items.category
  and groups.title = seed_items.title
on conflict (group_id, name) do nothing;

do $$
begin
  alter publication supabase_realtime add table public.skill_groups;
exception
  when duplicate_object then null;
end;
$$;

do $$
begin
  alter publication supabase_realtime add table public.skills;
exception
  when duplicate_object then null;
end;
$$;
