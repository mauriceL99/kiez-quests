create extension if not exists pgcrypto;
create extension if not exists pg_net;

create table if not exists kq_crews(
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  created_at timestamptz not null default now());
create table if not exists kq_players(
  id uuid primary key default gen_random_uuid(),
  crew_id uuid not null references kq_crews on delete cascade,
  nick text not null,
  color text,
  base jsonb,
  loc jsonb,
  share_loc boolean not null default false,
  created_at timestamptz not null default now());
create table if not exists kq_quests(
  id uuid primary key default gen_random_uuid(),
  crew_id uuid not null references kq_crews on delete cascade,
  from_id uuid not null references kq_players on delete cascade,
  to_id uuid not null references kq_players on delete cascade,
  title text not null,
  note text,
  icon text,
  hearts int not null default 2,
  urg int not null default 0,
  deadline timestamptz,
  place jsonb,
  status text not null default 'open' check (status in ('open','accepted','done','confirmed','declined')),
  redo int not null default 0,
  proof_note text,
  has_proof boolean not null default false,
  created_at timestamptz not null default now(),
  accepted_at timestamptz, done_at timestamptz, confirmed_at timestamptz, declined_at timestamptz,
  updated_at timestamptz not null default now());
create index if not exists kq_quests_crew on kq_quests(crew_id, created_at desc);
create table if not exists kq_proofs(
  quest_id uuid primary key references kq_quests on delete cascade,
  img text not null,
  created_at timestamptz not null default now());
create table if not exists kq_push(
  id bigserial primary key,
  player_id uuid not null references kq_players on delete cascade,
  endpoint text unique not null,
  sub jsonb not null,
  created_at timestamptz not null default now());
create table if not exists kq_config(key text primary key, value text not null);

alter table kq_crews enable row level security;
alter table kq_players enable row level security;
alter table kq_quests enable row level security;
alter table kq_proofs enable row level security;
alter table kq_push enable row level security;
alter table kq_config enable row level security;

-- ---------- helpers ----------
create or replace function kq_crew(p_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v uuid;
begin
  select id into v from kq_crews where code = upper(regexp_replace(coalesce(p_code,''), '[^A-Za-z0-9]', '', 'g'));
  if v is null then raise exception 'crew_not_found'; end if;
  return v;
end $$;

create or replace function kq_member(p_crew uuid, p_player uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists(select 1 from kq_players where id = p_player and crew_id = p_crew) then
    raise exception 'player_not_found';
  end if;
end $$;

create or replace function kq_clean_color(c text) returns text language sql immutable as $$
  select case when c ~ '^#[0-9a-fA-F]{6}$' then c else '#f5a3c7' end $$;

-- ---------- public RPCs ----------
create or replace function kq_create_crew(p_nick text, p_color text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_code text; v_crew uuid; v_pid uuid; alphabet text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; b bytea; i int;
begin
  if length(trim(coalesce(p_nick,''))) = 0 then raise exception 'nick_required'; end if;
  loop
    b := gen_random_bytes(12); v_code := '';
    for i in 0..11 loop v_code := v_code || substr(alphabet, (get_byte(b, i) % 31) + 1, 1); end loop;
    exit when not exists(select 1 from kq_crews where code = v_code);
  end loop;
  insert into kq_crews(code) values (v_code) returning id into v_crew;
  insert into kq_players(crew_id, nick, color) values (v_crew, left(trim(p_nick),16), kq_clean_color(p_color)) returning id into v_pid;
  return jsonb_build_object('code', v_code, 'player_id', v_pid);
end $$;

create or replace function kq_join(p_code text, p_nick text, p_color text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_crew uuid := kq_crew(p_code); v_pid uuid;
begin
  if length(trim(coalesce(p_nick,''))) = 0 then raise exception 'nick_required'; end if;
  if (select count(*) from kq_players where crew_id = v_crew) >= 8 then raise exception 'crew_full'; end if;
  insert into kq_players(crew_id, nick, color) values (v_crew, left(trim(p_nick),16), kq_clean_color(p_color)) returning id into v_pid;
  return jsonb_build_object('player_id', v_pid);
end $$;

create or replace function kq_state(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_crew uuid := kq_crew(p_code);
begin
  return jsonb_build_object(
    'players', coalesce((select jsonb_agg(jsonb_build_object('id',id,'nick',nick,'color',color,'base',base,
        'loc', case when share_loc then loc end,'share_loc',share_loc,'created_at',created_at) order by created_at)
      from kq_players where crew_id = v_crew), '[]'::jsonb),
    'quests', coalesce((select jsonb_agg(to_jsonb(q) - 'crew_id' order by q.created_at desc)
      from (select * from kq_quests where crew_id = v_crew order by created_at desc limit 400) q), '[]'::jsonb),
    'now', now());
end $$;

create or replace function kq_player_update(p_code text, p_player uuid, p_patch jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare v_crew uuid := kq_crew(p_code);
begin
  perform kq_member(v_crew, p_player);
  update kq_players set
    nick = case when p_patch ? 'nick' and length(trim(p_patch->>'nick'))>0 then left(trim(p_patch->>'nick'),16) else nick end,
    color = case when p_patch ? 'color' then kq_clean_color(p_patch->>'color') else color end,
    base = case when p_patch ? 'base' then p_patch->'base' else base end,
    loc = case when p_patch ? 'loc' then p_patch->'loc' else loc end,
    share_loc = case when p_patch ? 'share_loc' then (p_patch->>'share_loc')::boolean else share_loc end
  where id = p_player;
  if p_patch ? 'share_loc' and not (p_patch->>'share_loc')::boolean then
    update kq_players set loc = null where id = p_player;
  end if;
end $$;

create or replace function kq_quest_create(p_code text, p_from uuid, p_q jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_crew uuid := kq_crew(p_code); v_to uuid := (p_q->>'to_id')::uuid; v_id uuid;
begin
  perform kq_member(v_crew, p_from);
  perform kq_member(v_crew, v_to);
  if length(trim(coalesce(p_q->>'title',''))) = 0 then raise exception 'title_required'; end if;
  insert into kq_quests(crew_id, from_id, to_id, title, note, icon, hearts, urg, deadline, place)
  values (v_crew, p_from, v_to, left(trim(p_q->>'title'),40), left(p_q->>'note',160), left(p_q->>'icon',16),
    greatest(1, least(5, coalesce((p_q->>'hearts')::int,2)))), greatest(0, least(3, coalesce((p_q->>'urg')::int,0))),
    nullif(p_q->>'deadline','')::timestamptz, case when jsonb_typeof(p_q->'place')='object' then p_q->'place' end)
  returning id into v_id;
  return v_id;
end $$;

create or replace function kq_quest_act(p_code text, p_actor uuid, p_id uuid, p_action text, p_note text default null, p_img text default null) returns void
language plpgsql security definer set search_path = public as $$
declare v_crew uuid := kq_crew(p_code); q kq_quests;
begin
  perform kq_member(v_crew, p_actor);
  select * into q from kq_quests where id = p_id and crew_id = v_crew for update;
  if q.id is null then raise exception 'quest_not_found'; end if;
  if p_action = 'accept' and q.to_id = p_actor and q.status = 'open' then
    update kq_quests set status='accepted', accepted_at=now(), updated_at=now() where id=p_id;
  elsif p_action = 'decline' and q.to_id = p_actor and q.status = 'open' then
    update kq_quests set status='declined', declined_at=now(), updated_at=now() where id=p_id;
  elsif p_action = 'done' and q.to_id = p_actor and q.status = 'accepted' then
    if p_img is not null and length(p_img) > 0 then
      if length(p_img) > 400000 or p_img not like 'data:image/%' then raise exception 'image_invalid'; end if;
      insert into kq_proofs(quest_id, img) values (p_id, p_img) on conflict (quest_id) do update set img = excluded.img, created_at = now();
    end if;
    update kq_quests set status='done', done_at=now(), proof_note=left(p_note,120),
      has_proof = (p_img is not null and length(p_img) > 0) or has_proof, updated_at=now() where id=p_id;
  elsif p_action = 'confirm' and q.from_id = p_actor and q.status = 'done' then
    update kq_quests set status='confirmed', confirmed_at=now(), updated_at=now() where id=p_id;
  elsif p_action = 'redo' and q.from_id = p_actor and q.status = 'done' then
    update kq_quests set status='accepted', redo=redo+1, updated_at=now() where id=p_id;
  elsif p_action = 'withdraw' and q.from_id = p_actor and q.status in ('open','accepted') then
    delete from kq_quests where id=p_id;
  elsif p_action = 'remove' and p_actor in (q.from_id, q.to_id) and q.status in ('confirmed','declined') then
    delete from kq_quests where id=p_id;
  else
    raise exception 'action_not_allowed';
  end if;
end $$;

create or replace function kq_proof(p_code text, p_id uuid) returns text
language plpgsql security definer set search_path = public as $$
declare v_crew uuid := kq_crew(p_code);
begin
  return (select p.img from kq_proofs p join kq_quests q on q.id = p.quest_id where p.quest_id = p_id and q.crew_id = v_crew);
end $$;

create or replace function kq_push_save(p_code text, p_player uuid, p_sub jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare v_crew uuid := kq_crew(p_code);
begin
  perform kq_member(v_crew, p_player);
  if coalesce(p_sub->>'endpoint','') not like 'https://%' then raise exception 'sub_invalid'; end if;
  insert into kq_push(player_id, endpoint, sub) values (p_player, p_sub->>'endpoint', p_sub)
  on conflict (endpoint) do update set player_id = excluded.player_id, sub = excluded.sub, created_at = now();
end $$;

create or replace function kq_poke(p_code text, p_actor uuid, p_target uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v_crew uuid := kq_crew(p_code);
begin
  perform kq_member(v_crew, p_actor); perform kq_member(v_crew, p_target);
  perform kq_send_push(p_target, (select nick from kq_players where id=p_actor) || ' stupst dich an', 'Schau mal in Kiez Quests.', null);
end $$;

-- ---------- push ----------
create or replace function kq_send_push(p_player uuid, p_title text, p_body text, p_quest uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v_url text := (select value from kq_config where key='push_url'); v_hook text := (select value from kq_config where key='hook');
begin
  if v_url is null or not exists(select 1 from kq_push where player_id = p_player) then return; end if;
  perform net.http_post(url := v_url,
    body := jsonb_build_object('player', p_player, 'title', p_title, 'body', p_body, 'quest', p_quest),
    headers := jsonb_build_object('Content-Type','application/json','x-kq-hook', v_hook));
end $$;

create or replace function kq_quest_notify() returns trigger
language plpgsql security definer set search_path = public as $$
declare f text; t text;
begin
  if new.from_id = new.to_id then return new; end if;
  select nick into f from kq_players where id = new.from_id;
  select nick into t from kq_players where id = new.to_id;
  if tg_op = 'INSERT' then
    perform kq_send_push(new.to_id, 'Neue Quest von ' || f, upper(new.title) || coalesce(' · ' || nullif(new.note,''), ''), new.id);
  elsif new.status is distinct from old.status then
    if new.status = 'accepted' and old.status = 'open' then perform kq_send_push(new.from_id, t || ' ist unterwegs', 'Quest angenommen: ' || new.title, new.id);
    elsif new.status = 'declined' then perform kq_send_push(new.from_id, t || ' hat abgelehnt', new.title, new.id);
    elsif new.status = 'done' then perform kq_send_push(new.from_id, 'Beweis eingereicht', new.title || ' · jetzt prüfen', new.id);
    elsif new.status = 'confirmed' then perform kq_send_push(new.to_id, 'Mission erfüllt', '+' || new.hearts || ' Herzen für ' || new.title, new.id);
    elsif new.status = 'accepted' and old.status = 'done' then perform kq_send_push(new.to_id, 'Nachbessern', f || ' will noch was bei: ' || new.title, new.id);
    end if;
  end if;
  return new;
end $$;

drop trigger if exists kq_quest_notify on kq_quests;
create trigger kq_quest_notify after insert or update on kq_quests for each row execute function kq_quest_notify();

-- ---------- grants ----------
revoke all on function kq_crew(text), kq_member(uuid,uuid), kq_send_push(uuid,text,text,uuid), kq_quest_notify() from public, anon, authenticated;
grant execute on function kq_create_crew(text,text), kq_join(text,text,text), kq_state(text), kq_player_update(text,uuid,jsonb),
  kq_quest_create(text,uuid,jsonb), kq_quest_act(text,uuid,uuid,text,text,text), kq_proof(text,uuid), kq_push_save(text,uuid,jsonb), kq_poke(text,uuid,uuid)
  to anon, authenticated;
