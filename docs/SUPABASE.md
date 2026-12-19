# Pixrun çevrimiçi (Supabase)

Proje: `https://xgcowqkxdzjkbgaioval.supabase.co`. Oyunun içinde yalnız **yayınlanabilir** anahtar (`sb_publishable_...`) durur; o herkese açık olacak şekilde tasarlanmıştır. **Gizli anahtar (`sb_secret_...`) asla oyuna, depoya ya da sohbete konmaz.**

Panelde yapılanlar:

1. Authentication → Sign In / Providers → **Allow anonymous sign-ins** açık (her oyuncu e-postasız bir hesap alır).
2. SQL Editor'de aşağıdaki iki blok çalıştırıldı (yeni bir projede ikisi birden, bir kez). V24 ile üçüncü blok (patron süreleri) eklendi.
3. Realtime varsayılan ayarında: canlı yarış yalnız yayın (broadcast) kanalları kullanır, tablo istemez.

```sql
-- tablolar, kurallar, görünümler
create table if not exists public.profiles (
  id uuid primary key default auth.uid() references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 16),
  hero text,
  stats jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
create table if not exists public.runs (
  id bigserial primary key,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  mode text not null default 'run' check (mode in ('run', 'race', 'story')),
  dist int not null check (dist between 0 and 1000000),
  score int not null check (score between 0 and 100000000),
  hero text,
  seed bigint,
  created_at timestamptz not null default now()
);
create index if not exists runs_user on public.runs (user_id);
create index if not exists runs_time on public.runs (created_at);

alter table public.profiles enable row level security;
alter table public.runs enable row level security;
create policy "herkes profilleri okur" on public.profiles for select using (true);
create policy "kendi profilini kurar" on public.profiles for insert with check (id = auth.uid());
create policy "kendi profilini gunceller" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "herkes kosulari okur" on public.runs for select using (true);
create policy "kendi kosusunu yazar" on public.runs for insert with check (user_id = auth.uid());

create or replace view public.lb_all with (security_invoker = on) as
  select r.user_id, p.name, p.hero, max(r.dist) as best, max(r.score) as best_score, count(*) as runs
  from public.runs r join public.profiles p on p.id = r.user_id
  where r.mode = 'run' group by r.user_id, p.name, p.hero;

create or replace view public.lb_week with (security_invoker = on) as
  select r.user_id, p.name, p.hero, max(r.dist) as best, max(r.score) as best_score
  from public.runs r join public.profiles p on p.id = r.user_id
  where r.mode = 'run' and r.created_at >= date_trunc('week', now() at time zone 'Europe/Istanbul') at time zone 'Europe/Istanbul'
  group by r.user_id, p.name, p.hero;

create or replace view public.trophies with (security_invoker = on) as
  with w as (
    select user_id, date_trunc('week', created_at at time zone 'Europe/Istanbul') as wk, max(dist) as best
    from public.runs where mode = 'run' group by user_id, wk
  ), r as (
    select *, rank() over (partition by wk order by best desc) as rk from w
    where wk < date_trunc('week', now() at time zone 'Europe/Istanbul')
  )
  select user_id,
    count(*) filter (where rk = 1) as gold,
    count(*) filter (where rk = 2) as silver,
    count(*) filter (where rk = 3) as bronze
  from r where rk <= 3 group by user_id;

-- izinler (bu projede yeni tablolar Data API'ye kendiliğinden açılmıyor)
grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.runs, public.lb_all, public.lb_week, public.trophies to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant insert on public.runs to authenticated;
grant usage, select on sequence public.runs_id_seq to authenticated;
```

## V24: Patron Meydanı süreleri (üçüncü blok)

PATRON MEYDANI'ndaki temiz zaferlerin süreleri (`boss_times`) ve oyuncu başına en iyi süre (`lb_boss`). Tablo yokken oyun süreleri kuyrukta tutar (`SAVE.net.bq`), sayfada "SUNUCUDA PATRON TABLOSU HENÜZ YOK" yazar; blok çalışınca kuyruk gönderilir.

```sql
create table if not exists public.boss_times (
  id bigserial primary key,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  boss text not null check (boss in ('tg','evren','albasti','karakus','yelbegen','atesdevi','elci','buzcan','kumcin','golge','kokboz','rush')),
  diff smallint not null default 0 check (diff between 0 and 2),
  ms int not null check (ms between 3000 and 7200000),
  hero text,
  created_at timestamptz not null default now()
);
create index if not exists boss_times_q on public.boss_times (boss, diff, ms);
alter table public.boss_times enable row level security;
create policy "herkes patron surelerini okur" on public.boss_times for select using (true);
create policy "kendi patron suresini yazar" on public.boss_times for insert with check (user_id = auth.uid());
create or replace view public.lb_boss with (security_invoker = on) as
  select b.boss, b.diff, b.user_id, p.name, p.hero, min(b.ms) as ms, count(*) as wins
  from public.boss_times b join public.profiles p on p.id = b.user_id
  group by b.boss, b.diff, b.user_id, p.name, p.hero;
grant select on public.boss_times, public.lb_boss to anon, authenticated;
grant insert on public.boss_times to authenticated;
grant usage, select on sequence public.boss_times_id_seq to authenticated;
```

## V26: Haftalık yol (dördüncü blok)

HAFTALIK YOL koşuları (`weekly_runs`) ve oyuncu başına haftanın en iyisi (`lb_week`). Tablo yokken oyun koşuları kuyrukta tutar (`SAVE.net.wq`), sayfada tablo yerine "ÇEVRİMDIŞI" yazar; blok çalışınca kuyruk gönderilir.

```sql
create table if not exists public.weekly_runs (
  id bigserial primary key,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  week int not null check (week between 20200101 and 21001231),
  dist int not null check (dist between 0 and 10000000),
  score bigint not null default 0 check (score >= 0),
  hero text,
  created_at timestamptz not null default now()
);
create index if not exists weekly_runs_q on public.weekly_runs (week, dist desc);
alter table public.weekly_runs enable row level security;
create policy "herkes haftalik kosulari okur" on public.weekly_runs for select using (true);
create policy "kendi haftalik kosusunu yazar" on public.weekly_runs for insert with check (user_id = auth.uid());
create or replace view public.lb_week with (security_invoker = on) as
  select w.week, w.user_id, p.name, p.hero, max(w.dist) as dist, count(*) as tries
  from public.weekly_runs w join public.profiles p on p.id = w.user_id
  group by w.week, w.user_id, p.name, p.hero;
grant select on public.weekly_runs, public.lb_week to anon, authenticated;
grant insert on public.weekly_runs to authenticated;
grant usage, select on sequence public.weekly_runs_id_seq to authenticated;
```

Notlar:

- Skoru oyunun kendisi gönderir; hile korumalı değildir (arkadaşlar arası için yeterli). Oyun, hile menüsünün koşuyu etkileyen bir seçeneği açıkken ya da test canlanması kullanılmışsa koşuyu göndermez.
- claude.ai'deki artifact önizlemesi dış sunuculara bağlanamaz; çevrimiçi kısımlar orada "ÇEVRİMİÇİ: UYGULAMADA VE SİTEDE" yazar. Uygulamada (APK), GitHub Pages sitesinde ve iPhone ana ekran sürümünde çalışır.
- Testler (`127.0.0.1`) sunucuya bağlanmaz; `?net=1` ile açılırsa bağlanır (`v23atest.js`, `v23btest.js` gerçek sunucuyu kullanır: her çalıştırma bir anonim hesap ve skor tablolarına girmeyen bir `story` koşusu bırakır).
