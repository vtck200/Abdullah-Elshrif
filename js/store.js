// طبقة البيانات. إذا كان خادم الموقع مجهزاً (api/app.js) يعمل الموقع فعلياً، وإلا كنسخة معاينة في المتصفح.
let LIVE = false, MISSING = [];
const Local = { mem:{}, get(k,d){try{const v=localStorage.getItem("ash_"+k);return v?JSON.parse(v):(k in this.mem?this.mem[k]:d)}catch(e){return k in this.mem?this.mem[k]:d}},
  set(k,v){this.mem[k]=v;try{localStorage.setItem("ash_"+k,JSON.stringify(v))}catch(e){}}, del(k){delete this.mem[k];try{localStorage.removeItem("ash_"+k)}catch(e){}} };
const uid = () => "x"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);

function demoStore(){
  const now = new Date().toISOString();
  const fromBank = (l,i)=>{const [q,o,w]=BANK[l][i];const a=(i*3+1)%4;const r=o.slice(1);r.splice(a,0,o[0]);return {q,o:r,a,w}};
  const seed = {students:[],votes:[],attempts:[],practice:[],bank:{ok:Object.keys(LESSONS),hide:[]},
    posts:[{id:"n1",kind:"news",title:"مثال: هنا تظهر أخبار الأستاذ",body:"أي خبر ينزله الأستاذ من لوحة التحكم يظهر في الشريط العلوي وفي هذه القائمة.",url:"",lesson:"",created_at:now},
      {id:"n2",kind:"news",title:"مثال: موعد المراجعة يُكتب هنا",body:"",url:"",lesson:"",created_at:now}],
    videos:[],
    polls:[{id:"q1",question:"مثال: أي فصل تحتاجون مراجعته أكثر؟",options:["الموائع","الموجات والصوت","المرايا والعدسات","الكهرباء"],open:true,created_at:now}],
    tests:[{id:"t1",title:"مثال: اختبار الانعكاس والمرايا",chapter:5,minutes:15,published:true,created_at:now,questions:[fromBank("5-1",0),fromBank("5-1",1),fromBank("5-2",0),fromBank("5-2",1),fromBank("5-2",2),fromBank("5-2",5)]}]};
  let db = Object.assign(seed, Local.get("db",{}));
  const save = ()=>Local.set("db",db);
  const me = t => {const s=db.students.find(s=>s.id===t); if(!s) throw Error("session_expired"); return s};
  const norm = s => s.trim().replace(/\s+/g," ").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه");
  return {
    async login(name,phone){let s=db.students.find(s=>s.phone===phone);
      if(s&&norm(s.name)!==norm(name)) throw Error("name_mismatch");
      if(!s){s={id:uid(),name:name.trim().replace(/\s+/g," "),phone,created_at:new Date().toISOString()};db.students.push(s);save()}
      return {token:s.id,name:s.name}},
    async content(){return {posts:db.posts,videos:db.videos,polls:db.polls,bank:db.bank}},
    async feed(t){const s=me(t),votes={};
      for(const v of db.votes.filter(v=>v.student===s.id)){const counts={};db.votes.filter(x=>x.poll===v.poll).forEach(x=>counts[x.choice]=(counts[x.choice]||0)+1);votes[v.poll]={mine:v.choice,counts}}
      return {votes,practice:db.practice.filter(p=>p.student===s.id).map(p=>({...p,at:p.created_at})).reverse(),
        tests:db.tests.filter(t=>t.published).map(t=>{const a=db.attempts.find(a=>a.test===t.id&&a.student===s.id);return {id:t.id,title:t.title,chapter:t.chapter,minutes:t.minutes,count:t.questions.length,started:a&&a.started_at,done:!!(a&&a.submitted_at),score:a&&a.score,total:a&&a.total}})}},
    async vote(t,poll,choice){const s=me(t);if(!db.votes.some(v=>v.poll===poll&&v.student===s.id)){db.votes.push({poll,student:s.id,choice});save()}},
    async startTest(t,id){const s=me(t),x=db.tests.find(x=>x.id===id&&x.published);if(!x)throw Error("no_test");
      let a=db.attempts.find(a=>a.test===id&&a.student===s.id);if(a&&a.submitted_at)throw Error("already_done");
      if(!a){a={id:uid(),test:id,student:s.id,started_at:new Date().toISOString()};db.attempts.push(a);save()}
      return {id,title:x.title,left:Math.max(0,Math.round(x.minutes*60-(Date.now()-new Date(a.started_at))/1000)),questions:x.questions.map(({q,o})=>({q,o}))}},
    async submitTest(t,id,answers){const s=me(t),x=db.tests.find(x=>x.id===id),a=db.attempts.find(a=>a.test===id&&a.student===s.id);
      if(!x||!a)throw Error("no_test");if(a.submitted_at)throw Error("already_done");
      const score=x.questions.filter((q,i)=>q.a===answers[i]).length;
      Object.assign(a,{submitted_at:new Date().toISOString(),answers,score,total:x.questions.length,late:Date.now()-new Date(a.started_at)>x.minutes*6e4+45e3});save();
      return {score,total:x.questions.length,key:x.questions.map(({a,w})=>({a,w}))}},
    async savePractice(t,kind,score,total){db.practice.push({id:uid(),student:me(t).id,kind,score,total,created_at:new Date().toISOString()});save()},
    async adminRole(){return Local.get("admin",null)},
    async adminLogin(role){Local.set("admin",role);return role},
    async adminLogout(){Local.del("admin")},
    async list(tb){return [...(db[tb]||[])].sort((a,b)=>(b.created_at||"")<(a.created_at||"")?-1:1)},
    async save(tb,row){const i=db[tb].findIndex(r=>r.id===row.id);if(i>=0)db[tb][i]={...db[tb][i],...row};else db[tb].unshift({...row,id:uid(),created_at:new Date().toISOString()});save()},
    async remove(tb,id){db[tb]=db[tb].filter(r=>r.id!==id);
      if(tb==="students")for(const k of ["votes","attempts","practice"])db[k]=db[k].filter(r=>r.student!==id);
      if(tb==="tests")db.attempts=db.attempts.filter(r=>r.test!==id);if(tb==="polls")db.votes=db.votes.filter(r=>r.poll!==id);save()},
    async saveBank(b){db.bank=b;save()}
  };
}

function liveStore(){
  const call = async(op,o={})=>{let r,j;try{r=await fetch("/api/app",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...o,op})});j=await r.json()}catch(e){throw Error("network")}
    if(!r.ok)throw Error(j.error||"server");return j};
  return {
    login:(name,phone)=>call("login",{name,phone}), content:()=>call("content"), feed:token=>call("feed",{token}),
    vote:(token,poll,choice)=>call("vote",{token,poll,choice}), startTest:(token,id)=>call("startTest",{token,id}),
    submitTest:(token,id,answers)=>call("submitTest",{token,id,answers}), savePractice:(token,kind,score,total)=>call("savePractice",{token,kind,score,total}),
    adminRole:async()=>(await call("adminRole")).role, adminLogin:async code=>(await call("adminLogin",{code})).role, adminLogout:()=>call("adminLogout"),
    list:table=>call("list",{table}), save:(table,row)=>call("save",{table,row}), remove:(table,id)=>call("remove",{table,id}), saveBank:bank=>call("saveBank",{bank})
  };
}
// يسأل الخادم عن حالته مرة واحدة. تعطل الشبكة لا يحوّل الموقع إلى معاينة.
const connected = (async()=>{let r;try{r=await fetch("/api/app")}catch(e){if(/claude/.test(location.hostname)||location.protocol==="file:")return demoStore();throw Error("network")}
  if(r.status>=500)throw Error("network");let j=null;try{j=await r.json()}catch(e){}
  if(j&&j.live){LIVE=true;return liveStore()}MISSING=(j&&j.missing)||[];return demoStore()})();
connected.catch(()=>{});
const Store = new Proxy({},{get:(_,k)=>async(...a)=>(await connected)[k](...a)});
