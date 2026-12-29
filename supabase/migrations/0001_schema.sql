-- 0001_schema.sql
create type dish_category as enum ('special','canh','mon_man','rau','mon_sang','mon_phu','an_vat','trang_mieng');
create type meal_slot     as enum ('sang','trua','toi','phu','ca_ngay');
create type gacha_tier    as enum ('blue','purple','gold','rainbow');

create table profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  display_name  text not null,
  email         text not null unique,
  gacha_pity    int  not null default 0 check (gacha_pity >= 0),
  created_at    timestamptz not null default now()
);

create table dishes (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (length(btrim(name)) > 0),
  category      dish_category not null,
  prep_steps    text[] not null default '{}',
  cooking_steps text[] not null default '{}',
  status        text not null default 'active' check (status in ('active','disabled')),
  created_by    uuid not null references profiles(id),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table ingredients (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (length(btrim(name)) > 0),
  created_at timestamptz not null default now()
);
create unique index ingredients_name_key on ingredients (lower(btrim(name)));

create table dish_ingredients (
  id            uuid primary key default gen_random_uuid(),
  dish_id       uuid not null references dishes(id) on delete cascade,
  ingredient_id uuid not null references ingredients(id),
  quantity      numeric check (quantity is null or quantity > 0),
  unit          text,
  position      int not null default 0,
  created_at    timestamptz not null default now(),
  unique (dish_id, ingredient_id)
);

create table menus (
  id          uuid primary key default gen_random_uuid(),
  meal_date   date not null,
  slot        meal_slot not null,
  status      text not null default 'active' check (status in ('active','replaced')),
  source      text not null check (source in ('manual','random','gacha','proposal')),
  created_by  uuid not null references profiles(id),
  replaced_at timestamptz,
  created_at  timestamptz not null default now()
);
create unique index menus_one_active on menus (meal_date, slot) where status = 'active' and slot <> 'phu';
create index menus_date on menus (meal_date) where status = 'active';

create table menu_items (
  id         uuid primary key default gen_random_uuid(),
  menu_id    uuid not null references menus(id) on delete cascade,
  dish_id    uuid not null references dishes(id),
  position   int not null default 0,
  created_at timestamptz not null default now()
);

create table holidays (
  id           uuid primary key default gen_random_uuid(),
  holiday_date date not null unique,
  name         text not null,
  source       text not null default 'tu_them' check (source in ('nha_nuoc','tu_them')),
  created_at   timestamptz not null default now()
);

create table proposals (
  id            uuid primary key default gen_random_uuid(),
  type          text not null check (type in ('dish','menu')),
  payload       jsonb not null,
  status        text not null default 'sent' check (status in ('sent','seen','approved','rejected','cancelled')),
  created_by    uuid not null references profiles(id),
  reviewer_id   uuid not null references profiles(id),
  reject_reason text,
  result_ids    uuid[] not null default '{}',
  decided_at    timestamptz,
  created_at    timestamptz not null default now(),
  check (reviewer_id <> created_by)
);

create table gacha_settings (
  id             boolean primary key default true check (id),
  daily_eyes     int not null default 5,
  cost_one       int not null default 1,
  cost_five      int not null default 2,
  pity_threshold int not null default 20 check (pity_threshold > 0),
  pity_unit      text not null default 'dish' check (pity_unit in ('dish','roll')),
  double_chance  numeric not null default 0.10 check (double_chance between 0 and 1)
);

create table gacha_rates (
  tier gacha_tier primary key,
  rate numeric not null check (rate >= 0)
);

create table gacha_rolls (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references profiles(id),
  request_id uuid not null,
  roll_date  date not null,
  cost       int  not null,
  card_count int  not null check (card_count in (1,5)),
  created_at timestamptz not null default now(),
  unique (user_id, request_id)
);
create index gacha_rolls_day on gacha_rolls (user_id, roll_date);

create table gacha_cards (
  id            uuid primary key default gen_random_uuid(),
  roll_id       uuid not null references gacha_rolls(id) on delete cascade,
  position      int  not null,
  tier          gacha_tier not null,
  dish_id       uuid references dishes(id),
  ingredient_id uuid references ingredients(id),
  is_pity       boolean not null default false,
  bonus_of      int,            -- vị trí thẻ gốc nếu đây là món tặng khi nổ đôi
  created_at    timestamptz not null default now(),
  check (num_nonnulls(dish_id, ingredient_id) = 1)
);

create table shopping_lists (
  id           uuid primary key default gen_random_uuid(),
  status       text not null default 'sent' check (status in ('sent','seen','bought')),
  date_from    date,
  date_to      date,
  created_by   uuid not null references profiles(id),
  recipient_id uuid not null references profiles(id),
  created_at   timestamptz not null default now()
);

create table shopping_items (
  id         uuid primary key default gen_random_uuid(),
  list_id    uuid not null references shopping_lists(id) on delete cascade,
  name       text not null,
  quantity   numeric,
  unit       text,
  is_bought  boolean not null default false,
  position   int not null default 0
);

create table events (
  id           uuid primary key default gen_random_uuid(),
  entity_type  text not null check (entity_type in ('menu','proposal','shopping_list')),
  entity_id    uuid not null,
  event        text not null,
  actor_id     uuid not null references profiles(id),
  recipient_id uuid not null references profiles(id),
  payload      jsonb not null default '{}',
  read_at      timestamptz,
  mail_status  text not null default 'none' check (mail_status in ('none','pending','sent','failed')),
  mail_error   text,
  created_at   timestamptz not null default now()
);
create index events_recipient on events (recipient_id, created_at desc);
create index events_entity on events (entity_type, entity_id, created_at);

-- Dữ liệu mặc định
insert into gacha_settings default values;
insert into gacha_rates (tier, rate) values ('blue',50),('purple',34),('gold',15),('rainbow',1);
