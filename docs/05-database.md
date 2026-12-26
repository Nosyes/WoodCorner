# 05 – Cơ sở dữ liệu và API

Postgres trên Supabase. Đọc dữ liệu dùng API có sẵn của Supabase (`from(...).select()`), chỉ khi RLS cho phép. **Mọi việc ghi** đi qua hàm RPC `security definer` bên dưới.

## 1. Kiểu và bảng

Đây là migration `0001_schema.sql`. Agent chép nguyên, chạy thử trên Supabase local, sửa nếu có lỗi cú pháp, nhưng không đổi tên bảng, cột hay giá trị enum.

```sql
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
```

Dữ liệu mặc định (đặt ở cuối migration, không phải `seed.sql`):

```sql
insert into gacha_settings default values;
insert into gacha_rates (tier, rate) values ('blue',50),('purple',34),('gold',15),('rainbow',1);
```

### Tạo profile tự động

Trigger trên `auth.users`: khi có user mới, thêm dòng `profiles` với `email` và `display_name = split_part(email,'@',1)`. Người dùng đổi tên hiển thị sau trong app (`update_display_name`).

## 2. Phân quyền (migration `0002_rls.sql`)

- Hàm `is_member()` trả về `exists (select 1 from profiles where id = auth.uid())`, `security definer`, `stable`.
- Hàm `other_member()` trả về `id` của người còn lại.
- Bật RLS trên **mọi** bảng ở schema `public`.
- Mỗi bảng có đúng một policy `select` cho role `authenticated`, điều kiện `is_member()`. Riêng `events`: chỉ đọc dòng có `recipient_id = auth.uid()` hoặc `actor_id = auth.uid()`.
- `revoke insert, update, delete on all tables in schema public from anon, authenticated;`
- Mọi hàm ghi là `security definer`, `set search_path = public`, và câu đầu tiên là kiểm tra `is_member()`; sai thì `raise exception 'NOT_MEMBER'`.
- `grant execute` các hàm RPC cho `authenticated`. Riêng `ping()` cho cả `anon`.

## 3. Quy ước lỗi

Hàm báo lỗi bằng `raise exception '<MÃ>' using detail = '<json>'`. Frontend đọc `error.message` để biết mã, đọc `error.details` để lấy dữ liệu kèm theo, rồi hiện câu tiếng Việt trong `strings.ts`.

| Mã | Khi nào | App làm gì |
| --- | --- | --- |
| `NOT_MEMBER` | Không phải 1 trong 2 người dùng | Đăng xuất |
| `VALIDATION` | Thiếu trường bắt buộc; detail chứa tên trường | Đánh dấu trường lỗi |
| `DISH_INACTIVE` | Dùng món đã xoá | Báo và tải lại |
| `SPECIAL_NOT_ALLOWED` | Special vào ngày thường, sai buổi, hoặc có món khác đi kèm | Gợi ý thứ Bảy, Chủ nhật hoặc ngày lễ gần nhất |
| `NOT_ENOUGH_ROLLS` | Không đủ mắt | Khoá nút roll |
| `NOT_REVIEWER` | Người gửi tự duyệt | Báo không có quyền |
| `NOT_OWNER` | Huỷ đề xuất của người khác | Báo không có quyền |
| `PROPOSAL_CLOSED` | Đề xuất đã ở trạng thái cuối | Tải lại trạng thái |
| `DATE_PASSED` | Duyệt thực đơn đã qua ngày | Chỉ còn nút từ chối |

Trùng buổi **không** phải lỗi: `save_menus` trả về `{"status":"conflict", ...}` để frontend hiện bảng chọn.

## 4. Đặc tả các hàm

Ký hiệu `today` = `(now() at time zone 'Asia/Ho_Chi_Minh')::date`. Hàm phụ `is_special_day(d date)` = `extract(isodow from d) in (6,7) or exists (select 1 from holidays where holiday_date = d)`. Hàm phụ `tier_of(c dish_category)`: `special` → `rainbow`; `canh, mon_man, rau, mon_sang` → `gold`; còn lại → `purple`.

### `ping() returns int`
Trả về `1`. Dùng cho workflow giữ Supabase không ngủ.

### `update_display_name(p_name text) returns void`
Đổi tên hiển thị của chính mình.

### `save_dish(p_dish jsonb) returns uuid` — MA-01
- `p_dish`: `{id?, name, category, prep_steps[], cooking_steps[], ingredients:[{name, quantity, unit}]}`.
- Kiểm tra tên, category, ít nhất 1 nguyên liệu có tên. Sai → `VALIDATION`.
- Mỗi nguyên liệu: tìm theo `lower(btrim(name))`, chưa có thì tạo. Gộp nguyên liệu trùng tên trong cùng món.
- Có `id` thì cập nhật món và thay toàn bộ `dish_ingredients`; không có thì tạo mới. Cập nhật `updated_at`.
- Trả về `id` món.

### `set_dish_status(p_id uuid, p_status text, p_confirm boolean default false) returns jsonb` — MA-02, MA-03
- Khi `p_status = 'disabled'` và món có trong thực đơn `active` từ `today` trở đi mà `p_confirm = false`: không đổi gì, trả `{"status":"needs_confirm","dates":[...]}`.
- Ngược lại đổi trạng thái, trả `{"status":"ok"}`. Thực đơn cũ giữ nguyên.

### `suggest_menus(p_dates date[], p_slots meal_slot[], p_include_special boolean) returns jsonb` — TD-02, TD-03, TD-04, TD-08, TD-09
- Chỉ đọc, không lưu.
- Với mỗi ngày: nếu `p_include_special` và `is_special_day(ngày)` và có Special đang hoạt động → đề xuất một thực đơn `ca_ngay` với 1 Special, bỏ `sang`, `trua`, `toi` của ngày đó.
- Ngược lại với mỗi buổi trong `p_slots`: `sang` → 1 `mon_sang`; `trua`, `toi` → 1 `canh` + 1 `mon_man` + 1 `rau`; `phu` → 1 món ngẫu nhiên trong `mon_phu`, `an_vat`, `trang_mieng`.
- Không lấy món nằm trong thực đơn `active` từ ngày `d - 3` đến `d - 1`, và không lặp món trong cùng kết quả. Hết món thì nới điều kiện (cho lặp) và thêm cảnh báo.
- Trả `{"menus":[{"meal_date","slot","dish_ids":[]}], "warnings":[{"meal_date","slot","category","reason":"not_enough"|"repeated"}]}`.

### `save_menus(p_menus jsonb, p_resolutions jsonb default '[]', p_source text default 'manual') returns jsonb` — TD-01 đến TD-07
- `p_menus`: `[{meal_date, slot, dish_ids:[uuid]}]`. `p_resolutions`: `[{meal_date, slot, keep:'old'|'new'}]`.
- Kiểm tra từng thực đơn: có ít nhất 1 món (`VALIDATION`); mọi món `active` (`DISH_INACTIVE`).
- Món Special: phải ở slot `ca_ngay`, là món duy nhất, ngày phải `is_special_day` → sai thì `SPECIAL_NOT_ALLOWED`. Slot `ca_ngay` chỉ chứa Special. Slot khác không chứa Special.
- Tìm trùng với thực đơn `active` đang có, và trùng giữa các phần tử trong chính `p_menus`:
  - `sang`/`trua`/`toi` trùng với cùng slot hoặc với `ca_ngay` cùng ngày.
  - `ca_ngay` trùng với `sang`, `trua`, `toi`, `ca_ngay` cùng ngày.
  - `phu` không bao giờ trùng.
- Có trùng nào chưa có lựa chọn trong `p_resolutions` → **không lưu gì**, trả `{"status":"conflict","conflicts":[{"meal_date","slot","existing":[{"menu_id","slot","dishes":[{"id","name"}]}]}]}`.
- Đủ lựa chọn: `keep = 'new'` → đổi các thực đơn cũ liên quan sang `replaced`, `replaced_at = now()`; `keep = 'old'` → bỏ qua thực đơn mới đó.
- Thêm `menus` và `menu_items` (giữ thứ tự `dish_ids`), `source = p_source`.
- Trả `{"status":"saved","menu_ids":[...],"skipped":[{meal_date, slot}]}`.
- Tách phần lõi thành hàm nội bộ `_save_menus_core(..., p_actor uuid)` để `review_proposal` dùng lại.

### `share_menus(p_menu_ids uuid[]) returns uuid` — F2 gửi mail
Tạo một `events` `menu_shared` (entity `menu`, entity_id = menu đầu tiên, payload chứa danh sách ngày, buổi, tên món), người nhận là người còn lại, `mail_status = 'pending'`. Trả `event_id`.

### `roll_gacha(p_count int, p_request_id uuid) returns jsonb` — RR-01 đến RR-10, CD-09
1. Kiểm tra `is_member()`, `p_count in (1,5)`.
2. Nếu đã có `gacha_rolls (user_id = auth.uid(), request_id = p_request_id)`: trả lại đúng kết quả của lượt đó (bước 10), không làm gì thêm.
3. `select ... from profiles where id = auth.uid() for update` để khoá theo người dùng.
4. Đọc `gacha_settings`, `gacha_rates`. `cost` = `cost_one` hoặc `cost_five`. `used` = tổng `cost` của người này trong `today`. `used + cost > daily_eyes` → `NOT_ENOUGH_ROLLS`.
5. `pity` = `profiles.gacha_pity`. Nếu `pity_unit = 'roll'` thì `pity := pity + 1` một lần ở đây.
6. Với mỗi vị trí `i = 1..p_count`:
   - Nếu `pity_unit = 'dish'`: `pity := pity + 1`.
   - Chọn bậc: nếu `pity_unit = 'dish'` và `pity >= pity_threshold` → `rainbow`, `is_pity = true`. Ngược lại quay theo `gacha_rates` (số ngẫu nhiên trong `[0, tổng rate)`, xét lần lượt blue, purple, gold, rainbow).
   - Chọn thứ trong bậc (RR-04): `blue` → một nguyên liệu bất kỳ có trong ít nhất một món `active`; bậc khác → một món `active` có `tier_of(category)` bằng bậc đó. Bậc trống → thử bậc thấp hơn gần nhất, rồi bậc cao hơn gần nhất. Không còn gì để chọn → `VALIDATION` với detail `{"reason":"no_items"}`.
   - Thẻ thực sự ra `rainbow` → `pity := 0`. Bị bảo hiểm ép mà không có Special (RR-10) → giữ `pity`, thẻ không đánh dấu `is_pity`.
   - Nổ đôi (RR-09): bậc thực tế là `purple`, `gold` hoặc `rainbow`, `random() < double_chance`, và bậc có ít nhất 2 món → thêm thẻ tặng cùng bậc, món khác thẻ gốc, `bonus_of = i`. Thẻ tặng không thay đổi `pity`.
7. Nếu `pity_unit = 'roll'` và `pity >= pity_threshold` và lượt này chưa có thẻ `rainbow` thật: đổi thẻ gốc cuối cùng thành một Special, `is_pity = true` (bỏ thẻ tặng của nó nếu có). Có `rainbow` trong lượt → `pity := 0`.
8. Thêm `gacha_rolls` và `gacha_cards`. `position` tăng dần, thẻ tặng đứng ngay sau thẻ gốc.
9. `update profiles set gacha_pity = pity`.
10. Trả:
```json
{
  "roll_id": "…",
  "cards": [
    {"position":1,"tier":"gold","is_pity":false,"bonus_of":null,
     "dish":{"id":"…","name":"Thịt kho trứng","category":"mon_man"},"ingredient":null}
  ],
  "eyes_left": 3,
  "pity": 7,
  "pity_left": 13
}
```
- Tách việc chọn bậc thành hàm nội bộ `_draw_tier(p_rates jsonb, p_rand numeric) returns gacha_tier` để test.
- Thêm hàm chỉ dùng cho test `_simulate_gacha(p_cards int) returns jsonb`: chạy lại đúng thuật toán bước 5–7 trong bộ nhớ, không ghi gì, trả số thẻ theo bậc và chuỗi dài nhất không có `rainbow`. Chỉ `grant` cho `postgres`.

### `gacha_today() returns jsonb` — F4
Trả `eyes_left`, `pity`, `pity_left` và các thẻ đã quay hôm nay của chính mình, theo thứ tự.

### `create_proposal(p_type text, p_payload jsonb) returns jsonb` — F3
- `p_type = 'dish'`: payload giống `save_dish`, kiểm tra như MA-01.
- `p_type = 'menu'`: payload `{"menus":[...]}` giống `p_menus` của `save_menus`; kiểm tra TD-01, TD-03 đến TD-05, không kiểm tra trùng (để lúc duyệt).
- `reviewer_id = other_member()`, `status = 'sent'`.
- Thêm event `proposal_sent` cho người duyệt, `mail_status = 'pending'`.
- Trả `{"proposal_id","event_id"}`.

### `mark_proposal_seen(p_id uuid) returns void`
Chỉ người duyệt. Đang `sent` → `seen`, thêm event `proposal_seen` (người nhận là người gửi, không mail). Trạng thái khác thì không làm gì.

### `review_proposal(p_id uuid, p_decision text, p_reason text default null, p_resolutions jsonb default '[]') returns jsonb` — DX-01 đến DX-04, DX-06
1. Khoá dòng đề xuất. Không phải người duyệt → `NOT_REVIEWER`. Trạng thái không phải `sent`/`seen` → `PROPOSAL_CLOSED`.
2. `p_decision = 'reject'` → `rejected`, lưu lý do.
3. `p_decision = 'approve'`:
   - `dish` → gọi lõi của `save_dish`, lưu `result_ids`.
   - `menu` → có ngày nhỏ hơn `today` → `DATE_PASSED`. Gọi `_save_menus_core` với `p_resolutions`, `source = 'proposal'`, người tạo là **người gửi đề xuất**. Trả về `conflict` → trả nguyên kết quả đó, không đổi trạng thái. Mọi thực đơn đều bị `keep = 'old'` → coi như từ chối, lý do "Trùng buổi".
   - Thành công → `approved`, lưu `result_ids`.
4. `decided_at = now()`. Thêm event `proposal_approved` hoặc `proposal_rejected` cho người gửi, `mail_status = 'pending'`.
5. Trả `{"status":"approved"|"rejected"|"conflict", "event_id", ...}`.

### `cancel_proposal(p_id uuid) returns void`
Chỉ người gửi (`NOT_OWNER`). Chỉ khi `sent`/`seen` (`PROPOSAL_CLOSED`). Thêm event `proposal_cancelled` cho người duyệt, không mail.

### `shopping_suggestions(p_from date, p_to date) returns jsonb` — F6
Nguyên liệu của các món trong thực đơn `active` trong khoảng ngày. Gộp theo `lower(btrim(tên))` + `unit`; cộng `quantity` khi cả hai có số. Trả `[{name, quantity, unit, dishes:[tên món]}]`.

### `create_shopping_list(p_items jsonb, p_from date default null, p_to date default null) returns jsonb` — DX-05
Ít nhất 1 dòng. Người nhận là người còn lại. Thêm event `shopping_sent`, `mail_status = 'pending'`. Trả `{"list_id","event_id"}`.

### `mark_list_seen(p_list_id uuid) returns void`
Chỉ người nhận, `sent` → `seen`, event `shopping_seen` cho người gửi, không mail.

### `toggle_bought(p_item_id uuid, p_value boolean) returns text`
Chỉ người nhận. Cập nhật dòng. Tick đủ mọi dòng → danh sách thành `bought`, event `shopping_bought` cho người gửi. Bỏ tick khi đang `bought` → về `seen`. Trả trạng thái danh sách.

### `mark_events_read(p_ids uuid[]) returns void`
Đặt `read_at = now()` cho các event có `recipient_id = auth.uid()`.

### `request_resend(p_event_id uuid) returns void`
Chỉ người tạo event (`actor_id`). Đặt `mail_status = 'pending'`, xoá `mail_error`.

### `save_holiday(p_id uuid, p_date date, p_name text, p_source text) returns uuid`, `delete_holiday(p_id uuid) returns void`, `import_holidays(p_rows jsonb) returns int`
CRUD ngày lễ. `import_holidays` nhận `[{date, name}]`, bỏ qua ngày đã có, trả số dòng thêm mới, `source = 'nha_nuoc'`.

### `get_dashboard(p_from date, p_to date) returns jsonb` — F7
Chỉ tính thực đơn `active` trong khoảng ngày. Trả:
- `by_category`: số lần dùng theo category.
- `top`: 10 món dùng nhiều nhất; `bottom`: 10 món `active` ít dùng nhất, kể cả 0 lần.
- `per_user`: với mỗi người, số món đã tạo (`dishes.created_at` trong khoảng) và số đề xuất đã gửi.
- `gacha`: số thẻ theo bậc trong khoảng.

### `export_all() returns jsonb` — F8
Toàn bộ dữ liệu các bảng public (trừ email ở `profiles`), mỗi bảng một mảng, kèm `exported_at`.

## 5. Edge Function `send-mail`

- File `supabase/functions/send-mail/index.ts`, chạy trên Deno.
- Nhận `POST {"event_id": "uuid"}` với header `Authorization: Bearer <JWT người dùng>`.
- Xác thực JWT bằng client thường. Người gọi phải là `actor_id` của event. Sai → 403.
- Dùng service role: đọc event. `mail_status` khác `pending` → trả `{"status":"skipped"}` (chống gửi trùng).
- Lấy email người nhận từ `profiles`, dựng tiêu đề và nội dung theo bảng dưới (HTML đơn giản, màu của app, tiếng Việt), link `APP_URL + '#/...'`.
- `POST` tới `APPS_SCRIPT_URL` với JSON `{"secret": APPS_SCRIPT_SECRET, "to", "subject", "html"}`. Cho phép theo chuyển hướng.
- Thành công (`{"ok":true}`) → `mail_status = 'sent'`. Lỗi → `failed`, lưu `mail_error` (ngắn, không chứa bí mật).
- Trả `{"status":"sent"|"failed"}`.

| Event | Tiêu đề | Link |
| --- | --- | --- |
| `menu_shared` | `[Wishdishes] {tên} vừa lên thực đơn` | `#/lich?tuan=…` |
| `proposal_sent` | `[Wishdishes] {tên} đề xuất {món / thực đơn}` | `#/de-xuat/{id}` |
| `proposal_approved` | `[Wishdishes] Đề xuất của bạn đã được duyệt` | `#/de-xuat/{id}` |
| `proposal_rejected` | `[Wishdishes] Đề xuất của bạn chưa được duyệt` | `#/de-xuat/{id}` |
| `shopping_sent` | `[Wishdishes] Nhà mình cần mua {n} thứ` | `#/can-mua/{id}` |

Frontend gọi `send-mail` ngay sau khi RPC trả về `event_id` có `mail_status = 'pending'`, và khi bấm "Gửi lại" (sau `request_resend`).
