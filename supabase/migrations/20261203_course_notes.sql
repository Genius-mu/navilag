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
