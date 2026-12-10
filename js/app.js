
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FILS=["Génie Logiciel","Réseaux et Télécoms","Gestion","Marketing","Finance"],YRS=[2017,2018,2019,2020,2021,2022,2023],SECT=["Informatique et numérique","Banque et finance","Télécoms","Commerce et marketing","Éducation","Santé","Administration publique","Autre"],DIP=["Licence","Master","BTS","Autre"];
const opt=(l,a)=>`<option value="">${l}</option>`+a.map(x=>`<option>${esc(x)}</option>`).join('');
/* ===== Comptes (SIMULATION navigateur : un vrai site exige un serveur, voir cahier des charges) ===== */
const jget=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const REF0={fil:FILS,promo:YRS,dip:DIP},ref=()=>jget('uiya-ref',REF0),saveRef=v=>jset('uiya-ref',v);
const users=()=>jget('uiya-users',[]),saveU=a=>jset('uiya-users',a);
async function H(p,s){if(window.crypto&&crypto.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s+p));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}return'x'+[...(s+p)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7)}
async function seed(){if(users().length)return;const d=new Date().toISOString();
 saveU([{id:'adm1',nom:'Administrateur',prenom:'UIYA',ident:'ADM-001',email:'admin@uiya.demo',role:'admin',statut:'ACTIF',emailVerifie:true,creeLe:d,salt:'s1',hash:await H('Admin2026!','s1'),vis:{p:0,t:0,m:0}},
 {id:'anc1',nom:'Démo',prenom:'Ancien',ident:'UIYA-2020-001',email:'ancien@uiya.demo',tel:'',poste:'Développeur',entreprise:'',secteur:'Informatique et numérique',filiere:'Génie Logiciel',promo:2020,diplome:'Licence',ville:'Yamoussoukro',role:'ancien',statut:'ACTIF',emailVerifie:true,creeLe:d,salt:'s2',hash:await H('Ancien2026!','s2'),vis:{p:1,t:0,m:0}}])}
seed();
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
sf.innerHTML=opt('Choisir…',ref().fil);sy.innerHTML=opt('Choisir…',ref().promo);sd.innerHTML=opt('Choisir…',ref().dip);ssec.innerHTML=opt('Choisir…',SECT);
fLogin.onsubmit=async e=>{e.preventDefault();if(!chk(fLogin))return fmsg('Veuillez remplir les champs en rouge.');await seed();
 const u=users().find(x=>x.email===le.value.trim().toLowerCase());
 const nz=t=>t.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 if(!u||nz(u.nom)!==nz(lnm.value)||nz(u.prenom)!==nz(lpr.value)||u.hash!==await H(lp.value,u.salt))return fmsg('Nom, prénom, adresse email ou mot de passe incorrect.');
 if(u.statut==='EN_ATTENTE_VALIDATION')return fmsg("Votre inscription est en attente de validation par l'administration.");
 if(u.statut==='REJETE')return fmsg('Votre inscription a été rejetée. Motif : '+(u.motif||'non précisé'));
 if(u.statut==='DESACTIVE')return fmsg("Ce compte est désactivé. Contactez l'administration.");
 sessionStorage.setItem('uiya-session',JSON.stringify({id:u.id,role:u.role}));location.hash=u.role==='admin'?'#tableau-de-bord':'#recherche';location.reload()};
fSignup.onsubmit=async e=>{e.preventDefault();const ok=chk(fSignup),pw=sw.value,bad=!/^(?=.*[A-Z])(?=.*\d).{8,}$/.test(pw),diff=pw!==sw2.value;setE(sw,bad);setE(sw2,diff);
 if(!ok||bad||diff)return fmsg('Veuillez corriger les champs en rouge.');await seed();const L=users(),em=se.value.trim().toLowerCase(),id=si.value.trim().toUpperCase();
 if(L.some(x=>x.email===em||x.ident===id))return fmsg('Un compte existe déjà avec cet email ou cet identifiant permanent.');
 const salt=Math.random().toString(36).slice(2);L.push({id:'u'+Date.now(),nom:sn.value.trim(),prenom:sp.value.trim(),ident:id,email:em,tel:st.value.trim(),poste:sj.value.trim(),entreprise:sen.value.trim(),secteur:ssec.value,filiere:sf.value,promo:+sy.value,diplome:sd.value,ville:sv.value.trim(),role:'ancien',statut:'EN_ATTENTE_VALIDATION',emailVerifie:false,creeLe:new Date().toISOString(),salt,hash:await H(pw,salt),vis:{p:1,t:0,m:0}});
 saveU(L);fSignup.reset();show('login');fmsg("Demande reçue : votre compte est en attente de validation administrative. Vous serez informé de la décision.",1)};
fForgot.onsubmit=e=>{e.preventDefault();if(!chk(fForgot))return;fForgot.reset();show('login');fmsg("Si un compte existe pour cette adresse, un lien de réinitialisation vient d'être envoyé (démonstration, aucun email réel).",1)};
/* ===== Accès protégé : tout clic vers une page privée renvoie à la connexion ===== */
const tgt=h=>{try{return h&&h.length>1?document.querySelector(h):null}catch(e){return null}};
document.addEventListener('click',e=>{const o=e.target.closest('[data-open]');if(o){e.preventDefault();openAuth(o.dataset.open);return}
 const a=e.target.closest('a[href^="#"]');if(!a)return;const t=tgt(a.getAttribute('href'));
 if(t&&!U&&t.closest('.prot')){e.preventDefault();e.stopPropagation();openAuth('login','Connectez-vous pour accéder à cette page.')}},true);
function garde(){const t=tgt(location.hash);if(t&&t.closest('.prot')&&!U){history.replaceState(null,'','#accueil');openAuth('login','Connectez-vous pour accéder à cette page.')}else if(t&&t.closest('.adm')&&(!U||U.role!=='admin'))history.replaceState(null,'','#accueil')}
addEventListener('hashchange',garde);garde();
authBtn.onclick=()=>{if(U){sessionStorage.removeItem('uiya-session');location.hash='#accueil';location.reload()}else openAuth('login')};
if(U){hA.textContent='Rechercher un ancien';hA.href='#recherche';hA.removeAttribute('data-open');hB.textContent='Mon espace';hB.href='#mon-profil';hB.removeAttribute('data-open')}
ecrire.onsubmit=e=>{e.preventDefault();if(!chk(ecrire))return toast('Veuillez corriger les champs en rouge');ecrire.reset();toast("Message prêt à l'envoi (démo : aucun envoi réel)")};
/* Menu : suivi de la section visible */
const L2=[...document.querySelectorAll('.sub a')];
const spy=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const a=L2.find(l=>l.getAttribute('href')==='#'+e.target.id);if(!a)return;L2.forEach(l=>l.classList.toggle('cur',l===a));document.querySelectorAll('.grp').forEach(g=>{const o=g.contains(a);g.classList.toggle('open',o);g.firstElementChild.setAttribute('aria-expanded',o)})}),{rootMargin:'-40% 0px -55% 0px'});
L2.forEach(l=>{const t=tgt(l.getAttribute('href'));t&&spy.observe(t)});
/* ===== Contenu privé : n'est généré qu'après connexion ===== */
async function boot(){await seed();
const me=users().find(x=>x.id===U.id);if(!me){sessionStorage.removeItem('uiya-session');location.reload();return}
const FIL0={"Génie Logiciel":[[2018,52],[2019,60],[2020,58],[2021,66],[2022,71],[2023,64]],"Réseaux et Télécoms":[[2018,34],[2019,41],[2020,39],[2021,45],[2022,48]],"Gestion":[[2017,80],[2018,85],[2019,78],[2020,92],[2021,88],[2022,95],[2023,90]],"Marketing":[[2019,40],[2020,44],[2021,47],[2022,52],[2023,50]],"Finance":[[2018,38],[2019,42],[2020,40],[2021,46],[2022,49]]};
const FIL={};
const ALUM0=[["Aminata Koné","Génie Logiciel",2019,"Développeuse web","Orange CI","Abidjan",1],["Yao Kouassi","Réseaux et Télécoms",2018,"Ingénieur réseau","MTN","Abidjan",0],["Fatoumata Traoré","Gestion",2020,"Responsable RH","SIFCA","Yamoussoukro",1],["Serge N'Guessan","Génie Logiciel",2021,"Chef de projet","Wave","Dakar",1],["Mariam Diabaté","Marketing",2021,"Community manager","Moov Africa","Bouaké",0],["Ismaël Coulibaly","Finance",2019,"Analyste financier","Société Générale","Abidjan",1],["Koffi Anderson","Génie Logiciel",2022,"Développeur mobile","Jumia","Abidjan",0],["Awa Bamba","Gestion",2018,"Comptable","Cabinet Deloitte","Abidjan",0],["Désiré Yapi","Réseaux et Télécoms",2021,"Administrateur systèmes","Orange CI","Yamoussoukro",1],["Nadège Ouattara","Marketing",2022,"Chargée de communication","Canal+","Abidjan",0],["Moussa Sylla","Finance",2020,"Conseiller bancaire","Ecobank","Bouaké",0],["Prisca Aka","Gestion",2022,"Assistante de direction","SIFCA","Yamoussoukro",0]];
const OPP=[["Emploi","Développeur web junior","Orange CI","Date limite : 15 janv. 2027"],["Stage","Stage en marketing digital","Moov Africa","Date limite : 30 déc. 2026"],["Bourse","Bourse d'excellence master","Fondation partenaire","Date limite : 28 fév. 2027"],["Emploi","Analyste financier","Ecobank","Date limite : 10 janv. 2027"]];
const NEWS=[["12 déc. 2026","Cérémonie de remise des diplômes","La promotion 2026 sera à l'honneur lors d'une grande cérémonie."],["03 déc. 2026","Lancement de UIYA Alumni","La plateforme des anciens étudiants ouvre ses portes."],["25 nov. 2026","Forum des métiers","Des alumni partagent leur expérience avec les étudiants."]];
const EVT=[["15","DÉC","Retrouvailles des anciens","Yamoussoukro"],["20","JAN","Conférence : carrières du numérique","En ligne"],["14","FÉV","Soirée networking","Abidjan"]];
const PAST=[["Octobre 2026","Journée d'accueil des nouveaux diplômés"],["Juillet 2026","Atelier CV et entretiens"],["Mars 2026","Forum entreprises"]];
const sum=a=>a.reduce((s,x)=>s+x[1],0);let cur=Object.keys(FIL)[0],lim=6;
const allAlum=()=>[...users().filter(u=>u.role==='ancien'&&u.statut==='ACTIF'&&u.vis&&u.vis.p).map(u=>[u.prenom+' '+u.nom,u.filiere,u.promo,u.poste||'Poste non renseigné',u.entreprise,u.ville,u.mentor?1:0,u.vis.t?u.tel:'',u.vis.m?u.email:'']),...ALUM0];
function syncFil(){Object.keys(FIL).forEach(k=>delete FIL[k]);ref().fil.forEach(n=>FIL[n]=FIL0[n]||[]);if(!FIL[cur])cur=Object.keys(FIL)[0]}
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
 res.innerHTML=l.length?l.slice(0,lim).map(a=>`<article class="card"><div class="av" aria-hidden="true">${esc(a[0].split(' ').map(m=>m[0]).join('').slice(0,2))}</div><h3>${esc(a[0])}</h3><span class="vb">Alumni vérifié${a[6]?' · Mentor':''}</span><p><b>${esc(a[3])}</b>${a[4]?', '+esc(a[4]):''}</p><p>${esc(a[1])} · Promotion ${a[2]}</p><p>${esc(a[5]||'')}</p>${a[7]?`<p>Tél : ${esc(a[7])}</p>`:''}${a[8]?`<p>${esc(a[8])}</p>`:''}</article>`).join(''):'<p class="box" style="grid-column:1/-1">Aucun résultat. Essayez un autre nom, une autre filière ou une autre promotion.</p>';
 mentors.innerHTML=allAlum().filter(a=>a[6]).slice(0,4).map(a=>`<div class="row"><b>${esc(a[0])}</b><span>${esc(a[1])}</span></div>`).join('')}
[q,fF,fP].forEach(e=>e.addEventListener('input',()=>{lim=6;rRes()}));more.onclick=()=>{lim+=6;rRes()};reset.onclick=()=>{q.value=fF.value=fP.value='';lim=6;rRes()};rRes();
function rOpp(t){opp.innerHTML=OPP.filter(o=>!t||o[0]===t).map(o=>`<article class="card"><span class="vb">${o[0]}</span><h3>${esc(o[1])}</h3><p>${esc(o[2])}</p><p>${esc(o[3])}</p></article>`).join('')}
tabs.innerHTML=['Tous','Emploi','Stage','Bourse'].map((t,i)=>`<button class="cp${i?'':' on'}" data-t="${i?t:''}">${t==='Tous'?'Tous':t+'s'}</button>`).join('');
tabs.querySelectorAll('.cp').forEach(b=>b.onclick=()=>{tabs.querySelectorAll('.cp').forEach(x=>x.classList.toggle('on',x===b));rOpp(b.dataset.t)});rOpp('');
news.innerHTML=NEWS.map(n=>`<article class="card reveal"><span class="vb">${n[0]}</span><h3>${esc(n[1])}</h3><p>${esc(n[2])}</p></article>`).join('');
evt.innerHTML=EVT.map(v=>`<article class="card reveal"><div class="evt"><div class="dt">${v[0]}<small>${v[1]}</small></div><div><h3>${esc(v[2])}</h3><p>${esc(v[3])}</p></div></div><br><button class="btn b3" data-ev>S'inscrire</button></article>`).join('');
evt.querySelectorAll('[data-ev]').forEach(b=>b.onclick=()=>{const on=b.classList.toggle('b1');b.textContent=on?'Inscrit ✓':"S'inscrire";toast(on?'Inscription enregistrée (démo)':'Inscription annulée')});
past.innerHTML=PAST.map(p=>`<div class="row"><b>${esc(p[1])}</b><span>${p[0]}</span></div>`).join('');
document.querySelectorAll('#actualites-evenements .reveal,#services .reveal').forEach(r=>io.observe(r));
/* Mon espace */
const fMP=document.getElementById('mon-profil'),v=(i,x)=>document.getElementById(i).value=x==null?'':x;
mpsec.innerHTML=opt('Non précisé',SECT);v('mpn',me.nom);v('mpp',me.prenom);v('mpi',me.ident);v('mpe',me.email);v('mpt',me.tel);v('mpj',me.poste);v('mpen',me.entreprise);mpsec.value=me.secteur||'';v('mpv',me.ville);v('mpc',me.comp);v('mpl',me.lien);mpm.checked=!!me.mentor;
fMP.onsubmit=e=>{e.preventDefault();if(mpl.value&&!/^https?:\/\//i.test(mpl.value))return toast('Le lien doit commencer par https://');const L=users(),u=L.find(x=>x.id===U.id);
 Object.assign(u,{tel:mpt.value.trim(),poste:mpj.value.trim(),entreprise:mpen.value.trim(),secteur:mpsec.value,ville:mpv.value.trim(),comp:mpc.value.trim(),lien:mpl.value.trim(),mentor:mpm.checked,majLe:new Date().toISOString()});saveU(L);rRes();toast('Profil enregistré')};
const fVis=document.getElementById('visibilite');vp.value=me.vis&&me.vis.p?'1':'0';vt.checked=!!(me.vis&&me.vis.t);vm.checked=!!(me.vis&&me.vis.m);
fVis.onsubmit=e=>{e.preventDefault();const L=users(),u=L.find(x=>x.id===U.id);u.vis={p:+vp.value,t:+vt.checked,m:+vm.checked};saveU(L);rRes();toast('Visibilité enregistrée')};
stBox.innerHTML=`<div class="row"><b>Statut du compte</b><span class="vb">${esc(me.statut)}</span></div><div class="row"><b>Rôle</b><span>${me.role==='admin'?'Administrateur':'Ancien étudiant'}</span></div><div class="row"><b>Email vérifié</b><span>${me.emailVerifie?'Oui':'Non (démo)'}</span></div><div class="row"><b>Compte créé le</b><span>${new Date(me.creeLe).toLocaleDateString('fr-FR')}</span></div>`;
/* Journal, demandes de l'utilisateur */
const LOG=()=>jget('uiya-log',[]),REQ=()=>jget('uiya-req',[]),addLog=t=>{const L=LOG();L.unshift({t:new Date().toISOString(),p:U.id,x:t});jset('uiya-log',L.slice(0,50))};
const rMy=()=>{const R=REQ().filter(r=>r.uid===U.id);myReq.innerHTML=R.length?R.map(r=>`<div class="row"><div><b>${r.type==='suppression'?'Suppression du compte':'Rectification'}</b><br><span>${esc(r.msg)}${r.rep?' · Réponse : '+esc(r.rep):''}</span></div><span class="vb">${r.statut}</span></div>`).join(''):'<p class="note">Aucune demande envoyée.</p>'};
fDem.onsubmit=e=>{e.preventDefault();if(!chk(fDem))return toast('Décrivez votre demande');const R=REQ();R.unshift({id:'r'+Date.now(),uid:U.id,type:dtp.value,msg:dmg.value.trim(),statut:'EN_ATTENTE',le:new Date().toISOString()});jset('uiya-req',R);fDem.reset();rMy();toast("Demande envoyée à l'administration")};rMy();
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
 const act=e=>{const b=e.target.closest('button[data-a]');if(!b)return;const r=b.closest('[data-id]'),a=b.dataset.a,mi=r.querySelector('input'),m=mi?mi.value.trim():'';
  if(a==='rok'||a==='rno'){if(a==='rno'&&!m){mi.focus();return toast('Indiquez le motif du refus')}
   const Q=REQ(),q=Q.find(x=>x.id===r.dataset.id);q.statut=a==='rok'?'ACCEPTEE':'REFUSEE';q.rep=m;q.par=U.id;let L=users();const u=L.find(x=>x.id===q.uid);
   if(a==='rok'&&q.type==='suppression'&&u)saveU(L.filter(x=>x.id!==q.uid));
   jset('uiya-req',Q);addLog((a==='rok'?'Demande acceptée : ':'Demande refusée : ')+(u?nm(u):'?')+' ('+q.type+')');rAdmin();rRes();return toast('Demande enregistrée')}
  const L=users(),u=L.find(x=>x.id===r.dataset.id);
  if(a==='no'&&!m){mi.focus();return toast('Indiquez le motif du rejet')}
  if(a==='ok'||a==='no'){u.statut=a==='ok'?'ACTIF':'REJETE';u.motif=m;u.decideLe=new Date().toISOString();u.decidePar=U.id;addLog((a==='ok'?'Inscription acceptée : ':'Inscription rejetée : ')+nm(u))}
  else{u.statut=a==='off'?'DESACTIVE':'ACTIF';addLog((a==='off'?'Compte désactivé : ':'Compte réactivé : ')+nm(u))}
  saveU(L);rAdmin();rRes();toast('Décision enregistrée')};
 pend.onclick=act;allU.onclick=act;reqL.onclick=act;cf.onchange=rAdmin;
 donnees.onclick=e=>{const b=e.target.closest('button[data-k]');if(!b)return;const k=b.dataset.k,v=b.dataset.v,R=ref(),used=users().filter(u=>u.role!=='admin'&&String(k==='fil'?u.filiere:k==='promo'?u.promo:u.diplome)===v).length;
  if(used)return toast('Suppression impossible : utilisée par '+used+' compte(s)');if(R[k].length<=1)return toast('Conservez au moins un élément');
  R[k]=R[k].filter(x=>String(x)!==v);saveRef(R);addLog('Suppression ('+k+') : '+v);fillSel();rPromo();rAdmin()};
 donnees.addEventListener('submit',e=>{const f=e.target.closest('.rfm');if(!f)return;e.preventDefault();const k=f.dataset.k,i=f.querySelector('input'),v=i.value.trim(),R=ref();if(!v)return;
  if(k==='promo'){const y=+v;if(!(y>=1990&&y<=2100))return toast('Entrez une année valide');if(R.promo.includes(y))return toast('Déjà enregistrée');R.promo.push(y);R.promo.sort()}
  else{if(R[k].some(x=>x.toLowerCase()===v.toLowerCase()))return toast('Déjà enregistré');R[k].push(v)}
  saveRef(R);addLog('Ajout ('+k+') : '+v);i.value='';fillSel();rPromo();rAdmin();toast('Ajouté')});
 genBk.onclick=()=>{bk.value=JSON.stringify({v:1,date:new Date().toISOString(),users:users(),ref:ref(),req:REQ(),log:LOG()},null,1);bk.select();addLog('Sauvegarde générée');rAdmin();toast('Sauvegarde générée : copiez-la en lieu sûr')};
 let sure=0;rstBk.onclick=()=>{let d;try{d=JSON.parse(bk.value)}catch(e){return toast('Collez une sauvegarde JSON valide')}
  if(!d||!Array.isArray(d.users)||!d.users.some(u=>u.role==='admin')||!d.ref||!d.ref.fil)return toast('Sauvegarde incomplète ou invalide');
  if(!sure){sure=1;rstBk.textContent='Confirmer : remplacer toutes les données';setTimeout(()=>{sure=0;rstBk.textContent='Restaurer depuis le contenu ci-dessus'},6000);return}
  jset('uiya-users',d.users);jset('uiya-ref',d.ref);jset('uiya-req',d.req||[]);jset('uiya-log',d.log||[]);addLog('Restauration effectuée');sessionStorage.removeItem('uiya-session');location.hash='#accueil';location.reload()};
 rAdmin()}
}
if(U)boot();
