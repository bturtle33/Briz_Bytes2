-- =============================================================================
-- Our Corkboard — Supabase Storage setup
-- Run after schema.sql. Creates a public "media" bucket for photos, videos,
-- drawings, voice memos, and uploaded files, with policies matching the
-- anon-key access model described in schema.sql.
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit)
values ('media', 'media', true, 209715200) -- 200MB per file ceiling
on conflict (id) do update set public = true, file_size_limit = 209715200;

drop policy if exists "media read" on storage.objects;
create policy "media read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'media');

drop policy if exists "media insert" on storage.objects;
create policy "media insert"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'media');

drop policy if exists "media update" on storage.objects;
create policy "media update"
  on storage.objects for update
  to anon, authenticated
  using (bucket_id = 'media');

drop policy if exists "media delete" on storage.objects;
create policy "media delete"
  on storage.objects for delete
  to anon, authenticated
  using (bucket_id = 'media');
