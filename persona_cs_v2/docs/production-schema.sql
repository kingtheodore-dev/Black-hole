-- Persona CS production starter schema.
-- Draft for a Supabase-compatible PostgreSQL environment; review before applying.
-- Authenticated identity is expected to come from auth.users.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  handle text not null,
  handle_normalized text generated always as (lower(handle)) stored,
  display_name text not null default 'Persona Space',
  bio text not null default '',
  feature_description text not null default '',
  status text not null default 'Available',
  theme text not null default 'obsidian'
    check (theme in ('obsidian','midnight','paper','soft-strawberry','hacker','r6','spooky')),
  visibility text not null default 'private'
    check (visibility in ('public','unlisted','private')),
  contact_enabled boolean not null default false,
  contact_type text not null default 'instagram'
    check (contact_type in ('instagram','whatsapp','website','email')),
  contact_value text not null default '',
  avatar_asset_id uuid,
  ascii_portrait_asset_id uuid,
  music_mode text not null default 'upload'
    check (music_mode in ('upload','spotify','none')),
  music_visual_style text not null default 'vinyl'
    check (music_visual_style in ('vinyl','cd','speaker')),
  music_url text not null default '', 
  audio_asset_id uuid,
  video_url text not null default '',
  video_asset_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_handle_format check (handle ~ '^[A-Za-z0-9_-]{2,24}$'),
  constraint profiles_handle_unique unique (handle_normalized)
);

create table if not exists public.profile_links (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  url text not null check (url ~ '^https?://'),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('avatar','ascii_portrait','audio','video')),
  storage_path text not null unique,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.profile_links enable row level security;
alter table public.media_assets enable row level security;

-- Public/unlisted profile reads may be exposed through a controlled API route.
-- This policy permits public select only for public profiles; owners can read drafts.
create policy "profiles_public_or_owner_read"
  on public.profiles for select
  using (visibility = 'public' or user_id = auth.uid());

create policy "profiles_owner_insert"
  on public.profiles for insert
  with check (user_id = auth.uid());

create policy "profiles_owner_update"
  on public.profiles for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "profiles_owner_delete"
  on public.profiles for delete
  using (user_id = auth.uid());

create policy "links_public_or_owner_read"
  on public.profile_links for select
  using (exists (
    select 1 from public.profiles p
    where p.id = profile_id and (p.visibility = 'public' or p.user_id = auth.uid())
  ));

create policy "links_owner_insert"
  on public.profile_links for insert
  with check (exists (select 1 from public.profiles p where p.id = profile_id and p.user_id = auth.uid()));

create policy "links_owner_update"
  on public.profile_links for update
  using (exists (select 1 from public.profiles p where p.id = profile_id and p.user_id = auth.uid()))
  with check (exists (select 1 from public.profiles p where p.id = profile_id and p.user_id = auth.uid()));

create policy "links_owner_delete"
  on public.profile_links for delete
  using (exists (select 1 from public.profiles p where p.id = profile_id and p.user_id = auth.uid()));

create policy "media_public_or_owner_read"
  on public.media_assets for select
  using (exists (
    select 1 from public.profiles p
    where p.id = profile_id and (p.visibility = 'public' or p.user_id = auth.uid())
  ));

create policy "media_owner_insert"
  on public.media_assets for insert
  with check (exists (select 1 from public.profiles p where p.id = profile_id and p.user_id = auth.uid()));

create policy "media_owner_delete"
  on public.media_assets for delete
  using (exists (select 1 from public.profiles p where p.id = profile_id and p.user_id = auth.uid()));

create index if not exists profile_links_order_idx on public.profile_links(profile_id, sort_order);
create index if not exists profiles_visibility_idx on public.profiles(visibility);
