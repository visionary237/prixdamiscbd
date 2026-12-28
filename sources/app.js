const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const eur=n=>n.toLocaleString('fr-FR',{minimumFractionDigits:2})+' €',C='<mark>à confirmer</mark>',a=(...n)=>n.map(x=>`<i class="a a-${x}"></i>`).join('');
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe');
/* ---- Données d'exemple : à remplacer par le vrai catalogue ---- */
const FAM={fleurs:['Fleurs',['fumee','feuille'],'feuille'],resines:['Résines',['diamant'],'diamant'],huiles:['Huiles',['splash'],'splash'],infusions:['Infusions',['fumee'],'fumee']};
const PROD=[['fleurs','Fleur','g',5,[2,5,10]],['resines','Résine','g',6,[2,5,10]],['huiles','Huile','ml',2,[10,30]],['infusions','Infusion','g',.4,[25,50]],['fleurs','Fleur','g',7,[2,5,10]],['resines','Résine','g',8,[2,5]],['huiles','Huile','ml',3,[10,30]],['infusions','Infusion','g',.3,[50,100]],['fleurs','Fleur','g',4,[5,10]],['resines','Résine','g',5,[5,10]],['huiles','Huile','ml',2.5,[10]],['infusions','Infusion','g',.5,[25]]].map((p,i)=>{const v=i/4|0,L='ABC'[v];return{i,v,id:norm(p[1])+'-'+L.toLowerCase(),f:p[0],n:p[1]+' '+L,u:p[2],p:p[3],s:p[4],k:0}});
const ART=[['Boutiques','Dans les coulisses du tournage à Caen','La façade, l\u2019équipe, le décor : le premier reportage du Journal',['fumee','ami'],'#100b13'],['Histoire','D\u2019où vient notre mur rose et noir ?','L\u2019origine de la bannière',['splash','couronne'],'#f9b6d9'],['Repères','Lire une étiquette, ligne par ligne','Où regarder, quoi vérifier',['medaillon','lunettes'],'#99134f'],['Repères','Le lexique des Amis','Les mots du rayon, en clair',['smiley'],'#100b13'],['Questions','Les questions posées au comptoir','Nos réponses, simplement',['main'],'#ec168d']];
const price=p=>p.p*p.s[p.k],unit=p=>`soit ${eur(p.p)} ${p.u=='g'?'le gramme':'le ml'}`,fmt=(p,s)=>`${s} ${p.u}`;
const row=(...r)=>'<dl>'+r.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')+'</dl>';
/* ---- Rayons et cartes ---- */
$('#rail').innerHTML=Object.entries(FAM).map(([k,v])=>`<a href="#/collection?r=${k}" data-r="${k}">${v[0]}</a>`).join('');
$('#menu-in').innerHTML=Object.entries(FAM).map(([k,v])=>`<a href="#/collection?r=${k}">${v[0]}</a>`).join('')+'<a href="#boutiques">Boutiques</a><a href="#journal">Journal</a><a href="#infos">Infos pratiques</a>';
$('#tiles').innerHTML=Object.entries(FAM).map(([k,v])=>`<a class="tile f-${k}" href="#/collection?r=${k}">${a(...v[1])}<b>${v[0]}</b><span>${PROD.filter(p=>p.f==k).length} exemples</span></a>`).join('');
const chips=(box,list,cur,on)=>{box.innerHTML=list.map(([k,l])=>`<button type="button" data-k="${k}" aria-pressed="${k==cur}">${l}</button>`).join('');box.onclick=e=>{const b=e.target.closest('button');if(b){[...box.children].forEach(c=>c.setAttribute('aria-pressed',c==b));on(b.dataset.k)}}};
const priceHTML=p=>`<b>${eur(price(p))}</b><span>${unit(p)}</span>`;
const fmts=p=>`<div class="fmts" role="group" aria-label="Format de ${p.n}">${p.s.map((s,i)=>`<button type="button" data-fmt="${i}" aria-pressed="${i==p.k}">${fmt(p,s)}</button>`).join('')}</div>`;
const card=p=>`<article class="card" data-id="${p.i}"><a class="shot" href="#/produit/${p.id}" tabindex="-1" aria-hidden="true"><i class="m m-${p.f} v${p.v}"></i><span class="demo">Visuel de démonstration</span></a><h3><a href="#/produit/${p.id}">${p.n}</a><span class="ray">${FAM[p.f][0]}, exemple</span></h3>${fmts(p)}<div class="prix" aria-live="polite">${priceHTML(p)}</div><button type="button" class="add" data-add="${p.i}" aria-label="Ajouter ${p.n} au panier de démonstration">Ajouter</button></article>`;
$('#homecards').innerHTML=PROD.slice(0,8).map(card).join('');
/* ---- Collection : tout l'état est dans l'adresse, le retour arrière le retrouve ---- */
const DESC={fleurs:'Des fleurs présentées en gros plan, avec leurs formats et leur prix au gramme.',resines:'Les résines, côte à côte, avec leurs formats et leur prix au gramme.',huiles:'Les flacons, leur contenance et leur prix au millilitre.',infusions:'Les mélanges à infuser, en pot, avec leur prix au gramme.'},BUD=[['Jusqu\u2019à 10 €',0,10],['De 10 à 20 €',10.01,20],['Plus de 20 €',20.01,1e9]];
let S={r:[],f:[],p:[],t:0,q:''};
const parse=h=>{const u=new URLSearchParams(h.split('?')[1]||''),l=k=>(u.get(k)||'').split(',').filter(Boolean);return{r:l('r').filter(k=>FAM[k]),f:l('f'),p:l('p'),t:+u.get('t')||0,q:u.get('q')||''}};
const url=()=>{const u=new URLSearchParams();['r','f','p'].forEach(k=>S[k].length&&u.set(k,S[k].join(',')));S.t&&u.set('t',S.t);S.q&&u.set('q',S.q);const x=u.toString().replace(/%2C/g,',');return'#/collection'+(x?'?'+x:'')};
const FM=[...new Set(PROD.flatMap(p=>p.s.map(s=>s+' '+p.u)))].sort((x,y)=>x.split(' ')[1].localeCompare(y.split(' ')[1])||parseFloat(x)-parseFloat(y)),key=x=>x.replace(' ','');
const inB=(p,i)=>p.s.some(s=>(!S.f.length||S.f.includes(s+p.u))&&p.p*s>=BUD[i][1]&&p.p*s<=BUD[i][2]);
const match=(p,no)=>(no=='r'||!S.r.length||S.r.includes(p.f))&&(no=='f'||!S.f.length||p.s.some(s=>S.f.includes(s+p.u)))&&(no=='p'||!S.p.length||S.p.some(i=>inB(p,i)))&&norm(p.n+' '+FAM[p.f][0]).includes(norm(S.q.trim()));
const box=(k,v,l,n)=>`<label><input type="checkbox" data-k="${k}" value="${v}" ${S[k].includes(String(v))?'checked':''}>${l}<span aria-label="${n} exemples">${n}</span></label>`;
function coll(keep){
  const one=S.r.length==1?S.r[0]:'';
  $('#c-title').textContent=$('#c-crumb').textContent=one?FAM[one][0]:'Tous les rayons';
  $('#c-desc').textContent=(one?DESC[one]:'Fleurs, résines, huiles et infusions : comparez les formats et les prix.')+' Tout ce que vous voyez ici est un exemple.';
  $('#c-art').className='a a-'+(one?FAM[one][2]:'couronne');
  // une case de format ou de budget cochée choisit aussi le format affiché
  const l=PROD.filter(p=>match(p));l.forEach(p=>{const ok=s=>(!S.f.length||S.f.includes(s+p.u))&&(!S.p.length||S.p.some(i=>p.p*s>=BUD[i][1]&&p.p*s<=BUD[i][2]));if((S.f.length||S.p.length)&&!ok(p.s[p.k])){const i=p.s.findIndex(ok);if(i>=0)p.k=i}});
  l.sort(S.t==1?(x,y)=>price(x)-price(y):S.t==2?(x,y)=>price(y)-price(x):S.t==3?(x,y)=>x.n.localeCompare(y.n):(x,y)=>x.i-y.i);
  if(!keep){$('#f-r').innerHTML='<legend>Rayon</legend>'+Object.entries(FAM).map(([k,v])=>box('r',k,v[0],0)).join('');$('#f-f').innerHTML='<legend>Format</legend><div>'+FM.map(x=>box('f',key(x),x,0)).join('')+'</div>';$('#f-p').innerHTML='<legend>Prix d\u2019exemple</legend>'+BUD.map((x,i)=>box('p',i,x[0],0)).join('');$('#f-q').value=S.q;$('#sort').value=S.t}
  $$('#filters [data-k]').forEach(c=>{const k=c.dataset.k,v=c.value,n=PROD.filter(p=>match(p,k)&&(k=='r'?p.f==v:k=='f'?p.s.some(s=>s+p.u==v):inB(p,v))).length;c.checked=S[k].includes(v);const s=c.parentNode.lastChild;s.textContent=n;s.setAttribute('aria-label',n+' exemples')});
  const n=`${l.length} exemple${l.length>1?'s':''}`;$('#count').textContent=n;$('#f-ok').textContent=l.length?'Voir '+n:'Aucun exemple';
  const tags=[...S.r.map(v=>['r',v,FAM[v][0]]),...S.f.map(v=>['f',v,v.replace(/(\d)([a-z])/,'$1 $2')]),...S.p.map(v=>['p',v,BUD[v][0]]),...(S.q?[['q','',`« ${S.q.replace(/[<&]/g,'')} »`]]:[])];
  $('#active').innerHTML=tags.map(([k,v,t])=>`<button type="button" data-off="${k}" data-v="${v}" aria-label="Retirer le filtre ${t}">${t} ×</button>`).join('')+(tags.length>1?'<button type="button" class="lnk" data-reset>Tout effacer</button>':'');
  $('#f-open').textContent=tags.length?`Filtrer (${tags.length})`:'Filtrer';
  $('#cards').innerHTML=l.map(card).join('')||'<div class="empty"><p>Aucun exemple ne réunit tous ces critères. Retirez un filtre ou repartez de la liste complète.</p><button type="button" class="btn dark" data-reset>Effacer les filtres</button></div>';
  document.title=(one?FAM[one][0]:'Tous les rayons')+' | Prix d\u2019Ami CBD (maquette)';nav(one);
}
const upd=keep=>{history.replaceState(history.state,'',url());coll(keep)};
$('#filters').onchange=e=>{const c=e.target;if(!c.dataset.k)return;const l=S[c.dataset.k];c.checked?l.push(c.value):l.splice(l.indexOf(c.value),1);upd(1)};
$('#f-q').oninput=e=>{S.q=e.target.value;upd(1)};$('#sort').onchange=e=>{S.t=+e.target.value;upd(1)};
$('#v-coll').addEventListener('click',e=>{const o=e.target.closest('[data-off],[data-reset]');if(!o)return;const d=o.dataset;if('reset'in d)S={r:[],f:[],p:[],t:S.t,q:''};else if(d.off=='q')S.q='';else S[d.off]=S[d.off].filter(x=>x!=d.v);upd();$('#c-title').focus({preventScroll:true})});
const panel=o=>{$('#filters').classList.toggle('open',o);document.body.classList.toggle('lock',o);$('#f-open').setAttribute('aria-expanded',o);$('#head').inert=o;(o?$('#f-close'):$('#f-open')).focus({preventScroll:true})};
$('#f-open').onclick=()=>panel(true);$('#f-close').onclick=$('#f-ok').onclick=()=>panel(false);
$('#filters').onkeydown=e=>{if(!$('#filters').classList.contains('open'))return;if(e.key=='Escape')return panel(false);if(e.key!='Tab')return;const l=[...$('#filters').querySelectorAll('button,input')],i=l.indexOf(document.activeElement);if(e.shiftKey&&i==0){e.preventDefault();l.at(-1).focus()}else if(!e.shiftKey&&i==l.length-1){e.preventDefault();l[0].focus()}};
/* ---- Fiche ---- */
const SHOTS=p=>[[`<i class="m m-${p.f} v${p.v==2?0:p.v}"></i>`,'Vue de face'],[`<i class="m m-${p.f} v2"></i>`,'Vue rapprochée'],['<span class="soon">Emballage réel, à photographier à Caen</span>','Emballage, à venir']];
function fiche(p){
  const g=SHOTS(p);
  $('#prod').innerHTML=`<nav class="crumb" aria-label="Fil d'Ariane"><a href="#/">Accueil</a><a href="#/collection?r=${p.f}">${FAM[p.f][0]}</a><span aria-current="page">${p.n}</span></nav>
  <div class="p-grid" data-id="${p.i}"><div><div class="shot" id="big">${g[0][0]}<span class="demo">Visuel de démonstration</span></div><div class="thumbs" role="group" aria-label="Photos">${g.map((x,i)=>`<button type="button" data-shot="${i}" aria-pressed="${!i}" aria-label="${x[1]}">${x[0]}</button>`).join('')}</div></div>
  <div class="p-info"><h1 tabindex="-1">${p.n}</h1><p>Produit d'<mark>exemple</mark> pour montrer la future fiche.</p><h2>Format</h2>${fmts(p)}<div class="prix" aria-live="polite">${priceHTML(p)}</div><button type="button" class="btn" data-add="${p.i}">Ajouter au panier de démonstration</button><p class="note">Cette maquette ne permet pas de commander. Le vrai prix et la disponibilité sont ${C}</p>${row(['Composition',C],['Origine',C],['Producteur',C],['Numéro de lot',C],['Analyses',C],['Étiquetage',C])}<a class="btn dark" href="#boutiques">Voir la boutique de Caen</a></div></div>
  <section class="same"><h2>Dans le même rayon</h2><div class="cards">${PROD.filter(x=>x.f==p.f&&x!=p).map(card).join('')}</div></section>`;
  document.title=p.n+' | Prix d\u2019Ami CBD (maquette)';nav(p.f);
}
$('#prod').addEventListener('click',e=>{const b=e.target.closest('[data-shot]');if(!b)return;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x==b));$('#big').innerHTML=SHOTS(PROD[b.closest('[data-id]').dataset.id])[b.dataset.shot][0]+(b.dataset.shot<2?'<span class="demo">Visuel de démonstration</span>':'')});
document.addEventListener('click',e=>{const b=e.target.closest('[data-fmt]');if(!b)return;const c=b.closest('[data-id]'),p=PROD[c.dataset.id];p.k=+b.dataset.fmt;$$(`[data-id="${p.i}"]`).forEach(c=>{c.querySelectorAll('[data-fmt]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.fmt==p.k));c.querySelector('.prix').innerHTML=priceHTML(p)})});
/* ---- Panier de démonstration : en mémoire seulement, aucune commande ---- */
const CART=new Map(),cart=$('#cart');
function panier(){
  const l=[...CART].map(([k,n])=>{const[i,f]=k.split('-').map(Number);return{k,n,p:PROD[i],s:PROD[i].s[f]}}),n=l.reduce((t,x)=>t+x.n,0),b=$('#cartn');b.hidden=!n;b.textContent=n;$('.cartbtn').setAttribute('aria-label','Panier de démonstration, '+(n?n+(n>1?' articles':' article'):'vide'));
  $('#cart-b').innerHTML=l.length?l.map(x=>`<div class="line"><div class="shot"><i class="m m-${x.p.f} v${x.p.v}"></i></div><h3>${x.p.n}<small>${fmt(x.p,x.s)}, exemple</small></h3><b>${eur(x.p.p*x.s*x.n)}</b><div class="qty"><button type="button" data-q="-1" data-l="${x.k}" aria-label="Retirer un ${x.p.n}, ${fmt(x.p,x.s)}">−</button><span>${x.n}</span><button type="button" data-q="1" data-l="${x.k}" aria-label="Ajouter un ${x.p.n}, ${fmt(x.p,x.s)}">+</button></div></div>`).join('')+`<p class="tot"><span>Total d'exemple</span><b>${eur(l.reduce((t,x)=>t+x.p.p*x.s*x.n,0))}</b></p><p class="note">Démonstration : le parcours s'arrête ici. Aucune commande, aucun paiement, rien n'est enregistré. Livraison et retrait : ${C}</p>`:'<p>Votre panier de démonstration est vide. Ajoutez un exemple pour voir à quoi il ressemblera.</p><a class="btn dark" href="#/collection">Voir les rayons</a>';
}
$('#cart-x').onclick=()=>cart.close();cart.onclick=e=>{if(e.target==cart||e.target.closest('a'))cart.close()};
document.addEventListener('click',e=>{const t=e.target.closest('[data-add],[data-cart],[data-q]');if(!t)return;const d=t.dataset;
  if(d.q){const n=CART.get(d.l)+ +d.q;n>0?CART.set(d.l,n):CART.delete(d.l);panier();(cart.querySelector(`[data-l="${d.l}"][data-q="${d.q}"]`)||$('#cart-x')).focus();return}
  if(d.add){const p=PROD[d.add],k=p.i+'-'+p.k;CART.set(k,(CART.get(k)||0)+1)}panier();cart.showModal()});
panier();
/* ---- Pages : accueil, collection, fiche ---- */
const nav=r=>$$('#rail a').forEach(x=>x.dataset.r==r?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'));
function route(y,focus){
  const h=location.hash,p=h.startsWith('#/produit/')&&PROD.find(x=>x.id==h.slice(10)),v=p?'prod':h.startsWith('#/collection')?'coll':'home';
  document.body.classList.remove('lock');$('#filters').classList.remove('open');$('#head').inert=false;closeMenu();$('#head').classList.remove('up');
  ['home','coll','prod'].forEach(k=>$('#v-'+k).hidden=k!=v);
  if(v=='coll'){S=parse(h);coll()}else if(p)fiche(p);else{nav();document.title='Prix d\u2019Ami CBD : maquette DOERZ'}
  if(v=='home')paintIf();
  const id=v=='home'&&/^#[a-z]/.test(h)&&$(h);
  if(y!=null)scrollTo({top:y,behavior:'instant'});else if(id)id.scrollIntoView({behavior:focus=='near'&&!calm?'smooth':'instant'});else scrollTo({top:0,behavior:'instant'});
  if(focus&&v!='home')$('#v-'+v+' h1').focus({preventScroll:true});
  last=scrollY;
}
if('scrollRestoration'in history)history.scrollRestoration='manual';
const go=h=>{const near=!$('#v-home').hidden&&/^#[a-z]/.test(h);history.replaceState({y:scrollY},'');history.pushState(null,'',h);route(null,near?'near':'page')};
document.addEventListener('click',e=>{const l=e.target.closest('a[href^="#"]');if(!l||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||l.classList.contains('skip'))return;e.preventDefault();go(l.getAttribute('href'))});
addEventListener('popstate',e=>route(e.state?.y??null,'back'));
/* ---- Journal ---- */
let th='',jq='';const JP={fumee:'width:150%;left:-25%;bottom:-6%',ami:'width:min(74%,520px);left:0;right:0;margin:auto;top:7%',splash:'width:120%;left:-10%;top:-6%',couronne:'width:64%;left:18%;top:16%;filter:brightness(0)',medaillon:'height:104%;width:auto;left:0;right:0;margin:auto;top:0',lunettes:'width:62%;left:19%;top:33%;rotate:-7deg',smiley:'width:72%;left:-12%;top:14%;rotate:-14deg',main:'width:58%;right:6%;top:8%;rotate:8deg'};
function jour(){
  const l=ART.map((x,i)=>[x,i]).filter(([x])=>(!th||x[0]==th)&&norm(x.slice(0,3).join(' ')).includes(norm(jq.trim())));
  $('#jcount').textContent=l.length?`${l.length} sujet${l.length>1?'s':''}`:'';
  $('#arts').innerHTML=l.map(([x,i],n)=>`<button type="button" class="art${n==0?' une':''}" data-art="${i}"><span class="im" style="background:${x[4]}">${x[3].map(k=>`<i class="a a-${k}" style="${JP[k]}"></i>`).join('')}</span><b>${x[1]}</b><small>${x[2]}</small></button>`).join('')||`<div class="empty"><p>Aucun sujet ne correspond. Essayez « étiquette » ou « Caen », ou affichez tout le Journal.</p><button class="btn" type="button" id="jreset">Afficher tous les sujets</button></div>`;
}
const jc=()=>chips($('#jchips'),[['','Tout'],...[...new Set(ART.map(x=>x[0]))].map(x=>[x,x])],th,k=>{th=k;jour()});
$('#jq').oninput=e=>{jq=e.target.value;jour()};jc();jour();
/* ---- Fenêtre d'information ---- */
const dlg=$('#dlg');
const show=(t,h)=>{$('#dlg-t').textContent=t;$('#dlg-b').innerHTML=h;dlg.showModal();dlg.scrollTop=0};
$('#dlg-x').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target==dlg)dlg.close()};
const INFO={caen:['Boutique de Caen','<p>Voici ce que contiendra la fiche de chaque boutique.</p>'+row(['Adresse',C],['Horaires',C],['Téléphone',C],['Accès',C],['Équipe',C],['Photos','Tournage prévu à Caen'])]};
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-info],[data-art],#jreset');if(!t)return;const d=t.dataset;
  if(d.info)show(...INFO[d.info]);
  else if(d.art){const x=ART[d.art];show(x[1],`<p>${x[2]}.</p><p>Sujet d\u2019exemple pour le Journal des Amis. Le texte et les photos sont ${C}, avec une relecture professionnelle avant publication.</p>`)}
  else{th=jq='';$('#jq').value='';jc();jour()}
});
/* ---- Recherche ---- */
const IDX=[...Object.entries(FAM).map(([k,v])=>({t:v[0],c:'Rayon',h:'#/collection?r='+k})),...PROD.map(p=>({t:p.n,c:FAM[p.f][0]+', exemple',h:'#/produit/'+p.id})),...ART.map((x,i)=>({t:x[1],c:'Journal',h:'#journal',w:x[0]+x[2],a:i})),{t:'Boutique de Caen',c:'Boutiques',h:'#boutiques',w:'magasin adresse horaires plan'},{t:'Notre univers et L\u2019Ami',c:'La marque',h:'#univers',w:'mascotte histoire graffiti mur'},...$$('#infos summary').map(s=>({t:s.textContent,c:'Infos pratiques',h:'#infos',w:s.nextElementSibling.textContent,d:s}))];
const q=$('#q'),res=$('#results');let hits=[];
const closeRes=()=>{res.hidden=true;};
q.oninput=()=>{const w=norm(q.value.trim());if(!w)return closeRes();
  hits=IDX.filter(x=>norm(x.t+' '+x.c+' '+(x.w||'')).includes(w)).slice(0,7);
  res.innerHTML=hits.map((x,i)=>`<a href="${x.h}" data-hit="${i}">${x.t}<small>${x.c}</small></a>`).join('')||'<p>Aucun résultat. Essayez « fleurs », « Caen » ou « livraison ».</p>';
  res.hidden=false};
res.onclick=e=>{const l=e.target.closest('a');if(!l)return;const x=hits[l.dataset.hit];if(x.h=='#journal'){th=jq='';$('#jq').value='';jc();jour()}if(x.d)x.d.parentNode.open=true;closeRes()};
$('#search').onsubmit=e=>{e.preventDefault();q.oninput();res.querySelector('a')?.click()};
$('#search').onkeydown=e=>{const l=[...res.querySelectorAll('a')],i=l.indexOf(document.activeElement);if(e.key=='Escape'){closeRes();q.focus()}if(res.hidden)return;if(e.key=='ArrowDown'){e.preventDefault();(l[i+1]||l[0])?.focus()}if(e.key=='ArrowUp'){e.preventDefault();i<=0?q.focus():l[i-1].focus()}};
document.addEventListener('focusin',e=>{if(!$('#search').contains(e.target))closeRes()});document.addEventListener('pointerdown',e=>{if(!$('#search').contains(e.target))closeRes()});
/* ---- Menu et en-tête ---- */
const burger=$('#burger'),menu=$('#menu');function closeMenu(){menu.hidden=true;burger.setAttribute('aria-expanded','false');burger.textContent='Menu'}
burger.onclick=()=>{const o=menu.hidden;menu.hidden=!o;burger.setAttribute('aria-expanded',o);burger.textContent=o?'Fermer':'Menu'};
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!menu.hidden){closeMenu();burger.focus()}});
let last=0;addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-last)>6){$('#head').classList.toggle('up',y>last&&y>300&&menu.hidden);last=y}},{passive:true});
/* ---- Profondeur du hero ---- */
const st=$('.stage');st.querySelectorAll('[data-d]').forEach(x=>x.style.setProperty('--k',x.dataset.d));
if(!calm&&matchMedia('(hover:hover)').matches){let tx=0,ty=0,x=0,y=0,on=0;const go=()=>{x+=(tx-x)*.09;y+=(ty-y)*.09;st.style.setProperty('--x',x.toFixed(4));st.style.setProperty('--y',y.toFixed(4));on=Math.abs(tx-x)+Math.abs(ty-y)>.002?requestAnimationFrame(go):0};
$('#hero').onpointermove=e=>{tx=.5-e.clientX/innerWidth;ty=.5-e.clientY/innerHeight;on||=requestAnimationFrame(go)}}
/* ---- Le mur à découvrir ---- */
const cv=$('#spray'),cx=cv.getContext('2d'),rv=$('#reveal');let all=false,lx,ly,seen=false;
const hit=(x,y,r)=>{const g=cx.createRadialGradient(x,y,r*.35,x,y,r);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();cx.fillStyle='#000';for(let i=0;i<14;i++){const t=Math.random()*6.3,d=r*(.8+Math.random()*.6);cx.beginPath();cx.arc(x+Math.cos(t)*d,y+Math.sin(t)*d,Math.random()*3+.6,0,7);cx.fill()}};
const line=(x,y)=>{const r=Math.max(46,cv.width*.055),n=Math.max(1,Math.ceil(Math.hypot(x-lx,y-ly)/(r*.3)));cx.globalCompositeOperation='destination-out';for(let i=1;i<=n;i++)hit(lx+(x-lx)*i/n,ly+(y-ly)*i/n,r);lx=x;ly=y};
function paint(){cv.width=cv.clientWidth;cv.height=cv.clientHeight;cx.globalCompositeOperation='source-over';cx.fillStyle='#160f1a';cx.fillRect(0,0,cv.width,cv.height);cx.strokeStyle='#241829';cx.lineWidth=2;const h=46,w=118;for(let y=0,r=0;y<cv.height;y+=h,r++){cx.beginPath();cx.moveTo(0,y);cx.lineTo(cv.width,y);for(let x=r%2?w/2:0;x<cv.width;x+=w){cx.moveTo(x,y);cx.lineTo(x,y+h)}cx.stroke()}
  if(all)cx.clearRect(0,0,cv.width,cv.height)}
const path=t=>{const W=cv.width,m=innerWidth<=760;return[(m?.12+.72*t:.5+.44*t)*W,(.36+.17*Math.sin(t*7))*cv.height]};
function demo(){if(seen)return;seen=true;[lx,ly]=path(0);if(calm){for(let i=1;i<=40;i++)line(...path(i/40));return}lx=null;[lx,ly]=path(0);let t0;const f=n=>{t0??=n;const t=Math.min(1,(n-t0)/1500);if(all)return;line(...path(t));if(t<1)requestAnimationFrame(f);else lx=null};requestAnimationFrame(f)}
function paintIf(){if(cv.clientWidth&&cv.width!=cv.clientWidth){paint();if(!all&&seen){seen=false;demo()}}}
let vw=innerWidth;addEventListener('resize',()=>{if(innerWidth==vw||!cv.clientWidth)return;vw=innerWidth;paint();if(!all&&seen){seen=false;demo()}});
$('#wall').addEventListener('pointermove',e=>{if(all||!seen)return;const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;if(y<0){lx=null;return}if(lx==null){lx=x;ly=y}line(x,y)});
$('#wall').addEventListener('pointerleave',()=>lx=null);$('#wall').addEventListener('pointerdown',()=>lx=null);
rv.onclick=()=>{all=!all;rv.textContent=all?'Repeindre en noir':'Découvrir tout le mur';rv.setAttribute('aria-pressed',all);cv.style.transition=calm?'':'opacity .6s';cv.style.opacity=all?0:1;if(!all)paint()};
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){demo();o.disconnect()}},{threshold:.35}).observe(cv);

route(null,'');
