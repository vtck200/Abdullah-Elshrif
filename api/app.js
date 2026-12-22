// خادم الموقع على Vercel. يحتاج DATABASE_URL (تضيفه Vercel) و OWNER_CODE و TEACHER_CODE.
const { Pool } = require("pg");
const crypto = require("crypto");
const DB = process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
// يوحّد كتابة الرمز لأن كيبورد الجوال يغيّرها: أرقام ونجمة عربية، حروف كبيرة وصغيرة، مسافات وعلامات مخفية، وتنصيص حول القيمة.
const tidy = v => String(v || "").normalize("NFKC").replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x6f0).replace(/٭/g, "*").replace(/[\p{Cf}\p{Cc}\s]/gu, "").replace(/^(owner|teacher)_code[=:]/i, "").replace(/^(["'“”‘’])(.*)["'“”‘’]$/, "$2").toLowerCase();
const CODES = { owner: tidy(process.env.OWNER_CODE), teacher: tidy(process.env.TEACHER_CODE) };
const missing = () => [!DB && "database", CODES.owner.length < 8 && "OWNER_CODE", (CODES.teacher.length < 8 || CODES.teacher === CODES.owner) && "TEACHER_CODE"].filter(Boolean);

let pool, ready;
const q = async (text, vals) => (await pool.query(text, vals)).rows;
const SCHEMA = `
create table if not exists students (id uuid primary key default gen_random_uuid(), name text not null, phone text not null unique, created_at timestamptz not null default now());
create table if not exists sessions (token uuid primary key default gen_random_uuid(), student uuid not null references students(id) on delete cascade, created_at timestamptz not null default now());
create table if not exists posts (id uuid primary key default gen_random_uuid(), kind text not null, title text not null, body text not null default '', url text not null default '', lesson text not null default '', created_at timestamptz not null default now());
create table if not exists videos (id uuid primary key default gen_random_uuid(), lesson text not null, title text not null, url text not null, created_at timestamptz not null default now());
create table if not exists polls (id uuid primary key default gen_random_uuid(), question text not null, options jsonb not null, open boolean not null default true, created_at timestamptz not null default now());
create table if not exists votes (poll uuid not null references polls(id) on delete cascade, student uuid not null references students(id) on delete cascade, choice int not null, primary key (poll, student));
create table if not exists tests (id uuid primary key default gen_random_uuid(), title text not null, chapter int not null default 0, minutes int not null default 20, questions jsonb not null default '[]', published boolean not null default false, created_at timestamptz not null default now());
create table if not exists attempts (id uuid primary key default gen_random_uuid(), test uuid not null references tests(id) on delete cascade, student uuid not null references students(id) on delete cascade, started_at timestamptz not null default now(), submitted_at timestamptz, answers jsonb, score int, total int, late boolean not null default false, unique (test, student));
create table if not exists practice (id uuid primary key default gen_random_uuid(), student uuid not null references students(id) on delete cascade, kind text not null, score int not null, total int not null, created_at timestamptz not null default now());
create table if not exists settings (key text primary key, value jsonb not null);
create table if not exists fails (key text not null, at timestamptz not null default now());
insert into settings values ('bank', '{"ok":[],"hide":[]}') on conflict do nothing;`;
async function init() {
  if (!pool) { pool = new Pool({ connectionString: DB.replace(/sslmode=(prefer|require|verify-ca)\b/, "sslmode=verify-full"), max: 3, idleTimeoutMillis: 10000, connectionTimeoutMillis: 10000 }); pool.on("error", e => console.error("pool", e.message)); }
  if (!ready) ready = (async () => { const c = await pool.connect(); try { await c.query("begin"); await c.query("select pg_advisory_xact_lock(7311)"); await c.query(SCHEMA); await c.query("commit"); } catch (e) { await c.query("rollback").catch(() => {}); throw e; } finally { c.release(); } })().catch(e => { ready = null; throw e; });
  return ready;
}

class Bad extends Error { constructor(code, status = 400) { super(code); this.status = status; } }
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const id = v => { if (!UUID.test(v || "")) throw new Bad("bad_id"); return v; };
const str = (v, max, min = 0) => { v = String(v ?? "").trim(); if (v.length < min || v.length > max) throw new Bad("bad_text"); return v; };
const int = (v, a, b) => { v = Number(v); if (!Number.isInteger(v) || v < a || v > b) throw new Bad("bad_number"); return v; };
const link = (v, need) => { v = str(v, 500, need ? 9 : 0); if (v && !/^https:\/\//.test(v)) throw new Bad("bad_url"); return v; };
const lesson = (v, need) => { v = String(v || ""); if ((need || v) && !/^[1-9]-[1-9]$/.test(v)) throw new Bad("bad_lesson"); return v; };
const norm = s => s.trim().replace(/\s+/g, " ").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");

// جلسة المدير: ملف ارتباط موقّع. تغيير الرمز في Vercel يلغي الجلسات القديمة.
const sign = (role, exp) => crypto.createHmac("sha256", crypto.createHash("sha256").update(DB + "|" + CODES[role]).digest()).update(role + "." + exp).digest("base64url");
const same = (a, b) => crypto.timingSafeEqual(crypto.createHash("sha256").update(a).digest(), crypto.createHash("sha256").update(b).digest());
function roleOf(req) {
  const m = /(?:^|;\s*)adm=(owner|teacher)\.(\d+)\.([\w-]+)/.exec(req.headers.cookie || "");
  return m && +m[2] > Date.now() && same(m[3], sign(m[1], m[2])) ? m[1] : null;
}
const cookie = (res, v, age) => res.setHeader("Set-Cookie", `adm=${v}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`);
async function guard(key, max) { await q("delete from fails where at < now() - interval '15 minutes'"); const [r] = await q("select count(*)::int n from fails where key=$1", [key]); if (r.n >= max) throw new Bad("too_many", 429); }
const who = async t => { const r = UUID.test(t || "") ? await q("select student from sessions where token=$1 and created_at > now() - interval '120 days'", [t]) : []; if (!r[0]) throw new Bad("session_expired", 401); return r[0].student; };

const LISTS = { posts: "created_at", videos: "created_at", polls: "created_at", tests: "created_at", students: "created_at", practice: "created_at", attempts: "started_at" };
const CLEAN = {
  posts: r => ({ kind: r.kind === "experiment" ? "experiment" : "news", title: str(r.title, 140, 1), body: str(r.body, 5000), url: link(r.url), lesson: lesson(r.lesson) }),
  videos: r => ({ lesson: lesson(r.lesson, true), title: str(r.title, 140, 1), url: link(r.url, true) }),
  polls: r => ({ question: str(r.question, 200, 1), open: !!r.open, ...(r.id ? {} : { options: JSON.stringify(arr(r.options, 2, 10).map(o => str(o, 120, 1))) }) }),
  tests: r => ({ ...("published" in r ? { published: !!r.published } : {}), ...("title" in r || !r.id ? { title: str(r.title, 140, 1), chapter: int(r.chapter, 0, 9), minutes: int(r.minutes, 1, 180), questions: JSON.stringify(arr(r.questions, 1, 150).map(x => { const o = arr(x.o, 2, 8).map(s => str(s, 500, 1)); return { q: str(x.q, 2000, 1), o, a: int(x.a, 0, o.length - 1), w: str(x.w, 2000) }; })) } : {}) })
};
const arr = (v, a, b) => { if (!Array.isArray(v) || v.length < a || v.length > b) throw new Bad("bad_list"); return v; };

const OPS = {
  async content() {
    const [posts, videos, polls, s] = await Promise.all([q("select * from posts order by created_at desc limit 200"), q("select * from videos order by created_at desc limit 500"), q("select * from polls order by created_at desc limit 50"), q("select value from settings where key='bank'")]);
    return { posts, videos, polls, bank: s[0].value };
  },
  async login(b) {
    const name = str(b.name, 60, 5).replace(/\s+/g, " "), phone = String(b.phone || ""); if (!/^05\d{8}$/.test(phone)) throw new Bad("bad_phone");
    await guard("s" + phone, 10);
    await q("insert into students(name,phone) values($1,$2) on conflict (phone) do nothing", [name, phone]);
    const [s] = await q("select * from students where phone=$1", [phone]);
    if (norm(s.name) !== norm(name)) { await q("insert into fails(key) values($1)", ["s" + phone]); throw new Bad("name_mismatch"); }
    const [k] = await q("insert into sessions(student) values($1) returning token", [s.id]); return { token: k.token, name: s.name };
  },
  async feed(b) {
    const s = await who(b.token);
    const [tests, mine, practice] = await Promise.all([
      q(`select t.id, t.title, t.chapter, t.minutes, jsonb_array_length(t.questions) count, a.started_at started, a.submitted_at is not null done, a.score, a.total from tests t left join attempts a on a.test=t.id and a.student=$1 where t.published order by t.created_at desc`, [s]),
      q(`select v.poll, v.choice mine, x.choice, count(*)::int n from votes v join votes x on x.poll=v.poll where v.student=$1 group by 1,2,3`, [s]),
      q("select kind, score, total, created_at at from practice where student=$1 order by created_at desc limit 60", [s])]);
    const votes = {}; for (const r of mine) (votes[r.poll] ??= { mine: r.mine, counts: {} }).counts[r.choice] = r.n;
    return { tests, votes, practice };
  },
  async vote(b) {
    const s = await who(b.token), [p] = await q("select jsonb_array_length(options) n from polls where id=$1 and open", [id(b.poll)]); if (!p) throw new Bad("no_poll");
    await q("insert into votes(poll,student,choice) values($1,$2,$3) on conflict do nothing", [b.poll, s, int(b.choice, 0, p.n - 1)]); return {};
  },
  async startTest(b) {
    const s = await who(b.token), [t] = await q("select * from tests where id=$1 and published", [id(b.id)]); if (!t) throw new Bad("no_test");
    await q("insert into attempts(test,student) values($1,$2) on conflict do nothing", [t.id, s]);
    const [a] = await q("select submitted_at, extract(epoch from now()-started_at)::int used from attempts where test=$1 and student=$2", [t.id, s]);
    if (a.submitted_at) throw new Bad("already_done");
    return { id: t.id, title: t.title, left: Math.max(0, t.minutes * 60 - a.used), questions: t.questions.map(({ q, o }) => ({ q, o })) };
  },
  async submitTest(b) {
    const s = await who(b.token), ans = arr(b.answers, 0, 200).map(x => Number.isInteger(x) ? x : null), [t] = await q("select * from tests where id=$1", [id(b.id)]); if (!t) throw new Bad("no_test");
    const score = t.questions.filter((x, i) => x.a === ans[i]).length, total = t.questions.length;
    const r = await q(`update attempts set submitted_at=now(), answers=$3, score=$4, total=$5, late = now() > started_at + make_interval(mins => $6, secs => 45) where test=$1 and student=$2 and submitted_at is null returning id`, [t.id, s, JSON.stringify(ans), score, total, t.minutes]);
    if (!r[0]) throw new Bad((await q("select 1 from attempts where test=$1 and student=$2", [t.id, s]))[0] ? "already_done" : "no_test");
    return { score, total, key: t.questions.map(({ a, w }) => ({ a, w })) };
  },
  async savePractice(b) { const s = await who(b.token); await q("insert into practice(student,kind,score,total) values($1,$2,$3,$4)", [s, str(b.kind, 40, 1), int(b.score, 0, 200), int(b.total, 1, 200)]); return {}; },
  async adminRole(b, req) { return { role: roleOf(req) }; },
  async adminLogin(b, req, res) {
    // القفل مرتبط بالرمزين الحاليين، فتغييرهما من Vercel يفكه
    const key = "a" + crypto.createHmac("sha256", DB).update(CODES.owner + "|" + CODES.teacher).digest("hex").slice(0, 12) + String(req.headers["x-real-ip"] || req.headers["x-forwarded-for"] || "").split(",")[0].trim(); await guard(key, 8);
    const c = tidy(String(b.code || "").slice(0, 200)), role = same(c, CODES.owner) ? "owner" : same(c, CODES.teacher) ? "teacher" : null;
    if (!role) { console.log(`admin login failed: typed ${c.length} chars, OWNER_CODE has ${CODES.owner.length}, TEACHER_CODE has ${CODES.teacher.length}`); await q("insert into fails(key) values($1)", [key]); throw new Bad("bad_login", 401); }
    const exp = Date.now() + 30 * 864e5; cookie(res, `${role}.${exp}.${sign(role, exp)}`, 30 * 86400); return { role };
  },
  async adminLogout(b, req, res) { cookie(res, "", 0); return {}; }
};
const ADMIN = {
  async list(b) { if (!Object.hasOwn(LISTS, b.table)) throw new Bad("bad_table"); return q(`select * from ${b.table} order by ${LISTS[b.table]} desc limit 2000`); },
  async save(b, role) {
    if (!Object.hasOwn(CLEAN, b.table)) throw new Bad("bad_table"); if (b.table === "videos" && role !== "owner") throw new Bad("not_allowed", 403);
    const row = b.row || {}, v = CLEAN[b.table](row), k = Object.keys(v), vals = Object.values(v); if (!k.length) throw new Bad("bad_list");
    if (row.id) await q(`update ${b.table} set ${k.map((c, i) => `${c}=$${i + 1}`).join(",")} where id=$${k.length + 1}`, [...vals, id(row.id)]);
    else await q(`insert into ${b.table}(${k.join(",")}) values(${k.map((_, i) => "$" + (i + 1)).join(",")})`, vals); return {};
  },
  async remove(b, role) {
    if (!["posts", "videos", "polls", "tests", "students"].includes(b.table)) throw new Bad("bad_table"); if (b.table === "videos" && role !== "owner") throw new Bad("not_allowed", 403);
    await q(`delete from ${b.table} where id=$1`, [id(b.id)]); return {};
  },
  async saveBank(b) { const v = { ok: arr(b.bank && b.bank.ok, 0, 60).map(x => lesson(x, true)), hide: arr(b.bank.hide, 0, 500).map(x => str(x, 12, 5)) }; await q("update settings set value=$1 where key='bank'", [JSON.stringify(v)]); return {}; }
};

module.exports = async (req, res) => {
  const out = (code, o) => { res.statusCode = code; res.setHeader("Content-Type", "application/json; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(o)); };
  try {
    const miss = missing();
    if (req.method === "GET") return out(200, { live: !miss.length, missing: miss });
    if (req.method !== "POST" || !/^application\/json/.test(req.headers["content-type"] || "")) return out(405, { error: "bad_request" });
    if (miss.length) return out(503, { error: "not_ready" });
    const b = req.body && typeof req.body === "object" ? req.body : {};
    await init();
    if (Object.hasOwn(OPS, b.op)) return out(200, await OPS[b.op](b, req, res));
    if (Object.hasOwn(ADMIN, b.op)) { const role = roleOf(req); if (!role) throw new Bad("admin_expired", 401); return out(200, await ADMIN[b.op](b, role)); }
    throw new Bad("bad_request");
  } catch (e) { if (e instanceof Bad) return out(e.status, { error: e.message }); console.error(e); out(500, { error: "server" }); }
};
