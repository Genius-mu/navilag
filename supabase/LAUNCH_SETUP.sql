-- NaviLag launch setup: run this whole file once in Supabase → SQL editor.
-- It is safe to run again (everything uses IF NOT EXISTS / OR REPLACE).

-- NaviLag — crowd-sourced pin corrections
-- Students standing at a building tap "Pin off?" and their GPS fix is
-- stored here. When several reports for one place agree, update the
-- coordinates in lib/data/locations.ts (see the view below).

create table if not exists public.pin_reports (
  id           bigint generated always as identity primary key,
  location_id  text        not null,
  lat          double precision not null check (lat between 6.49 and 6.55),
  lng          double precision not null check (lng between 3.37 and 3.43),
  accuracy_m   integer     not null check (accuracy_m between 0 and 200),
  user_id      uuid        default auth.uid() references auth.users (id) on delete set null,
  created_at   timestamptz not null default now()
);

create index if not exists pin_reports_location_idx on public.pin_reports (location_id);

alter table public.pin_reports enable row level security;

-- Anyone (signed in or not) may submit a report; nobody can read others'.
drop policy if exists "anyone can report a pin" on public.pin_reports;
create policy "anyone can report a pin"
  on public.pin_reports for insert
  to anon, authenticated
  with check (true);

-- Admins can read reports (and the summary view below).
drop policy if exists "admins read pin reports" on public.pin_reports;
create policy "admins read pin reports"
  on public.pin_reports for select
  to authenticated
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- Admin helper: median suggested position per place, with report count.
create or replace view public.pin_report_summary
with (security_invoker = true) as
select
  location_id,
  count(*)                                                as reports,
  percentile_cont(0.5) within group (order by lat)        as median_lat,
  percentile_cont(0.5) within group (order by lng)        as median_lng,
  round(avg(accuracy_m))                                  as avg_accuracy_m,
  max(created_at)                                         as last_report
from public.pin_reports
group by location_id
order by reports desc;
-- NaviLag — lecture notes per course
-- Files live in the existing `past-questions` storage bucket under
-- notes/{course_code_lower}/…, so the bucket's existing policies apply.
-- Only admins (rows in public.admins) can add, edit or remove notes;
-- everyone can browse them.

create table if not exists public.course_notes (
  id               uuid primary key default gen_random_uuid(),
  course_code      text not null references public.courses (code) on update cascade on delete cascade,
  title            text not null check (char_length(title) between 2 and 140),
  lecturer         text check (lecturer is null or char_length(lecturer) <= 80),
  session          text check (session is null or char_length(session) <= 20),
  file_path        text not null unique,
  file_size_bytes  bigint,
  view_count       integer not null default 0,
  uploaded_by      uuid default auth.uid() references auth.users (id) on delete set null,
  created_at       timestamptz not null default now()
);

create index if not exists course_notes_course_idx on public.course_notes (course_code, created_at desc);

alter table public.course_notes enable row level security;

drop policy if exists "notes are public" on public.course_notes;
create policy "notes are public"
  on public.course_notes for select
  to anon, authenticated
  using (true);

drop policy if exists "admins manage notes" on public.course_notes;
create policy "admins manage notes"
  on public.course_notes for all
  to authenticated
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- View counter that works for signed-out students too.
create or replace function public.increment_note_view(note_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.course_notes set view_count = view_count + 1 where id = note_id;
$$;

grant execute on function public.increment_note_view(uuid) to anon, authenticated;
