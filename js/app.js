// التوجيه والعرض. S حالة الطالب، D محتوى الموقع.
let S = Local.get("me",null), D = {posts:[],videos:[],polls:[],bank:{ok:[],hide:[]}}, F = {tests:[],votes:{},practice:[]};
const $ = i => document.getElementById(i);
const esc = s => String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const M = s => esc(s).replace(/\$([^$]+)\$/g,(_,x)=>{
  x=x.replace(/-/g,"−").replace(/\^\(([^)]*)\)/g,"<sup>$1</sup>").replace(/\^(.)/g,"<sup>$1</sup>").replace(/_\(([^)]*)\)/g,"<sub>$1</sub>").replace(/_(.)/g,"<sub>$1</sub>");
  x=x.replace(/\{([^{}|]*)\|([^{}|]*)\}/g,'<span class="fr"><span>$1</span><span>$2</span></span>');return `<span class="m">${x}</span>`});
const shuffle = a => {a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const mix = b => {const o=shuffle(b.o.map((t,i)=>({t,i})));return {...b,o:o.map(x=>x.t),a:o.findIndex(x=>x.i===0)}};
const okBank = l => D.bank.ok.includes(l);
const bankOf = l => BANK[l].map(([q,o,w],i)=>({id:l+":"+i,l,q,o,w})).filter(q=>!D.bank.hide.includes(q.id));
const bankList = () => Object.keys(BANK).filter(okBank).flatMap(bankOf);
const optsHTML = (q,ans,act) => `<div class="opts">${q.o.map((o,i)=>`<button data-act="${act}" data-i="${i}" ${ans!=null?"disabled":""} class="${ans==null?"":i===q.a?"right":i===ans?"wrong":""}">${M(o)}</button>`).join("")}</div>`;
const safe = u => /^https:\/\//.test(u||"")?u:"";
const date = d => new Date(d).toLocaleDateString("ar-SA-u-ca-gregory-nu-latn",{day:"numeric",month:"long"});
// يحفظ اتجاه أرقام الدروس مثل 5-2 داخل النص العربي
const iso = h => h.replace(/(<textarea[^>]*)?>[^<]*/g,(t,a)=>a?t:t.replace(/(^|[^\w.\-])([1-9]-[1-9])(?![\w\-])/g,"$1\u2066$2\u2069"));
const $app = (h,stay) => {$("app").innerHTML=iso(h);if(!stay)scrollTo(0,0)};
const go = h => {if(location.hash==="#"+h)route();else location.hash=h};
let tt;const toast = m => {$("toast").textContent=m;$("toast").classList.add("on");clearTimeout(tt);tt=setTimeout(()=>$("toast").classList.remove("on"),3200)};
const MSG = {name_mismatch:"هذا الرقم مسجل باسم مختلف. اكتب الاسم كما سجلته أول مرة، أو راجع الأستاذ.",session_expired:"انتهت جلستك. ادخل من جديد.",already_done:"سلّمت هذا الاختبار من قبل.",no_test:"هذا الاختبار غير متاح.",bad_login:"الرمز غير صحيح. اضغط أظهر الرمز وتأكد منه.",too_many:"محاولات كثيرة. انتظر ربع ساعة ثم حاول.",admin_expired:"انتهت جلسة اللوحة. ادخل بالرمز من جديد.",not_allowed:"هذا القسم للمالك فقط.",network:"تعذر الاتصال. تأكد من الإنترنت ثم حدّث الصفحة."};
const errText = e => {const k=Object.keys(MSG).find(k=>String(e.message).includes(k));return k?MSG[k]:/fetch|network/i.test(e.message)?MSG.network:"لم تكتمل العملية. حاول مرة أخرى."};
const fail = e => {console.error(e);if(/session_expired/.test(e.message)){S=null;Local.del("me");go("home")}toast(errText(e))};
const refresh = async()=>{if(S)F=await Store.feed(S.token)};

const NAV=[["home","الرئيسية"],["lessons","الدروس"],["tests","الاختبارات"],["game","اللعبة"],["mirror","التجارب"]];
function shell(p){
  const k={l:"lessons",p:"lessons",t:"tests",results:"tests",refract:"mirror",lux:"mirror",slit:"mirror",coulomb:"mirror",field:"mirror",convex:"mirror"}[p.split("-")[0]]||p, links=S?NAV.map(([h,t])=>`<a href="#${h}" ${h===k?'aria-current="page"':""}>${t}</a>`).join(""):"";
  $("top").innerHTML=`<div><a class="brand" href="#home">عبدالله الشريف للفيزياء</a><nav aria-label="الرئيسي">${links}</nav>${S?`<button data-act="out">خروج</button>`:""}</div>`;
  $("tabs").innerHTML=links;
  const news=D.posts.filter(x=>x.kind==="news").slice(0,8), one=news.map(n=>`<a href="#news">${esc(n.title)}</a>`).join("");
  const key=one+!!S;if($("ticker").dataset.k!==key){$("ticker").dataset.k=key;const rep=Math.max(1,Math.ceil(14/Math.max(1,news.length)/2));const half=one.repeat(rep);
    $("ticker").innerHTML=S&&news.length?`<div class="tk"><b>أخبار الأستاذ</b><div class="run"><div style="--t:${Math.max(24,news.length*rep*6)}s"><span>${half}</span><span aria-hidden="true" inert>${half}</span></div></div></div>`:""}
  $("foot").innerHTML=iso(`<div><p>عبدالله الشريف للفيزياء، مراجعة كتاب الفيزياء 3-1</p>${S?'<a href="#results">نتائجي</a>':""}<a href="#admin">لوحة التحكم</a></div>`);
}
const V = {
 enter(){return `<section class="enter"><div class="art" aria-hidden="true">${Mirror.svg({d:52,f:18,h:7},1)}</div><div class="say"><h1>عبدالله الشريف للفيزياء</h1><p>دروس الفيزياء 3-1 واختباراتها وتجاربها، للصف الثالث الثانوي.</p></div>
  <form id="login"><h2>دخول الطالب</h2><label for="nm">الاسم الثنائي<input id="nm" autocomplete="name" required minlength="5" maxlength="60"></label><label for="ph">رقم الجوال<input id="ph" type="tel" inputmode="numeric" autocomplete="tel" dir="ltr" placeholder="05xxxxxxxx" required></label>
  <p class="err" id="le" role="alert"></p><button class="btn">ادخل</button><p>نحفظ اسمك ورقمك ونتائجك ليتابعها الأستاذ. لا يراها بقية الطلاب.</p></form></section>`},
 home(){const news=D.posts.filter(p=>p.kind==="news"),exp=D.posts.filter(p=>p.kind==="experiment"),open=F.tests.filter(t=>!t.done);
  return `<section class="band hello"><h1>أهلاً ${esc(S.name.split(" ")[0])}</h1><p>ابحث عن درس أو قانون أو مصطلح.</p><div class="find"><label class="sr" for="sq">بحث</label><input id="sq" type="search" placeholder="مثال: المرايا، قانون كولوم، البؤرة" autocomplete="off"><div id="hits" aria-live="polite"></div></div>
   <div class="quick"><a class="btn" href="#lessons">تصفح الدروس</a><a class="btn ghost" href="#tests">الاختبارات${open.length?" ("+open.length+")":""}</a><a class="btn ghost" href="#game">العب وراجع</a></div></section>
  <section class="band two"><div id="news"><h2>أخبار الأستاذ</h2>${news.length?`<ul class="list">${news.slice(0,4).map(post).join("")}</ul>${news.length>4?'<a class="more" href="#news">كل الأخبار</a>':""}`:'<p class="empty">لا توجد أخبار الآن. ستظهر هنا عندما ينشرها الأستاذ.</p>'}</div>
   <div><h2>استطلاع الأستاذ</h2>${D.polls.length?D.polls.slice(0,2).map(poll).join(""):'<p class="empty">لا يوجد استطلاع مفتوح الآن.</p>'}</div></section>
  <section class="band promo"><div><h2>جرّب المرآة المقعرة بنفسك</h2><p>قرّب الجسم من البؤرة وشاهد كيف تكبر الصورة، ثم تختفي، ثم تنقلب إلى خيالية.</p><a class="btn" href="#mirror">افتح التجربة</a></div>${Mirror.svg({d:34,f:13,h:5},1)}</section>
  ${exp.length?`<section class="band"><h2>تجارب شرحها الأستاذ</h2><ul class="list">${exp.map(post).join("")}</ul></section>`:""}
  <section class="band tint"><h2>فصول الكتاب</h2>${chaps()}</section>`},
 lessons(){return `<section class="band"><h1>دروس الفيزياء 3-1</h1><div class="find"><label class="sr" for="sq">بحث</label><input id="sq" type="search" placeholder="ابحث عن درس أو قانون أو مصطلح" autocomplete="off" style="box-shadow:inset 0 0 0 2px var(--line)"><div id="hits" aria-live="polite"></div></div></section><section class="band tint">${chaps()}</section>`},
 news(){const n=D.posts;return `<section class="band"><h1>أخبار الأستاذ وتجاربه</h1>${n.length?`<ul class="list">${n.map(post).join("")}</ul>`:'<p class="empty">لا توجد أخبار الآن.</p>'}</section>`},
 l(id){const x=LESSONS[id];if(!x)return V.lessons();const all=Object.keys(LESSONS),i=all.indexOf(id),vids=D.videos.filter(v=>v.lesson===id),exp=D.posts.filter(p=>p.lesson===id&&p.kind==="experiment"),c=CHAPTERS[id[0]-1];
  return `<section class="band lh"><a href="#lessons">الفصل ${c.n}: ${c.t}</a><h1>${id} ${x.t}</h1><p>صفحة ${x.p} في الكتاب</p></section>
  ${vids.length?`<section class="band"><h2>شرح الدرس بالفيديو</h2><div class="vid">${vids.map(video).join("")}</div></section>`:""}
  <section class="band"><h2>أهم الأفكار</h2><ul class="sum">${x.sum.map(s=>`<li>${M(s)}</li>`).join("")}</ul></section>
  ${x.laws.length?`<section class="band tint"><h2>القوانين</h2><div class="laws">${x.laws.map(([n,f,t])=>`<div><h3>${n}</h3><span class="f">${M("$"+f+"$")}</span>${t?`<p>${M(t)}</p>`:""}</div>`).join("")}</div></section>`:""}
  <section class="band two"><div><h2>المصطلحات</h2><dl class="terms">${x.terms.map(([t,d])=>`<div><dt>${t}</dt><dd>${d}</dd></div>`).join("")}</dl></div><div><h2>مثال محلول</h2><p>${M(x.ex[0])}</p><ol class="steps">${x.ex[1].map(s=>`<li><div>${M(s)}</div></li>`).join("")}</ol></div></section>
  <section class="band warn"><h2>خطأ شائع</h2><p>${M(x.err)}</p></section>
  ${exp.length?`<section class="band"><h2>تجربة من الأستاذ</h2><ul class="list">${exp.map(post).join("")}</ul></section>`:""}
  <section class="band"><div class="quick" style="margin:0 0 30px">${okBank(id)?`<a class="btn" href="#p-${id}">تدرّب على الدرس</a>`:""}${x.lab?'<a class="btn ghost" style="color:var(--ink);box-shadow:inset 0 0 0 2px var(--line)" href="#mirror">تجربة المرآة المقعرة</a>':""}${(([h,t]=[])=>h?`<a class="btn ghost" style="color:var(--ink);box-shadow:inset 0 0 0 2px var(--line)" href="#${h}">${t}</a>`:"")({"6-1":["refract","تجربة الزاوية الحرجة"],"4-1":["lux","تجربة الاستضاءة"],"4-2":["slit","تجربة الحيود"],"7-2":["slit","تجربة الحيود"],"8-2":["coulomb","تجربة قانون كولوم"],"5-2":["convex","تجربة المرآة المحدبة"],"9-1":["field","تجربة المجال الكهربائي"]}[id])}</div>
  <div class="pn">${i?`<a href="#l-${all[i-1]}">السابق: ${LESSONS[all[i-1]].t}</a>`:"<span></span>"}${all[i+1]?`<a href="#l-${all[i+1]}">التالي: ${LESSONS[all[i+1]].t}</a>`:""}</div></section>`},
 p(id){if(!LESSONS[id]||!okBank(id))return V.lessons();Q={id,qs:shuffle(bankOf(id)).map(mix),i:0,ok:0,ans:null};return quiz()},
 tests(){return `<section class="band"><h1>الاختبارات</h1><h2>اختبارات الأستاذ</h2>${F.tests.length?`<ul class="list">${F.tests.map(t=>`<li><h3>${esc(t.title)}</h3><small>${t.count} أسئلة، ${t.minutes} دقيقة${t.chapter?"، الفصل "+t.chapter:""}</small><div class="acts">${t.done?`<b>درجتك ${t.score} من ${t.total}</b>`:`<a class="btn" href="#t-${esc(t.id)}">${t.started?"أكمل الاختبار":"ابدأ الاختبار"}</a>`}</div></li>`).join("")}</ul>`:'<p class="empty">لم ينشر الأستاذ اختباراً بعد.</p>'}</section>
  <section class="band tint"><h2>تدريب على الدروس</h2><p>أسئلة قصيرة تصحح فوراً مع التعليل، وتقدر تعيدها متى شئت.</p>${D.bank.ok.length?chaps("p"):'<p class="empty">أسئلة التدريب لم تُعتمد بعد.</p>'}</section>`},
 t(id){const t=F.tests.find(t=>t.id===id);if(!t||t.done)return V.tests();return `<section class="band"><div class="qz"><h1>${esc(t.title)}</h1><p>عدد الأسئلة ${t.count}، والوقت ${t.minutes} دقيقة. يبدأ الوقت عند الضغط على الزر ولا يتوقف إذا خرجت، ولك محاولة واحدة.</p><button class="btn" data-act="tgo" data-id="${esc(id)}">${t.started?"أكمل الاختبار":"ابدأ الاختبار"}</button> <a class="btn ghost" href="#tests">رجوع</a></div></section>`},
 results(){const p=F.practice,d=F.tests.filter(t=>t.done);return `<section class="band two"><div><h1>نتائجي</h1><h2>اختبارات الأستاذ</h2>${d.length?`<ul class="list">${d.map(t=>`<li><h3>${esc(t.title)}</h3><p>${t.score} من ${t.total}</p></li>`).join("")}</ul>`:'<p class="empty">لم تسلّم اختباراً بعد.</p>'}</div><div><h2>التدريب واللعب</h2>${p.length?`<ul class="list">${p.slice(0,30).map(x=>`<li><h3>${x.kind==="game"?"لعبة مسار الضوء":"تدريب "+esc(x.kind)+" "+esc((LESSONS[x.kind]||{}).t)}</h3><p>${x.score} من ${x.total} <small>${date(x.at)}</small></p></li>`).join("")}</ul>`:'<p class="empty">ابدأ بتدريب أي درس وستظهر نتيجتك هنا.</p>'}</div></section>`},
 game(){return Game.start()}, mirror(){return Mirror.view()}, refract(){return Refract.view()}, lux(){return Lux.view()}, slit(){return Slit.view()}, coulomb(){return Coulomb.view()}, field(){return Field.view()}, convex(){return Convex.view()}
};
let Q=null,T=null;
const best = l => {const r=F.practice.filter(p=>p.kind===l);return r.length?Math.max(...r.map(p=>p.score))+" من "+r[0].total:""};
const chaps = (k="l") => `<ul class="chaps">${CHAPTERS.map(c=>{const ls=k==="p"?c.l.filter(okBank):c.l;return ls.length?`<li><h3><b>${c.n}</b>${c.t}</h3><ul>${ls.map(l=>`<li><a href="#${k}-${l}"><span>${l}</span><span>${LESSONS[l].t}</span>${best(l)?`<em>${best(l)}</em>`:""}</a></li>`).join("")}</ul></li>`:""}).join("")}</ul>`;
const post = p => `<li><h3>${esc(p.title)}</h3>${p.body?`<p>${esc(p.body)}</p>`:""}<small>${p.kind==="experiment"?"تجربة، ":""}${date(p.created_at)}</small>${safe(p.url)?` <a href="${esc(p.url)}" target="_blank" rel="noopener">افتح الرابط</a>`:""}${p.lesson&&LESSONS[p.lesson]?` <a href="#l-${p.lesson}">الدرس ${p.lesson}</a>`:""}</li>`;
const poll = p => {const v=F.votes[p.id],n=v?Object.values(v.counts||{}).reduce((a,b)=>a+ +b,0):0;return `<div class="poll" style="margin-bottom:24px"><h3>${esc(p.question)}</h3>${v||!p.open?(v?p.options.map((o,i)=>{const c=+(v.counts[i]||0);return `<div class="bar" style="--w:${n?100*c/n:0}%"><i></i><span>${esc(o)}${v.mine===i?" (اختيارك)":""}</span><span>${n?Math.round(100*c/n):0}%</span></div>`}).join(""):'<p class="empty">انتهى هذا الاستطلاع.</p>'):p.options.map((o,i)=>`<button data-act="vote" data-id="${esc(p.id)}" data-i="${i}">${esc(o)}</button>`).join("")}</div>`};
const yt = u => (String(u).match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([\w-]{11})/)||[])[1];
const video = v => `<figure>${LIVE&&yt(v.url)?`<button class="pl" data-act="play" data-y="${yt(v.url)}"><span>شغّل الفيديو</span></button>`:`<a class="pl" href="${esc(safe(v.url)||"#lessons")}" target="_blank" rel="noopener"><span>افتح الفيديو</span></a>`}<figcaption>${esc(v.title)}</figcaption></figure>`;
function quiz(){const q=Q.qs[Q.i],n=Q.qs.length;if(!q)return `<section class="band"><div class="qz"><h1>${LESSONS[Q.id].t}</h1><p class="big">${Q.ok} من ${n}</p><p>${Q.ok===n?"إجاباتك كلها صحيحة.":Q.ok>=n/2?"أحسنت. راجع ما أخطأت فيه ثم أعد التدريب.":"راجع أفكار الدرس وقوانينه، ثم أعد التدريب."}</p><button class="btn" data-act="pagain">أعد التدريب</button> <a class="btn ghost" href="#l-${Q.id}">ارجع إلى الدرس</a></div></section>`;
  return `<section class="band"><div class="qz"><p><a href="#l-${Q.id}">${Q.id} ${LESSONS[Q.id].t}</a>، السؤال ${Q.i+1} من ${n}</p><div class="meter"><i style="width:${100*(Q.i+(Q.ans!=null))/n}%"></i></div><p class="q">${M(q.q)}</p>${optsHTML(q,Q.ans,"ppick")}${Q.ans!=null?`<div class="why"><p><b>${Q.ans===q.a?"صحيح.":"غير صحيح."}</b> ${M(q.w)}</p></div><button class="btn" id="pn" data-act="pnext">${Q.i+1<n?"السؤال التالي":"اعرض النتيجة"}</button>`:""}</div></section>`}
function testView(){return `<section class="band"><div class="qz"><h1>${esc(T.title)}</h1><div class="timer" id="tm"><span>الوقت المتبقي</span><b id="tl" dir="ltr"></b></div><form id="tf">${T.questions.map((q,i)=>`<div class="tq"><p class="q" id="q${i}">${i+1}. ${M(q.q)}</p><div class="opts" role="radiogroup" aria-labelledby="q${i}">${q.o.map((o,j)=>`<label><input type="radio" name="a${i}" value="${j}" ${T.ans[i]===j?"checked":""}>${M(o)}</label>`).join("")}</div></div>`).join("")}<p class="err" id="te" role="alert"></p><button class="btn">سلّم الاختبار</button></form></div></section>`}
function tick(){clearInterval(T.iv);const f=()=>{if(!T||!$("tl")){if(T)clearInterval(T.iv);return}const s=Math.max(0,Math.round((T.end-Date.now())/1000));$("tl").textContent=`${s/60|0}:${String(s%60).padStart(2,"0")}`;$("tm").classList.toggle("low",s<60);if(!s){clearInterval(T.iv);submitTest()}};T.iv=setInterval(f,500);f()}
async function submitTest(){if(T.busy)return;T.busy=1;try{const r=await Store.submitTest(S.token,T.id,T.questions.map((_,i)=>T.ans[i]??null));clearInterval(T.iv);Local.del("t_"+T.id);
   $app(`<section class="band"><div class="qz"><h1>${esc(T.title)}</h1><p class="big">${r.score} من ${r.total}</p><p>سُلّم الاختبار، وهذه مراجعة إجاباتك.</p>${T.questions.map((q,i)=>{const k=r.key[i];return `<div class="tq"><p class="q">${i+1}. ${M(q.q)}</p>${optsHTML({...q,a:k.a},T.ans[i]??-1,"x")}${k.w?`<div class="why"><p>${M(k.w)}</p></div>`:T.ans[i]==null?'<div class="why"><p>لم تجب عن هذا السؤال.</p></div>':""}</div>`}).join("")}<a class="btn" href="#tests">كل الاختبارات</a></div></section>`);T=null;await refresh()}catch(e){if(T)T.busy=0;fail(e)}}
const nz = s => s.toLowerCase().replace(/[\u064b-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/(^|\s)(وال|بال|ال)/g,"$1").trim();
function search(q){const w=nz(q).split(/\s+/).filter(Boolean);if(!w.length)return "";const r=[],hit=t=>{const n=nz(t);return w.every(x=>n.includes(x))};
  for(const id in LESSONS){const x=LESSONS[id];let s=0,n="";if(hit(id+" "+x.t))s=5;const t=x.terms.find(t=>hit(t[0]));if(t){s=s||4;n=t[0]+": "+t[1]}const l=x.laws.find(l=>hit(l[0]));if(l){s=s||4;n=n||"قانون: "+l[0]}if(!s&&hit("الفصل "+id[0]+" "+CHAPTERS[id[0]-1].t))s=3;const f=x.sum.find(hit);if(!s&&f){s=2;n=f}if(!s&&x.terms.some(t=>hit(t.join(" "))))s=1;
    if(s)r.push({s,h:"l-"+id,t:id+" "+x.t,n:n||"الفصل "+id[0]+": "+CHAPTERS[id[0]-1].t})}
  D.videos.filter(v=>hit(v.title)).forEach(v=>r.push({s:4,h:"l-"+v.lesson,t:v.title,n:"فيديو في الدرس "+v.lesson}));D.posts.filter(p=>hit(p.title+" "+p.body)).forEach(p=>r.push({s:3,h:"news",t:p.title,n:"خبر"}));
  r.sort((a,b)=>b.s-a.s);return `<div class="hits">${r.length?r.slice(0,8).map(x=>`<a href="#${x.h}">${esc(x.t)}<small>${M(x.n)}</small></a>`).join(""):"<p>لم نجد نتيجة. جرّب كلمة أقصر مثل: الضغط أو العدسات.</p>"}</div>`}

async function route(){let h=decodeURIComponent(location.hash.slice(1))||"home";clearInterval(Game.iv);if(T){clearInterval(T.iv);T=null}
  if(h==="admin"){shell("admin");return Admin.open()}
  if(!S){shell("home");$app(V.enter());return}
  const m=h.match(/^([lpt])-(.+)$/);if(m)h=m[1];if(!V[h]||h==="enter")h="home";
  shell(m?h+"-":h);$app(m?V[h](m[2]):V[h]());if(h==="mirror")Mirror.mount();if(h==="refract")Refract.mount();if(h==="lux")Lux.mount();if(h==="slit")Slit.mount();if(h==="coulomb")Coulomb.mount();if(h==="field")Field.mount();if(h==="convex")Convex.mount()}
const A = {
 out(){S=null;Local.del("me");go("home")},
 async vote(b){try{await Store.vote(S.token,b.dataset.id,+b.dataset.i);await refresh();const y=scrollY;route();scrollTo(0,y);toast("سُجّل صوتك")}catch(e){fail(e)}},
 play(b){const f=document.createElement("iframe");f.src="https://www.youtube-nocookie.com/embed/"+b.dataset.y+"?autoplay=1";f.allow="autoplay; encrypted-media; fullscreen";f.referrerPolicy="strict-origin-when-cross-origin";f.title="فيديو الشرح";b.replaceWith(f)},
 ppick(b){if(Q.ans!=null)return;Q.ans=+b.dataset.i;if(Q.ans===Q.qs[Q.i].a)Q.ok++;$app(quiz(),true);$("pn").focus()},
 async pnext(){Q.i++;Q.ans=null;$app(quiz(),true);if(Q.i>=Q.qs.length)try{await Store.savePractice(S.token,Q.id,Q.ok,Q.qs.length);await refresh()}catch(e){fail(e)}},
 pagain(){$app(V.p(Q.id))},
 async tgo(b){b.disabled=true;try{T=await Store.startTest(S.token,b.dataset.id);T.end=Date.now()+T.left*1000;T.ans=Local.get("t_"+T.id,{});$app(testView());tick()}catch(e){fail(e);b.disabled=false}},
 gch(b){Game.ch=+b.dataset.n;$app(Game.start(),true)},gplay(){Game.play()},gpick(b){Game.pick(+b.dataset.i)},gnext(){Game.next()},gmenu(){$app(Game.start())},
 mset(b){const f=Mirror.s.f;Mirror.set({d:{"3f":3*f,"2f":2*f,"1.5f":1.5*f,"f":f,"0.5f":f/2}[b.dataset.k]})},
 fsign(b){Field.set({sg:+b.dataset.v})},fprobe(){Field.set({on:!Field.s.on})},
 csign(b){Coulomb.set({[b.dataset.k]:+b.dataset.v})},chalf(){Coulomb.half()},cfree(){Coulomb.free()},clog(){Coulomb.log=[...Coulomb.log,{...Coulomb.s}].slice(-6);Coulomb.draw();Field.draw();Convex.draw()},cclear(){Coulomb.log=[];Coulomb.draw()},
 lamp(b){Lux.set({I:+b.dataset.i})},scol(b){Slit.set({c:b.dataset.k})},srun(){Slit.toggle()},
 rmed(b){Refract.set({m:b.dataset.k})},rcrit(){Refract.set({a:Math.round(Refract.calc(Refract.s).c*2)/2})},
 mlog(){const r=Mirror.calc(Mirror.s);if(r.none)return toast("لا توجد صورة لتسجيلها. حرّك الجسم أولاً.");Mirror.log=[...Mirror.log,{...Mirror.s,...r}].slice(-6);Mirror.draw()},mclear(){Mirror.log=[];Mirror.draw()}
};
addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(b){const f=A[b.dataset.act]||Admin.acts[b.dataset.act];if(f)f.call(A,b)}});
addEventListener("submit",async e=>{e.preventDefault();const f=e.target;
  if(f.id==="login"){const n=$("nm").value.trim().replace(/\s+/g," "),b=f.querySelector("button");let p=$("ph").value.replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g,"").replace(/^(00)?966/,"0").replace(/^00/,"0");if(/^5\d{8}$/.test(p))p="0"+p;
    if(n.split(" ").length<2||n.length<5)return $("le").textContent="اكتب اسمك الأول واسم العائلة.";if(!/^05\d{8}$/.test(p))return $("le").textContent="اكتب رقم الجوال من 10 أرقام ويبدأ بـ 05.";
    b.disabled=true;try{S=await Store.login(n,p);Local.set("me",S);await refresh();location.hash==="#home"||!location.hash?route():location.hash==="#admin"?go("home"):route()}catch(x){S=null;Local.del("me");if($("le"))$("le").textContent=errText(x);b.disabled=false}}
  else if(f.id==="tf"){const left=T.questions.filter((_,i)=>T.ans[i]==null).length;if(left&&!T.sure){T.sure=1;$("te").textContent=`بقي ${left} من الأسئلة دون إجابة. اضغط "سلّم الاختبار" مرة أخرى للتسليم.`;return}submitTest()}
  else Admin.submit(f)});
addEventListener("change",e=>{if(e.target.form&&e.target.form.id==="tf"){T.ans[+e.target.name.slice(1)]=+e.target.value;T.sure=0;$("te").textContent="";Local.set("t_"+T.id,T.ans)}else Admin.change(e.target)});
addEventListener("input",e=>{if(e.target.id==="sq")$("hits").innerHTML=iso(search(e.target.value));else Admin.input(e.target)});
let rw=innerWidth<640;addEventListener("resize",()=>{if(rw!==(rw=innerWidth<640)){Mirror.draw();Refract.draw();Lux.draw();Slit.draw();Coulomb.draw()}});
addEventListener("hashchange",()=>{route();$("app").focus({preventScroll:true})});
(async()=>{if(!S){shell("home");$app(V.enter())}
  try{await connected;$("demo").hidden=LIVE;D=await Store.content();await refresh()}catch(e){fail(e)}
  if(S||location.hash==="#admin")route()})();
