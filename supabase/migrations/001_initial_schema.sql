-- =====================================================================
-- XUÂN ĐẤT VIỆT 2027 - DATABASE SCHEMA & SECURITY (SUPABASE POSTGRESQL)
-- Bao gồm RLS đầy đủ và RPC SECURITY DEFINER chống sửa xu từ client.
-- =====================================================================

create extension if not exists "pgcrypto";

-- 1. Hồ sơ người dùng
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Du khách Xuân',
  avatar_variant text not null default 'ao_dai_do',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Nhân vật trong thế giới
create table if not exists public.characters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null default 'Lữ Khách',
  outfit_id text not null default 'ao_dai_do',
  last_map text not null default 'city',
  pos_x integer not null default 11,
  pos_y integer not null default 17,
  facing text not null default 'up',
  updated_at timestamptz not null default now()
);

-- 3. Tiến trình & xu ảo (chỉ máy chủ được phép sửa số dư xu qua RPC)
create table if not exists public.player_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  festival_coins integer not null default 50 check (festival_coins >= 0),
  visited_buildings jsonb not null default '[]'::jsonb,
  favorite_dishes jsonb not null default '[]'::jsonb,
  tet_menu jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Danh mục vật phẩm
create table if not exists public.items (
  id text primary key,
  name text not null,
  category text not null check (category in ('food', 'flower', 'calligraphy', 'envelope', 'souvenir', 'craft')),
  description text not null default '',
  rarity text not null default 'common' check (rarity in ('common', 'rare', 'legendary')),
  created_at timestamptz not null default now()
);

-- 5. Túi đồ người chơi
create table if not exists public.inventories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null references public.items(id) on delete cascade,
  quantity integer not null default 1 check (quantity > 0),
  obtained_at timestamptz not null default now(),
  unique(user_id, item_id)
);

-- 6. Thành tích
create table if not exists public.achievements (
  id text primary key,
  title text not null,
  description text not null,
  reward_coins integer not null default 20
);

-- 7. Nhiệm vụ
create table if not exists public.quests (
  id text primary key,
  title text not null,
  description text not null,
  target_count integer not null default 1,
  reward_coins integer not null default 30,
  reward_item_id text references public.items(id)
);

-- 8. Tiến trình nhiệm vụ của người chơi
create table if not exists public.player_quests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  quest_id text not null references public.quests(id) on delete cascade,
  progress integer not null default 0,
  completed boolean not null default false,
  claimed boolean not null default false,
  updated_at timestamptz not null default now(),
  unique(user_id, quest_id)
);

-- 9. Thiệp chúc Tết / Tranh chữ đã lưu
create table if not exists public.saved_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  card_type text not null check (card_type in ('calligraphy', 'lixi')),
  title text not null,
  recipient text not null default '',
  message text not null,
  metadata jsonb not null default '{}'::jsonb,
  share_code text unique default encode(gen_random_bytes(5), 'hex'),
  created_at timestamptz not null default now()
);

-- 10. Lịch sử giao dịch xu (audit log chống gian lận)
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  delta integer not null,
  reason text not null,
  ref_key text,
  created_at timestamptz not null default now()
);

-- 11. Bảng xếp hạng khám phá mùa xuân
create table if not exists public.leaderboard (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  score integer not null default 0,
  updated_at timestamptz not null default now()
);

-- =====================================================================
-- TRIGGER KHỞI TẠO DỮ LIỆU KHI NGƯỜI DÙNG MỚI ĐĂNG KÝ
-- =====================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', 'Du khách Xuân'))
  on conflict (id) do nothing;

  insert into public.characters (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  insert into public.player_progress (user_id, festival_coins)
  values (new.id, 50)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- =====================================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.characters enable row level security;
alter table public.player_progress enable row level security;
alter table public.items enable row level security;
alter table public.inventories enable row level security;
alter table public.achievements enable row level security;
alter table public.quests enable row level security;
alter table public.player_quests enable row level security;
alter table public.saved_cards enable row level security;
alter table public.transactions enable row level security;
alter table public.leaderboard enable row level security;

create policy "profiles_self_select" on public.profiles for select using (auth.uid() = id);
create policy "profiles_self_update" on public.profiles for update using (auth.uid() = id);

create policy "characters_self_all" on public.characters for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Quan trọng: client chỉ được SELECT progress, không được trực tiếp UPDATE festival_coins!
create policy "progress_self_select" on public.player_progress for select using (auth.uid() = user_id);

create policy "items_public_read" on public.items for select using (true);
create policy "achievements_public_read" on public.achievements for select using (true);
create policy "quests_public_read" on public.quests for select using (true);
create policy "leaderboard_public_read" on public.leaderboard for select using (true);

create policy "inventories_self_select" on public.inventories for select using (auth.uid() = user_id);
create policy "player_quests_self_select" on public.player_quests for select using (auth.uid() = user_id);

create policy "saved_cards_self_all" on public.saved_cards for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "saved_cards_share_read" on public.saved_cards for select using (share_code is not null);

create policy "transactions_self_select" on public.transactions for select using (auth.uid() = user_id);

-- =====================================================================
-- RPC PHÍA MÁY CHỦ: XÁC THỰC THƯỞNG XU & VẬT PHẨM (CHỐNG SỬA PHÍA CLIENT)
-- =====================================================================
create or replace function public.claim_activity_reward(
  p_activity text,
  p_reward_key text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_amount integer := 0;
  v_item text := null;
  v_already boolean := false;
  v_new_coins integer := 0;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  -- Chống nhận thưởng trùng cùng một khóa hành động trong ngày
  select exists(
    select 1 from public.transactions
    where user_id = v_uid
      and ref_key = p_reward_key
      and created_at::date = current_date
  ) into v_already;

  if v_already then
    select festival_coins into v_new_coins from public.player_progress where user_id = v_uid;
    return jsonb_build_object('ok', false, 'reason', 'already_claimed_today', 'coins', v_new_coins);
  end if;

  case p_activity
    when 'banh_chung_complete' then v_amount := 35; v_item := 'banh_chung_xanh';
    when 'ong_do_calligraphy' then v_amount := 25; v_item := 'tranh_chu_tet';
    when 'li_xi_open' then v_amount := 20 + floor(random() * 31)::integer; v_item := 'bao_li_xi_may_man';
    when 'chua_incense' then v_amount := 15; v_item := 'que_xam_xuan';
    when 'cho_hoa_bouquet' then v_amount := 20; v_item := 'bo_hoa_tet';
    when 'quan_an_menu' then v_amount := 15;
    else raise exception 'Invalid activity type';
  end case;

  update public.player_progress
  set festival_coins = festival_coins + v_amount,
      updated_at = now()
  where user_id = v_uid
  returning festival_coins into v_new_coins;

  insert into public.transactions (user_id, delta, reason, ref_key)
  values (v_uid, v_amount, p_activity, p_reward_key);

  if v_item is not null then
    insert into public.inventories (user_id, item_id, quantity)
    values (v_uid, v_item, 1)
    on conflict (user_id, item_id)
    do update set quantity = public.inventories.quantity + 1;
  end if;

  insert into public.leaderboard (user_id, display_name, score, updated_at)
  select v_uid, coalesce(p.display_name, 'Du khách Xuân'), v_new_coins, now()
  from public.profiles p where p.id = v_uid
  on conflict (user_id)
  do update set score = excluded.score, display_name = excluded.display_name, updated_at = now();

  return jsonb_build_object('ok', true, 'delta', v_amount, 'coins', v_new_coins, 'item', v_item);
end;
$$;

-- =====================================================================
-- SEED DỮ LIỆU CƠ BẢN
-- =====================================================================
insert into public.items (id, name, category, description, rarity) values
  ('banh_chung_xanh', 'Bánh Chưng Lá Dong', 'food', 'Chiếc bánh chưng vuông vức tự tay gói và luộc chín thơm mùi lá dong.', 'rare'),
  ('tranh_chu_tet', 'Tranh Chữ Thư Pháp', 'calligraphy', 'Bức thư pháp trên giấy đỏ điều xin từ Nhà Ông Đồ.', 'rare'),
  ('bao_li_xi_may_man', 'Bao Lì Xì Đầu Xuân', 'envelope', 'Lộc nhỏ đầu năm gửi gắm lời chúc bình an và thịnh vượng.', 'common'),
  ('que_xam_xuan', 'Lá Lộc Đầu Năm', 'souvenir', 'Lời nhắn tích cực và an lành hái từ sân chùa đầu xuân.', 'common'),
  ('bo_hoa_tet', 'Bó Hoa Sắc Xuân', 'flower', 'Bó hoa tự phối từ các gian hàng Chợ Hoa Tết.', 'rare')
on conflict (id) do nothing;

insert into public.quests (id, title, description, target_count, reward_coins, reward_item_id) values
  ('q_wrap_banh', 'Nghệ Nhân Gói Bánh', 'Ghé Tiệm Bánh Chưng và hoàn thành một chiếc bánh chưng.', 1, 40, 'banh_chung_xanh'),
  ('q_xin_chu', 'Nét Mực Đầu Xuân', 'Ghé Nhà Ông Đồ và xin một bức chữ thư pháp.', 1, 30, 'tranh_chu_tet'),
  ('q_li_xi', 'Đón Lộc Đỏ Thắm', 'Vào Cửa Hàng Lì Xì và mở một phong bao đầu năm.', 1, 30, 'bao_li_xi_may_man'),
  ('q_le_chua', 'Thanh Tịnh Đầu Năm', 'Thắp hương và hái một lá lộc tại Ngôi Chùa Đầu Xuân.', 1, 25, 'que_xam_xuan'),
  ('q_cho_hoa', 'Sắc Xuân Ngập Phố', 'Phối một bó hoa Tết tại gian hàng Chợ Hoa.', 1, 25, 'bo_hoa_tet')
on conflict (id) do nothing;