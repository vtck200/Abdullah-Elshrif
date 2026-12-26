// تجربة المرآة المقعرة. الحساب بمعادلة المرايا: di = f·do/(do − f)
const Mirror = {
  s:{d:30,f:10,h:2}, log:[], done:{},
  calc({d,f,h}){ if(Math.abs(d-f)<0.05) return {none:true,type:"لا تتكون صورة",where:"الأشعة تنعكس متوازية"};
    const di=f*d/(d-f), m=-di/d, r=2*f;
    return {di,m,hi:m*h,real:di>0,type:di>0?"حقيقية مقلوبة":"خيالية معتدلة",
      size:Math.abs(Math.abs(m)-1)<0.02?"مساوية للجسم":Math.abs(m)>1?"مكبرة":"مصغرة",
      where:di<0?"خلف المرآة":Math.abs(di-r)<0.3?"عند مركز التكور C":di>r?"أبعد من C":"بين F و C"} },
  place({d,f}){return Math.abs(d-f)<.05?"في البؤرة F":Math.abs(d-2*f)<.05?"عند مركز التكور C":d>2*f?"أبعد من C":d>f?"بين F و C":"بين F والمرآة"},
  svg(s,hero){
    const small=!hero&&innerWidth<640, W=small?460:900,H=small?380:hero?460:400,X=small?325:640,S=small?4.2:6.8,V=small?13:16,Y=H/2,fs=small?17:15;
    const r=this.calc(s), px=x=>X+x*S, py=y=>Y-y*V, t=Mirror.s===s?"":"h";
    const ln=(x1,y1,x2,y2,c)=>`<line x1="${px(x1).toFixed(1)}" y1="${py(y1).toFixed(1)}" x2="${px(x2).toFixed(1)}" y2="${py(y2).toFixed(1)}" class="${c}"/>`;
    const L=-X/S-2, R=(W-X)/S+2, {d,f,h}=s;
    const arrow=(x,y,c,lab,up)=>{const yy=Math.max(-40,Math.min(40,y)),k=y>=0?1:-1,w=small?6:7;return Math.abs(y)<.05?"":`<g class="${c}"><line x1="${px(x)}" y1="${Y}" x2="${px(x)}" y2="${py(yy)+k*6}"/><path d="M${px(x)} ${py(yy)}l${-w} ${k*12}h${2*w}z"/></g>`+(lab?`<text x="${px(x)}" y="${y>=0?Y+fs+6:Y-9}" class="lab" font-size="${fs}">${lab}</text>`:"")};
    let g="";
    // الشعاع 1: موازٍ للمحور ثم يمر بالبؤرة
    g+=ln(-d,h,0,h,"ray")+ln(0,h,L,h+h/f*L,"ray");
    if(r.none){ g+=ln(-d,h,0,0,"ray")+ln(0,0,L,h/d*L,"ray"); }
    else { const y2=r.hi; // الشعاع 2: على خط البؤرة ثم يوازي المحور
      g+=ln(-d,h,0,y2,"ray")+ln(0,y2,L,y2,"ray");
      if(d<f) g+=ln(-f,0,-d,h,"ext");
      if(!r.real) g+=ln(0,h,Math.min(R,-r.di),h+h/f*Math.min(R,-r.di),"ext")+ln(0,y2,Math.min(R,-r.di),y2,"ext"); }
    const a=H*.44, dot=(x,l)=>`<circle cx="${px(x)}" cy="${Y}" r="4.5" class="dot"/><text x="${px(x)}" y="${Y+fs+8}" class="pt" font-size="${fs+2}">${l}</text>`;
    const far=!r.none&&(r.di>X/S-2||-r.di>(W-X)/S-2||Math.abs(r.hi*V)>Y);
    return `<svg viewBox="0 0 ${W} ${H}" class="mirror" role="img" aria-label="مخطط أشعة مرآة مقعرة"><defs><clipPath id="cl${t}"><rect width="${W}" height="${H}"/></clipPath><clipPath id="front${t}"><rect width="${X}" height="${H}"/></clipPath></defs><g clip-path="url(#cl${t})">
      <path d="M${X-26} ${Y-a}Q${X+26} ${Y} ${X-26} ${Y+a}h16Q${X+44} ${Y} ${X-10} ${Y-a}z" class="glass"/>
      <line x1="0" y1="${Y}" x2="${W}" y2="${Y}" class="axis"/><line x1="${X}" y1="${Y-a}" x2="${X}" y2="${Y+a}" class="plane"/>${g}
      ${dot(-f,"F")}${dot(-2*f,"C")}
      ${arrow(-d,h,"obj",hero?"":"")}${r.none?"":arrow(-r.di,r.hi,r.real?"img":"img virt","")}
      ${hero?"":`<circle cx="${px(-d)}" cy="${py(h)}" r="${small?20:17}" class="grab"/><text x="${px(-d)}" y="${py(h)-(small?28:25)}" class="lab" font-size="${fs}">الجسم</text>`}
      ${far?`<text x="${small?12:16}" y="${H-12}" class="note" font-size="${fs}">الصورة أكبر من الرسم أو أبعد منه، تابع الأرقام</text>`:""}</g></svg>`;
  },
  tasks:[["r","كوّن صورة حقيقية أصغر من الجسم",(s,r)=>r.real&&r.size==="مصغرة"],["e","كوّن صورة حقيقية مساوية للجسم",(s,r)=>r.real&&r.size==="مساوية للجسم"],["b","كوّن صورة حقيقية أكبر من الجسم",(s,r)=>r.real&&r.size==="مكبرة"],["n","ضع الجسم حيث لا تتكون صورة",(s,r)=>r.none],["v","كوّن صورة خيالية",(s,r)=>!r.none&&!r.real]],
  view(){return `<section class="band labhead">${xsw("mirror")}<h1>تجربة المرآة المقعرة</h1><p>اسحب الجسم أو حرّك المؤشرات، وراقب أين تلتقي الأشعة.</p></section>
   <section class="stage" id="stage"></section>
   <section class="band lab"><div class="ctl">
     <label for="md">بعد الجسم <b id="od"></b><input type="range" id="md" min="3" max="70" step="0.5"></label>
     <label for="mf">البعد البؤري <b id="of"></b><input type="range" id="mf" min="6" max="22" step="0.5"></label>
     <label for="mh">طول الجسم <b id="oh"></b><input type="range" id="mh" min="1" max="5" step="0.5"></label>
     <div class="chips" aria-label="مواضع جاهزة">${[["3f","أبعد من C"],["2f","عند C"],["1.5f","بين F و C"],["f","عند F"],["0.5f","أقرب من F"]].map(([k,l])=>`<button data-act="mset" data-k="${k}">${l}</button>`).join("")}</div></div>
   <div class="read" id="read" aria-live="polite"></div></section>
   <section class="band two"><div><h2>مهمات التجربة</h2><ul class="tasks" id="tasks"></ul></div>
   <div><h2>جدول القراءات</h2><p>سجّل عدة مواضع مختلفة للجسم، ولاحظ أن البعد البؤري المحسوب لا يتغير.</p><button class="btn" data-act="mlog">سجّل هذه القراءة</button> <button class="btn ghost" data-act="mclear">امسح الجدول</button><div class="scroll"><table id="mtab"></table></div>
   <a class="more" href="#l-5-2">اقرأ درس المرايا الكروية</a></div></section>`},
  cm:x=>`<span dir="ltr">${(Math.round(x*10)/10).toString().replace("-","−")} cm</span>`,
  draw(){const s=this.s,r=this.calc(s),$=i=>document.getElementById(i);if(!$("stage"))return;
    $("stage").innerHTML=this.svg(s);$("md").value=s.d;$("mf").value=s.f;$("mh").value=s.h;$("od").innerHTML=this.cm(s.d);$("of").innerHTML=this.cm(s.f);$("oh").innerHTML=this.cm(s.h);
    $("read").innerHTML=`<p class="state">الجسم ${this.place(s)}</p><h2>${r.none?"لا تتكون صورة":"صورة "+r.type+" "+r.size}</h2><p>${r.none?r.where+"، فلا تلتقي هي ولا امتداداتها.":"موقع الصورة: "+r.where+"."}</p>
      <dl><div><dt>بعد الصورة</dt><dd>${r.none?"∞":this.cm(r.di)}</dd></div><div><dt>طول الصورة</dt><dd>${r.none?"لا يوجد":this.cm(r.hi)}</dd></div><div><dt>التكبير</dt><dd dir="ltr">${r.none?"—":(Math.round(r.m*100)/100+"").replace("-","−")}</dd></div></dl>
      ${r.none?"":`<p class="work">${M(`$d_i = {fd_o|d_o − f} = {(${s.f})(${s.d})|${s.d} − ${s.f}}$`)}</p>`}`;
    this.tasks.forEach(([k,,f])=>{if(this.touched&&f(s,r))this.done[k]=1});
    $("tasks").innerHTML=this.tasks.map(([k,l])=>`<li class="${this.done[k]?"ok":""}"><i aria-hidden="true"></i>${l}${this.done[k]?"<span class=sr>، تمت</span>":""}</li>`).join("");
    $("mtab").innerHTML=this.log.length?`<thead><tr><th>${M("$d_o$")}</th><th>${M("$d_i$")}</th><th>${M("$h_i$")}</th><th>${M("$f$")} المحسوب</th></tr></thead><tbody>${this.log.map(l=>`<tr><td>${this.cm(l.d)}</td><td>${this.cm(l.di)}</td><td>${this.cm(l.hi)}</td><td>${this.cm(1/(1/l.d+1/l.di))}</td></tr>`).join("")}</tbody>`:"";},
  set(o){this.touched=true;Object.assign(this.s,o);this.draw()},
  mount(){this.touched=false;this.draw();const st=document.getElementById("stage");
    for(const [i,k] of [["md","d"],["mf","f"],["mh","h"]])document.getElementById(i).oninput=e=>this.set({[k]:+e.target.value});
    const move=e=>{const v=st.firstChild,b=v.getBoundingClientRect(),W=v.viewBox.baseVal.width,sm=W<500;const x=(e.clientX-b.left)/b.width*W;let d=((sm?325:640)-x)/(sm?4.2:6.8);d=Math.max(3,Math.min(70,Math.round(d*2)/2));this.set({d})};
    st.onpointerdown=e=>{if(!e.target.closest(".grab"))return;this.drag=true;st.setPointerCapture(e.pointerId);e.preventDefault()};
    st.onpointermove=e=>{if(this.drag)move(e)};st.onpointerup=st.onpointercancel=()=>this.drag=false}
};
