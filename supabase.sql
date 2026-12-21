-- قاعدة بيانات موقع عبدالله الشريف للفيزياء
-- انسخ الملف كاملاً في Supabase > SQL Editor ثم اضغط Run. يُشغَّل مرة واحدة.

create table admins (user_id uuid primary key references auth.users(id) on delete cascade, role text not null check (role in ('owner','teacher')));
create table students (id uuid primary key default gen_random_uuid(), name text not null check (char_length(name) between 5 and 60), phone text not null unique check (phone ~ '^05[0-9]{8}$'), created_at timestamptz not null default now());
create table sessions (token uuid primary key default gen_random_uuid(), student uuid not null references students(id) on delete cascade, created_at timestamptz not null default now());
create table posts (id uuid primary key default gen_random_uuid(), kind text not null check (kind in ('news','experiment')), title text not null, body text not null default '', url text not null default '', lesson text not null default '', created_at timestamptz not null default now());
create table videos (id uuid primary key default gen_random_uuid(), lesson text not null, title text not null, url text not null check (url ~ '^https://'), created_at timestamptz not null default now());
create table polls (id uuid primary key default gen_random_uuid(), question text not null, options jsonb not null check (jsonb_typeof(options)='array'), open boolean not null default true, created_at timestamptz not null default now());
create table votes (poll uuid not null references polls(id) on delete cascade, student uuid not null references students(id) on delete cascade, choice int not null, primary key (poll,student));
create table tests (id uuid primary key default gen_random_uuid(), title text not null, chapter int not null default 0, minutes int not null default 20 check (minutes between 1 and 180), questions jsonb not null default '[]' check (jsonb_typeof(questions)='array'), published boolean not null default false, created_at timestamptz not null default now());
create table attempts (id uuid primary key default gen_random_uuid(), test uuid not null references tests(id) on delete cascade, student uuid not null references students(id) on delete cascade, started_at timestamptz not null default now(), submitted_at timestamptz, answers jsonb, score int, total int, late boolean not null default false, unique (test,student));
create table practice (id uuid primary key default gen_random_uuid(), student uuid not null references students(id) on delete cascade, kind text not null check (char_length(kind)<=40), score int not null, total int not null, created_at timestamptz not null default now());
create table settings (key text primary key, value jsonb not null);
insert into settings values ('bank','{"ok":[],"hide":[]}');

create function is_admin() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from admins where user_id=auth.uid()) $$;
create function is_owner() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from admins where user_id=auth.uid() and role='owner') $$;

alter table admins enable row level security;   alter table students enable row level security;
alter table sessions enable row level security; alter table posts enable row level security;
alter table videos enable row level security;   alter table polls enable row level security;
alter table votes enable row level security;    alter table tests enable row level security;
alter table attempts enable row level security; alter table practice enable row level security;
alter table settings enable row level security;

create policy a on admins   for select to authenticated using (user_id=auth.uid());
create policy r on posts    for select using (true);
create policy r on videos   for select using (true);
create policy r on polls    for select using (true);
create policy r on settings for select using (true);
create policy w on posts    for all to authenticated using (is_admin()) with check (is_admin());
create policy w on polls    for all to authenticated using (is_admin()) with check (is_admin());
create policy w on tests    for all to authenticated using (is_admin()) with check (is_admin());
create policy w on settings for update to authenticated using (is_admin()) with check (is_admin());
create policy w on videos   for all to authenticated using (is_owner()) with check (is_owner());
create policy r on students for select to authenticated using (is_admin());
create policy d on students for delete to authenticated using (is_admin());
create policy r on votes    for select to authenticated using (is_admin());
create policy r on attempts for select to authenticated using (is_admin());
create policy d on attempts for delete to authenticated using (is_admin());
create policy r on practice for select to authenticated using (is_admin());

grant usage on schema public to anon, authenticated;
grant select on posts, videos, polls, settings to anon, authenticated;
grant insert, update, delete on posts, videos, polls, tests to authenticated;
grant select on admins, students, votes, tests, attempts, practice to authenticated;
grant delete on students, attempts to authenticated;
grant update on settings to authenticated;
grant execute on function is_admin(), is_owner() to authenticated;

-- دوال الطلاب
create function norm_name(t text) returns text language sql immutable set search_path=public as $$ select regexp_replace(translate(trim(t),'أإآىة','ااايه'),'\s+',' ','g') $$;
create function who(p_token uuid) returns uuid language plpgsql stable security definer set search_path=public as $$
declare s uuid; begin select student into s from sessions where token=p_token and created_at>now()-interval '120 days';
if s is null then raise exception 'session_expired'; end if; return s; end $$;

create function student_login(p_name text, p_phone text) returns jsonb language plpgsql security definer set search_path=public as $$
declare s students; k uuid; begin
 insert into students(name,phone) values (regexp_replace(trim(p_name),'\s+',' ','g'),p_phone) on conflict (phone) do nothing;
 select * into s from students where phone=p_phone;
 if norm_name(s.name)<>norm_name(p_name) then raise exception 'name_mismatch'; end if;
 insert into sessions(student) values (s.id) returning token into k;
 return jsonb_build_object('token',k,'name',s.name); end $$;

create function student_feed(p_token uuid) returns jsonb language plpgsql stable security definer set search_path=public as $$
declare s uuid := who(p_token); begin return jsonb_build_object(
 'tests',(select coalesce(jsonb_agg(jsonb_build_object('id',t.id,'title',t.title,'chapter',t.chapter,'minutes',t.minutes,'count',jsonb_array_length(t.questions),'started',a.started_at,'done',a.submitted_at is not null,'score',a.score,'total',a.total) order by t.created_at desc),'[]') from tests t left join attempts a on a.test=t.id and a.student=s where t.published),
 'votes',(select coalesce(jsonb_object_agg(v.poll,jsonb_build_object('mine',v.choice,'counts',(select jsonb_object_agg(c,n) from (select choice c,count(*) n from votes x where x.poll=v.poll group by choice) q))),'{}') from votes v where v.student=s),
 'practice',(select coalesce(jsonb_agg(jsonb_build_object('kind',p.kind,'score',p.score,'total',p.total,'at',p.created_at) order by p.created_at desc),'[]') from (select * from practice where student=s order by created_at desc limit 60) p)); end $$;

create function vote(p_token uuid, p_poll uuid, p_choice int) returns void language plpgsql security definer set search_path=public as $$
declare s uuid := who(p_token); n int; begin
 select jsonb_array_length(options) into n from polls where id=p_poll and open;
 if n is null or p_choice<0 or p_choice>=n then raise exception 'bad_vote'; end if;
 insert into votes values (p_poll,s,p_choice) on conflict do nothing; end $$;

create function start_test(p_token uuid, p_test uuid) returns jsonb language plpgsql security definer set search_path=public as $$
declare s uuid := who(p_token); t tests; a attempts; begin
 select * into t from tests where id=p_test and published; if t.id is null then raise exception 'no_test'; end if;
 insert into attempts(test,student) values (t.id,s) on conflict do nothing;
 select * into a from attempts where test=t.id and student=s;
 if a.submitted_at is not null then raise exception 'already_done'; end if;
 return jsonb_build_object('id',t.id,'title',t.title,'left',greatest(0,t.minutes*60-extract(epoch from now()-a.started_at)::int),
  'questions',(select coalesce(jsonb_agg(jsonb_build_object('q',x->'q','o',x->'o') order by i),'[]') from jsonb_array_elements(t.questions) with ordinality e(x,i))); end $$;

create function submit_test(p_token uuid, p_test uuid, p_answers jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare s uuid := who(p_token); t tests; a attempts; sc int; n int; begin
 if jsonb_typeof(p_answers)<>'array' or jsonb_array_length(p_answers)>200 then raise exception 'bad_answers'; end if;
 select * into t from tests where id=p_test; select * into a from attempts where test=p_test and student=s for update;
 if a.id is null then raise exception 'no_test'; end if; if a.submitted_at is not null then raise exception 'already_done'; end if;
 n := jsonb_array_length(t.questions);
 select count(*) into sc from jsonb_array_elements(t.questions) with ordinality e(x,i) where x->'a' = p_answers->(i::int-1);
 update attempts set submitted_at=now(),answers=p_answers,score=sc,total=n,late=now()>a.started_at+make_interval(mins=>t.minutes,secs=>45) where id=a.id;
 return jsonb_build_object('score',sc,'total',n,'key',(select jsonb_agg(jsonb_build_object('a',x->'a','w',x->'w') order by i) from jsonb_array_elements(t.questions) with ordinality e(x,i))); end $$;

create function save_practice(p_token uuid, p_kind text, p_score int, p_total int) returns void language plpgsql security definer set search_path=public as $$
declare s uuid := who(p_token); begin
 if p_total<1 or p_total>200 or p_score<0 or p_score>1000000 then raise exception 'bad_score'; end if;
 insert into practice(student,kind,score,total) values (s,left(p_kind,40),p_score,p_total); end $$;

revoke execute on function who(uuid) from public, anon, authenticated;
grant execute on function student_login(text,text), student_feed(uuid), vote(uuid,uuid,int), start_test(uuid,uuid), submit_test(uuid,uuid,jsonb), save_practice(uuid,text,int,int) to anon, authenticated;

-- بعد إنشاء حسابك وحساب الأستاذ من Authentication > Users، شغّل السطرين (بدون --) بعد تغيير البريد:
-- insert into admins select id,'owner'   from auth.users where email='YOUR_EMAIL';
-- insert into admins select id,'teacher' from auth.users where email='TEACHER_EMAIL';
