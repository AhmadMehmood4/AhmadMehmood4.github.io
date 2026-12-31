/* Selection, view toggle and display text for the hardware illustration */
(function(){
const $$=(s,r=document)=>[...r.querySelectorAll(s)],svg=document.getElementById('rhsvg');if(!svg)return;
const box=svg.closest('section'),rows=$$('.rhl button',box),parts=$$('[data-h]',svg);
const mark=k=>{svg.classList.toggle('pk',!!k);parts.forEach(p=>p.classList.toggle('on',p.dataset.h===k))};
let cur=null,touched=false;const open=k=>{touched=true;cur=cur===k?null:k;rows.forEach(b=>{const o=b.dataset.h===cur;b.setAttribute('aria-expanded',o);b.nextElementSibling.hidden=!o});mark(cur)};
rows.forEach(b=>{b.addEventListener('click',()=>open(b.dataset.h));b.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&mark(b.dataset.h));b.addEventListener('pointerleave',()=>mark(touched?cur:null))});
parts.forEach(p=>{p.addEventListener('click',()=>{if(cur!==p.dataset.h)open(p.dataset.h)});p.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&mark(p.dataset.h));p.addEventListener('pointerleave',()=>mark(touched?cur:null))});
open('mcu');mark(null);cur='mcu';touched=false;
$$('.rhb button',box).forEach(b=>b.addEventListener('click',()=>{svg.classList.toggle('asm1',b.dataset.v==='1');$$('.rhb button',box).forEach(x=>x.setAttribute('aria-pressed',x===b))}));
/* Same 20-column layout as msgTop and msgBot in main.asm. Values are examples. */
const F=[['FOLLOW ','2','S','EXPLORE'],['BACKUP ','2','S','RETRY  '],['ROTATE ','2','S','RETRY  '],['FOLLOW ','2','R','EXPLORE'],['JUNCFWD','3','L','EXPLORE']],a=document.getElementById('lc1'),b=document.getElementById('lc2');let i=0,vis=false;
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(svg);
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)setInterval(()=>{if(!vis||document.hidden)return;i=(i+1)%F.length;const f=F[i];a.textContent=f[0]+'   Batt  9.0V';b.textContent='Jct '+f[1]+' Turn '+f[2]+' '+f[3]},2600);
const ph=document.getElementById('rh-ph');ph&&ph.addEventListener('click',e=>{const z=box.querySelector('.rhp .zoom');if(z){e.preventDefault();z.click()}});
})();
