const U=(()=>{try{return JSON.parse(sessionStorage.getItem('uiya-session'))}catch(e){return null}})();
if(U){document.body.classList.add('logged');if(U.role==='admin')document.body.classList.add('isadm')}
/* ===== Menu latéral UIYA (généré à partir de la liste MENU) ===== */
const P={home:"M3 11l9-8 9 8v10H3z",info:"M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v5M12 8h.01",promo:"M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5",users:"M16 20v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2M9.5 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM21 20v-2a4 4 0 00-3-3.8",grid:"M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",cal:"M3 5h18v16H3zM3 10h18M8 3v4M16 3v4",mail:"M3 5h18v14H3zM3 6l9 7 9-7",out:"M9 4H4v16h5M16 8l4 4-4 4M20 12H9",moon:"M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z",search:"M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-5-5",chev:"M9 6l6 6-6 6",lock:"M5 11h14v10H5zM8 11V7a4 4 0 018 0v4"};
const ic=(k,c='ico')=>`<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[k]}"/></svg>`;
/* h = page existante ; sans h : page prévue aux prochaines étapes (message « bientôt ») */
const MENU=[
 {k:'home',t:'Accueil',h:'#accueil'},
 {k:'info',t:'À propos',s:[['Présentation','#presentation'],['Mission et valeurs','#mission'],['Vision','#vision']]},
 {k:'promo',t:'Promotions',s:[['Promotions par filière','#filieres'],['Liste des promotions','#liste-promos'],['Statistiques des promotions','#stats-promos']]},
 {k:'users',t:'Annuaire',s:[['Rechercher un ancien','#recherche'],["Parcourir l'annuaire",'#parcourir'],['Mon profil','#profil']]},
 {k:'grid',t:'Services',s:[['Opportunités','#opportunites'],['Mentorat','#mentorat'],['Réseau professionnel','#reseau']]},
 {k:'cal',t:'Actualités et événements',s:[['Actualités','#actualites'],['Événements à venir','#evenements-a-venir'],['Événements passés','#evenements-passes']]},
 {k:'mail',t:'Contact',s:[['Nous écrire','#ecrire'],['Informations pratiques','#infos'],['Questions fréquentes','#faq']]}
];
const page='';
if(U){MENU.splice(1,0,{k:'users',t:'Mon espace',s:[['Mon profil','#mon-profil'],['Visibilité','#visibilite'],['Statut et demandes','#statut']]});
 if(U.role==='admin')MENU.splice(2,0,{k:'grid',t:'Administration',s:[['Tableau de bord','#tableau-de-bord'],['Inscriptions et comptes','#inscriptions'],['Données et sauvegardes','#donnees']]})}
const nav=MENU.map(m=>{
  const cur=m.h===page, lb=`${ic(m.k)}<span class="lb">${m.t}</span>${m.p&&!U?ic("lock","ico lk"):""}`;
  if(!m.s) return m.h?`<a class="it${cur?' on':''}" href="${m.h}" title="${m.t}">${lb}</a>`:`<button class="it" data-soon title="${m.t}">${lb}</button>`;
  const subs=m.s.map(s=>s[1]?`<a href="${s[1]}">${s[0]}</a>`:`<button data-soon>${s[0]}</button>`).join('');
  return `<div class="grp${cur?' open':''}"><button class="it${cur?' on':''}" aria-expanded="${cur}" title="${m.t}">${lb}${ic('chev','ico car')}</button><div class="sub"><div>${subs}</div></div></div>`;
}).join('');
document.getElementById('sidebar').innerHTML=`<button id="burger" aria-label="Ouvrir le menu">${ic('grid')}</button>
<aside class="sb" aria-label="Menu principal"><div class="sb-top"><a class="lg" href="#accueil" aria-label="UIYA, accueil">UIYA</a><button id="sbToggle" aria-label="Réduire ou ouvrir le menu">${ic('chev')}</button></div>
<label class="se">${ic('search')}<input id="sbSearch" type="search" placeholder="Rechercher…" aria-label="Rechercher dans le menu"></label>
<nav>${nav}</nav><div class="sb-bot"><button class="it" id="authBtn">${ic('out')}<span class="lb">${U?"Déconnexion":"Connexion"}</span></button>
<button class="it" id="theme">${ic('moon')}<span class="lb">Mode sombre</span><i class="tg"></i></button></div></aside><div class="toast" id="toast" role="status"></div>`;

const B=document.body, $=s=>document.querySelector(s);
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}, load=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
if(load('uiya-dark')==='1')B.classList.add('dark');
if(load('uiya-collapsed')==='1'&&innerWidth>900)B.classList.add('collapsed');
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),2400)}
$('#sbToggle').onclick=()=>{B.classList.toggle('collapsed');save('uiya-collapsed',B.classList.contains('collapsed')?'1':'0')};
$('#theme').onclick=()=>{B.classList.toggle('dark');save('uiya-dark',B.classList.contains('dark')?'1':'0')};
$('#burger').onclick=()=>B.classList.toggle('menu-open');
document.querySelectorAll('.grp>.it').forEach(b=>b.onclick=()=>{
  if(B.classList.contains('collapsed')&&innerWidth>900){B.classList.remove('collapsed');save('uiya-collapsed','0')}
  const g=b.parentElement,o=!g.classList.contains('open');
  document.querySelectorAll('.grp.open').forEach(x=>{x.classList.remove('open');x.firstElementChild.setAttribute('aria-expanded','false')});
  g.classList.toggle('open',o);b.setAttribute('aria-expanded',o);
});
document.querySelectorAll('[data-soon]').forEach(b=>b.onclick=()=>toast(b.dataset.soon||'Cette page arrive à une prochaine étape'));
document.querySelectorAll('.sb a').forEach(a=>a.addEventListener('click',()=>B.classList.remove('menu-open')));
$('#sbSearch').oninput=e=>{const q=e.target.value.trim().toLowerCase();
  document.querySelectorAll('.sb nav>*').forEach(n=>n.style.display=!q||n.textContent.toLowerCase().includes(q)?'':'none');
  if(q)document.querySelectorAll('.grp').forEach(g=>g.classList.toggle('open',g.textContent.toLowerCase().includes(q)))};
/* Sous-menu actif selon l'ancre */
const mark=()=>document.querySelectorAll('.sub a').forEach(a=>a.classList.toggle('cur',a.getAttribute('href')===location.hash));
addEventListener('hashchange',mark);mark();
