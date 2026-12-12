
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SECT=["Informatique et numérique","Banque et finance","Télécoms","Commerce et marketing","Éducation","Santé","Administration publique","Autre"];
const opt=(l,a)=>`<option value="">${l}</option>`+a.map(x=>`<option>${esc(x)}</option>`).join('');
/* ===== Données : fournies par l'API PHP ===== */
let S={csrf:'',ref:{fil:[],promo:[],dip:[]},user:null,users:[],alumni:[],promos:[],req:[],log:[]};
const ref=()=>S.ref,users=()=>S.users||[];
async function api(action,data){let r,j;try{r=await fetch('api/index.php?action='+action,data===undefined?{credentials:'same-origin'}:{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-CSRF-Token':S.csrf},body:JSON.stringify(data)});j=await r.json()}catch(e){throw new Error('Serveur injoignable. Lancez le site via Apache/PHP.')}if(!r.ok)throw new Error(j.erreur||'Erreur serveur');return j}
async function charger(){S=await api('etat')}
const setSess=u=>u?sessionStorage.setItem('uiya-session',JSON.stringify(u)):sessionStorage.removeItem('uiya-session');
function chk(f){let ok=true;f.querySelectorAll('[required]').forEach(i=>{const v=i.value.trim(),bad=(i.type==='checkbox'?!i.checked:!v)||(i.type==='email'&&v&&!/^\S+@\S+\.\S+$/.test(v));i.closest('.fld').classList.toggle('err',bad);if(bad)ok=false});return ok}
const setE=(el,bad)=>el.closest('.fld').classList.toggle('err',bad);
/* ===== Fenêtre de connexion ===== */
const tabs2=[...document.querySelectorAll('.au-main>.tabs .cp')],forms={login:fLogin,signup:fSignup,forgot:fForgot};
function fmsg(t,ok){aMsg.hidden=!t;aMsg.textContent=t||'';aMsg.classList.toggle('ok',!!ok)}
function show(v){Object.entries(forms).forEach(([k,f])=>f.hidden=k!==v);tabs2.forEach(b=>b.classList.toggle('on',b.dataset.v===v));fmsg('');const i=forms[v].querySelector('input');i&&i.focus()}
function openAuth(v,msg){const im=document.querySelector('#recherche .pic img');auth.querySelector('.au-side img').src=im?im.src:'';auth.hidden=false;document.body.style.overflow='hidden';show(v||'login');if(msg)fmsg(msg)}
function closeAuth(){auth.hidden=true;document.body.style.overflow=''}
auX.onclick=closeAuth;auth.addEventListener('click',e=>{if(e.target===auth)closeAuth()});addEventListener('keydown',e=>{if(e.key==='Escape'&&!auth.hidden)closeAuth()});
tabs2.forEach(b=>b.onclick=()=>show(b.dataset.v));auth.querySelectorAll('a[data-v]').forEach(a=>a.onclick=e=>{e.preventDefault();show(a.dataset.v)});
ssec.innerHTML=opt('Choisir…',SECT);
fLogin.onsubmit=async e=>{e.preventDefault();if(!chk(fLogin))return fmsg('Veuillez remplir les champs en rouge.');
 try{const r=await api('connexion',{nom:lnm.value,prenom:lpr.value,email:le.value,mdp:lp.value});setSess(r.user);location.hash=r.user.role==='admin'?'#tableau-de-bord':'#recherche';location.reload()}catch(x){fmsg(x.message)}};
fSignup.onsubmit=async e=>{e.preventDefault();const ok=chk(fSignup),pw=sw.value,bad=!/^(?=.*[A-Z])(?=.*\d).{8,}$/.test(pw),diff=pw!==sw2.value;setE(sw,bad);setE(sw2,diff);
 if(!ok||bad||diff)return fmsg('Veuillez corriger les champs en rouge.');
 try{await api('inscription',{nom:sn.value,prenom:sp.value,ident:si.value,email:se.value,tel:st.value,poste:sj.value,entreprise:sen.value,secteur:ssec.value,filiere:sf.value,promo:sy.value,diplome:sd.value,ville:sv.value,mdp:pw,consent:sc.checked})}catch(x){return fmsg(x.message)}
 fSignup.reset();show('login');fmsg("Demande reçue : votre compte est en attente de validation administrative. Vous serez informé de la décision.",1)};
fForgot.onsubmit=e=>{e.preventDefault();if(!chk(fForgot))return;fForgot.reset();show('login');fmsg("Si un compte existe pour cette adresse, un lien de réinitialisation vient d'être envoyé (démonstration, aucun email réel).",1)};
/* ===== Accès protégé : tout clic vers une page privée renvoie à la connexion ===== */
const tgt=h=>{try{return h&&h.length>1?document.querySelector(h):null}catch(e){return null}};
document.addEventListener('click',e=>{const o=e.target.closest('[data-open]');if(o){e.preventDefault();openAuth(o.dataset.open);return}
 const a=e.target.closest('a[href^="#"]');if(!a)return;const t=tgt(a.getAttribute('href'));
 if(t&&!U&&t.closest('.prot')){e.preventDefault();e.stopPropagation();openAuth('login','Connectez-vous pour accéder à cette page.')}},true);
function garde(){const t=tgt(location.hash);if(t&&t.closest('.prot')&&!U){history.replaceState(null,'','#accueil');openAuth('login','Connectez-vous pour accéder à cette page.')}else if(t&&t.closest('.adm')&&(!U||U.role!=='admin'))history.replaceState(null,'','#accueil')}
addEventListener('hashchange',garde);garde();
authBtn.onclick=()=>{if(U){api('deconnexion',{}).catch(()=>{}).then(()=>{setSess(null);location.hash='#accueil';location.reload()})}else openAuth('login')};
if(U){hA.textContent='Rechercher un ancien';hA.href='#recherche';hA.removeAttribute('data-open');hB.textContent='Mon espace';hB.href='#mon-profil';hB.removeAttribute('data-open')}
ecrire.onsubmit=e=>{e.preventDefault();if(!chk(ecrire))return toast('Veuillez corriger les champs en rouge');ecrire.reset();toast("Message prêt à l'envoi (démo : aucun envoi réel)")};
/* Menu : suivi de la section visible */
const L2=[...document.querySelectorAll('.sub a')];
const spy=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const a=L2.find(l=>l.getAttribute('href')==='#'+e.target.id);if(!a)return;L2.forEach(l=>l.classList.toggle('cur',l===a));document.querySelectorAll('.grp').forEach(g=>{const o=g.contains(a);g.classList.toggle('open',o);g.firstElementChild.setAttribute('aria-expanded',o)})}),{rootMargin:'-40% 0px -55% 0px'});
L2.forEach(l=>{const t=tgt(l.getAttribute('href'));t&&spy.observe(t)});
/* ===== Contenu privé : n'est généré qu'après connexion ===== */
async function boot(){
const me=users().find(x=>x.id===S.user.id);
const FIL={};
const OPP=[["Emploi","Développeur web junior","Orange CI","Date limite : 15 janv. 2027"],["Stage","Stage en marketing digital","Moov Africa","Date limite : 30 déc. 2026"],["Bourse","Bourse d'excellence master","Fondation partenaire","Date limite : 28 fév. 2027"],["Emploi","Analyste financier","Ecobank","Date limite : 10 janv. 2027"]];
const NEWS=[["12 déc. 2026","Cérémonie de remise des diplômes","La promotion 2026 sera à l'honneur lors d'une grande cérémonie."],["03 déc. 2026","Lancement de MAN Alumni","La plateforme des anciens étudiants ouvre ses portes."],["25 nov. 2026","Forum des métiers","Des alumni partagent leur expérience avec les étudiants."]];
const EVT=[["15","DÉC","Retrouvailles des anciens","Yamoussoukro"],["20","JAN","Conférence : carrières du numérique","En ligne"],["14","FÉV","Soirée networking","Abidjan"]];
const sum=a=>a.reduce((s,x)=>s+x[1],0);let cur,lim=6;
const allAlum=()=>S.alumni;
function syncFil(){Object.keys(FIL).forEach(k=>delete FIL[k]);ref().fil.forEach(n=>FIL[n]=S.promos.filter(p=>p.f===n).map(p=>[p.y,+p.n]));if(!FIL[cur])cur=Object.keys(FIL)[0]}
function rFil(){filieres.innerHTML=Object.entries(FIL).map(([n,a])=>`<button class="fc${n===cur?' on':''}" data-f="${esc(n)}"><h4>${esc(n)}</h4><b data-count="${a.length}">0</b><small>promotions · ${sum(a)} alumni</small></button>`).join('');
 filieres.querySelectorAll('.fc').forEach(b=>b.onclick=()=>{cur=b.dataset.f;rFil();rList()});filieres.querySelectorAll('[data-count]').forEach(c=>co.observe(c))}
function rList(){lpT.textContent='Promotions de la filière '+cur;lpC.innerHTML=!FIL[cur].length?'<p class="note">Aucune promotion enregistrée.</p>':FIL[cur].map(([y,n])=>`<button class="cp" data-y="${y}">Promotion ${y} · ${n} alumni</button>`).join('');
 lpC.querySelectorAll('.cp').forEach(b=>b.onclick=()=>{fF.value=cur;fP.value=b.dataset.y;q.value='';lim=6;rRes();location.hash='#parcourir'})}
function rPromo(){syncFil();tp.textContent=Object.values(FIL).reduce((s,a)=>s+a.length,0);const mx=Math.max(1,...Object.values(FIL).map(sum));
bars.innerHTML=Object.entries(FIL).map(([n,a])=>`<div class="bar"><b>${esc(n)}</b><div><i style="--w:${sum(a)/mx*100}%"></i></div><span>${a.length} promos</span></div>`).join('');rFil();rList()}
const fillSel=()=>{sf.innerHTML=opt('Choisir…',ref().fil);sy.innerHTML=opt('Choisir…',ref().promo);sd.innerHTML=opt('Choisir…',ref().dip);const a=fF.value,b=fP.value;fF.innerHTML=opt('Toutes les filières',ref().fil);fP.innerHTML=opt('Toutes les promotions',ref().promo);fF.value=a;fP.value=b};
rPromo();fillSel();
function rRes(){const t=q.value.trim().toLowerCase(),l=allAlum().filter(a=>(!fF.value||a[1]===fF.value)&&(!fP.value||a[2]==fP.value)&&(!t||a.slice(0,6).join(' ').toLowerCase().includes(t)));
 cnt.textContent=l.length+(l.length>1?' profils trouvés':' profil trouvé');more.style.display=l.length>lim?'':'none';
 res.innerHTML=l.length?l.slice(0,lim).map(a=>`<article class="pl"><div class="av" aria-hidden="true">${esc(a[0].split(' ').map(m=>m[0]).join('').slice(0,2))}</div><div class="tx"><h3>${esc(a[0])}</h3><p><b>${esc(a[3])}</b>${a[4]?' · '+esc(a[4]):''}${a[5]?' · '+esc(a[5]):''}</p><p>${esc(a[1])} · Promotion ${a[2]}${a[7]?' · Tél : '+esc(a[7]):''}${a[8]?' · '+esc(a[8]):''}</p></div><span class="vb">Alumni vérifié${a[6]?' · Mentor':''}</span></article>`).join(''):'<p class="box" style="grid-column:1/-1">Aucun résultat. Essayez un autre nom, une autre filière ou une autre promotion.</p>';
 mentors.innerHTML=allAlum().filter(a=>a[6]).slice(0,4).map(a=>`<div class="row"><b>${esc(a[0])}</b><span>${esc(a[1])}</span></div>`).join('')}
[q,fF,fP].forEach(e=>e.addEventListener('input',()=>{lim=6;rRes()}));more.onclick=()=>{lim+=6;rRes()};/* Recherche instantanée : la liste se met à jour à chaque frappe / choix, et la page s'ouvre sur les résultats */
const voir=f=>{const e=document.getElementById('recherche');if(f||Math.abs(e.getBoundingClientRect().top)>80)e.scrollIntoView({behavior:'smooth',block:'start'})};
let tm;q.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>q.value.trim()&&voir(),450)});
[fF,fP].forEach(e=>e.addEventListener('change',()=>voir()));
q.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();valider.click()}});
valider.onclick=()=>{lim=6;rRes();voir(1);toast(cnt.textContent)};rRes();
function rOpp(t){opp.innerHTML=OPP.filter(o=>!t||o[0]===t).map(o=>`<article class="card"><span class="vb">${o[0]}</span><h3>${esc(o[1])}</h3><p>${esc(o[2])}</p><p>${esc(o[3])}</p></article>`).join('')}
tabs.innerHTML=['Tous','Emploi','Stage','Bourse'].map((t,i)=>`<button class="cp${i?'':' on'}" data-t="${i?t:''}">${t==='Tous'?'Tous':t+'s'}</button>`).join('');
tabs.querySelectorAll('.cp').forEach(b=>b.onclick=()=>{tabs.querySelectorAll('.cp').forEach(x=>x.classList.toggle('on',x===b));rOpp(b.dataset.t)});rOpp('');
news.innerHTML=NEWS.map(n=>`<article class="card reveal"><span class="vb">${n[0]}</span><h3>${esc(n[1])}</h3><p>${esc(n[2])}</p></article>`).join('');
evt.innerHTML=EVT.map(v=>`<article class="card reveal"><div class="evt"><div class="dt">${v[0]}<small>${v[1]}</small></div><div><h3>${esc(v[2])}</h3><p>${esc(v[3])}</p></div></div><br><button class="btn b3" data-ev>S'inscrire</button></article>`).join('');
evt.querySelectorAll('[data-ev]').forEach(b=>b.onclick=()=>{const on=b.classList.toggle('b1');b.textContent=on?'Inscrit ✓':"S'inscrire";toast(on?'Inscription enregistrée (démo)':'Inscription annulée')});
document.querySelectorAll('#actualites-evenements .reveal,#services .reveal').forEach(r=>io.observe(r));
/* Mon espace */
const fMP=document.getElementById('mon-profil'),v=(i,x)=>document.getElementById(i).value=x==null?'':x;
mpsec.innerHTML=opt('Non précisé',SECT);v('mpn',me.nom);v('mpp',me.prenom);v('mpi',me.ident);v('mpe',me.email);v('mpt',me.tel);v('mpj',me.poste);v('mpen',me.entreprise);mpsec.value=me.secteur||'';v('mpv',me.ville);v('mpc',me.comp);v('mpl',me.lien);mpm.checked=!!me.mentor;
const envoi=async(a,d,msg)=>{try{await api(a,d);await charger();rPromo();fillSel();rRes();if(msg)toast(msg);return true}catch(x){toast(x.message);return false}};
fMP.onsubmit=e=>{e.preventDefault();if(mpl.value&&!/^https?:\/\//i.test(mpl.value))return toast('Le lien doit commencer par https://');
 envoi('profil',{tel:mpt.value,poste:mpj.value,entreprise:mpen.value,secteur:mpsec.value,ville:mpv.value,comp:mpc.value,lien:mpl.value,mentor:mpm.checked},'Profil enregistré')};
const fVis=document.getElementById('visibilite');vp.value=me.vis&&me.vis.p?'1':'0';vt.checked=!!(me.vis&&me.vis.t);vm.checked=!!(me.vis&&me.vis.m);
fVis.onsubmit=e=>{e.preventDefault();envoi('visibilite',{p:+vp.value,t:vt.checked,m:vm.checked},'Visibilité enregistrée')};
stBox.innerHTML=`<div class="row"><b>Statut du compte</b><span class="vb">${esc(me.statut)}</span></div><div class="row"><b>Rôle</b><span>${me.role==='admin'?'Administrateur':'Ancien étudiant'}</span></div><div class="row"><b>Email vérifié</b><span>${me.emailVerifie?'Oui':'Non'}</span></div><div class="row"><b>Compte créé le</b><span>${new Date(me.creeLe).toLocaleDateString('fr-FR')}</span></div>`;
/* Journal, demandes de l'utilisateur */
const LOG=()=>S.log||[],REQ=()=>S.req||[];
const rMy=()=>{const R=REQ().filter(r=>r.uid===U.id);myReq.innerHTML=R.length?R.map(r=>`<div class="row"><div><b>${r.type==='suppression'?'Suppression du compte':'Rectification'}</b><br><span>${esc(r.msg)}${r.rep?' · Réponse : '+esc(r.rep):''}</span></div><span class="vb">${r.statut}</span></div>`).join(''):'<p class="note">Aucune demande envoyée.</p>'};
fDem.onsubmit=async e=>{e.preventDefault();if(!chk(fDem))return toast('Décrivez votre demande');if(await envoi('demande',{type:dtp.value,msg:dmg.value},"Demande envoyée à l'administration")){fDem.reset();rMy()}};rMy();
/* Administration */
if(U.role==='admin'){
 const nm=u=>u.prenom+' '+u.nom,btn='style="border:0;cursor:pointer;font:inherit;font-weight:700;padding:10px 18px"';
 const tally=(L,f)=>{const o={};L.forEach(u=>{const k=f(u)||'Non précisé';o[k]=(o[k]||0)+1});return Object.entries(o).sort((a,b)=>b[1]-a[1])};
 const bh=e=>{const m=Math.max(1,...e.map(x=>x[1]));return e.length?e.map(([k,c])=>`<div class="bar"><b>${esc(k)}</b><div><i style="--w:${c/m*100}%"></i></div><span>${c}</span></div>`).join(''):'<p class="note">Aucune donnée.</p>'};
 const chip=(k,x)=>`<span class="cp" style="display:inline-flex;gap:8px;align-items:center">${esc(x)}<button type="button" data-k="${k}" data-v="${esc(x)}" aria-label="Supprimer ${esc(x)}" style="border:0;background:none;cursor:pointer;color:inherit;font:inherit">×</button></span>`;
 const ST=['ACTIF','EN_ATTENTE_VALIDATION','REJETE','DESACTIVE'];cf.innerHTML='<option value="">Tous les statuts</option>'+ST.map(x=>`<option>${x}</option>`).join('');
 const rAdmin=()=>{const L=users(),A=L.filter(u=>u.role!=='admin'),act=A.filter(u=>u.statut==='ACTIF'),n=s=>A.filter(u=>u.statut===s).length,Q=REQ().filter(r=>r.statut==='EN_ATTENTE');
  adS.innerHTML=[['Comptes',A.length],['En attente',n('EN_ATTENTE_VALIDATION')],['Acceptés',n('ACTIF')],['Rejetés',n('REJETE')],['Désactivés',n('DESACTIVE')],['Demandes ouvertes',Q.length]].map(x=>`<div><b>${x[1]}</b><span>${x[0]}</span></div>`).join('');
  adB.innerHTML=bh(tally(act,u=>u.filiere));adP.innerHTML=bh(tally(act,u=>u.promo));adJ.innerHTML=bh(tally(act,u=>u.secteur));
  logL.innerHTML=LOG().slice(0,6).map(l=>`<div class="row"><span>${esc(new Date(l.t).toLocaleString('fr-FR'))}</span><b style="font-weight:500">${esc(l.x)}</b></div>`).join('')||'<p class="note">Aucune action enregistrée.</p>';
  const P=L.filter(u=>u.statut==='EN_ATTENTE_VALIDATION');
  pend.innerHTML=P.length?P.map(u=>`<div class="row" data-id="${u.id}" style="flex-wrap:wrap;align-items:center"><div><b>${esc(nm(u))}</b><br><span>${esc(u.ident)} · ${esc(u.email)} · ${esc(u.tel||'—')}<br>${esc(u.filiere)} ${u.promo} · ${esc(u.diplome)} · ${esc(u.poste)}</span></div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><input class="mi" placeholder="Motif (obligatoire si rejet)" aria-label="Motif de la décision"><button class="btn b1" data-a="ok" ${btn}>Accepter</button><button class="btn b3" data-a="no" style="padding:10px 18px">Rejeter</button></div></div>`).join(''):'<p class="note">Aucune inscription en attente.</p>';
  allU.innerHTML=L.filter(u=>!cf.value||u.statut===cf.value).map(u=>`<div class="row" data-id="${u.id}"><div><b>${esc(nm(u))}</b> <span>· ${esc(u.email)}</span></div><div style="display:flex;gap:10px;align-items:center"><span class="vb">${u.statut}</span>${u.role!=='admin'&&u.statut==='ACTIF'?'<button class="cp" data-a="off">Désactiver</button>':''}${u.statut==='DESACTIVE'?'<button class="cp" data-a="on">Réactiver</button>':''}</div></div>`).join('');
  reqL.innerHTML=Q.length?Q.map(r=>{const u=L.find(x=>x.id===r.uid);return `<div class="row" data-id="${r.id}" style="flex-wrap:wrap;align-items:center"><div><b>${r.type==='suppression'?'Suppression de compte':'Rectification'} · ${esc(u?nm(u):'Compte supprimé')}</b><br><span>${esc(r.msg)}</span></div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><input class="mi" placeholder="Réponse (obligatoire si refus)" aria-label="Réponse"><button class="btn b1" data-a="rok" ${btn}>Accepter</button><button class="btn b3" data-a="rno" style="padding:10px 18px">Refuser</button></div></div>`}).join(''):'<p class="note">Aucune demande en attente.</p>';
  rfF.innerHTML=ref().fil.map(x=>chip('fil',x)).join('');rfP.innerHTML=ref().promo.map(x=>chip('promo',x)).join('');rfD.innerHTML=ref().dip.map(x=>chip('dip',x)).join('')};
 const act=async e=>{const b=e.target.closest('button[data-a]');if(!b)return;const r=b.closest('[data-id]'),a=b.dataset.a,mi=r.querySelector('input'),m=mi?mi.value.trim():'',dm=a==='rok'||a==='rno';
  if((a==='no'||a==='rno')&&!m){mi.focus();return toast(dm?'Indiquez le motif du refus':'Indiquez le motif du rejet')}
  if(await envoi(dm?'traiter':'compte',dm?{id:r.dataset.id,ok:a==='rok',rep:m}:{id:r.dataset.id,op:a,motif:m},dm?'Demande enregistrée':'Décision enregistrée'))rAdmin()};
 pend.onclick=act;allU.onclick=act;reqL.onclick=act;cf.onchange=rAdmin;
 donnees.onclick=async e=>{const b=e.target.closest('button[data-k]');if(b&&await envoi('reference',{k:b.dataset.k,v:b.dataset.v,suppr:true}))rAdmin()};
 donnees.addEventListener('submit',async e=>{const f=e.target.closest('.rfm');if(!f)return;e.preventDefault();const i=f.querySelector('input'),v=i.value.trim();if(v&&await envoi('reference',{k:f.dataset.k,v},'Ajouté')){i.value='';rAdmin()}});
 genBk.onclick=async()=>{try{bk.value=(await api('sauvegarde',{})).sauvegarde;bk.select();await charger();rAdmin();toast('Sauvegarde générée : copiez-la en lieu sûr')}catch(x){toast(x.message)}};
 let sure=0;rstBk.onclick=async()=>{try{JSON.parse(bk.value)}catch(e){return toast('Collez une sauvegarde JSON valide')}
  if(!sure){sure=1;rstBk.textContent='Confirmer : remplacer toutes les données';setTimeout(()=>{sure=0;rstBk.textContent='Restaurer depuis le contenu ci-dessus'},6000);return}
  try{await api('restauration',{data:bk.value});setSess(null);location.hash='#accueil';location.reload()}catch(x){toast(x.message)}};
 rAdmin()}
}
(async()=>{try{await charger()}catch(x){return toast(x.message)}
 const id=S.user&&S.user.id;if((U&&U.id)!==(id||null)&&(U||id)){setSess(S.user);location.reload();return}
 sf.innerHTML=opt('Choisir…',ref().fil);sy.innerHTML=opt('Choisir…',ref().promo);sd.innerHTML=opt('Choisir…',ref().dip);
 if(S.user)boot()})();
