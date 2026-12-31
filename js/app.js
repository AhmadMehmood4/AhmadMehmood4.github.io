{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement,spa=root.hasAttribute('data-spa');
const el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e},link=(t,h)=>{const a=el('a',t);a.href=h;return a};
const D=JSON.parse($('#data')?.textContent||'{}');
// theme: dark by default, remembered per browser
const tb=$('.theme'),lab=()=>tb.setAttribute('aria-label','Switch to '+(root.dataset.theme==='light'?'dark':'light')+' theme');lab();
tb.addEventListener('click',()=>{const t=root.dataset.theme==='light'?'dark':'light',go=()=>{root.dataset.theme=t;lab()};try{localStorage.setItem('am-theme',t)}catch{}document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches?document.startViewTransition(go):go()});
// menu
const mb=$('.menu'),nav=$('.nav');mb.addEventListener('click',()=>mb.setAttribute('aria-expanded',nav.classList.toggle('open')));nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');mb.setAttribute('aria-expanded',false)}});
// mark the current page in the menu
if(!spa){const here=location.pathname.split('/').pop();$$('.nav a').forEach(a=>{const p=a.getAttribute('href');if(!p.includes('#')&&here&&p.split('/').pop()===here&&here!=='index.html')a.setAttribute('aria-current','page')})}
// project filter
const chips=$$('#work .chip');chips.forEach(c=>c.addEventListener('click',()=>{const k=c.dataset.k;chips.forEach(x=>x.setAttribute('aria-pressed',x===c));let n=0;$$('[data-d]').forEach(p=>{p.hidden=k!=='all'&&!p.dataset.d.split(' ').includes(k);n+=!p.hidden});
 $$('[data-group]').forEach(g=>{const v=$$('[data-d]',g).filter(x=>!x.hidden).length;g.hidden=!v;$('.bn4',g)?.classList.toggle('few',v<4)});$('#fstat').textContent=n+' of 8 projects shown'}));
// discipline explorer
const xb=$$('.exg button');if(xb.length){const X=[10,30,50,70,90],N=i=>6.25+12.5*i,svg=$('.bus svg'),NS='http://www.w3.org/2000/svg',P=(d,c)=>{const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('class',c);return p},Y=46;
 const br=X.map(x=>{const i=el('i');i.style.cssText=`left:${x}%;top:24%`;$('.bus').append(i);return i});
 const pick=k=>{const g=D.disc[k],on=g.p.map(q=>q[0]);xb.forEach((b,i)=>{b.setAttribute('aria-pressed',i===k);br[i].classList.toggle('on',i===k)});svg.replaceChildren(P(`M0 ${Y}H100`,'bb'),...X.map(x=>P(`M${x} 0V${Y}`,'')),...D.order.map((_,i)=>P(`M${N(i)} ${Y}V100`,'')));
  const xs=[X[k],...on.map(s=>N(D.order.indexOf(s)))];svg.append(P(`M${Math.min(...xs)} ${Y}H${Math.max(...xs)}`,'bb on'),P(`M${X[k]} 0V${Y}`,'on'));on.forEach(s=>{const n=N(D.order.indexOf(s));svg.append(P(`M${n} ${Y}V100`,'on'),P(`M${X[k]} 0V${Y}H${n}V100`,'fl'))});
  $$('.exn a').forEach((a,i)=>a.classList.toggle('on',on.includes(D.order[i])));$('#rh').textContent=g.t;$('#rp').textContent=g.s;$('#rl').replaceChildren(...g.p.map(([s,w])=>{const l=el('li');l.append(link(D.name[s],D.url[s]),el('p',w));return l}))};
 xb.forEach((b,i)=>b.addEventListener('click',()=>pick(i)));pick(0)}
// skills
const sb=$$('.sb button');if(sb.length){const u=$('#use'),pick=b=>{sb.forEach(x=>x.setAttribute('aria-pressed',x===b));u.replaceChildren(el('h3',b.textContent),...D.skill[b.textContent].map(([s,w])=>{const d=el('div');d.append(link(s==='intern'?'United Switchgear internship':D.name[s],s==='intern'?D.url.exp:D.url[s]),el('p',w));return d}))};sb.forEach(b=>b.addEventListener('click',()=>pick(b)));pick(sb[0])}
// copy email
$$('.copy').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText('azmehmood4@gmail.com');b.textContent='Email copied'}catch{const r=document.createRange();r.selectNodeContents($('.mail',b.closest('section')));getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='Press copy on your keyboard'}setTimeout(()=>b.textContent='Copy email',2400)}));
// galleries
$$('.gallery').forEach(g=>{const s=$('.scroller',g),go=d=>{const w=s.firstElementChild.offsetWidth+22;s.scrollTo({left:(Math.round(s.scrollLeft/w)+d)*w,behavior:'smooth'})};$('.prev',g).addEventListener('click',()=>go(-1));$('.next',g).addEventListener('click',()=>go(1));s.addEventListener('keydown',e=>{if(e.target!==s)return;if(e.key==='ArrowRight'){e.preventDefault();go(1)}if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}})});
// lightbox
const d=$('#lb'),im=$('img',d),v=$('.dv',d),z=$('.z',d);let set=[],i=0;
const show=()=>{const s=$$('img',set[i]).find(x=>getComputedStyle(x).display!=='none');im.src=s.dataset.full||s.src;im.alt=s.alt;$('p',d).textContent=set[i].closest('figure')?.querySelector('figcaption')?.textContent||s.alt;v.classList.remove('big');z.textContent='Zoom in'},step=n=>{i=(i+n+set.length)%set.length;show()},zoom=()=>{const b=v.classList.toggle('big');z.textContent=b?'Fit to screen':'Zoom in';if(b)v.scrollTo((v.scrollWidth-v.clientWidth)/2,(v.scrollHeight-v.clientHeight)/3)};
document.addEventListener('click',e=>{const b=e.target.closest('.zoom');if(b){set=$$('.zoom',b.closest('main'));i=set.indexOf(b);show();d.showModal()}});
$('.x',d).addEventListener('click',()=>d.close());$('.pv1',d).addEventListener('click',()=>step(-1));$('.nx1',d).addEventListener('click',()=>step(1));z.addEventListener('click',zoom);im.addEventListener('click',zoom);d.addEventListener('keydown',e=>{if(v.classList.contains('big'))return;if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});
// command palette
const cp=$('#cp'),ci=$('input',cp),cl=$('ul',cp);let sel=0;const items=D.cmd||[],draw=()=>{const q=ci.value.toLowerCase().trim(),m=items.filter(x=>x.join(' ').toLowerCase().includes(q));sel=Math.min(sel,Math.max(0,m.length-1));cl.replaceChildren(...m.map(([t,h,n],k)=>{const l=el('li'),a=link(null,h);a.append(document.createTextNode(t),el('span',n));if(k===sel)a.className='on';a.addEventListener('click',()=>cp.close());l.append(a);return l}));if(!m.length)cl.append(el('li','No matches. Try a tool, such as SQL or AutoCAD.'))},open=()=>{ci.value='';sel=0;draw();cp.showModal();ci.focus()};
$('.find').addEventListener('click',open);ci.addEventListener('input',()=>{sel=0;draw()});ci.addEventListener('keydown',e=>{const n=$$('a',cl).length;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sel=(sel+(e.key==='ArrowDown'?1:-1)+n)%n;draw();$('.on',cl)?.scrollIntoView({block:'nearest'})}if(e.key==='Enter'){e.preventDefault();$('.on',cl)?.click()}});
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();cp.open?cp.close():open()}});[cp,d].forEach(x=>x.addEventListener('click',e=>{if(e.target===x)x.close()}));
// GridWatch network
const rows=(t,a)=>t.replaceChildren(...a.map(([k,x])=>{const r=el('div');r.append(el('dt',k),el('dd',x));return r})),ca=n=>n.toLocaleString('en-CA');
const nt=$('#net');if(nt){const pick=g=>{$$('.ln',nt).forEach(x=>x.classList.toggle('on',x===g));const L=JSON.parse(g.dataset.l);$('#nt').textContent=L[0]+', '+L[1];rows($('#nr'),[['Voltage class',L[2]+' kV'],['Rated current',ca(L[3])+' A'],['Thermal capacity',ca(Math.round(Math.sqrt(3)*L[2]*L[3]/1000))+' MVA'],['Length',L[4]+' km'],['Base loading',L[5]+'% of rating']])};$$('.ln',nt).forEach(g=>{g.addEventListener('click',()=>pick(g));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(g)}})});pick($('.ln',nt))}
// Highway 401 cameras
const cs=$('#cams');if(cs){const pick=b=>{$$('button',cs).forEach(x=>x.setAttribute('aria-pressed',x===b));const c=JSON.parse(b.dataset.c),g=$('.gap',cs),W=15.332;g.style.left=c.p/W*100+'%';g.style.width=(c.n-c.p)/W*100+'%';$('#ct').textContent=c.id+', '+c.loc;rows($('#cr'),[['Criticality score',c.s+' / 100'],['Gap if this camera is lost',c.g.toFixed(3)+' km'],['Winter daily traffic',ca(c.adt)+' vehicles'],['Factor ratings, 1 to 5','traffic '+c.f[0]+', gap '+c.f[1]+', interchange '+c.f[2]+', incidents '+c.f[3]],['Inspection interval',c.s>=60?'6 months':'12 months']])};$$('button',cs).forEach(b=>b.addEventListener('click',()=>pick(b)));pick($('button.first',cs))}
// simulations and playback: scripts load only as their section approaches
const lazy=(id,files)=>{const e=document.getElementById(id);if(!e)return;const base=e.dataset.js;new IntersectionObserver((x,o)=>{if(!x.some(q=>q.isIntersecting))return;o.disconnect();files.reduce((p,f)=>p.then(()=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=base+f;s.onload=ok;s.onerror=no;document.head.append(s)})),Promise.resolve()).catch(()=>e.classList.add('fail'))},{rootMargin:'500px'}).observe(e)};
lazy('mzlab',['maze-core.js','maze-ui.js']);lazy('itslab',['its-core.js','its-ui.js']);lazy('qdlab',['quad-data.js','quad-ui.js']);
// before and after switch
$$('.ba').forEach(p=>$$('.seg2 button',p).forEach(b=>b.addEventListener('click',()=>{p.dataset.v=b.dataset.v;$$('.seg2 button',p).forEach(x=>x.setAttribute('aria-pressed',x===b))})));
// hero: name parts, group them by project, and offer a picker on touch screens
const sc=$('.scene');if(sc){const L=$$('.lnk',sc),tip=$('#tip'),pk=$('#pick'),G=[];L.forEach(a=>{const[p,n]=a.dataset.n.split('. Opens '),h=a.getAttribute('href');a.setAttribute('aria-label',p+', '+n);let g=G.find(x=>x.h===h);if(!g)G.push(g={h,p,n,els:[]});g.els.push(a);a._p=p;a._g=g});
 const ord=D.order.map(k=>D.url[k]);G.sort((a,b)=>ord.indexOf(a.h)-ord.indexOf(b.h));
 const lit=g=>L.forEach(a=>a.classList.toggle('on',a._g===g)),off=()=>{lit(null);tip.classList.remove('on')};
 const on=a=>{lit(a._g);$('b',tip).textContent=a._g.n;$('span',tip).textContent=a._p;const r=a.getBoundingClientRect(),s=sc.getBoundingClientRect(),x=Math.max(120,Math.min(s.width-120,r.left+r.width/2-s.left)),y=Math.max(54,r.top-s.top);tip.style.left=x+'px';tip.style.top=y+'px';tip.classList.add('on')};
 const small=matchMedia('(max-width:899px),(hover:none)');let i=0;const show=n=>{i=(n+G.length)%G.length;const g=G[i],a=$('a',pk);a.href=g.h;$('span',a).textContent=g.p;$('b',a).textContent=g.n;lit(g)},mode=()=>{pk.hidden=!small.matches;off();if(small.matches)show(i)};small.addEventListener('change',mode);
 $$('button',pk).forEach((b,k)=>b.addEventListener('click',()=>show(i+(k?1:-1))));
 L.forEach(a=>{a.addEventListener('pointerenter',e=>{if(!small.matches&&e.pointerType==='mouse')on(a)});a.addEventListener('pointerleave',()=>{if(!small.matches)off()});a.addEventListener('focus',()=>{if(!small.matches)on(a)});a.addEventListener('blur',()=>{if(!small.matches)off()});a.addEventListener('click',e=>{if(small.matches&&e.detail){e.preventDefault();show(G.indexOf(a._g))}})});mode();
 // light follows the pointer, and the page background drifts slightly
 const H=$('.hero');if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){let q=0,x=0,y=0;H.addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;if(!q)q=requestAnimationFrame(()=>{q=0;const r=H.getBoundingClientRect();H.style.setProperty('--mx',(x-r.left)/r.width*100+'%');H.style.setProperty('--my',(y-r.top)/r.height*100+'%');H.style.setProperty('--px',((x-r.left)/r.width-.5).toFixed(3));H.style.setProperty('--py',((y-r.top)/r.height-.5).toFixed(3))})})}
 new IntersectionObserver(e=>H.classList.toggle('still',!e[0].isIntersecting)).observe(H)}
// evidence filter
const eb=$$('.evf button');eb.forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.k,m=b.closest('main');eb.forEach(x=>x.setAttribute('aria-pressed',x===b));let n=0;$$('tr[data-c]',m).forEach(r=>{r.hidden=k!=='all'&&r.dataset.c!==k;n+=!r.hidden});$$('section.evs',m).forEach(s=>s.hidden=!$$('tr[data-c]',s).some(r=>!r.hidden));$('#evn').textContent=n+' results shown'}));
// hosted build: one document, one view per hash
if(spa){const V=$$('main'),T=document.title;const swap=()=>{const h=location.hash.slice(1),m=V.find(x=>x.id===h),inner=!m&&h&&document.getElementById(h),w=m||(inner&&inner.closest('main'))||V[0];V.forEach(x=>x.hidden=x!==w);document.title=w===V[0]?T:w.dataset.t;root.style.scrollBehavior='auto';inner?inner.scrollIntoView():scrollTo(0,0);root.style.scrollBehavior=''};let last=null;addEventListener('hashchange',()=>{const h=location.hash.slice(1),m=V.find(x=>x.id===h)||document.getElementById(h)?.closest('main')||V[0];if(m!==last&&document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches)document.startViewTransition(swap);else swap();last=m});swap();last=V.find(x=>!x.hidden)}
}
