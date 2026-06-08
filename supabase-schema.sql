-- MidsommarHosFelle.se - Supabase databasschema
-- Kör detta i Supabase SQL Editor

-- Aktivera Row Level Security och auth
create extension if not exists "uuid-ossp";

-- PROFILES tabell
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text unique not null,
  display_name text not null,
  avatar_url text,
  role text not null check (role in ('admin', 'user')) default 'user',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Alla kan läsa profiles"
  on public.profiles for select
  using (true);

create policy "Användare kan uppdatera egen profil"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Admin kan hantera alla profiles"
  on public.profiles for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- SONGS tabell
create table if not exists public.songs (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  lyrics text not null,
  author_id uuid references auth.users not null,
  author_name text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.songs enable row level security;

create policy "Alla inloggade kan läsa songs"
  on public.songs for select
  using (auth.role() = 'authenticated');

create policy "Alla inloggade kan skapa songs"
  on public.songs for insert
  with check (auth.role() = 'authenticated');

create policy "Författare kan uppdatera sina songs"
  on public.songs for update
  using (auth.uid() = author_id);

create policy "Admin kan radera songs"
  on public.songs for delete
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- PHOTOS tabell
create table if not exists public.photos (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  user_name text not null,
  user_avatar text,
  image_url text not null,
  caption text,
  likes_count integer default 0,
  comments_count integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.photos enable row level security;

create policy "Alla inloggade kan läsa photos"
  on public.photos for select
  using (auth.role() = 'authenticated');

create policy "Inloggade kan ladda upp photos"
  on public.photos for insert
  with check (auth.uid() = user_id);

create policy "Användare kan uppdatera sina photos"
  on public.photos for update
  using (auth.uid() = user_id);

create policy "Admin kan radera photos"
  on public.photos for delete
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- PHOTO_LIKES tabell
create table if not exists public.photo_likes (
  id uuid default uuid_generate_v4() primary key,
  photo_id uuid references public.photos on delete cascade not null,
  user_id uuid references auth.users not null,
  created_at timestamptz default now(),
  unique(photo_id, user_id)
);

alter table public.photo_likes enable row level security;

create policy "Alla inloggade kan läsa photo_likes"
  on public.photo_likes for select
  using (auth.role() = 'authenticated');

create policy "Inloggade kan gilla photos"
  on public.photo_likes for insert
  with check (auth.uid() = user_id);

create policy "Användare kan ta bort sina gillningar"
  on public.photo_likes for delete
  using (auth.uid() = user_id);

-- PHOTO_COMMENTS tabell
create table if not exists public.photo_comments (
  id uuid default uuid_generate_v4() primary key,
  photo_id uuid references public.photos on delete cascade not null,
  user_id uuid references auth.users not null,
  user_name text not null,
  user_avatar text,
  content text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.photo_comments enable row level security;

create policy "Alla inloggade kan läsa photo_comments"
  on public.photo_comments for select
  using (auth.role() = 'authenticated');

create policy "Inloggade kan kommentera"
  on public.photo_comments for insert
  with check (auth.uid() = user_id);

create policy "Användare kan uppdatera sina kommentarer"
  on public.photo_comments for update
  using (auth.uid() = user_id);

create policy "Användare kan radera sina kommentarer"
  on public.photo_comments for delete
  using (auth.uid() = user_id);

-- SCAVENGER_ITEMS tabell
create table if not exists public.scavenger_items (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  description text not null,
  points integer not null default 10,
  icon text not null,
  completed_by uuid[] default array[]::uuid[],
  created_at timestamptz default now()
);

alter table public.scavenger_items enable row level security;

create policy "Alla inloggade kan läsa scavenger_items"
  on public.scavenger_items for select
  using (auth.role() = 'authenticated');

create policy "Admin kan hantera scavenger_items"
  on public.scavenger_items for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- USER_SCAVENGER_PROGRESS tabell
create table if not exists public.user_scavenger_progress (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  item_id uuid references public.scavenger_items not null,
  photo_url text,
  completed_at timestamptz default now(),
  approved boolean default false,
  approved_by uuid references auth.users,
  approved_at timestamptz,
  unique(user_id, item_id)
);

alter table public.user_scavenger_progress enable row level security;

create policy "Alla inloggade kan läsa user_scavenger_progress"
  on public.user_scavenger_progress for select
  using (auth.role() = 'authenticated');

create policy "Inloggade kan skapa user_scavenger_progress"
  on public.user_scavenger_progress for insert
  with check (auth.uid() = user_id);

create policy "Användare kan uppdatera sin progress"
  on public.user_scavenger_progress for update
  using (auth.uid() = user_id);

create policy "Admin kan godkänna user_scavenger_progress"
  on public.user_scavenger_progress for update
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- FUNKTIONER för att uppdatera likes_count och comments_count

-- Trigger för att uppdatera likes_count
create or replace function update_photo_likes_count()
returns trigger as $$
begin
  if TG_OP = 'INSERT' then
    update public.photos
    set likes_count = likes_count + 1
    where id = NEW.photo_id;
    return NEW;
  elsif TG_OP = 'DELETE' then
    update public.photos
    set likes_count = likes_count - 1
    where id = OLD.photo_id;
    return OLD;
  end if;
  return null;
end;
$$ language plpgsql security definer;

create or replace trigger on_photo_like_inserted
  after insert on public.photo_likes
  for each row execute function update_photo_likes_count();

create or replace trigger on_photo_like_deleted
  after delete on public.photo_likes
  for each row execute function update_photo_likes_count();

-- Trigger för att uppdatera comments_count
create or replace function update_photo_comments_count()
returns trigger as $$
begin
  if TG_OP = 'INSERT' then
    update public.photos
    set comments_count = comments_count + 1
    where id = NEW.photo_id;
    return NEW;
  elsif TG_OP = 'DELETE' then
    update public.photos
    set comments_count = comments_count - 1
    where id = OLD.photo_id;
    return OLD;
  end if;
  return null;
end;
$$ language plpgsql security definer;

create or replace trigger on_photo_comment_inserted
  after insert on public.photo_comments
  for each row execute function update_photo_comments_count();

create or replace trigger on_photo_comment_deleted
  after delete on public.photo_comments
  for each row execute function update_photo_comments_count();

-- STORAGE BUCKETS
-- Kör detta i Supabase Dashboard > Storage för att skapa buckets:
-- 1. Skapa bucket 'photos' (public)
-- 2. Skapa bucket 'scavenger' (public)
-- 3. Sätt upp policies för storage

-- Storage policy för photos bucket:
create policy "Inloggade kan ladda upp foton"
  on storage.objects for insert
  with check (
    bucket_id = 'photos' and
    auth.role() = 'authenticated'
  );

create policy "Alla inloggade kan läsa foton"
  on storage.objects for select
  using (
    bucket_id = 'photos' and
    auth.role() = 'authenticated'
  );

create policy "Användare kan radera sina foton"
  on storage.objects for delete
  using (
    bucket_id = 'photos' and
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Storage policy för scavenger bucket:
create policy "Inloggade kan ladda upp scavenger-foton"
  on storage.objects for insert
  with check (
    bucket_id = 'scavenger' and
    auth.role() = 'authenticated'
  );

create policy "Alla inloggade kan läsa scavenger-foton"
  on storage.objects for select
  using (
    bucket_id = 'scavenger' and
    auth.role() = 'authenticated'
  );

-- Funktion för att automatiskt skapa profil när ny användare registrerar sig
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, display_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    'user'
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Index för prestanda
create index if not exists idx_photos_user_id on public.photos(user_id);
create index if not exists idx_photos_created_at on public.photos(created_at desc);
create index if not exists idx_songs_title on public.songs(title);
create index if not exists idx_photo_likes_photo_id on public.photo_likes(photo_id);
create index if not exists idx_photo_likes_user_id on public.photo_likes(user_id);
create index if not exists idx_photo_comments_photo_id on public.photo_comments(photo_id);
create index if not exists idx_user_scavenger_progress_user_id on public.user_scavenger_progress(user_id);
create index if not exists idx_user_scavenger_progress_item_id on public.user_scavenger_progress(item_id);

-- Klart!
select 'Databasen är redo!' as status;