// تجربة المرآة المحدبة (كرة لامعة): 1/f = 1/do + 1/di ، و f سالب. الأطوال بالسنتمتر
const Convex = {
  s:{D:8,d:2,h:1}, done:{},
  n:x=>String(parseFloat(x.toPrecision(4))).replace("-","−"),
  calc({D,d,h}){const r=D/2,f=-r/2,di=f*d/(d-f),m=-di/d;return {r,f,di,m,hi:m*h,a:1/f,b:1/d}},
  geo(){const m=innerWidth<640;return m?{m,W:460,H:400,X:300,S:23,fs:18}:{m,W:900,H:500,X:480,S:34,fs:16}},
  svg(){const s=this.s,c=this.calc(s),g=this.geo(),{W,H,X,S,fs}=g,Y=g.m?170:216,px=x=>(X+x*S).toFixed(1),py=y=>(Y-y*S).toFixed(1),L=-X/S-1,F=-c.f,I=-c.di;
    const ln=(a,b,p,q,k)=>`<line x1="${px(a)}" y1="${py(b)}" x2="${px(p)}" y2="${py(q)}" class="${k}"/>`;
    const head=(x,y,ang)=>`<path d="M9 0L-7 -7V7z" fill="#ff6248" transform="translate(${px(x)} ${py(y)}) rotate(${ang})"/>`,deg=(dx,dy)=>Math.atan2(-dy,dx)*180/Math.PI;
    const y2=s.h*c.r/(c.r+s.d),k1=s.h/F,t1=Math.min(3,-L*.4);
    const arrow=(x,y,k)=>`<g class="${k}"><line x1="${px(x)}" y1="${Y}" x2="${px(x)}" y2="${(Y-y*S+8).toFixed(1)}"/><path d="M${px(x)} ${py(y)}l-7 13h14z"/></g>`;
    const dot=(x,l)=>`<circle cx="${px(x)}" cy="${Y}" r="5" class="dot"/><text x="${px(x)}" y="${Y+fs+9}" class="pt" font-size="${fs+2}">${l}</text>`;
    const yd=H-66,dim=(a,b)=>`<path d="M${px(a)} ${yd}H${px(b)}M${px(a)} ${yd-7}v14M${px(b)} ${yd-7}v14" stroke="#fff" stroke-width="1.5"/>`;
    const ar=(x,anc,t,v)=>`<text x="${x}" y="${yd+27}" font-size="${fs}" text-anchor="${anc}">${t}</text><text x="${x}" y="${yd+50}" font-size="${fs}" font-weight="700" text-anchor="${anc}">${v}</text>`;
    return `<svg viewBox="0 0 ${W} ${H}" class="mirror" role="img" aria-label="مرآة محدبة قطرها ${s.D} سم، والجسم على بعد ${s.d} سم، والصورة خلف المرآة على بعد ${this.n(I)} سم">
      <defs><radialGradient id="ball" cx=".32" cy=".3" r=".8"><stop offset="0" stop-color="#eaf7ff"/><stop offset=".35" stop-color="#9fcbe6"/><stop offset="1" stop-color="#2d5f93"/></radialGradient></defs>
      <circle cx="${px(c.r)}" cy="${Y}" r="${c.r*S}" fill="url(#ball)" opacity=".5"/><circle cx="${px(c.r)}" cy="${Y}" r="${c.r*S}" fill="none" stroke="var(--sky)" stroke-width="3"/>
      <line x1="0" y1="${Y}" x2="${W}" y2="${Y}" class="axis"/><line x1="${X}" y1="${Y-120}" x2="${X}" y2="${yd}" class="plane"/>
      ${ln(-s.d,s.h,0,s.h,"ray")}${ln(0,s.h,L,s.h-k1*L,"ray")}${head(-s.d/2,s.h,0)}${head(-t1,s.h+k1*t1,deg(-1,k1))}
      ${ln(-s.d,s.h,0,y2,"ray")}${ln(0,y2,L,y2+(y2-s.h)/s.d*L,"ray")}
      ${ln(0,s.h,F,0,"ext")}${ln(0,y2,c.r,0,"ext")}
      ${dot(F,"F")}${dot(c.r,"C")}${arrow(-s.d,s.h,"obj")}${arrow(I,c.hi,"img")}
      <circle cx="${px(-s.d)}" cy="${py(s.h)}" r="${g.m?22:18}" class="grab"/>
      ${dim(-s.d,0)}${dim(0,I)}${ar(X-12,"end","بعد الجسم",`do = ${s.d} cm`)}${ar(X+12,"start","بعد الصورة",`di = ${this.n(c.di)} cm`)}</svg>`},
  tasks:[["a","بعّد الجسم إلى 12 cm، وشوف الصورة تقرب من F وتصغر",s=>s.d===12],["b","قرّب الجسم إلى 1 cm، وشوف الصورة تكبر وتبقى أصغر من الجسم",s=>s.d===1],["c","كبّر الكرة إلى قطر 12 cm، وشوف F تبعد",s=>s.D===12],["d","أوصل إلى بعد صورة يساوي −2 cm",s=>Math.abs(Convex.calc(s).di+2)<.001]],
  view(){const sy=x=>`<span class="sy" dir="ltr">${x}</span>`;return `<section class="band labhead">${xsw("convex")}<h1>تجربة المرآة المحدبة</h1><p>هذي كرة لامعة. اسحب الجسم الأبيض قدامها، وشوف صورته الصفراء وين تتكون داخل الكرة.</p></section>
    <section class="stage" id="vstage"></section>
    <section class="band lab"><div class="ctl"><label for="vD">قطر الكرة <b id="vDo"></b><input type="range" id="vD" min="4" max="12" step="2"></label>
      <label for="vd">بعد الجسم ${sy("do")} <b id="vdo"></b><input type="range" id="vd" min="1" max="12" step="0.5"></label>
      <label for="vh">طول الجسم ${sy("ho")} <b id="vho"></b><input type="range" id="vh" min="0.5" max="3" step="0.5"></label></div>
    <div class="read" id="vread"></div></section>
    <section class="band two"><div><h2>مهمات التجربة</h2><ul class="tasks" id="vtasks"></ul></div>
    <div><h2>وش تلاحظ؟</h2><p>مهما حركت الجسم، صورة المرآة المحدبة دائماً خيالية ومعتدلة وأصغر من الجسم.</p><p>الأشعة الحمراء ترتد وتتفرق. نمد خطوطها للخلف (الخطوط المتقطعة)، والمكان اللي تتقاطع فيه هو مكان الصورة.</p><p>مثالها مرآة السيارة الجانبية: تصغّر الأشياء، فتشوف مساحة أكبر.</p><a class="more" href="#l-5-2">اقرأ درس المرايا الكروية</a></div></section>`},
  draw(){const $=Lab.el,s=this.s,c=this.calc(s),n=this.n,l=x=>`<span dir="ltr">${x}</span>`,y=x=>`<span class="sy in" dir="ltr">${x}</span>`;if(!$("vstage"))return;
    $("vstage").innerHTML=this.svg();for(const [k,o] of [["D","vDo"],["d","vdo"],["h","vho"]]){$("v"+k).value=s[k];$(o).innerHTML=l(s[k]+" cm")}
    const rows=[["نصف القطر","r",n(c.r)],["البعد البؤري","f",n(c.f)],["بعد الجسم","do",s.d],["بعد الصورة","di",n(c.di)],["طول الجسم","ho",s.h],["طول الصورة","hi",n(c.hi)]];
    $("vread").innerHTML=`<p class="state" aria-live="polite">صورة خيالية معتدلة مصغرة</p><h2>بعد الصورة ${l(`di = ${n(c.di)} cm`)}</h2>
      <h3 style="margin-top:18px">الأسماء والرموز</h3><table class="keys"><thead><tr><th>الاسم</th><th>الرمز</th><th>هنا</th></tr></thead><tbody>${rows.map(([a,b,v])=>`<tr><td>${a}</td><td><span class="sy" dir="ltr">${b}</span></td><td>${l(v+" cm")}</td></tr>`).join("")}</tbody></table>
      <h3 style="margin-top:18px">الحل بالخطوات</h3><ol class="steps"><li>اقسم القطر على 2 يطلع نصف القطر ${y("r")}${l(`${s.D} ÷ 2 = ${n(c.r)}`)}</li><li>اقسم نصف القطر على 2 يطلع البعد البؤري ${y("f")}، وحط قدامه سالب لأنها محدبة${l(`${n(c.r)} ÷ 2 = ${n(-c.f)} → f = ${n(c.f)}`)}</li><li>اكتب القانون${l("1/di = 1/f − 1/do")}</li><li>عوّض واحسب${l(`1 ÷ (${n(c.f)}) = ${n(c.a)}`)}${l(`1 ÷ ${s.d} = ${n(c.b)}`)}${l(`${n(c.a)} − ${n(c.b)} = ${n(c.a-c.b)}`)}</li><li>اقلب الناتج: اقسم 1 عليه${l(`di = 1 ÷ (${n(c.a-c.b)}) = ${n(c.di)} cm`)}</li><li>معنى السالب<span>الصورة خيالية خلف المرآة</span></li></ol>`;
    Lab.list(this,"vtasks")},
  set(o){this.touched=true;Object.assign(this.s,o);this.draw()},
  mount(){this.touched=false;this.draw();for(const k of ["D","d","h"])Lab.el("v"+k).oninput=e=>this.set({[k]:+e.target.value});
    Lab.drag(Lab.el("vstage"),x=>{const g=this.geo(),d=Math.max(1,Math.min(12,Math.round((g.X-x)/g.S*2)/2));if(d!==this.s.d)this.set({d})})}
};
