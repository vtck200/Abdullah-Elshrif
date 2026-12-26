// المجال الكهربائي حول شحنة نقطية: E = F / q ، والشحنات بالميكروكولوم والمسافة بالمتر
const Field = {
  s:{Q:1,sg:1,q:2,r:2,on:true,ang:-35}, done:{},
  f:x=>String(parseFloat(x.toPrecision(4))),
  calc(s){const E=9000*s.Q/(s.r*s.r);return {E,F:E*s.q*1e-6}},
  geo(){const m=innerWidth<640,W=m?460:900,H=m?460:470;return {m,W,H,cx:W/2,cy:H/2,u:m?70:71,fs:m?18:16}},
  svg(){const s=this.s,g=this.geo(),{E,F}=this.calc(s),col=s.sg>0?"#ff6248":"#58a6ff",A=s.ang*Math.PI/180,ux=Math.cos(A),uy=Math.sin(A),d=s.r*g.u,px=g.cx+ux*d,py=g.cy+uy*d,far=Math.hypot(g.W,g.H)/2;
    let lines="";const n=8+s.Q*4;
    for(let i=0;i<n;i++){const t=(i+.5)/n*2*Math.PI,c=Math.cos(t),v=Math.sin(t);lines+=`<path d="M${(g.cx+c*30).toFixed(1)} ${(g.cy+v*30).toFixed(1)}L${(g.cx+c*far).toFixed(1)} ${(g.cy+v*far).toFixed(1)}"/>`;
      for(const R of [1.25,2.25,3.4])lines+=`<path d="M7 0L-6 -6V6z" fill="#ffd95e" stroke="none" transform="translate(${(g.cx+c*R*g.u).toFixed(1)} ${(g.cy+v*R*g.u).toFixed(1)}) rotate(${(t*180/Math.PI+(s.sg>0?0:180)).toFixed(1)})"/>`}
    const rings=[1,2,3].map(r=>`<circle cx="${g.cx}" cy="${g.cy}" r="${r*g.u}" fill="none" stroke="#ffffff45" stroke-dasharray="3 6"/>`).join("");
    const L=28+Math.log10(F/.001)/2.35*52,o=s.sg,sx=px+ux*o*14,sy=py+uy*o*14,ex=sx+ux*o*L,ey=sy+uy*o*L,bg='style="paint-order:stroke;stroke:#0a2a5c;stroke-width:6px;stroke-linejoin:round"';
    const sym=(x,y,p,z)=>`<path d="M${x-z} ${y}h${2*z}${p?`M${x} ${y-z}v${2*z}`:""}" stroke="#07204a" stroke-width="${z/2}" stroke-linecap="round"/>`;
    const lab=(x,y,ar,v)=>`<text x="${x}" y="${y}" class="lab" direction="rtl" font-size="${g.fs}" font-weight="700" ${bg}>${ar} \u2066${v}\u2069</text>`;
    // اسم شحنة الاختبار يبقى داخل الرسم وبعيداً عن السهم
    const ly=py+(uy*o>0?-30:44),lx=Math.max(84,Math.min(g.W-84,px));
    return `<svg viewBox="0 0 ${g.W} ${g.H}" class="mirror" role="img" aria-label="مجال شحنة ${s.sg>0?"موجبة، خطوطه خارجة منها":"سالبة، خطوطه داخلة إليها"}. شدة المجال على بعد ${s.r} متر هي ${this.f(E)} نيوتن لكل كولوم">
      <defs><radialGradient id="halo" gradientUnits="userSpaceOnUse" cx="${g.cx}" cy="${g.cy}" r="${g.u*3.4}"><stop offset="0" stop-color="${col}" stop-opacity="${.45+s.Q*.09}"/><stop offset=".35" stop-color="${col}" stop-opacity="${.14+s.Q*.05}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs>
      <circle cx="${g.cx}" cy="${g.cy}" r="${g.u*3.4}" fill="url(#halo)"/><g stroke="#ffd95e" stroke-width="1.5" opacity=".6">${lines}</g>${rings}
      <path d="M${g.cx} ${g.cy}L${px} ${py}" stroke="#fff" stroke-width="2" stroke-dasharray="6 5"/>
      <circle cx="${g.cx}" cy="${g.cy}" r="26" fill="${col}"/>${sym(g.cx,g.cy,s.sg>0,11)}
      ${s.on?`<path d="M${sx} ${sy}L${ex} ${ey}" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M14 0L-8 -11V11z" fill="#fff" transform="translate(${ex} ${ey}) rotate(${s.ang+(o>0?0:180)})"/><circle cx="${px}" cy="${py}" r="14" fill="#7be0a8"/>${sym(px,py,true,6)}`:`<circle cx="${px}" cy="${py}" r="6" fill="#fff"/>`}
      <circle cx="${px}" cy="${py}" r="${g.m?26:22}" class="grab" style="fill:transparent"/>
      ${lab(g.cx,g.cy+(uy>.05?-36:48),"الشحنة",`Q = ${s.sg>0?"+":"−"}${s.Q} μC`)}${s.on?lab(lx,ly,"الاختبار",`q = +${s.q} μC`):lab(lx,ly,"نقطة","r = "+s.r+" m")}
      ${lab(g.cx,30,"المجال",`E = ${this.f(E)} N/C`)}</svg>`},
  tasks:[["a","قرّب شحنة الاختبار إلى 1 م، وشوف المجال يقوى",s=>s.r===1],["b","زد شحنة الاختبار q، وشوف القوة تزيد والمجال ما يتغير",()=>Field.qup],["c","خل الشحنة Q سالبة، وشوف الخطوط تنقلب للداخل",s=>s.sg<0],["d","شيل شحنة الاختبار، وشوف المجال باقي",s=>!s.on],["e","أوصل لمجال 1000 N/C",s=>Math.abs(Field.calc(s).E-1000)<1]],
  view(){const sy=x=>`<span class="sy" dir="ltr">${x}</span>`;return `<section class="band labhead">${xsw("field")}<h1>تجربة المجال الكهربائي</h1><p>اسحب شحنة الاختبار الخضراء حول الشحنة، وراقب السهم الأبيض: هذي القوة اللي تحس فيها داخل المجال.</p></section>
    <section class="stage" id="fstage"></section>
    <section class="band lab"><div class="ctl"><label for="fr">المسافة عن الشحنة ${sy("r")} <b id="fro"></b><input type="range" id="fr" min="1" max="3" step="0.5"></label>
      <label for="fq">شحنة الاختبار ${sy("q")} <b id="fqo"></b><input type="range" id="fq" min="1" max="5" step="1"></label><div class="chips" style="margin:0 0 20px"><button data-act="fprobe" id="fprobe"></button></div>
      <label for="fQ">الشحنة اللي تصنع المجال ${sy("Q")} <b id="fQo"></b><input type="range" id="fQ" min="1" max="5" step="1"></label><div class="chips" role="group" aria-label="نوع الشحنة Q"><button data-act="fsign" data-v="1">موجبة +</button><button data-act="fsign" data-v="-1">سالبة −</button></div></div>
    <div class="read" id="fread"></div></section>
    <section class="band two"><div><h2>مهمات التجربة</h2><ul class="tasks" id="ftasks"></ul></div>
    <div><h2>وش تلاحظ؟</h2><p>المجال هو المنطقة حول الشحنة اللي يوصل لها تأثيرها. كل ما قربت صار أقوى، وكل ما بعدت ضعف.</p><p>خطوط المجال تخرج من الشحنة الموجبة وتدخل إلى السالبة.</p><p>المجال موجود حتى لو ما فيه شحنة اختبار. أما القوة فما تظهر إلا إذا حطيت شحنة داخل المجال.</p><a class="more" href="#l-9-1">اقرأ درس المجال الكهربائي</a></div></section>`},
  draw(){const $=Lab.el,s=this.s,{E,F}=this.calc(s),f=this.f,l=x=>`<span dir="ltr">${x}</span>`,y=x=>`<span class="sy in" dir="ltr">${x}</span>`;if(!$("fstage"))return;
    $("fstage").innerHTML=this.svg();$("fr").value=s.r;$("fq").value=s.q;$("fQ").value=s.Q;$("fro").innerHTML=l(s.r+" m");$("fqo").innerHTML=l(s.q+" μC");$("fQo").innerHTML=l(s.Q+" μC");
    Lab.press("[data-act=fsign]","v",s.sg);$("fprobe").textContent=s.on?"شيل شحنة الاختبار":"رجّع شحنة الاختبار";$("fq").disabled=!s.on;
    const rows=[["المجال","E","N/C",f(E)],["القوة","F","نيوتن N",s.on?f(F):"لا توجد"],["شحنة الاختبار","q","كولوم C",s.on?s.q+"×10⁻⁶":"لا توجد"],["الشحنة اللي تصنع المجال","Q","كولوم C",(s.sg>0?"":"−")+s.Q+"×10⁻⁶"],["المسافة","r","متر m",s.r]];
    $("fread").innerHTML=`<p class="state" aria-live="polite">${s.sg>0?"الشحنة موجبة: المجال خارج منها":"الشحنة سالبة: المجال داخل إليها"}</p><h2>شدة المجال ${l(`E = ${f(E)} N/C`)}</h2>
      <h3 style="margin-top:18px">الأسماء والرموز</h3><table class="keys"><thead><tr><th>الاسم</th><th>الرمز</th><th>الوحدة</th><th>هنا</th></tr></thead><tbody>${rows.map(([n,k,u,v])=>`<tr><td>${n}</td><td><span class="sy" dir="ltr">${k}</span></td><td><bdi>${u}</bdi></td><td><bdi>${v}</bdi></td></tr>`).join("")}</tbody></table>
      <h3 style="margin-top:18px">الحل بالخطوات</h3>${s.on?`<ol class="steps"><li>اكتب القانون: المجال يساوي القوة على الشحنة${l("E = F / q")}</li><li>القوة ${y("F")} على شحنة الاختبار${l(f(F)+" N")}</li><li>اقسمها على شحنة الاختبار ${y("q")}${l(`${f(F)} ÷ (${s.q}×10⁻⁶) = ${f(E)} N/C`)}</li></ol>`:"<p>ما فيه شحنة اختبار، فما فيه قوة. لكن المجال موجود في مكانه. رجّع الشحنة عشان تشوف الحساب.</p>"}`;
    Lab.list(this,"ftasks")},
  set(o){if(o.q>this.s.q)this.qup=true;this.touched=true;Object.assign(this.s,o);this.draw()},
  mount(){this.touched=false;this.draw();for(const [i,k] of [["fr","r"],["fq","q"],["fQ","Q"]])Lab.el(i).oninput=e=>this.set({[k]:+e.target.value});
    Lab.drag(Lab.el("fstage"),(x,y)=>{const g=this.geo(),dx=x-g.cx,dy=y-g.cy;if(Math.hypot(dx,dy)<8)return;this.set({r:Math.max(1,Math.min(3,Math.round(Math.hypot(dx,dy)/g.u*2)/2)),ang:Math.round(Math.atan2(dy,dx)*180/Math.PI)})})}
};
