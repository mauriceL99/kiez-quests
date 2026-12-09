-- Kiez Quests: Korrekturen aus dem unabhängigen Code-Guardian-Review (09.12.2026)
-- H1 Speicher-DoS: Bild max. 160 KB, max. 20 MB Fotos pro Crew, 60 Fotos/Tag, Crew-Erstellung 5/h + 15/Tag pro IP, IPv6 als /64
-- M3 Guthaben nie negativ: Herzen-Ledger statt Berechnung aus löschbaren Quests; Archiv „löschen“ blendet nur aus
-- M4 Legacy-Übernahme läuft am 16.12.2026 aus
-- M5 Ratenlimit ohne Full-Scan im Hotpath, Index auf kq_rl.win
-- N  nur Cloudflare-IP (nicht fälschbar), FK-Indizes, search_path fixiert, pg_net für Clients gesperrt, alte Geräte nach 180 Tagen weg

create table if not exists kq_ledger(
  id bigserial primary key,
  player_id uuid not null references kq_players on delete cascade,
  delta int not null,
  quest_id uuid, redemption_id uuid,
  created_at timestamptz not null default now());
alter table kq_ledger enable row level security;
revoke all on kq_ledger from anon, authenticated;
create index if not exists kq_ledger_player on kq_ledger(player_id);
create index if not exists kq_ledger_quest on kq_ledger(quest_id);
insert into kq_ledger(player_id, delta, quest_id)
  select to_id, hearts, id from kq_quests q where status='confirmed' and from_id <> to_id
  and not exists(select 1 from kq_ledger l where l.quest_id = q.id);
insert into kq_ledger(player_id, delta, redemption_id)
  select buyer_id, -cost, id from kq_redemptions r where not exists(select 1 from kq_ledger l where l.redemption_id = r.id);

create or replace function kq_balance(p_player uuid) returns int
language sql stable security definer set search_path = public as $$
  select coalesce(sum(delta),0)::int from kq_ledger where player_id = p_player $$;

alter table kq_quests add column if not exists hidden_by uuid[] not null default '{}';
alter table kq_proofs drop constraint if exists kq_proofs_sizes;
alter table kq_proofs add constraint kq_proofs_sizes check (length(img) <= 400000) not valid;

create index if not exists kq_rl_win on kq_rl(win);
create index if not exists kq_crews_owner on kq_crews(owner_id);
create index if not exists kq_rewards_owner on kq_rewards(owner_id);
create index if not exists kq_red_owner on kq_redemptions(owner_id);
create index if not exists kq_red_reward on kq_redemptions(reward_id);
create index if not exists kq_links_player on kq_links(player_id);

create or replace function kq_hit(p_key text, p_max int, p_secs int) returns boolean
language plpgsql security definer set search_path = public as $$
declare v int;
begin
  insert into kq_rl(k, win, n) values (p_key, now(), 1)
  on conflict (k) do update set
    n = case when kq_rl.win < now() - make_interval(secs => p_secs) then 1 else kq_rl.n + 1 end,
    win = case when kq_rl.win < now() - make_interval(secs => p_secs) then now() else kq_rl.win end
  returning n into v;
  return v <= p_max;
end $$;

create or replace function kq_ip() returns text language plpgsql stable security definer set search_path = public, extensions as $$
declare h json; ip text;
begin
  begin h := current_setting('request.headers', true)::json; exception when others then h := null; end;
  ip := trim(coalesce(h->>'cf-connecting-ip', 'unknown'));
  if position(':' in ip) > 0 then ip := array_to_string((string_to_array(ip, ':'))[1:4], ':') || '::/64'; end if;
  return encode(digest('kq-ip:' || ip, 'sha256'), 'hex');
end $$;

alter function kq_clean_point(jsonb, boolean) set search_path = public;
alter function kq_clean_place(jsonb) set search_path = public;
alter function kq_clean_text(text, int) set search_path = public;
alter function kq_clean_nick(text) set search_path = public;
alter function kq_clean_icon(text) set search_path = public;
alter function kq_clean_lang(text) set search_path = public;
alter function kq_clean_color(text) set search_path = public;
alter function kq_norm_code(text) set search_path = public;

create or replace function kq_legacy_claim(p_code text, p_player uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_crew uuid;
begin
  if now() > timestamptz '2026-12-16 00:00:00+00' then return jsonb_build_object('error','not_allowed'); end if;
  if not kq_hit('legacy:' || kq_ip(), 5, 3600) then return jsonb_build_object('error','rate_limited'); end if;
  select c.id into v_crew from kq_crews c join kq_players p on p.crew_id = c.id
   where c.code = kq_norm_code(p_code) and p.id = p_player and p.created_at < timestamptz '2026-12-09 03:30:00+00'
     and not exists(select 1 from kq_devices d where d.player_id = p.id);
  if v_crew is null then return jsonb_build_object('error','not_allowed'); end if;
  return jsonb_build_object('token', kq_new_device(p_player), 'player_id', p_player);
end $$;

create or replace function kq_create_crew(p_nick text, p_color text, p_lang text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_code text; v_crew uuid; v_pid uuid;
begin
  if not kq_hit('create:' || kq_ip(), 5, 3600) then return jsonb_build_object('error','rate_limited'); end if;
  if not kq_hit('create-day:' || kq_ip(), 15, 86400) then return jsonb_build_object('error','rate_limited'); end if;
  loop v_code := kq_code(12); exit when not exists(select 1 from kq_crews where code = v_code); end loop;
  insert into kq_crews(code) values (v_code) returning id into v_crew;
  insert into kq_players(crew_id, nick, color, lang) values (v_crew, kq_clean_nick(p_nick), kq_clean_color(p_color), kq_clean_lang(p_lang)) returning id into v_pid;
  update kq_crews set owner_id = v_pid where id = v_crew;
  return jsonb_build_object('token', kq_new_device(v_pid), 'player_id', v_pid);
end $$;

create or replace function kq_cleanup() returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from kq_proofs where created_at < now() - interval '90 days';
  update kq_quests q set has_proof = false where has_proof and not exists(select 1 from kq_proofs p where p.quest_id = q.id);
  delete from kq_rl where win < now() - interval '1 day';
  delete from kq_links where expires_at < now();
  delete from kq_devices where last_seen < now() - interval '180 days';
  update kq_players set loc = null where loc is not null and ((loc->>'at')::bigint < (extract(epoch from now() - interval '12 hours')*1000)::bigint);
end $$;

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
        'earned', coalesce((select sum(delta) from kq_ledger l where l.player_id = p.id and l.delta > 0),0),
        'spent', coalesce((select -sum(delta) from kq_ledger l where l.player_id = p.id and l.delta < 0),0)) order by created_at)
      from kq_players p where crew_id = me.crew_id), '[]'::jsonb),
    'quests', coalesce((select jsonb_agg(to_jsonb(q) - 'crew_id' order by q.created_at desc)
      from (select * from kq_quests where crew_id = me.crew_id and not (me.id = any(hidden_by)) order by created_at desc limit 500) q), '[]'::jsonb),
    'rewards', coalesce((select jsonb_agg(to_jsonb(r) - 'crew_id' order by r.cost) from kq_rewards r where crew_id = me.crew_id and active), '[]'::jsonb),
    'redemptions', coalesce((select jsonb_agg(to_jsonb(x) - 'crew_id' order by x.created_at desc)
      from (select * from kq_redemptions where crew_id = me.crew_id order by created_at desc limit 100) x), '[]'::jsonb),
    'now', now());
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
      if length(p_img) > 160000 or p_img !~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$' then raise exception 'image_invalid'; end if;
      perform kq_limit('img:' || me.crew_id, 60, 86400);
      if (select coalesce(sum(length(p.img)),0) from kq_proofs p join kq_quests x on x.id = p.quest_id where x.crew_id = me.crew_id) > 20000000 then raise exception 'storage_full'; end if;
      insert into kq_proofs(quest_id, img) values (p_id, p_img) on conflict (quest_id) do update set img = excluded.img, created_at = now();
    end if;
    update kq_quests set status='done', done_at=now(), proof_note=kq_clean_text(p_note,120),
      has_proof = (p_img is not null and length(p_img) > 0) or has_proof, updated_at=now() where id=p_id;
  elsif p_action = 'confirm' and q.from_id = actor and q.status = 'done' then
    v_streak := case when q.deadline is null or q.done_at <= q.deadline then q.streak + 1 else 1 end;
    update kq_quests set status='confirmed', confirmed_at=now(), updated_at=now(), streak = case when q.repeat is not null then v_streak else streak end where id=p_id;
    if q.from_id <> q.to_id then insert into kq_ledger(player_id, delta, quest_id) values (q.to_id, q.hearts, q.id); end if;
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
    update kq_quests set hidden_by = array_append(array_remove(hidden_by, actor), actor) where id=p_id;
    delete from kq_proofs where quest_id = p_id and (select cardinality(hidden_by) from kq_quests where id = p_id) >= 2;
  else
    raise exception 'action_not_allowed';
  end if;
end $$;

create or replace function kq_redeem(p_token text, p_reward uuid) returns void
language plpgsql security definer set search_path = public as $$
declare me kq_players := kq_me(p_token); r kq_rewards; l text; v_rid uuid;
begin
  perform kq_limit('rd:' || me.id, 30, 3600);
  perform pg_advisory_xact_lock(hashtext(me.id::text));
  select * into r from kq_rewards where id = p_reward and crew_id = me.crew_id and active;
  if r.id is null or r.owner_id = me.id then raise exception 'action_not_allowed'; end if;
  if kq_balance(me.id) < r.cost then raise exception 'not_enough_hearts'; end if;
  insert into kq_redemptions(crew_id, reward_id, title, cost, buyer_id, owner_id) values (me.crew_id, r.id, r.title, r.cost, me.id, r.owner_id) returning id into v_rid;
  insert into kq_ledger(player_id, delta, redemption_id) values (me.id, -r.cost, v_rid);
  select lang into l from kq_players where id = r.owner_id;
  perform kq_send_push(r.owner_id, me.nick || case when l='en' then ' redeemed a reward' else ' löst eine Belohnung ein' end, r.title || ' · ' || r.cost || case when l='en' then ' hearts' else ' Herzen' end, null);
end $$;

revoke usage on schema net from anon, authenticated;
revoke all on all tables in schema net from anon, authenticated;
revoke execute on all functions in schema net from anon, authenticated;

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
