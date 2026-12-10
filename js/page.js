/* ===== Animations des pages ===== */
const reduit=matchMedia('(prefers-reduced-motion: reduce)').matches;
const io=new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target)}}),{threshold:.15});
document.querySelectorAll('.reveal').forEach(r=>io.observe(r));
/* Compteurs */
const co=new IntersectionObserver((es,o)=>es.forEach(e=>{if(!e.isIntersecting)return;o.unobserve(e.target);
  const el=e.target,c=+el.dataset.count;if(reduit){el.textContent=c;return}
  const t0=performance.now();(function f(t){const p=Math.min((t-t0)/1500,1);el.textContent=Math.round(c*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(t0)}),{threshold:.6});
document.querySelectorAll('[data-count]').forEach(c=>co.observe(c));
/* Navigation interne de la page « À propos » : lien actif au défilement */
const links=[...document.querySelectorAll('.pnav a')];
if(links.length){const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(l=>l.classList.toggle('cur',l.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-40% 0px -55% 0px'});
 links.forEach(l=>{const s=document.querySelector(l.getAttribute('href'));s&&so.observe(s)})}
