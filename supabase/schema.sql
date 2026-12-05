-- Innings · Squad Wall database
-- Run this once in Supabase: SQL Editor → New query → paste → Run. Then run seed.sql the same way.
-- Safe to run again: it drops nothing and only creates what is missing.

-- ── Reference data: teams and auction-list players (filled by seed.sql) ──
create table if not exists sb_teams (
  id text primary key,
  purse_lakh int not null,
  slots int not null,
  os_slots int not null
);
create table if not exists sb_players (
  id int primary key,
  name text not null,
  price_lakh int not null,
  overseas boolean not null
);

-- ── People ──
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 30),
  created_at timestamptz not null default now()
);

-- ── Words that are not allowed in names, squad names or comments (add your own rows) ──
create table if not exists banned_words (word text primary key);
insert into banned_words (word) values
  ('fuck'), ('shit'), ('bitch'), ('bastard'), ('cunt'), ('dick'), ('slut'), ('whore'), ('nigger'), ('faggot'),
  ('madarchod'), ('behenchod'), ('bhenchod'), ('chutiya'), ('bhosdike'), ('bhosdi'), ('gandu'), ('randi'), ('lavda'), ('lauda'), ('harami')
on conflict do nothing;

create or replace function is_clean(t text) returns boolean language sql stable security definer set search_path = public as $$
  select not exists (
    select 1 from banned_words b
    where lower(t) ~ ('(^|[^a-z])' || b.word || '([^a-z]|$)')
       or (char_length(b.word) > 5 and position(b.word in regexp_replace(lower(t), '[^a-z]', '', 'g')) > 0)
  );
$$;

-- ── Squads posted to the Wall ──
create table if not exists squads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  team text not null references sb_teams,
  name text not null check (char_length(name) between 1 and 40),
  picks int[] not null,
  spent_lakh int not null default 0,
  left_lakh int not null default 0,
  like_count int not null default 0,
  comment_count int not null default 0,
  report_count int not null default 0,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists squads_feed on squads (hidden, created_at desc);
create index if not exists squads_likes on squads (hidden, like_count desc, created_at desc);
create index if not exists squads_team on squads (team, hidden, created_at desc);

create table if not exists likes (
  squad_id uuid not null references squads on delete cascade,
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (squad_id, user_id)
);

create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  squad_id uuid not null references squads on delete cascade,
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  report_count int not null default 0,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists comments_squad on comments (squad_id, created_at);

create table if not exists reports (
  target_type text not null check (target_type in ('squad', 'comment')),
  target_id uuid not null,
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (target_type, target_id, user_id)
);

-- ── Rules enforced in the database ──

-- New account → profile with a starting display name
create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare n text;
begin
  n := coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), nullif(trim(new.raw_user_meta_data->>'name'), ''), split_part(new.email, '@', 1), 'Fan');
  n := left(regexp_replace(n, '\s+', ' ', 'g'), 30);
  if char_length(n) < 2 then n := 'Fan'; end if;
  insert into profiles (id, display_name) values (new.id, n) on conflict do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

create or replace function check_profile() returns trigger language plpgsql as $$
begin
  new.display_name := trim(new.display_name);
  if not is_clean(new.display_name) then raise exception 'That name is not allowed.'; end if;
  return new;
end $$;
drop trigger if exists profiles_check on profiles;
create trigger profiles_check before insert or update on profiles for each row execute function check_profile();

-- A posted squad must be a legal squad for its team; price and money left are worked out here, not trusted from the browser
create or replace function check_squad() returns trigger language plpgsql security definer set search_path = public as $$
declare t sb_teams; n int; os int; spent int; bad int;
begin
  new.user_id := auth.uid();
  new.like_count := 0; new.comment_count := 0; new.report_count := 0; new.hidden := false; new.created_at := now();
  new.name := trim(new.name);
  if not is_clean(new.name) then raise exception 'That squad name is not allowed.'; end if;
  select * into t from sb_teams where id = new.team;
  n := coalesce(array_length(new.picks, 1), 0);
  if n = 0 then raise exception 'Buy at least one player before posting.'; end if;
  if n <> (select count(distinct x) from unnest(new.picks) x) then raise exception 'A player appears twice.'; end if;
  if n > t.slots then raise exception 'Too many players for this team.'; end if;
  select count(*) into bad from unnest(new.picks) x where not exists (select 1 from sb_players p where p.id = x);
  if bad > 0 then raise exception 'Unknown player in the squad.'; end if;
  select count(*) filter (where p.overseas), coalesce(sum(p.price_lakh), 0) into os, spent from sb_players p where p.id = any(new.picks);
  if os > t.os_slots then raise exception 'Too many overseas players.'; end if;
  if spent > t.purse_lakh then raise exception 'The squad costs more than the purse.'; end if;
  new.spent_lakh := spent; new.left_lakh := t.purse_lakh - spent;
  if (select count(*) from squads where user_id = new.user_id and created_at > now() - interval '1 day') >= 10 then
    raise exception 'You can post 10 squads a day. Try again tomorrow.';
  end if;
  return new;
end $$;
drop trigger if exists squads_check on squads;
create trigger squads_check before insert on squads for each row execute function check_squad();

create or replace function check_comment() returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.user_id := auth.uid(); new.report_count := 0; new.hidden := false; new.created_at := now();
  new.body := trim(new.body);
  if not is_clean(new.body) then raise exception 'That comment has words that are not allowed.'; end if;
  if (select count(*) from comments where user_id = new.user_id and created_at > now() - interval '1 hour') >= 30 then
    raise exception 'Too many comments. Take a breather and try again soon.';
  end if;
  return new;
end $$;
drop trigger if exists comments_check on comments;
create trigger comments_check before insert on comments for each row execute function check_comment();

-- Counters
create or replace function count_likes() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then update squads set like_count = like_count + 1 where id = new.squad_id;
  else update squads set like_count = greatest(0, like_count - 1) where id = old.squad_id; end if;
  return null;
end $$;
drop trigger if exists likes_count on likes;
create trigger likes_count after insert or delete on likes for each row execute function count_likes();

create or replace function count_comments() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then update squads set comment_count = comment_count + 1 where id = new.squad_id;
  else update squads set comment_count = greatest(0, comment_count - 1) where id = old.squad_id; end if;
  return null;
end $$;
drop trigger if exists comments_count on comments;
create trigger comments_count after insert or delete on comments for each row execute function count_comments();

-- Three reports from different fans hide a squad or comment. Nothing waits for review.
create or replace function apply_report() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.target_type = 'squad' then
    update squads set report_count = report_count + 1, hidden = (report_count + 1 >= 3) where id = new.target_id;
  else
    update comments set report_count = report_count + 1, hidden = (report_count + 1 >= 3) where id = new.target_id;
  end if;
  return null;
end $$;
drop trigger if exists reports_apply on reports;
create trigger reports_apply after insert on reports for each row execute function apply_report();

-- ── Who can read and write what ──
alter table sb_teams enable row level security;
alter table sb_players enable row level security;
alter table profiles enable row level security;
alter table banned_words enable row level security;
alter table squads enable row level security;
alter table likes enable row level security;
alter table comments enable row level security;
alter table reports enable row level security;

drop policy if exists "read teams" on sb_teams;        create policy "read teams" on sb_teams for select using (true);
drop policy if exists "read players" on sb_players;    create policy "read players" on sb_players for select using (true);
drop policy if exists "read profiles" on profiles;     create policy "read profiles" on profiles for select using (true);
drop policy if exists "rename self" on profiles;       create policy "rename self" on profiles for update using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "read squads" on squads;         create policy "read squads" on squads for select using (not hidden or user_id = auth.uid());
drop policy if exists "post squads" on squads;         create policy "post squads" on squads for insert to authenticated with check (true);
drop policy if exists "delete own squads" on squads;   create policy "delete own squads" on squads for delete using (user_id = auth.uid());
drop policy if exists "read likes" on likes;           create policy "read likes" on likes for select using (true);
drop policy if exists "like" on likes;                 create policy "like" on likes for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "unlike" on likes;               create policy "unlike" on likes for delete using (user_id = auth.uid());
drop policy if exists "read comments" on comments;     create policy "read comments" on comments for select using (not hidden or user_id = auth.uid());
drop policy if exists "comment" on comments;           create policy "comment" on comments for insert to authenticated with check (true);
drop policy if exists "delete own comments" on comments; create policy "delete own comments" on comments for delete using (user_id = auth.uid());
drop policy if exists "report" on reports;             create policy "report" on reports for insert to authenticated with check (user_id = auth.uid());

-- ── API access for the site (needed when "Grant API access to new tables automatically" is off) ──
grant usage on schema public to anon, authenticated;
grant select on sb_teams, sb_players, profiles, squads, likes, comments to anon, authenticated;
grant update (display_name) on profiles to authenticated;
grant insert, delete on squads, likes, comments to authenticated;
grant insert on reports to authenticated;

-- ── Onboarding: when a fan finished the Squad Wall welcome (added 5 Dec 2026) ──
alter table profiles add column if not exists onboarded_at timestamptz;
grant update (display_name, onboarded_at) on profiles to authenticated;
