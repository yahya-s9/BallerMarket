-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Players table
create table public.players (
  id uuid primary key default uuid_generate_v4(),
  api_football_id integer unique not null,
  name text not null,
  team text not null,
  position text,
  nationality text,
  photo_url text,
  current_price numeric not null default 100,
  base_price numeric not null default 100,
  total_shares integer not null default 0,
  price_updated_at timestamptz default now()
);

-- Users table (mirrors auth.users)
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  twitter_handle text,
  coin_balance numeric not null default 10000,
  created_at timestamptz default now()
);

-- Holdings table
create table public.holdings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  shares integer not null default 0,
  unique(user_id, player_id)
);

-- Transactions table
create type transaction_type as enum ('buy', 'sell');

create table public.transactions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  type transaction_type not null,
  shares integer not null,
  price_per_share numeric not null,
  created_at timestamptz default now()
);

-- Price history table
create table public.price_history (
  id uuid primary key default uuid_generate_v4(),
  player_id uuid not null references public.players(id) on delete cascade,
  price numeric not null,
  recorded_at timestamptz default now()
);

-- Coin purchases table
create table public.coin_purchases (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  stripe_session_id text unique not null,
  coins_added numeric not null,
  amount_usd numeric not null,
  created_at timestamptz default now()
);

-- Indexes
create index on public.holdings(user_id);
create index on public.transactions(user_id);
create index on public.transactions(player_id);
create index on public.price_history(player_id);
create index on public.price_history(recorded_at);

-- Trigger: auto-create user row on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, twitter_handle)
  values (
    new.id,
    new.raw_user_meta_data->>'user_name'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Row Level Security
alter table public.users enable row level security;
alter table public.holdings enable row level security;
alter table public.transactions enable row level security;
alter table public.coin_purchases enable row level security;

-- Players and price_history are public read
alter table public.players enable row level security;
alter table public.price_history enable row level security;

create policy "Players are publicly readable" on public.players
  for select using (true);

create policy "Price history is publicly readable" on public.price_history
  for select using (true);

create policy "Users can read own profile" on public.users
  for select using (auth.uid() = id);

create policy "Users can update own profile" on public.users
  for update using (auth.uid() = id);

create policy "Users can read own holdings" on public.holdings
  for select using (auth.uid() = user_id);

create policy "Users can read own transactions" on public.transactions
  for select using (auth.uid() = user_id);

create policy "Users can read own coin purchases" on public.coin_purchases
  for select using (auth.uid() = user_id);
