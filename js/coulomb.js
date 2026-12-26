// قانون كولوم: F = K q1 q2 / r². الشحنات بالميكروكولوم والمسافة بالمتر
const Coulomb = {
  s:{a:2,b:3,sa:1,sb:-1,r:.1}, done:{}, log:[], off:null,
  // نص عربي يليه رمز لاتيني داخل الرسم: الاتجاه من اليمين والرمز معزول
  tx:(x,y,fs,ar,v,st="")=>`<text x="${x}" y="${y}" class="lab" direction="rtl" font-size="${fs}" font-weight="700" ${st}>${ar} \u2066${v}\u2069</text>`,
  f:x=>String(parseFloat(x.toPrecision(4))),
  calc(s){const k=9e-3*s.a*s.b,r2=s.r*s.r;return {k,r2,F:k/r2,rep:s.sa===s.sb}},
  geo(){const m=innerWidth<640,W=m?460:900;return {m,W,H:m?318:340,cy:m?140:150,R:m?22:26,min:m?58:70,max:m?250:480,fs:m?18:16}},
  px(r){const g=this.geo();return g.min+(r-.005)/.095*(g.max-g.min)},
  svg(){const s=this.s,g=this.geo(),{F,rep}=this.calc(s),cx=g.W/2,d=this.off??this.px(s.r),still=this.off==null,L=Math.min(g.m?62:150,18+Math.max(0,Math.log10(F/.01))*(g.m?9:22));
    const ch=(x,q,sg,n)=>{const c=sg>0?"#ff6248":"#58a6ff",R=g.R;return `<circle cx="${x}" cy="${g.cy}" r="${R+14}" fill="${c}" opacity=".16"/><circle cx="${x}" cy="${g.cy}" r="${R}" fill="${c}"/><path d="M${x-10} ${g.cy}h20${sg>0?`M${x} ${g.cy-10}v20`:""}" stroke="#07204a" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${g.cy}" r="${R+6}" class="grab" style="fill:transparent" data-n="${n}"/>`};
    // السهم فوق كل شحنة: للخارج في التنافر وللداخل في التجاذب
    const ar=(x,dir)=>{const y=g.cy-g.R-24,l=L,x2=x+dir*l;return `<path d="M${x} ${y}H${x2-dir*8}" stroke="#ffd95e" stroke-width="5" stroke-linecap="round"/><path d="M${x2+dir*4} ${y}l${-dir*15} -9v18z" fill="#ffd95e"/>`};
    const x1=cx-d/2,x2=cx+d/2,y=g.cy+g.R+30,o=rep?1:-1;
    // في التجاذب من قرب يتقابل السهمان، فنرفع الثاني قليلاً
    const near=!rep&&2*L+20>d;
    return `<svg viewBox="0 0 ${g.W} ${g.H}" class="mirror" role="img" aria-label="شحنتان ${rep?"متشابهتان تتنافران":"مختلفتان تتجاذبان"} بقوة ${this.f(F)} نيوتن">
      ${still?`<path d="M${x1} ${y}H${x2}M${x1} ${y-8}v16M${x2} ${y-8}v16" stroke="#fff" stroke-width="1.5"/><path d="M${x1} ${g.cy+g.R+4}V${y-8}M${x2} ${g.cy+g.R+4}V${y-8}" class="plane"/>${this.tx(cx,y+28,g.fs+1,"المسافة",`r = ${s.r} m`)}`:""}
      ${ch(x1,s.a,s.sa,1)}${ch(x2,s.b,s.sb,2)}
      ${still?ar(x1,-o)+(near?`<g transform="translate(0 -26)">${ar(x2,o)}</g>`:ar(x2,o)):""}
      <text x="${Math.min(x1,cx-72)}" y="${g.H-40}" class="lab" font-size="${g.fs}">الشحنة الأولى</text><text x="${Math.max(x2,cx+72)}" y="${g.H-40}" class="lab" font-size="${g.fs}">الشحنة الثانية</text><text x="${Math.min(x1,cx-72)}" y="${g.H-14}" class="lab" font-size="${g.fs}" font-weight="700">q1 = ${s.sa>0?"+":"−"}${s.a} μC</text><text x="${Math.max(x2,cx+72)}" y="${g.H-14}" class="lab" font-size="${g.fs}" font-weight="700">q2 = ${s.sb>0?"+":"−"}${s.b} μC</text>
      ${this.tx(cx,28,g.fs+4,"القوة",`F = ${this.f(F)} N`,'style="fill:#ffd95e"')}</svg>`},
  tasks:[["a","خل الشحنتين متشابهتين، وشوف التنافر",s=>s.sa===s.sb],["b","خل الشحنتين مختلفتين، وشوف التجاذب",s=>s.sa!==s.sb],["c","قرّب المسافة للنصف، وشوف القوة تصير 4 أضعاف",()=>Coulomb.halved],["d","أوصل إلى قوة أكبر من 1000 نيوتن",s=>Coulomb.calc(s).F>1000]],
  view(){const q=(k,n)=>`<label for="c${k}">مقدار الشحنة ${n} <span class="sy" dir="ltr">${k==="a"?"q1":"q2"}</span> <b id="c${k}o"></b><input type="range" id="c${k}" min="0.2" max="4" step="0.2"></label><div class="chips" role="group" aria-label="نوع الشحنة ${n}" style="margin:0 0 20px"><button data-act="csign" data-k="s${k}" data-v="1">موجبة +</button><button data-act="csign" data-k="s${k}" data-v="-1">سالبة −</button></div>`;
    return `<section class="band labhead">${xsw("coulomb")}<h1>تجربة قانون كولوم</h1><p>اسحب الشحنتين لتقرّبهم أو تبعّدهم، وغيّر مقدارهم ونوعهم، وراقب القوة.</p></section>
    <section class="stage" id="cstage"></section>
    <section class="band lab"><div class="ctl"><label for="cr">المسافة بين الشحنتين <span class="sy" dir="ltr">r</span> <b id="cro"></b><input type="range" id="cr" min="0.005" max="0.1" step="any"></label>
      <div class="chips" style="margin:0 0 20px"><button data-act="chalf">قرّب للنصف</button><button data-act="cfree">أفلت الشحنتين</button></div>${q("a","الأولى")}${q("b","الثانية")}</div>
    <div class="read" id="cread"></div></section>
    <section class="band two"><div><h2>مهمات التجربة</h2><ul class="tasks" id="ctasks"></ul>
      <h2 style="margin-top:28px">وش تلاحظ؟</h2><p>المتشابهة تتنافر والمختلفة تتجاذب. والقوة على الشحنتين متساوية دائماً، حتى لو كانت وحدة أكبر من الثانية.</p><p>المسافة تأثيرها أقوى لأننا نضربها في نفسها. إذا قربت المسافة للنصف، زادت القوة 4 أضعاف.</p><p>طول السهم والمسافة في الرسم للتقريب، والأرقام هي الدقيقة.</p><a class="more" href="#l-8-2">اقرأ درس القوة الكهربائية</a></div>
    <div><h2>جدول القراءات</h2><div class="chips"><button data-act="clog">سجّل القراءة</button><button data-act="cclear">امسح</button></div><div class="scroll" id="ctab"></div></div></section>`},
  draw(){const $=Lab.el,s=this.s,c=this.calc(s),f=this.f;if(!$("cstage"))return;
    $("cstage").innerHTML=this.svg();$("cr").value=s.r;$("cro").innerHTML=`<span dir="ltr">${s.r} m</span>`;
    for(const k of ["a","b"]){$("c"+k).value=s[k];$("c"+k+"o").innerHTML=`<span dir="ltr">${s[k]} μC</span>`;Lab.press(`[data-act=csign][data-k=s${k}]`,"v",s["s"+k])}
    $("cread").innerHTML=`<p class="state" aria-live="polite">${c.rep?"شحنتان متشابهتان":"شحنتان مختلفتان"}</p><h2>${c.rep?"قوة تنافر":"قوة تجاذب"} <span dir="ltr">F = ${f(c.F)} N</span></h2>
      <h3 style="margin-top:18px">الأسماء والرموز</h3><table class="keys"><thead><tr><th>الاسم</th><th>الرمز</th><th>الوحدة</th><th>هنا</th></tr></thead><tbody>${[["القوة","F","نيوتن N",f(c.F)],["ثابت كولوم","K","N·m²/C²","9×10⁹"],["الشحنة الأولى","q1","كولوم C",s.a+"×10⁻⁶"],["الشحنة الثانية","q2","كولوم C",s.b+"×10⁻⁶"],["المسافة","r","متر m",s.r]].map(([n,y,u,v])=>`<tr><td>${n}</td><td><span class="sy" dir="ltr">${y}</span></td><td><bdi>${u}</bdi></td><td><span dir="ltr">${v}</span></td></tr>`).join("")}</tbody></table><p>الرمز <span class="sy" dir="ltr">μ</span> اسمه مايكرو، ومعناه <span dir="ltr">×10⁻⁶</span>.</p>
      <h3 style="margin-top:18px">الحل بالخطوات</h3><ol class="steps"><li>اكتب القانون<span dir="ltr">F = K q1 q2 / r²</span></li><li>اضرب الثابت <span class="sy in" dir="ltr">K</span> في الشحنتين <span class="sy in" dir="ltr">q1 q2</span><span dir="ltr">9×10⁹ × ${s.a}×10⁻⁶ × ${s.b}×10⁻⁶ = ${f(c.k)}</span></li><li>اضرب المسافة <span class="sy in" dir="ltr">r</span> في نفسها، وهذي <span class="sy in" dir="ltr">r²</span><span dir="ltr">${s.r} × ${s.r} = ${f(c.r2)}</span></li><li>اقسم، والناتج هو القوة <span class="sy in" dir="ltr">F</span><span dir="ltr">${f(c.k)} ÷ ${f(c.r2)} = ${f(c.F)} N</span></li><li>حدد النوع<span>${c.rep?"متشابهة، إذن تنافر":"مختلفة، إذن تجاذب"}</span></li></ol>`;
    $("ctab").innerHTML=this.log.length?`<table><thead><tr><th>الأولى <bdi>q1 (μC)</bdi></th><th>الثانية <bdi>q2 (μC)</bdi></th><th>المسافة <bdi>r (m)</bdi></th><th>القوة <bdi>F (N)</bdi></th><th>النوع</th></tr></thead><tbody>${this.log.map(x=>`<tr><td><span dir="ltr">${x.sa>0?"+":"−"}${x.a}</span></td><td><span dir="ltr">${x.sb>0?"+":"−"}${x.b}</span></td><td>${x.r}</td><td>${f(this.calc(x).F)}</td><td>${x.sa===x.sb?"تنافر":"تجاذب"}</td></tr>`).join("")}</tbody></table>`:"<p style='margin-top:14px'>سجّل قراءة، ثم غيّر المسافة وسجّل ثانية وقارن بينهم.</p>";
    Lab.list(this,"ctasks")},
  set(o){cancelAnimationFrame(this.raf);this.off=null;this.touched=true;Object.assign(this.s,o);this.draw()},
  half(){const r=Math.round(this.s.r/2*1e6)/1e6;if(r<.005)return toast("وصلت لأقرب مسافة. بعّد الشحنتين أول.");this.halved=true;this.set({r})},
  free(){if(this.off!=null)return;const g=this.geo(),d0=this.px(this.s.r),rep=this.calc(this.s).rep,d1=rep?g.W-2*g.R-30:2*g.R+2,T=rep?900:700;let t0=0;
    const st=n=>{if(!Lab.el("cstage"))return this.off=null;t0=t0||n;const t=Math.min(1,(n-t0)/T),e=rep?1-(1-t)*(1-t):t*t*t;this.off=d0+(d1-d0)*e;Lab.el("cstage").innerHTML=this.svg();
      if(n-t0<T+700)this.raf=requestAnimationFrame(st);else{this.off=null;this.draw()}};this.raf=requestAnimationFrame(st)},
  mount(){this.touched=false;this.off=null;this.draw();for(const [i,k] of [["cr","r"],["ca","a"],["cb","b"]])Lab.el(i).oninput=e=>this.set({[k]:k==="r"?Math.round(e.target.value*200)/200:+e.target.value});Lab.el("cr").onkeydown=e=>{const d={ArrowLeft:1,ArrowUp:1,ArrowRight:-1,ArrowDown:-1}[e.key];if(d){e.preventDefault();this.set({r:Math.max(.005,Math.min(.1,(Math.round(this.s.r*200)+d)/200))})}};
    Lab.drag(Lab.el("cstage"),x=>{const g=this.geo(),r=Math.max(.005,Math.min(.1,Math.round((.005+(2*Math.abs(x-g.W/2)-g.min)/(g.max-g.min)*.095)*200)/200));if(r!==this.s.r)this.set({r})})}
};
