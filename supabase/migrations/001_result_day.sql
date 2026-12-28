-- DIU Result Day: The Final Boss — Supabase schema
-- Run this entire file in Supabase Dashboard > SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.confessions (
  id uuid primary key default gen_random_uuid(),
  body text not null check (char_length(body) between 1 and 220),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  likes integer not null default 0 check (likes >= 0),
  created_at timestamptz not null default now()
);

alter table public.confessions enable row level security;
drop policy if exists "Anyone can submit pending confessions" on public.confessions;
create policy "Anyone can submit pending confessions" on public.confessions
  for insert to anon, authenticated with check (status = 'pending' and likes = 0);
drop policy if exists "Anyone can read approved confessions" on public.confessions;
create policy "Anyone can read approved confessions" on public.confessions
  for select to anon, authenticated using (status = 'approved');

create table if not exists public.department_votes (
  id uuid primary key default gen_random_uuid(),
  voter_token text not null unique,
  department text not null check (char_length(department) between 1 and 80),
  created_at timestamptz not null default now()
);
alter table public.department_votes enable row level security;
create or replace view public.department_vote_totals as
  select department, count(*)::bigint as votes from public.department_votes group by department;
grant select on public.department_vote_totals to anon, authenticated;

create or replace function public.cast_department_vote(p_department text, p_voter_token text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_department is null or char_length(p_department) not between 1 and 80 then
    raise exception 'Invalid department';
  end if;
  if p_voter_token is null or char_length(p_voter_token) not between 8 and 100 then
    raise exception 'Invalid voter token';
  end if;
  insert into public.department_votes(department, voter_token)
  values (p_department, p_voter_token)
  on conflict (voter_token) do nothing;
end;
$$;
grant execute on function public.cast_department_vote(text, text) to anon, authenticated;

create table if not exists public.mood_votes (
  id uuid primary key default gen_random_uuid(),
  voter_token text not null unique,
  mood text not null check (mood in ('scared','chill','praying')),
  created_at timestamptz not null default now()
);
alter table public.mood_votes enable row level security;
create or replace view public.mood_vote_totals as
  select mood, count(*)::bigint as votes from public.mood_votes group by mood;
grant select on public.mood_vote_totals to anon, authenticated;

create or replace function public.cast_mood_vote(p_mood text, p_voter_token text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_mood not in ('scared','chill','praying') then raise exception 'Invalid mood'; end if;
  if p_voter_token is null or char_length(p_voter_token) not between 8 and 100 then
    raise exception 'Invalid voter token';
  end if;
  insert into public.mood_votes(mood, voter_token)
  values (p_mood, p_voter_token)
  on conflict (voter_token) do nothing;
end;
$$;
grant execute on function public.cast_mood_vote(text, text) to anon, authenticated;

-- Moderation: approve a confession in Table Editor by changing status to 'approved'.
-- Never put the Supabase service_role key in this frontend project.


grant insert, select on public.confessions to anon, authenticated;
