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
