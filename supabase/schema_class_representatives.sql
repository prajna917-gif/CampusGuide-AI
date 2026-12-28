create table if not exists public.class_groups (
  id uuid primary key default gen_random_uuid(),
  year integer not null check (year between 1 and 5),
  branch text not null,
  section text not null,
  semester integer not null check (semester between 1 and 10),
  cr_id uuid references public.profiles(id) on delete set null,
  class_status text not null default 'empty' check (class_status in ('empty', 'has_class')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (year, branch, section, semester)
);

create or replace function public.touch_class_groups_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists class_groups_touch_updated_at on public.class_groups;
create trigger class_groups_touch_updated_at
before update on public.class_groups
for each row execute function public.touch_class_groups_updated_at();

create or replace function public.enforce_class_group_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() = 'admin' then
    return new;
  end if;
  if public.my_role() <> 'student' or old.cr_id is distinct from auth.uid() then
    raise exception 'Only the assigned class representative can update class status';
  end if;
  if new.cr_id is distinct from old.cr_id
     or new.year is distinct from old.year
     or new.branch is distinct from old.branch
     or new.section is distinct from old.section
     or new.semester is distinct from old.semester then
    raise exception 'Class representative cannot change class assignment';
  end if;
  return new;
end;
$$;

drop trigger if exists class_groups_enforce_update on public.class_groups;
create trigger class_groups_enforce_update
before update on public.class_groups
for each row execute function public.enforce_class_group_update();

alter table public.class_groups enable row level security;

drop policy if exists "class groups read own" on public.class_groups;
create policy "class groups read own" on public.class_groups
for select using (
  public.my_role() = 'admin'
  or exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.role = 'student'
      and public.cg_num(p.year) = class_groups.year
      and upper(coalesce(p.branch, public.cg_branch_code(null, p.department))) = upper(class_groups.branch)
      and upper(coalesce(p.section, '')) = upper(class_groups.section)
      and public.cg_num(p.semester) = class_groups.semester
  )
);

drop policy if exists "admin manage class groups" on public.class_groups;
create policy "admin manage class groups" on public.class_groups
for all using (public.my_role() = 'admin')
with check (public.my_role() = 'admin');

drop policy if exists "assigned cr updates status" on public.class_groups;
create policy "assigned cr updates status" on public.class_groups
for update using (cr_id = auth.uid())
with check (cr_id = auth.uid());

create index if not exists idx_class_groups_class on public.class_groups(year, branch, section, semester);
create index if not exists idx_class_groups_cr on public.class_groups(cr_id);

insert into public.class_groups (year, branch, section, semester)
select distinct
  nullif(regexp_replace(coalesce(p.year, ''), '^[^0-9]*|[^0-9]*$', '', 'g'), '')::integer,
  upper(coalesce(nullif(trim(p.branch), ''), public.cg_branch_code(null, p.department))),
  upper(trim(p.section)),
  nullif(regexp_replace(coalesce(p.semester, ''), '^[^0-9]*|[^0-9]*$', '', 'g'), '')::integer
from public.profiles p
where p.role = 'student'
  and nullif(regexp_replace(coalesce(p.year, ''), '^[^0-9]*|[^0-9]*$', '', 'g'), '') is not null
  and coalesce(nullif(trim(p.branch), ''), public.cg_branch_code(null, p.department)) is not null
  and nullif(trim(p.section), '') is not null
  and nullif(regexp_replace(coalesce(p.semester, ''), '^[^0-9]*|[^0-9]*$', '', 'g'), '') is not null
on conflict (year, branch, section, semester) do nothing;
