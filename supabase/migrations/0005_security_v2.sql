-- Kiez Quests: Sicherheitsmodell v2
-- * Gerätetoken (256 Bit, nur gehasht gespeichert) statt Crew-Code + Spieler-ID
-- * Akteur immer aus Token, nie aus Client-Parametern
-- * Ratenlimits, Eingabe-Sanitizing, Push-Endpunkt-Allowlist, Konto-Löschung

-- ---------- alte Schnittstellen entfernen ----------
drop function if exists kq_chain_create(text,uuid,uuid,text,jsonb);
drop function if exists kq_create_crew(text,text);
drop function if exists kq_join(text,text,text);
drop function if exists kq_player_update(text,uuid,jsonb);
drop function if exists kq_poke(text,uuid,uuid);
drop function if exists kq_proof(text,uuid);
drop function if exists kq_push_save(text,uuid,jsonb);
drop function if exists kq_quest_act(text,uuid,uuid,text,text,text);
drop function if exists kq_quest_create(text,uuid,jsonb);
drop function if exists kq_redeem(text,uuid,uuid);
drop function if exists kq_redemption_done(text,uuid,uuid);
drop function if exists kq_reward_delete(text,uuid,uuid);
drop function if exists kq_reward_save(text,uuid,uuid,text,integer,text);
drop function if exists kq_state(text);
drop function if exists kq_member(uuid,uuid);

-- ---------- Schema ----------
alter table kq_crews add column if not exists owner_id uuid references kq_players on delete set null,
  add column if not exists chan text not null default encode(extensions.gen_random_bytes(16),'hex');
update kq_crews c set owner_id = (select id from kq_players p where p.crew_id = c.id order by created_at limit 1) where owner_id is null;

create table if not exists kq_devices(
  token_hash bytea primary key,
  player_id uuid not null references kq_players on delete cascade,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now());
create table if not exists kq_links(
  code_hash bytea primary key,
  player_id uuid not null references kq_players on delete cascade,
  expires_at timestamptz not null);
create table if not exists kq_rl(k text primary key, win timestamptz not null, n int not null);
alter table kq_devices enable row level security;
alter table kq_links enable row level security;
alter table kq_rl enable row level security;

create index if not exists kq_players_crew on kq_players(crew_id);
create index if not exists kq_devices_player on kq_devices(player_id);
create index if not exists kq_quests_to on kq_quests(to_id, status);
create index if not exists kq_quests_from on kq_quests(from_id, status);
create index if not exists kq_push_player on kq_push(player_id);
create index if not exists kq_rewards_crew on kq_rewards(crew_id) where active;
create index if not exists kq_red_crew on kq_redemptions(crew_id, created_at desc);
create index if not exists kq_red_buyer on kq_redemptions(buyer_id);
create index if not exists kq_proofs_created on kq_proofs(created_at);

-- Feldgrößen hart begrenzen (zusätzlich zu den Funktionen)
alter table kq_quests drop constraint if exists kq_quests_sizes;
alter table kq_quests add constraint kq_quests_sizes check (length(title) <= 40 and length(coalesce(note,'')) <= 160
  and coalesce(pg_column_size(place),0) <= 1024 and length(coalesce(proof_note,'')) <= 120 and length(coalesce(chain_title,'')) <= 40) not valid;
alter table kq_players drop constraint if exists kq_players_sizes;
alter table kq_players add constraint kq_players_sizes check (length(nick) <= 16 and coalesce(pg_column_size(base),0) <= 256 and coalesce(pg_column_size(loc),0) <= 256) not valid;
alter table kq_push drop constraint if exists kq_push_sizes;
alter table kq_push add constraint kq_push_sizes check (length(endpoint) <= 600 and pg_column_size(sub) <= 2048) not valid;
alter table kq_proofs drop constraint if exists kq_proofs_sizes;
alter table kq_proofs add constraint kq_proofs_sizes check (length(img) <= 400000) not valid;

-- Direktzugriff auf Tabellen für Client-Rollen komplett sperren
revoke all on kq_crews, kq_players, kq_quests, kq_proofs, kq_push, kq_config, kq_rewards, kq_redemptions, kq_devices, kq_links, kq_rl from anon, authenticated;

-- ---------- Hilfsfunktionen (nicht öffentlich) ----------
create or replace function kq_ip() returns text language plpgsql stable security definer set search_path = public, extensions as $$
declare h json; ip text;
begin
  begin h := current_setting('request.headers', true)::json; exception when others then h := null; end;
  ip := coalesce(h->>'cf-connecting-ip', split_part(coalesce(h->>'x-forwarded-for',''), ',', 1), h->>'x-real-ip', 'unknown');
  return encode(digest('kq-ip:' || trim(ip), 'sha256'), 'hex');
end $$;

-- zählt einen Treffer; true = erlaubt. Commit-sicher, weil es nichts wirft.
create or replace function kq_hit(p_key text, p_max int, p_secs int) returns boolean
language plpgsql security definer set search_path = public as $$
declare v int;
begin
  insert into kq_rl(k, win, n) values (p_key, now(), 1)
  on conflict (k) do update set
    n = case when kq_rl.win < now() - make_interval(secs => p_secs) then 1 else kq_rl.n + 1 end,
    win = case when kq_rl.win < now() - make_interval(secs => p_secs) then now() else kq_rl.win end
  returning n into v;
  if random() < 0.01 then delete from kq_rl where win < now() - interval '1 day'; end if;
  return v <= p_max;
end $$;

create or replace function kq_limit(p_key text, p_max int, p_secs int) returns void
language plpgsql security definer set search_path = public as $$
begin if not kq_hit(p_key, p_max, p_secs) then raise exception 'rate_limited'; end if; end $$;

create or replace function kq_me(p_token text) returns kq_players
language plpgsql security definer set search_path = public, extensions as $$
declare p kq_players; d kq_devices;
begin
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' then raise exception 'auth'; end if;
  select * into d from kq_devices where token_hash = digest(p_token, 'sha256');
  if d.player_id is null then raise exception 'auth'; end if;
  select * into p from kq_players where id = d.player_id;
  if d.last_seen < now() - interval '1 hour' then update kq_devices set last_seen = now() where token_hash = d.token_hash; end if;
  return p;
end $$;

create or replace function kq_new_device(p_player uuid) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare tok text := encode(gen_random_bytes(32), 'hex');
begin
  insert into kq_devices(token_hash, player_id) values (digest(tok, 'sha256'), p_player);
  delete from kq_devices where player_id = p_player and token_hash not in (select token_hash from kq_devices where player_id = p_player order by created_at desc limit 5);
  return tok;
end $$;

create or replace function kq_code(n int) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare a text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; b bytea := gen_random_bytes(n); s text := ''; i int;
begin for i in 0..n-1 loop s := s || substr(a, (get_byte(b, i) % 31) + 1, 1); end loop; return s; end $$;

create or replace function kq_norm_code(c text) returns text language sql immutable as $$
  select upper(regexp_replace(coalesce(c,''), '[^A-Za-z0-9]', '', 'g')) $$;

create or replace function kq_clean_nick(t text) returns text language plpgsql immutable as $$
declare v text := left(trim(regexp_replace(coalesce(t,''), '[[:cntrl:]]', '', 'g')), 16);
begin if length(v) = 0 then raise exception 'nick_required'; end if; return v; end $$;

create or replace function kq_clean_text(t text, n int) returns text language sql immutable as $$
  select nullif(left(trim(regexp_replace(coalesce(t,''), '[[:cntrl:]]', ' ', 'g')), n), '') $$;

create or replace function kq_clean_icon(t text) returns text language sql immutable as $$
  select case when t in ('coffee','food','bottle','shirt','box','home','flower','gift','bag','recycle','star','heart') then t else 'star' end $$;

create or replace function kq_clean_lang(t text) returns text language sql immutable as $$
  select case when t in ('de','en') then t else 'de' end $$;

create or replace function kq_clean_point(j jsonb, with_at boolean) returns jsonb
language plpgsql stable as $$
declare la numeric; ln numeric;
begin
  if j is null or jsonb_typeof(j) <> 'object' then return null; end if;
  la := (j->>'lat')::numeric; ln := (j->>'lng')::numeric;
  if la is null or ln is null or la < -90 or la > 90 or ln < -180 or ln > 180 then raise exception 'invalid_location'; end if;
  if with_at then return jsonb_build_object('lat', round(la,5), 'lng', round(ln,5), 'at', (extract(epoch from now())*1000)::bigint); end if;
  return jsonb_build_object('lat', round(la,5), 'lng', round(ln,5));
exception when data_exception then raise exception 'invalid_location';
end $$;

create or replace function kq_clean_place(j jsonb) returns jsonb
language plpgsql stable as $$
declare pt jsonb;
begin
  if j is null or jsonb_typeof(j) <> 'object' then return null; end if;
  pt := kq_clean_point(j, false);
  return pt || jsonb_build_object(
    'name', coalesce(kq_clean_text(j->>'name', 80), '?'),
    'addr', coalesce(kq_clean_text(j->>'addr', 120), ''),
    'kind', left(regexp_replace(lower(coalesce(j->>'kind','')), '[^a-z_]', '', 'g'), 40));
end $$;

-- ---------- Crew & Geräte ----------
create or replace function kq_create_crew(p_nick text, p_color text, p_lang text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_code text; v_crew uuid; v_pid uuid;
begin
  if not kq_hit('create:' || kq_ip(), 10, 3600) then return jsonb_build_object('error','rate_limited'); end if;
  loop v_code := kq_code(12); exit when not exists(select 1 from kq_crews where code = v_code); end loop;
  insert into kq_crews(code) values (v_code) returning id into v_crew;
  insert into kq_players(crew_id, nick, color, lang) values (v_crew, kq_clean_nick(p_nick), kq_clean_color(p_color), kq_clean_lang(p_lang)) returning id into v_pid;
  update kq_crews set owner_id = v_pid where id = v_crew;
  return jsonb_build_object('token', kq_new_device(v_pid), 'player_id', v_pid);
end $$;

create or replace function kq_join(p_code text, p_nick text, p_color text, p_lang text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_crew uuid; v_pid uuid;
begin
  if not kq_hit('join:' || kq_ip(), 20, 3600) then return jsonb_build_object('error','rate_limited'); end if;
  select id into v_crew from kq_crews where code = kq_norm_code(p_code);
  if v_crew is null then return jsonb_build_object('error','crew_not_found'); end if;
  if (select count(*) from kq_players where crew_id = v_crew) >= 8 then return jsonb_build_object('error','crew_full'); end if;
  insert into kq_players(crew_id, nick, color, lang) values (v_crew, kq_clean_nick(p_nick), kq_clean_color(p_color), kq_clean_lang(p_lang)) returning id into v_pid;
  return jsonb_build_object('token', kq_new_device(v_pid), 'player_id', v_pid);
end $$;

-- Übergang: Spieler aus der Zeit vor v2 (ohne Gerät) einmalig übernehmen
create or replace function kq_legacy_claim(p_code text, p_player uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_crew uuid;
begin
  if not kq_hit('legacy:' || kq_ip(), 10, 3600) then return jsonb_build_object('error','rate_limited'); end if;
  select c.id into v_crew from kq_crews c join kq_players p on p.crew_id = c.id
   where c.code = kq_norm_code(p_code) and p.id = p_player and p.created_at < timestamptz '2026-12-09 03:30:00+00'
     and not exists(select 1 from kq_devices d where d.player_id = p.id);
  if v_crew is null then return jsonb_build_object('error','not_allowed'); end if;
  return jsonb_build_object('token', kq_new_device(p_player), 'player_id', p_player);
end $$;

-- Gerät hinzufügen: auf altem Gerät Code erzeugen, auf neuem einlösen
create or replace function kq_link_create(p_token text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare me kq_players := kq_me(p_token); c text;
begin
  perform kq_limit('linkc:' || me.id, 10, 3600);
  delete from kq_links where player_id = me.id or expires_at < now();
  c := kq_code(8);
  insert into kq_links(code_hash, player_id, expires_at) values (digest(c, 'sha256'), me.id, now() + interval '10 minutes');
  return jsonb_build_object('code', c, 'expires_in', 600);
end $$;

create or replace function kq_link_claim(p_code text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare l kq_links;
begin
  if not kq_hit('link:' || kq_ip(), 20, 3600) then return jsonb_build_object('error','rate_limited'); end if;
  delete from kq_links where code_hash = digest(kq_norm_code(p_code), 'sha256') and expires_at > now() returning * into l;
  if l.player_id is null then return jsonb_build_object('error','link_invalid'); end if;
  return jsonb_build_object('token', kq_new_device(l.player_id), 'player_id', l.player_id);
end $$;

create or replace function kq_logout(p_token text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin delete from kq_devices where token_hash = digest(coalesce(p_token,''), 'sha256'); end $$;

create or replace function kq_delete_me(p_token text) returns void
language plpgsql security definer set search_path = public as $$
declare me kq_players := kq_me(p_token); v_crew uuid := me.crew_id;
begin
  delete from kq_quests where from_id = me.id or to_id = me.id;
  delete from kq_players where id = me.id;
  if not exists(select 1 from kq_players where crew_id = v_crew) then delete from kq_crews where id = v_crew;
  else update kq_crews set owner_id = (select id from kq_players where crew_id = v_crew order by created_at limit 1) where id = v_crew and owner_id is null; end if;
end $$;

create or replace function kq_invite_rotate(p_token text) returns text
language plpgsql security definer set search_path = public as $$
declare me kq_players := kq_me(p_token); v text;
begin
  if not exists(select 1 from kq_crews where id = me.crew_id and owner_id = me.id) then raise exception 'action_not_allowed'; end if;
  perform kq_limit('rot:' || me.id, 10, 3600);
  loop v := kq_code(12); exit when not exists(select 1 from kq_crews where code = v); end loop;
  update kq_crews set code = v where id = me.crew_id;
  return v;
end $$;

create or replace function kq_kick(p_token text, p_player uuid) returns void
language plpgsql security definer set search_path = public as $$
declare me kq_players := kq_me(p_token);
begin
  if p_player = me.id or not exists(select 1 from kq_crews where id = me.crew_id and owner_id = me.id)
     or not exists(select 1 from kq_players where id = p_player and crew_id = me.crew_id) then raise exception 'action_not_allowed'; end if;
  delete from kq_quests where from_id = p_player or to_id = p_player;
  delete from kq_players where id = p_player;
end $$;

-- ---------- Lesen ----------
create or replace function kq_state(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me kq_players := kq_me(p_token); c kq_crews;
begin
  perform kq_limit('st:' || me.id, 90, 60);
  select * into c from kq_crews where id = me.crew_id;
  return jsonb_build_object(
    'me', me.id, 'code', c.code, 'chan', c.chan, 'owner', c.owner_id,
    'players', coalesce((select jsonb_agg(jsonb_build_object('id',id,'nick',nick,'color',color,'base',base,'lang',lang,
        'loc', case when share_loc then loc end,'share_loc',share_loc,'created_at',created_at,
        'earned', coalesce((select sum(hearts) from kq_quests q where q.to_id = p.id and q.status='confirmed'),0),
        'spent', coalesce((select sum(cost) from kq_redemptions r where r.buyer_id = p.id),0)) order by created_at)
      from kq_players p where crew_id = me.crew_id), '[]'::jsonb),
    'quests', coalesce((select jsonb_agg(to_jsonb(q) - 'crew_id' order by q.created_at desc)
      from (select * from kq_quests where crew_id = me.crew_id order by created_at desc limit 500) q), '[]'::jsonb),
    'rewards', coalesce((select jsonb_agg(to_jsonb(r) - 'crew_id' order by r.cost) from kq_rewards r where crew_id = me.crew_id and active), '[]'::jsonb),
    'redemptions', coalesce((select jsonb_agg(to_jsonb(x) - 'crew_id' order by x.created_at desc)
      from (select * from kq_redemptions where crew_id = me.crew_id order by created_at desc limit 100) x), '[]'::jsonb),
    'now', now());
end $$;

create or replace function kq_proof(p_token text, p_id uuid) returns text
language plpgsql security definer set search_path = public as $$
declare me kq_players := kq_me(p_token);
begin
  perform kq_limit('pf:' || me.id, 120, 60);
  return (select p.img from kq_proofs p join kq_quests q on q.id = p.quest_id where p.quest_id = p_id and q.crew_id = me.crew_id);
end $$;

-- ---------- Spieler ----------
create or replace function kq_player_update(p_token text, p_patch jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare me kq_players := kq_me(p_token);
begin
  perform kq_limit('pu:' || me.id, 60, 60);
  update kq_players set
    nick = case when p_patch ? 'nick' then kq_clean_nick(p_patch->>'nick') else nick end,
    color = case when p_patch ? 'color' then kq_clean_color(p_patch->>'color') else color end,
    base = case when p_patch ? 'base' then kq_clean_point(p_patch->'base', false) else base end,
    loc = case when p_patch ? 'loc' and share_loc then kq_clean_point(p_patch->'loc', true) else loc end,
    share_loc = case when p_patch ? 'share_loc' then coalesce((p_patch->>'share_loc')::boolean, false) else share_loc end,
    lang = case when p_patch ? 'lang' then kq_clean_lang(p_patch->>'lang') else lang end
  where id = me.id;
  update kq_players set loc = null where id = me.id and not share_loc;
end $$;

create or replace function kq_push_save(p_token text, p_sub jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare me kq_players := kq_me(p_token); e text := coalesce(p_sub->>'endpoint','');
begin
  perform kq_limit('ps:' || me.id, 20, 3600);
  if not (e ~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)/[A-Za-z0-9_:/.=+%-]+$'
          or e ~ '^apns:[0-9a-f]{64,200}$') then raise exception 'sub_invalid'; end if;
  if e like 'https://%' and (p_sub#>>'{keys,p256dh}' is null or p_sub#>>'{keys,auth}' is null) then raise exception 'sub_invalid'; end if;
  insert into kq_push(player_id, endpoint, sub)
  values (me.id, e, case when e like 'apns:%' then jsonb_build_object('endpoint', e, 'type', 'apns')
                         else jsonb_build_object('endpoint', e, 'keys', jsonb_build_object('p256dh', left(p_sub#>>'{keys,p256dh}',200), 'auth', left(p_sub#>>'{keys,auth}',100))) end)
  on conflict (endpoint) do update set player_id = excluded.player_id, sub = excluded.sub, created_at = now();
  delete from kq_push where player_id = me.id and id not in (select id from kq_push where player_id = me.id order by created_at desc limit 5);
end $$;

create or replace function kq_poke(p_token text, p_target uuid) returns void
language plpgsql security definer set search_path = public as $$
declare me kq_players := kq_me(p_token); l text;
begin
  perform kq_limit('poke:' || me.id, 10, 3600);
  select lang into l from kq_players where id = p_target and crew_id = me.crew_id;
  if l is null or p_target = me.id then raise exception 'action_not_allowed'; end if;
  if l = 'en' then perform kq_send_push(p_target, me.nick || ' poked you', 'Check Kiez Quests.', null);
  else perform kq_send_push(p_target, me.nick || ' stupst dich an', 'Schau mal in Kiez Quests.', null); end if;
end $$;

-- ---------- Quests ----------
create or replace function kq_quest_create(p_token text, p_q jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare me kq_players := kq_me(p_token); v_to uuid; v_id uuid; v_title text := kq_clean_text(p_q->>'title', 40); v_dl timestamptz;
begin
  perform kq_limit('qc:' || me.id, 300, 86400);
  begin v_to := (p_q->>'to_id')::uuid; exception when others then raise exception 'action_not_allowed'; end;
  if not exists(select 1 from kq_players where id = v_to and crew_id = me.crew_id) then raise exception 'action_not_allowed'; end if;
  if v_title is null then raise exception 'title_required'; end if;
  begin v_dl := nullif(p_q->>'deadline','')::timestamptz; exception when others then v_dl := null; end;
  if v_dl is not null and (v_dl < now() - interval '1 day' or v_dl > now() + interval '366 days') then v_dl := null; end if;
  insert into kq_quests(crew_id, from_id, to_id, title, note, icon, hearts, urg, deadline, place, repeat)
  values (me.crew_id, me.id, v_to, v_title, kq_clean_text(p_q->>'note',160), kq_clean_icon(p_q->>'icon'),
    greatest(1, least(5, coalesce((p_q->>'hearts')::int,2))), greatest(0, least(3, coalesce((p_q->>'urg')::int,0))),
    v_dl, kq_clean_place(p_q->'place'), case when p_q->>'repeat' in ('daily','weekly') then p_q->>'repeat' end)
  returning id into v_id;
  return v_id;
end $$;

create or replace function kq_chain_create(p_token text, p_to uuid, p_title text, p_steps jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare me kq_players := kq_me(p_token); v_chain uuid := gen_random_uuid(); n int; i int; s jsonb;
begin
  perform kq_limit('qc:' || me.id, 300, 86400);
  if jsonb_typeof(p_steps) <> 'array' then raise exception 'chain_steps'; end if;
  n := jsonb_array_length(p_steps);
  if n < 2 or n > 12 then raise exception 'chain_steps'; end if;
  if not exists(select 1 from kq_players where id = p_to and crew_id = me.crew_id) then raise exception 'action_not_allowed'; end if;
  for i in 0..n-1 loop
    s := p_steps->i;
    if kq_clean_text(s->>'title',40) is null then raise exception 'title_required'; end if;
    insert into kq_quests(crew_id, from_id, to_id, title, note, icon, hearts, place, status, chain_id, step, steps, chain_title)
    values (me.crew_id, me.id, p_to, kq_clean_text(s->>'title',40), kq_clean_text(s->>'note',160), kq_clean_icon(s->>'icon'),
      greatest(1, least(5, coalesce((s->>'hearts')::int,2))), kq_clean_place(s->'place'),
      case when i = 0 then 'open' else 'locked' end, v_chain, i+1, n, kq_clean_text(p_title,40));
  end loop;
  return v_chain;
end $$;

create or replace function kq_quest_act(p_token text, p_id uuid, p_action text, p_note text default null, p_img text default null) returns void
language plpgsql security definer set search_path = public as $$
declare me kq_players := kq_me(p_token); q kq_quests; v_next timestamptz; v_streak int; actor uuid := me.id;
begin
  perform kq_limit('qa:' || me.id, 120, 60);
  select * into q from kq_quests where id = p_id and crew_id = me.crew_id for update;
  if q.id is null then raise exception 'quest_not_found'; end if;
  if p_action = 'accept' and q.to_id = actor and q.status = 'open' then
    update kq_quests set status='accepted', accepted_at=now(), updated_at=now() where id=p_id;
  elsif p_action = 'decline' and q.to_id = actor and q.status = 'open' then
    update kq_quests set status='declined', declined_at=now(), updated_at=now() where id=p_id;
    if q.chain_id is not null then delete from kq_quests where chain_id = q.chain_id and status = 'locked'; end if;
  elsif p_action = 'done' and q.to_id = actor and q.status = 'accepted' then
    if p_img is not null and length(p_img) > 0 then
      if length(p_img) > 400000 or p_img !~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$' then raise exception 'image_invalid'; end if;
      perform kq_limit('img:' || me.crew_id, 100, 86400);
      insert into kq_proofs(quest_id, img) values (p_id, p_img) on conflict (quest_id) do update set img = excluded.img, created_at = now();
    end if;
    update kq_quests set status='done', done_at=now(), proof_note=kq_clean_text(p_note,120),
      has_proof = (p_img is not null and length(p_img) > 0) or has_proof, updated_at=now() where id=p_id;
  elsif p_action = 'confirm' and q.from_id = actor and q.status = 'done' then
    v_streak := case when q.deadline is null or q.done_at <= q.deadline then q.streak + 1 else 1 end;
    update kq_quests set status='confirmed', confirmed_at=now(), updated_at=now(), streak = case when q.repeat is not null then v_streak else streak end where id=p_id;
    if q.repeat is not null then
      v_next := greatest(coalesce(q.deadline, now()), now()) + case when q.repeat='daily' then interval '1 day' else interval '7 days' end;
      insert into kq_quests(crew_id, from_id, to_id, title, note, icon, hearts, urg, deadline, place, repeat, streak)
      values (q.crew_id, q.from_id, q.to_id, q.title, q.note, q.icon, q.hearts, q.urg, v_next, q.place, q.repeat, v_streak);
    end if;
    if q.chain_id is not null and q.step < q.steps then
      update kq_quests set status='open', created_at=now(), updated_at=now() where chain_id = q.chain_id and step = q.step + 1 and status='locked';
    end if;
  elsif p_action = 'redo' and q.from_id = actor and q.status = 'done' then
    update kq_quests set status='accepted', redo=redo+1, updated_at=now() where id=p_id;
  elsif p_action = 'withdraw' and q.from_id = actor and q.status in ('open','accepted') then
    if q.chain_id is not null then delete from kq_quests where chain_id = q.chain_id and crew_id = me.crew_id and status in ('open','accepted','locked');
    else delete from kq_quests where id=p_id; end if;
  elsif p_action = 'stoprepeat' and q.from_id = actor and q.repeat is not null then
    update kq_quests set repeat = null, updated_at=now() where id=p_id;
  elsif p_action = 'remove' and actor in (q.from_id, q.to_id) and q.status in ('confirmed','declined') then
    delete from kq_quests where id=p_id;
  else
    raise exception 'action_not_allowed';
  end if;
end $$;

-- ---------- Shop ----------
create or replace function kq_reward_save(p_token text, p_title text, p_cost int, p_icon text) returns uuid
language plpgsql security definer set search_path = public as $$
declare me kq_players := kq_me(p_token); v_id uuid; v_t text := kq_clean_text(p_title, 40);
begin
  perform kq_limit('rw:' || me.id, 60, 3600);
  if v_t is null then raise exception 'title_required'; end if;
  if (select count(*) from kq_rewards where crew_id = me.crew_id and active) >= 60 then raise exception 'too_many'; end if;
  insert into kq_rewards(crew_id, owner_id, title, cost, icon) values (me.crew_id, me.id, v_t, greatest(1,least(200,coalesce(p_cost,10))), kq_clean_icon(p_icon)) returning id into v_id;
  return v_id;
end $$;

create or replace function kq_reward_delete(p_token text, p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare me kq_players := kq_me(p_token);
begin
  update kq_rewards set active = false where id = p_id and owner_id = me.id and crew_id = me.crew_id;
  if not found then raise exception 'action_not_allowed'; end if;
end $$;

create or replace function kq_redeem(p_token text, p_reward uuid) returns void
language plpgsql security definer set search_path = public as $$
declare me kq_players := kq_me(p_token); r kq_rewards; l text;
begin
  perform kq_limit('rd:' || me.id, 30, 3600);
  perform pg_advisory_xact_lock(hashtext(me.id::text));
  select * into r from kq_rewards where id = p_reward and crew_id = me.crew_id and active;
  if r.id is null or r.owner_id = me.id then raise exception 'action_not_allowed'; end if;
  if kq_balance(me.id) < r.cost then raise exception 'not_enough_hearts'; end if;
  insert into kq_redemptions(crew_id, reward_id, title, cost, buyer_id, owner_id) values (me.crew_id, r.id, r.title, r.cost, me.id, r.owner_id);
  select lang into l from kq_players where id = r.owner_id;
  perform kq_send_push(r.owner_id, me.nick || case when l='en' then ' redeemed a reward' else ' löst eine Belohnung ein' end, r.title || ' · ' || r.cost || case when l='en' then ' hearts' else ' Herzen' end, null);
end $$;

create or replace function kq_redemption_done(p_token text, p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare me kq_players := kq_me(p_token); x kq_redemptions; l text;
begin
  select * into x from kq_redemptions where id = p_id and crew_id = me.crew_id and owner_id = me.id and status = 'pending';
  if x.id is null then raise exception 'action_not_allowed'; end if;
  update kq_redemptions set status = 'done', done_at = now() where id = p_id;
  select lang into l from kq_players where id = x.buyer_id;
  perform kq_send_push(x.buyer_id, case when l='en' then 'Reward delivered' else 'Belohnung eingelöst' end, x.title || ' · ' || me.nick, null);
end $$;

-- ---------- Aufräumen ----------
create or replace function kq_cleanup() returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from kq_proofs where created_at < now() - interval '90 days';
  update kq_quests q set has_proof = false where has_proof and not exists(select 1 from kq_proofs p where p.quest_id = q.id);
  delete from kq_rl where win < now() - interval '1 day';
  delete from kq_links where expires_at < now();
  update kq_players set loc = null where loc is not null and ((loc->>'at')::bigint < (extract(epoch from now() - interval '12 hours')*1000)::bigint);
end $$;

-- ---------- Rechte ----------
do $$ declare f record; begin
  for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'kq\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
  end loop;
end $$;
grant execute on function
  kq_create_crew(text,text,text), kq_join(text,text,text,text), kq_legacy_claim(text,uuid),
  kq_link_create(text), kq_link_claim(text), kq_logout(text), kq_delete_me(text), kq_invite_rotate(text), kq_kick(text,uuid),
  kq_state(text), kq_proof(text,uuid), kq_player_update(text,jsonb), kq_push_save(text,jsonb), kq_poke(text,uuid),
  kq_quest_create(text,jsonb), kq_chain_create(text,uuid,text,jsonb), kq_quest_act(text,uuid,text,text,text),
  kq_reward_save(text,text,integer,text), kq_reward_delete(text,uuid), kq_redeem(text,uuid), kq_redemption_done(text,uuid)
  to anon, authenticated;
