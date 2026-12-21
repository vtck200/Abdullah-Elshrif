// لعبة مسار الضوء: كل إجابة صحيحة توصل الشعاع إلى المرآة التالية.
const Game = {
  N:8, ch:0, best(){return Local.get("best",0)},
  pool(ch){return bankList().filter(q=>!ch||q.l[0]==ch)},
  start(){return `<section class="band gm"><h1>مسار الضوء</h1><p>كل إجابة صحيحة تعكس الشعاع إلى المرآة التالية. أوصله إلى الهدف قبل أن تخسر ثلاث مرايا.</p>${this.beam(0)}
    ${this.pool(0).length?`<h2>اختر الفصل</h2><div class="pick">${[{n:0,t:"كل الفصول"},...CHAPTERS].filter(c=>this.pool(c.n).length>=10).map(c=>`<button data-act="gch" data-n="${c.n}" aria-pressed="${c.n==this.ch}">${c.t}</button>`).join("")}</div>
    <button class="btn" data-act="gplay">ابدأ اللعب</button>${this.best()?` <span>أفضل نتيجة لك: ${this.best()}</span>`:""}`:`<p>أسئلة اللعبة لم تُعتمد بعد. ارجع لاحقاً.</p>`}</section>`},
  beam(k){const n=this.N,W=880,x=i=>W-50-i*(W-100)/(n+1),y=i=>i%2?26:134,p=[[x(0),80]];for(let i=1;i<=n;i++)p.push([x(i),y(i)]);p.push([x(n+1),80]);
    let len=0,cum=[0];for(let i=1;i<p.length;i++){len+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);cum.push(len)}
    const at=k>=n?len:cum[k]||0,d="M"+p.map(a=>a.join(" ")).join("L");
    return `<svg class="beam" viewBox="0 0 ${W} 160" role="img" aria-label="وصل الشعاع إلى ${k} من ${n} مرايا"><path d="${d}" class="gh"/>${p.slice(1,-1).map((a,i)=>`<rect x="${a[0]-24}" y="${a[1]<80?a[1]-15:a[1]+5}" width="48" height="10" rx="5" class="mr ${i<k?"on":""}"/>`).join("")}
     <path d="M${x(0)-4} 66h34a8 8 0 0 1 8 8v12a8 8 0 0 1-8 8h-34z" fill="#fff"/><path d="${d}" class="ln" stroke-dasharray="${len}" style="stroke-dashoffset:${len-at}" ${at?"":'visibility="hidden"'}/>
     <circle cx="${x(n+1)}" cy="80" r="22" class="tg ${k>=n?"hit":""}"/><circle cx="${x(n+1)}" cy="80" r="9" class="tg ${k>=n?"hit":""}"/></svg>`},
  play(){this.g={qs:shuffle(this.pool(this.ch)).slice(0,this.N+3),i:0,k:0,lives:3,pts:0,run:0};this.next()},
  next(){const g=this.g;if(g.k>=this.N||g.lives<=0||g.i>=g.qs.length)return this.end();
    g.q=mix(g.qs[g.i]);g.ans=null;g.max=/\d/.test(g.q.o.join(""))?75:40;g.t=g.max;this.draw();
    clearInterval(this.iv);this.iv=setInterval(()=>{if(!document.getElementById("gt")){clearInterval(this.iv);return}g.t-=.25;const b=document.getElementById("gt");b.style.width=100*g.t/g.max+"%";if(g.t<=0)this.pick(-1)},250)},
  pick(i){const g=this.g;if(g.ans!=null)return;clearInterval(this.iv);g.ans=i;if(i===g.q.a){g.k++;g.run++;g.pts+=100+Math.round(g.t/g.max*50)+Math.min(g.run-1,5)*20}else{g.lives--;g.run=0}g.i++;this.draw();document.getElementById("gn").focus()},
  draw(){const g=this.g,q=g.q,done=g.ans!=null;$app(`<section class="band gm"><div class="hud"><span>${g.pts} نقطة</span><span>المرآة ${Math.min(g.k+(done?0:1),this.N)} من ${this.N}</span><ul class="lives" aria-label="بقي ${g.lives}">${[0,1,2].map(i=>`<li><i class="${i<g.lives?"":"off"}"></i></li>`).join("")}</ul></div>${this.beam(g.k)}
    <div class="tleft"><i id="${done?"":"gt"}" style="width:${100*Math.max(0,g.t)/g.max}%"></i></div><div class="qz"><p class="q">${M(q.q)}</p>${optsHTML(q,g.ans,"gpick")}
    ${done?`<div class="why"><p><b>${g.ans===q.a?"صحيح.":g.ans<0?"انتهى الوقت.":"غير صحيح."}</b> ${M(q.w)}</p></div><button class="btn" id="gn" data-act="gnext">التالي</button>`:""}</div></section>`,true)},
  async end(){const g=this.g,win=g.k>=this.N,rec=g.pts>this.best();if(rec)Local.set("best",g.pts);
    $app(`<section class="band gm">${this.beam(g.k)}<h1>${win?"وصل الضوء إلى الهدف":"توقف الشعاع عند المرآة "+(g.k+1)}</h1><p class="big">${g.pts}</p><p>نقطة، وأجبت عن ${g.k} من ${g.i} إجابة صحيحة.${rec?" هذه أفضل نتيجة لك.":""}</p><button class="btn" data-act="gplay">العب مرة أخرى</button> <button class="btn ghost" data-act="gmenu">اختر فصلاً آخر</button></section>`,true);
    try{await Store.savePractice(S.token,"game",g.k,Math.max(g.i,1));await refresh()}catch(e){fail(e)}}
};
