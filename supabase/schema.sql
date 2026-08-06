create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  skills jsonb not null default '{
    "trust": 50,
    "tension": 50,
    "intel": 50,
    "analytics": 50,
    "recon": 50,
    "speed": 50,
    "confidence": 50,
    "decision": 50
  }'::jsonb,
  game_progress jsonb default null,
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'Профили игроков: навыки и позиция в сценарии';
comment on column public.profiles.id is 'UUID пользователя из auth.users';
comment on column public.profiles.skills is 'JSON со всеми игровыми статами (0–100)';
comment on column public.profiles.game_progress is 'Позиция в игре: nodeId, lineIndex, currentScenario и т.д.';

alter table public.profiles enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

notify pgrst, 'reload schema';