(function(){
const theme=document.querySelector('#theme');const root=document.documentElement;
try{const saved=localStorage.getItem('portfolio-theme'); if(saved==='dark'||saved==='light')root.dataset.theme=saved;}catch{}
theme?.addEventListener('click',()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('portfolio-theme',root.dataset.theme)}catch{}});
const menu=document.querySelector('#menu'), nav=document.querySelector('#nav');
menu?.addEventListener('click',()=>{const on=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(on))});
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu?.setAttribute('aria-expanded','false')}));
const filters=[...document.querySelectorAll('.filter')], cards=[...document.querySelectorAll('.project-card')];
const search=document.querySelector('#search');
function updateProjects(){
 const category=document.querySelector('.filter.active').dataset.filter;
 const terms=search.value.toLowerCase().trim().split(/\s+/);
 let count=0;
 for(const c of cards){
  const text=c.textContent.toLowerCase()+' '+c.dataset.category.toLowerCase();
  c.hidden=(category!=='all'&&c.dataset.category!==category)||!terms.every(t=>text.includes(t));
  if(!c.hidden)count++;
 }
 document.querySelector('#project-count').textContent=count+' projects shown';
 document.querySelector('#no-results').hidden=!!count;
}
filters.forEach(b=>b.addEventListener('click',()=>{
 for(const f of filters){f.classList.toggle('active',b===f);f.setAttribute('aria-pressed',String(b===f))}
 updateProjects()
}));
search.addEventListener('input',updateProjects);
document.querySelector('#reset-work').onclick=()=>{search.value='';filters[0].click();search.focus()};
const links=[...nav.querySelectorAll('a')],progress=document.querySelector('.progress'),back=document.querySelector('.to-top');
const points=links.map(a=>[a,document.querySelector(a.hash)]).filter(x=>x[1]);
function sync(){
 const limit=Math.max(1,root.scrollHeight-innerHeight);
 progress.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/limit))+')';
 back.hidden=scrollY<innerHeight*.7;
 let current=points[0][0];
 for(const [a,section] of points)if(section.getBoundingClientRect().top<=Math.max(116,innerHeight*.26))current=a;
 if(scrollY>=limit-2)current=points[points.length-1][0];
 for(const a of links)if(a===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
}
let queued=false;
function schedule(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;sync()})}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
if('ResizeObserver' in window)new ResizeObserver(schedule).observe(document.body);
sync();
if('IntersectionObserver' in window){
 const reveal=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('arrived');reveal.unobserve(entry.target)}
 },{rootMargin:'0px 0px 18px'});
 document.querySelectorAll('.section-heading,.platform-card,.timeline-item,.hobbies article,.research-list article').forEach(el=>reveal.observe(el));
}
document.querySelector('#print-resume')?.addEventListener('click',()=>window.print());
})();

