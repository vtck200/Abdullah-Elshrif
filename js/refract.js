// تجربة الانكسار والزاوية الحرجة: من مادة كثيفة إلى الهواء، n·sinθ1 = sinθ2
const Refract = {
  s:{a:30,m:"water"}, done:{}, mats:{water:["الماء",1.33],glass:["الزجاج",1.52],diamond:["الألماس",2.42]},
  calc({a,m}){const n=this.mats[m][1],c=Math.asin(1/n)*180/Math.PI,at=Math.abs(a-c)<=.5,tir=!at&&a>c;
    return {n,c,at,tir,out:at?90:tir?null:Math.asin(n*Math.sin(a*Math.PI/180))*180/Math.PI}},
  deg:x=>`<span dir="ltr">${Math.round(x*10)/10}°</span>`,
  svg(){const s=this.s,r=this.calc(s),small=innerWidth<640,W=small?460:900,H=small?440:460,x=W/2,y=H/2,R=H/2-34,fs=small?18:16,rad=Math.PI/180;
    const pt=(ang,len,up,right)=>[x+(right?1:-1)*len*Math.sin(ang*rad),y+(up?-1:1)*len*Math.cos(ang*rad)];
    const ln=(p,q,c,o=1)=>`<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" class="${c}" opacity="${o}"/>`;
    const head=(p,q)=>{const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,g=Math.atan2(q[1]-p[1],q[0]-p[0])/rad;return `<path d="M9 0L-7 -8V8z" fill="#ff6248" transform="translate(${mx.toFixed(1)} ${my.toFixed(1)}) rotate(${g.toFixed(1)})"/>`};
    const arc=(ang,len,up,right,lab)=>{if(ang<4)return "";const p=[x,y+(up?-len:len)],q=pt(ang,len,up,right),t=pt(ang/2,len+24,up,right);return `<path d="M${p}A${len} ${len} 0 0 ${up===right?1:0} ${q}" fill="none" stroke="#ffd95e" stroke-width="2"/><text x="${t[0]}" y="${t[1]+5}" class="lab" font-size="${fs}">${lab}</text>`};
    const src=pt(s.a,R,false,false),o=[x,y],refl=pt(s.a,R,false,true);
    let g=ln(src,o,"ray")+head(src,o)+arc(s.a,46,false,false,Math.round(s.a*10)/10+"°");
    if(r.tir) g+=ln(o,refl,"ray")+head(o,refl)+arc(s.a,46,false,true,Math.round(s.a*10)/10+"°");
    else {const e=pt(r.out,R,true,true);if(r.at)e[1]=y-3;g+=ln(o,e,"ray")+head(o,e)+ln(o,refl,"ray",.3)+arc(r.out,58,true,true,Math.round(r.out)+"°")}
    return `<svg viewBox="0 0 ${W} ${H}" class="mirror" role="img" aria-label="شعاع ضوء يخرج من ${this.mats[s.m][0]} إلى الهواء">
      <rect x="0" y="${y}" width="${W}" height="${H-y}" fill="#7fc8ff" opacity=".22"/><line x1="0" y1="${y}" x2="${W}" y2="${y}" class="axis"/>
      <line x1="${x}" y1="20" x2="${x}" y2="${H-20}" class="plane"/>${g}
      <circle cx="${src[0]}" cy="${src[1]}" r="8" fill="#fff"/><circle cx="${src[0]}" cy="${src[1]}" r="${small?24:20}" class="grab"/>
      <text x="${small?36:44}" y="${y-14}" class="lab" font-size="${fs+2}">هواء</text><text x="${small?36:44}" y="${y+30}" class="lab" font-size="${fs+2}">${this.mats[s.m][0].slice(2)}</text></svg>`},
  tasks:[["o","خلّ الشعاع يطلع للهواء وينكسر",(s,r)=>!r.tir&&!r.at&&s.a>=10],["c","أوصل للزاوية الحرجة",(s,r)=>r.at],["t","اعكس الشعاع كله داخل المادة",(s,r)=>r.tir],["d","أوجد الزاوية الحرجة للألماس",(s,r)=>s.m==="diamond"&&r.at]],
  view(){return `<section class="band labhead">${xsw("refract")}<h1>تجربة الانكسار والزاوية الحرجة</h1><p>اسحب النقطة البيضاء أو حرّك المؤشر، وراقب الشعاع وهو يخرج إلى الهواء.</p></section>
    <section class="stage" id="rstage"></section>
    <section class="band lab"><div class="ctl"><label for="ra">زاوية السقوط <b id="roa"></b><input type="range" id="ra" min="0" max="80" step="0.5"></label>
      <div class="chips" aria-label="المادة">${Object.entries(this.mats).map(([k,[n]])=>`<button data-act="rmed" data-k="${k}">${n}</button>`).join("")}<button data-act="rcrit">اذهب للزاوية الحرجة</button></div></div>
    <div class="read" id="rread" aria-live="polite"></div></section>
    <section class="band two"><div><h2>مهمات التجربة</h2><ul class="tasks" id="rtasks"></ul></div>
    <div><h2>وش تلاحظ؟</h2><p>الزاوية نقيسها من الخط المتقطع العمودي على السطح. الشعاع يبتعد عنه لما يطلع للهواء، وكل ما كبّرت زاوية السقوط اقترب من السطح.</p><p>الزاوية الحرجة هي زاوية السقوط التي تكون عندها زاوية الانكسار <span dir="ltr">90°</span>. وإذا تجاوزتها يصير انعكاس كلي داخلي.</p><a class="more" href="#l-6-1">اقرأ درس انكسار الضوء</a></div></section>`},
  draw(){const $=i=>document.getElementById(i),s=this.s,r=this.calc(s);if(!$("rstage"))return;
    $("rstage").innerHTML=this.svg();$("ra").value=s.a;$("roa").innerHTML=this.deg(s.a);
    $("rread").innerHTML=`<p class="state">من ${this.mats[s.m][0]} إلى الهواء</p><h2>${r.at?"هذي الزاوية الحرجة":r.tir?"انعكاس كلي داخلي":"الضوء يطلع وينكسر"}</h2>
      <p>${r.at?"الشعاع المنكسر يمشي على سطح "+this.mats[s.m][0]+".":r.tir?"زاوية السقوط أكبر من الحرجة، فيرجع الضوء كله ولا يطلع شي للهواء.":"زاوية السقوط أصغر من الحرجة. الخط الأحمر الخفيف جزء بسيط ينعكس."}</p>
      <dl><div><dt>السقوط</dt><dd>${this.deg(s.a)}</dd></div><div><dt>الانكسار</dt><dd>${r.tir?"لا يوجد":this.deg(r.out)}</dd></div><div><dt>الحرجة</dt><dd>${this.deg(r.c)}</dd></div></dl>
      <p class="work" dir="ltr">sin θc = 1 / ${r.n} → θc = ${Math.round(r.c*10)/10}°</p>`;
    this.tasks.forEach(([k,,f])=>{if(this.touched&&f(s,r))this.done[k]=1});
    $("rtasks").innerHTML=this.tasks.map(([k,l])=>`<li class="${this.done[k]?"ok":""}"><i aria-hidden="true"></i>${l}${this.done[k]?"<span class=sr>، تمت</span>":""}</li>`).join("")},
  set(o){this.touched=true;Object.assign(this.s,o);this.draw()},
  mount(){this.touched=false;this.draw();const st=document.getElementById("rstage");
    document.getElementById("ra").oninput=e=>this.set({a:+e.target.value});
    const move=e=>{const v=st.firstChild,b=v.getBoundingClientRect(),V=v.viewBox.baseVal,px=(e.clientX-b.left)/b.width*V.width,py=(e.clientY-b.top)/b.height*V.height;
      const a=Math.atan2(V.width/2-px,Math.max(1,py-V.height/2))*180/Math.PI;this.set({a:Math.max(0,Math.min(80,Math.round(a*2)/2))})};
    st.onpointerdown=e=>{if(!e.target.closest(".grab"))return;this.drag=true;st.setPointerCapture(e.pointerId);e.preventDefault()};
    st.onpointermove=e=>{if(this.drag)move(e)};st.onpointerup=st.onpointercancel=()=>this.drag=false}
};
// التنقل بين التجارب
const xsw = on => `<nav class="xsw" aria-label="التجارب">${[["mirror","المرآة المقعرة"],["convex","المرآة المحدبة"],["refract","الزاوية الحرجة"],["lux","الاستضاءة"],["slit","الحيود"],["coulomb","قانون كولوم"],["field","المجال الكهربائي"]].map(([h,t])=>`<a href="#${h}" ${h===on?'aria-current="page"':""}>${t}</a>`).join("")}</nav>`;
