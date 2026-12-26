// أدوات مشتركة بين تجربتي الضوء
const Lab = {
  el:i=>document.getElementById(i),
  num:(x,u="")=>`<span dir="ltr">${Math.round(x*100)/100}${u?" "+u:""}</span>`,
  list(o,id){o.tasks.forEach(([k,,f])=>{if(o.touched&&f(o.s))o.done[k]=1});
    Lab.el(id).innerHTML=o.tasks.map(([k,l])=>`<li class="${o.done[k]?"ok":""}"><i aria-hidden="true"></i><span>${l}</span>${o.done[k]?'<span class="sr">، تمت</span>':""}</li>`).join("")},
  press(sel,key,v){document.querySelectorAll(sel).forEach(b=>b.setAttribute("aria-pressed",b.dataset[key]===String(v)))},
  drag(st,fn){let on=false;st.onpointerdown=e=>{if(!e.target.closest(".grab"))return;on=true;st.setPointerCapture(e.pointerId);e.preventDefault()};
    st.onpointermove=e=>{if(!on)return;const v=st.querySelector("svg"),b=v.getBoundingClientRect(),V=v.viewBox.baseVal;fn((e.clientX-b.left)/b.width*V.width,(e.clientY-b.top)/b.height*V.height)};
    st.onpointerup=st.onpointercancel=()=>on=false}
};

// الاستضاءة: E = I / r²
const Lux = {
  s:{r:1,I:200}, done:{},
  E:s=>s.I/(s.r*s.r),
  geo(){const m=innerWidth<640,W=m?460:900,H=m?470:450,top=64,floor=H-64;return {m,W,H,floor,k:(floor-top)/4,cx:m?128:270,half:m?25:36,cell:m?45:64,gx:m?262:560,fs:m?18:16}},
  svg(){const {r}=this.s,g=this.geo(),E=this.E(this.s),y=g.floor-r*g.k,hw=r*g.half,op=(.08+.92*Math.sqrt(E/400)).toFixed(2),G=g.cell*4,gy=(g.floor+30-G)/2+8,side=r*g.cell,n=r*r;
    const count=n===1?"مربع واحد":Number.isInteger(n)?n+(n>10?" مربعاً":" مربعات"):n+" مربع";
    let grid="";for(let i=0;i<=4;i++)grid+=`<path d="M${g.gx+i*g.cell} ${gy}v${G}M${g.gx} ${gy+i*g.cell}h${G}"/>`;
    const dx=g.cx-Math.max(hw,34)-(g.m?0:22),lx=Math.max(g.m?24:30,Math.min(dx,g.cx-60));
    return `<svg viewBox="0 0 ${g.W} ${g.H}" class="mirror" role="img" aria-label="مصباح على ارتفاع ${r} متر، يتوزع ضوؤه على ${count}">
      <defs><linearGradient id="cone" x1="0" y1="${y}" x2="0" y2="${g.floor}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffc933" stop-opacity=".95"/><stop offset="1" stop-color="#ffc933" stop-opacity="${(op*.55).toFixed(2)}"/></linearGradient></defs>
      <path d="M${g.cx} ${y}L${g.cx-hw} ${g.floor}H${g.cx+hw}Z" fill="url(#cone)"/>
      <rect x="${g.cx-hw}" y="${g.floor-3}" width="${hw*2}" height="7" fill="#ffc933" opacity="${op}"/>
      <path d="M${g.cx-g.half*4-12} ${g.floor+4}H${g.cx+g.half*4+12}" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      <path d="M${g.cx} 0V${y-26}" stroke="#ffffff80" stroke-width="2"/><path d="M${g.cx-20} ${y-6}L${g.cx-9} ${y-27}H${g.cx+9}L${g.cx+20} ${y-6}Z" fill="var(--sky)"/>
      <circle cx="${g.cx}" cy="${y}" r="9" fill="#fff6d0"/><circle cx="${g.cx}" cy="${y-6}" r="32" class="grab"/>
      <path d="M${lx} ${y}V${g.floor}M${lx-6} ${y}h12M${lx-6} ${g.floor}h12" stroke="#fff" stroke-width="1.5"/>
      <text x="${lx+(g.m?8:-10)}" y="${(y+g.floor)/2+6}" font-size="${g.fs+2}" text-anchor="${g.m?"start":"end"}" font-weight="700" style="paint-order:stroke;stroke:#0b2c5e;stroke-width:5px">${r} m</text>
      <text x="${g.cx}" y="${g.floor+34}" class="lab" font-size="${g.fs}">الطاولة من الجنب</text>
      <rect x="${g.gx}" y="${gy}" width="${side}" height="${side}" fill="#ffc933" opacity="${op}"/><g stroke="#ffffff70" stroke-width="1.5" fill="none">${grid}</g>
      <rect x="${g.gx}" y="${gy}" width="${side}" height="${side}" fill="none" stroke="#ffc933" stroke-width="3"/>
      <text x="${g.gx+G/2}" y="${gy-16}" class="lab" font-size="${g.fs+2}" font-weight="700">الضوء على ${count}</text>
      <text x="${g.gx+G/2}" y="${g.floor+34}" class="lab" font-size="${g.fs}">الطاولة من فوق</text></svg>`},
  tasks:[["a","ارفع المصباح إلى 2 م، وشوف الاستضاءة تصير الربع",s=>s.r===2],["b","ارفعه إلى 3 م، وشوفها تصير التُسع",s=>s.r===3],["c","أوصل إلى 100 لوكس بمصباح 400 شمعة",s=>s.I===400&&s.r===2],["d","أوصل إلى أضعف استضاءة ممكنة",s=>s.I===100&&s.r===4]],
  view(){return `<section class="band labhead">${xsw("lux")}<h1>تجربة الاستضاءة</h1><p>اسحب المصباح لفوق وتحت، أو حرّك المؤشر، وراقب الضوء كيف يتوزع على الطاولة.</p></section>
    <section class="stage" id="lstage"></section>
    <section class="band lab"><div class="ctl"><label for="lr">بُعد المصباح عن الطاولة <b id="lro"></b><input type="range" id="lr" min="1" max="4" step="0.5"></label>
      <p style="margin:0 0 8px;font-weight:500">قوة المصباح</p><div class="chips" role="group" aria-label="قوة المصباح">${[100,200,400].map(i=>`<button data-act="lamp" data-i="${i}">${i} شمعة</button>`).join("")}</div></div>
    <div class="read" id="lread" aria-live="polite"></div></section>
    <section class="band two"><div><h2>مهمات التجربة</h2><ul class="tasks" id="ltasks"></ul></div>
    <div><h2>وش تلاحظ؟</h2><p>المصباح ما تغيّر، وضوؤه هو نفسه. لكن لما يبعد يتوزع على مساحة أكبر، فيقل نصيب كل مربع.</p><p>إذا صارت المسافة الضعف، يتوزع الضوء على 4 مربعات، فتصير الاستضاءة الربع. لهذا نقسم على مربع المسافة.</p><a class="more" href="#l-4-1">اقرأ درس الاستضاءة</a></div></section>`},
  draw(){const $=Lab.el,s=this.s,E=this.E(s),n=s.r*s.r;if(!$("lstage"))return;
    $("lstage").innerHTML=this.svg();$("lr").value=s.r;$("lro").innerHTML=Lab.num(s.r,"m");Lab.press("[data-act=lamp]","i",s.I);
    const part={1:"هذي أقوى استضاءة لهذا المصباح",4:"صارت ربع اللي كانت عند 1 م",9:"صارت تُسع اللي كانت عند 1 م",16:"صارت جزءاً من 16 من اللي كانت عند 1 م"}[n]||`أضعف ${Lab.num(n)} مرة من اللي كانت عند 1 م`;
    $("lread").innerHTML=`<p class="state">الاستضاءة على الطاولة</p><h2>${Lab.num(E,"lx")}</h2><p>${part}.</p>
      <dl><div><dt>المصباح I</dt><dd>${Lab.num(s.I,"cd")}</dd></div><div><dt>المسافة r</dt><dd>${Lab.num(s.r,"m")}</dd></div><div><dt>مربع المسافة</dt><dd>${Lab.num(n)}</dd></div></dl>
      <p class="work" dir="ltr">E = I / r² = ${s.I} / (${s.r} × ${s.r}) = ${Math.round(E*100)/100} lx</p>`;Lab.list(this,"ltasks")},
  set(o){this.touched=true;Object.assign(this.s,o);this.draw()},
  mount(){this.touched=false;this.draw();Lab.el("lr").oninput=e=>this.set({r:+e.target.value});
    Lab.drag(Lab.el("lstage"),(x,y)=>{const g=this.geo(),r=Math.max(1,Math.min(4,Math.round((g.floor-y-6)/g.k*2)/2));if(r!==this.s.r)this.set({r})})}
};

// الحيود من فتحة واحدة: كل نقطة في الفتحة مصدر موجة صغيرة (هيجنز)، ونجمعها. الأطوال بالميكرومتر
const Slit = {
  s:{w:5,c:"red"}, done:{}, run:true, H:12,
  cols:{red:["أحمر",.7,[255,98,72]],green:["أخضر",.55,[92,226,120]],blue:["أزرق",.45,[96,160,255]]},
  geo(){const m=innerWidth<640,W=m?460:900,F=m?380:420,u=F/this.H;return {m,W,F,u,top:40,bx:m?120:250,sx:m?372:740,fs:m?18:16}},
  field(){const g=this.geo(),[,lam]=this.cols[this.s.c],w=this.s.w,k=2*Math.PI/lam,ny=180,q=ny/this.H,nx=Math.round(g.sx/g.u*q),b=g.bx/g.u,N=Math.max(8,Math.ceil(w/lam*5)),dy=w/N,A=new Float32Array(nx*ny),C=new Float32Array(nx*ny),S=new Float32Array(nx*ny),I=new Float32Array(ny),amp=dy/Math.sqrt(lam);
    for(let i=0;i<nx;i++){const x=(i+.5)/q-b;
      for(let j=0;j<ny/2;j++){let re=0,im=0;
        if(x<0){re=Math.cos(k*x)*.8;im=Math.sin(k*x)*.8}
        else{const y=(j+.5)/q-this.H/2;for(let n=0;n<N;n++){const d=y+w/2-(n+.5)*dy,r=Math.max(.12,Math.hypot(x,d)),a=amp*x/(r*Math.sqrt(r)),p=k*r-Math.PI/4;re+=a*Math.cos(p);im+=a*Math.sin(p)}}
        const m2=re*re+im*im,mg=Math.sqrt(m2)||1e-9,G=Math.min(1,Math.pow(mg,.7));
        for(const jj of [j,ny-1-j]){const o=jj*nx+i;A[o]=G;C[o]=re/mg;S[o]=im/mg;if(i===nx-1)I[jj]=m2}}}
    const mx=Math.max(...I);return {nx,ny,A,C,S,I:Array.from(I,v=>v/mx)}},
  paint(t){const cv=Lab.el("wave"),f=this.f;if(!cv||!f)return;if(cv.width!==f.nx){cv.width=f.nx;cv.height=f.ny}
    const x=cv.getContext("2d"),im=x.createImageData(f.nx,f.ny),d=im.data,[r,g,b]=this.cols[this.s.c][2],c=Math.cos(t),s=Math.sin(t);
    for(let i=0,o=0;i<f.A.length;i++,o+=4){const v=f.A[i]*(.5+.5*(f.C[i]*c+f.S[i]*s));d[o]=6+(r-6)*v;d[o+1]=26+(g-26)*v;d[o+2]=62+(b-62)*v;d[o+3]=255}
    x.putImageData(im,0,0)},
  svg(){const g=this.geo(),c=`rgb(${this.cols[this.s.c][2]})`,mid=g.top+g.F/2,h=this.s.w*g.u/2,I=this.f.I,n=I.length,st=g.F/n,cw=g.m?54:110;
    const strip=I.map((v,j)=>`<rect x="${g.sx}" y="${(g.top+j*st).toFixed(2)}" width="16" height="${(st+.4).toFixed(2)}" fill="${c}" opacity="${Math.pow(v,.7).toFixed(3)}"/>`).join("");
    const curve=I.map((v,j)=>`${j?"L":"M"}${(g.sx+24+v*cw).toFixed(1)} ${(g.top+(j+.5)*st).toFixed(1)}`).join("");
    return `<svg viewBox="0 0 ${g.W} ${g.top+g.F}" class="mirror" role="img" aria-label="موجات ضوء تمر من فتحة عرضها ${this.s.w} ميكرومتر وتصل إلى شاشة">
      <path d="M${g.bx} ${g.top}V${mid-h}M${g.bx} ${mid+h}V${g.top+g.F}" stroke="#fff" stroke-width="9"/>
      <rect x="${g.sx}" y="${g.top}" width="16" height="${g.F}" fill="#030d20"/>${strip}<rect x="${g.sx}" y="${g.top}" width="16" height="${g.F}" fill="none" stroke="#ffffff80"/>
      <path d="${curve}" fill="none" stroke="${c}" stroke-width="2.5"/>
      <circle cx="${g.bx}" cy="${mid+h}" r="6" fill="#ffd95e"/><circle cx="${g.bx}" cy="${mid+h}" r="${g.m?22:19}" class="grab"/>
      <g class="lab" font-size="${g.fs}"><text x="${g.bx/2-4}" y="26" class="lab">ضوء جاي</text><text x="${g.bx}" y="26" class="lab">${g.m?"":"الحاجز والفتحة"}</text><text x="${(g.bx+g.sx)/2}" y="26" class="lab">بعد الفتحة</text><text x="${g.sx+(g.m?36:50)}" y="26" class="lab">الشاشة</text></g></svg>`},
  tasks:[["a","وسّع الفتحة إلى 5 أو أكثر، وشوف الضوء يمشي شبه مستقيم",s=>s.w>=5],["b","ضيّقها إلى 1، وشوف الضوء ينحني وينتشر",s=>s.w<=1],["c","عند فتحة 2 أو أقل، بدّل بين الأحمر والأزرق وقارن",function(s){Slit.seen=Slit.seen||{};if(s.w<=2)Slit.seen[s.c]=1;return Slit.seen.red&&Slit.seen.blue}]],
  view(){return `<section class="band labhead">${xsw("slit")}<h1>تجربة الحيود</h1><p>اسحب النقطة الصفراء أو حرّك المؤشر عشان تضيّق الفتحة، وراقب الضوء بعدها كيف ينحني.</p></section>
    <section class="stage"><div class="wv" id="sstage"><canvas id="wave" aria-hidden="true"></canvas><div id="sover"></div></div></section>
    <section class="band lab"><div class="ctl"><label for="sw">عرض الفتحة <b id="swo"></b><input type="range" id="sw" min="0.6" max="6" step="0.2"></label>
      <p style="margin:0 0 8px;font-weight:500">لون الضوء</p><div class="chips" role="group" aria-label="لون الضوء">${Object.entries(this.cols).map(([k,[n]])=>`<button data-act="scol" data-k="${k}">${n}</button>`).join("")}</div>
      <div class="chips" style="margin-top:12px"><button data-act="srun" id="srun"></button></div></div>
    <div class="read" id="sread" aria-live="polite"></div></section>
    <section class="band two"><div><h2>مهمات التجربة</h2><ul class="tasks" id="stasks"></ul></div>
    <div><h2>وش تلاحظ؟</h2><p>الحيود هو انحناء الضوء حول الحواف. كل ما ضاقت الفتحة، انحنى الضوء أكثر واتسعت البقعة المضيئة على الشاشة.</p><p>الأحمر ينحني أكثر من الأزرق لأن طوله الموجي أكبر.</p><p>الرسم مكبّر آلاف المرات. الميكرومتر جزء من ألف من المليمتر، ولهذا ما نلاحظ الحيود مع الأبواب والنوافذ.</p><a class="more" href="#l-7-2">اقرأ درس الحيود</a></div></section>`},
  draw(){const $=Lab.el,s=this.s;if(!$("sstage"))return;const [n,lam]=this.cols[s.c],g=this.geo(),q=s.w/lam;this.f=this.field();
    $("sover").innerHTML=this.svg();const cv=$("wave").style;cv.top=g.top/(g.top+g.F)*100+"%";cv.height=g.F/(g.top+g.F)*100+"%";cv.width=g.sx/g.W*100+"%";
    $("sw").value=s.w;$("swo").innerHTML=Lab.num(s.w,"μm");Lab.press("[data-act=scol]","k",s.c);$("srun").textContent=this.run?"أوقف الحركة":"شغّل الحركة";
    const a=q>1?Math.asin(1/q)*180/Math.PI:90;
    $("sread").innerHTML=`<p class="state">ضوء ${n} يمر من الفتحة</p><h2>${a<13?"يمشي شبه مستقيم":a<30?"بدأ ينحني":"حيود قوي"}</h2>
      <p>${a<13?"الفتحة واسعة مقارنة بطول الموجة، فالانحناء قليل.":a<30?"الفتحة ضاقت، والضوء صار ينتشر على الجانبين.":"الفتحة قريبة من طول الموجة، فينتشر الضوء في كل مكان خلفها."}</p>
      <dl><div><dt>الفتحة w</dt><dd>${Lab.num(s.w,"μm")}</dd></div><div><dt>طول الموجة λ</dt><dd>${Lab.num(lam,"μm")}</dd></div><div><dt>زاوية الانتشار</dt><dd><span dir="ltr">${Math.round(a)}°</span></dd></div></dl>
      <p class="work" dir="ltr">sin θ = λ / w${q>1?` = ${lam} / ${s.w} → θ = ${Math.round(a)}°`:" ≥ 1 → θ = 90°"}</p>`;
    Lab.list(this,"stasks");this.paint(this.t||0)},
  set(o){this.touched=true;Object.assign(this.s,o);this.draw()},
  toggle(){this.run=!this.run;Lab.el("srun").textContent=this.run?"أوقف الحركة":"شغّل الحركة";this.loop()},
  loop(){cancelAnimationFrame(this.raf);let last=0;const step=n=>{if(!this.run||!Lab.el("wave"))return;if(n-last>32){this.t=(this.t||0)+Math.min(.1,last?(n-last)/1000:0)*5;last=n;this.paint(this.t)}this.raf=requestAnimationFrame(step)};if(this.run)this.raf=requestAnimationFrame(step)},
  mount(){this.touched=false;if(matchMedia("(prefers-reduced-motion:reduce)").matches)this.run=false;this.draw();this.loop();Lab.el("sw").oninput=e=>this.set({w:+e.target.value});
    Lab.drag(Lab.el("sstage"),(x,y)=>{const g=this.geo(),w=Math.max(.6,Math.min(6,Math.round(Math.abs(y-g.top-g.F/2)*2/g.u*5)/5));if(w!==this.s.w)this.set({w})})}
};
