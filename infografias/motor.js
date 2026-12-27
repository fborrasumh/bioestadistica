const D=JSON.parse(document.getElementById('D').textContent),$=i=>document.getElementById(i),IDS=['es','en','pt'];
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let L=(()=>{const q=new URLSearchParams(location.search).get('lang');let g=null;try{g=localStorage.getItem('bio_info_lang')}catch{}return IDS.includes(q)?q:IDS.includes(g)?g:'es'})();
const li=()=>IDS.indexOf(L),T=a=>a[li()];
const TX={
 es:{mapa:'Mapa de relaciones',mapaS:'Pulsa un concepto para ver qué significa y con qué se conecta. Cada flecha se lee como una frase.',rels:'Leer todas las relaciones como frases',ideas:'Ideas clave',errs:'Errores frecuentes',con:'Cómo se conecta con otros temas',conS:'Este tema se apoya en unos y prepara otros.',imp:'Imprimir',paso:'Recorrer paso a paso',sig:'Siguiente',todo:'Ver todo',tapa:'Ponme a prueba',destapa:'Mostrar relaciones',tema:'Tema',cuad:'Cuaderno de Colab',pres:'Presentación',vid:'Vídeo',app:'Practicar en la app',ind:'Todas las infografías',ant:'Anterior',pos:'Siguiente',rel:'Se relaciona así',ini:'Elige un concepto',iniT:'Aquí verás su definición, su fórmula si la tiene y sus relaciones.',iniP:'Relaciones ocultas',iniPT:'Di en voz alta cómo se relacionan dos conceptos unidos por una flecha. Después pulsa el signo de interrogación para comprobarlo.',c:'Concepto',m:'Método o herramienta',r:'Medida o resultado',e:'Error o riesgo',k:'Clínica y decisión',pie:'Fernando Borrás Rocher · Universidad Miguel Hernández de Elche · CC BY 4.0. Contenido de los cuadernos de la asignatura; diagramas con el estilo de ClarIA. Todos los casos son sintéticos.',infs:'Infografías',lead:'Un mapa de relaciones por cada tema de la asignatura: qué conceptos hay, cómo se conectan y adónde llevan.',busca:'Buscar un concepto o un tema',nada:'Ningún tema contiene esa palabra.',web:'Web de la asignatura'},
 en:{mapa:'Relationship map',mapaS:'Select a concept to see what it means and what it connects to. Each arrow reads as a sentence.',rels:'Read all the relationships as sentences',ideas:'Key ideas',errs:'Common mistakes',con:'How it connects with other topics',conS:'This topic builds on some topics and prepares for others.',imp:'Print',paso:'Go step by step',sig:'Next',todo:'Show all',tapa:'Test me',destapa:'Show relationships',tema:'Topic',cuad:'Colab notebook',pres:'Presentation',vid:'Video (in Spanish)',app:'Practise in the app',ind:'All infographics',ant:'Previous',pos:'Next',rel:'How it relates',ini:'Choose a concept',iniT:'You will see its definition, its formula if it has one, and its relationships here.',iniP:'Relationships hidden',iniPT:'Say aloud how two concepts joined by an arrow are related. Then select the question mark to check.',c:'Concept',m:'Method or tool',r:'Measure or result',e:'Error or risk',k:'Clinic and decision',pie:'Fernando Borrás Rocher · Universidad Miguel Hernández de Elche · CC BY 4.0. Content from the course notebooks; diagrams in the ClarIA style. All cases are synthetic.',infs:'Infographics',lead:'One relationship map for each topic of the course: which concepts there are, how they connect and where they lead.',busca:'Search for a concept or a topic',nada:'No topic contains that word.',web:'Course website'},
 pt:{mapa:'Mapa de relações',mapaS:'Seleciona um conceito para ver o que significa e com que se liga. Cada seta lê-se como uma frase.',rels:'Ler todas as relações como frases',ideas:'Ideias-chave',errs:'Erros frequentes',con:'Como se liga a outros temas',conS:'Este tema apoia-se nuns e prepara outros.',imp:'Imprimir',paso:'Percorrer passo a passo',sig:'Seguinte',todo:'Ver tudo',tapa:'Põe-me à prova',destapa:'Mostrar relações',tema:'Tema',cuad:'Caderno do Colab',pres:'Apresentação',vid:'Vídeo (em espanhol)',app:'Praticar na app',ind:'Todas as infografias',ant:'Anterior',pos:'Seguinte',rel:'Relaciona-se assim',ini:'Escolhe um conceito',iniT:'Aqui verás a definição, a fórmula, se a tiver, e as relações.',iniP:'Relações ocultas',iniPT:'Diz em voz alta como se relacionam dois conceitos unidos por uma seta. Depois seleciona o ponto de interrogação para verificar.',c:'Conceito',m:'Método ou ferramenta',r:'Medida ou resultado',e:'Erro ou risco',k:'Clínica e decisão',pie:'Fernando Borrás Rocher · Universidad Miguel Hernández de Elche · CC BY 4.0. Conteúdo dos cadernos da disciplina; diagramas com o estilo do ClarIA. Todos os casos são sintéticos.',infs:'Infografias',lead:'Um mapa de relações para cada tema da disciplina: que conceitos há, como se ligam e aonde levam.',busca:'Procurar um conceito ou um tema',nada:'Nenhum tema contém essa palavra.',web:'Site da disciplina'}};
const COL={c:'#1F6FB2',m:'#0B7566',r:'#A66A00',e:'#C9441F',k:'#6B4FD8'},FONDO={c:'#EDF5FC',m:'#E6F4F1',r:'#FCF3E2',e:'#FDEEE8',k:'#F1EEFC'};
const PAL={ink:'#0F2237',steel:'#5D7691',line:'#C7D2DC'},CO=['#E4572E','#0E8C7A','#1F6FB2','#C98200','#6B4FD8'];
const WEB='https://fborrasumh.github.io/bioestadistica/',num=n=>String(+n);
function botones(pinta){
  $('lang').innerHTML=IDS.map(l=>`<button type="button" lang="${l}" data-l="${l}" aria-pressed="${l===L}">${{es:'ES',en:'EN',pt:'PT'}[l]}</button>`).join('');
  $('lang').onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;L=b.dataset.l;try{localStorage.setItem('bio_info_lang',L)}catch{}botones(pinta);pinta()};
  document.documentElement.lang=L;document.querySelectorAll('[data-t]').forEach(e=>e.textContent=TX[L][e.dataset.t]);
}
const parte=(s,n)=>{let r=wrap(s,n);for(let k=n-1;k>5;k--){const t=wrap(s,k);if(t.length>r.length)break;r=t}return r};
const wrap=(s,max)=>{const o=[];let c='';for(const w of String(s).split(/\s+/)){if(c&&(c+' '+w).length>max){o.push(c);c=w}else c=c?c+' '+w:w}if(c)o.push(c);return o};

/* ── mapa de relaciones: rejilla de 4 × 3, relaciones solo entre casillas contiguas ── */
function borde(n,tx,ty,g){const dx=tx-n.x,dy=ty-n.y,k=Math.min(dx?(n.w/2)/Math.abs(dx):1e9,dy?(n.h/2)/Math.abs(dy):1e9),l=Math.hypot(dx,dy);return [n.x+dx*k+dx/l*g,n.y+dy*k+dy/l*g]}
function flechaS(a,b,col){const an=Math.atan2(b[1]-a[1],b[0]-a[0]),bx=b[0]-Math.cos(an)*12,by=b[1]-Math.sin(an)*12,p=-Math.sin(an)*6.5,q=Math.cos(an)*6.5,f=x=>x.toFixed(1);
  return `<path d="M${f(a[0])},${f(a[1])} L${f(bx)},${f(by)}" fill="none" stroke="${col}" stroke-width="2.4"/><polygon points="${f(b[0])},${f(b[1])} ${f(bx+p)},${f(by+q)} ${f(bx-p)},${f(by-q)}" fill="${col}"/>`}
function svgMapa(){
  const W=208,GX=124,GY=84,M=22,ns=D.nodos.map(n=>({...n,ls:wrap(T(n.t),19)})),P={};
  const cols=Math.max(...ns.map(n=>n.c)),rows=Math.max(...ns.map(n=>n.r)),hs=[],ys=[];let y=M;
  for(let r=1;r<=rows;r++){hs[r]=Math.max(64,...ns.filter(n=>n.r===r).map(n=>n.ls.length*23+30));ys[r]=y+hs[r]/2;y+=hs[r]+GY}
  const H=y-GY+M,TW=cols*W+(cols-1)*GX+2*M;
  ns.forEach(n=>P[n.id]={x:M+W/2+(n.c-1)*(W+GX),y:ys[n.r],w:W,h:hs[n.r]});
  let s='';
  D.rel.forEach((e,i)=>{const a=P[e.a],b=P[e.b],p=borde(a,b.x,b.y,3),q=borde(b,a.x,a.y,4),hor=a.y===b.y,ls=parte(T(e.t),hor?14:20),mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,lw=Math.max(...ls.map(l=>l.length))*8+12,lh=ls.length*17+5;
    const yy=hor?my-lh/2-6:my;
    s+=`<g class="rl" data-i="${i}" data-a="${e.a}" data-b="${e.b}">${flechaS(p,q,PAL.steel)}<g class="vb"><rect x="${mx-lw/2}" y="${yy-lh/2}" width="${lw}" height="${lh}" rx="6" fill="#fff"/>${ls.map((l,j)=>`<text x="${mx}" y="${yy+(j-(ls.length-1)/2)*17}" text-anchor="middle" dominant-baseline="central" font-size="14.5" font-weight="500" fill="#33495F">${esc(l)}</text>`).join('')}</g><g class="int"><circle cx="${mx}" cy="${my}" r="17" fill="${PAL.ink}"/><text x="${mx}" y="${my+1}" text-anchor="middle" dominant-baseline="central" font-size="18" font-weight="700" fill="#fff">?</text></g></g>`});
  ns.forEach(n=>{const p=P[n.id];s+=`<g class="nd" data-n="${n.id}" tabindex="0" role="button" aria-label="${esc(T(n.t))}"><rect class="cj" x="${p.x-W/2}" y="${p.y-p.h/2}" width="${W}" height="${p.h}" rx="13" fill="${FONDO[n.cat]}" stroke="${COL[n.cat]}" stroke-width="2.4"/>${n.ls.map((l,j)=>`<text x="${p.x}" y="${p.y+(j-(n.ls.length-1)/2)*23}" text-anchor="middle" dominant-baseline="central" font-size="18" font-weight="700" fill="${PAL.ink}">${esc(l)}</text>`).join('')}</g>`});
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TW} ${H}" role="group" aria-label="${esc(TX[L].mapa+': '+T(D.tit))}" font-family="'Instrument Sans',system-ui,sans-serif">${s}</svg>`;
}

/* ── diagramas de ClarIA (proceso, ciclo, jerarquía, comparación) ── */
const FS=18,LH=23,hBox=l=>Math.max(62,l.length*LH+28),maxP=a=>Math.max(...a.map(s=>Math.max(...s.split(/\s+/).map(w=>w.length))));
function caja(x,y,w,h,ls,col,{badge=null,fill='#fff',txt=PAL.ink,bold=false}={}){const top=y+h/2-(ls.length-1)*LH/2;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${fill}" stroke="${col}" stroke-width="3"/>`+ls.map((l,i)=>`<text x="${x+w/2}" y="${top+i*LH}" text-anchor="middle" dominant-baseline="central" font-size="${FS}" font-weight="${bold?700:500}" fill="${txt}">${esc(l)}</text>`).join('')+(badge!=null?`<circle cx="${x+6}" cy="${y+6}" r="15" fill="${col}"/><text x="${x+6}" y="${y+7}" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="700" fill="#fff">${badge}</text>`:'')}
function quebrada(pts){let s='';for(let i=0;i<pts.length-2;i++)s+=`<line x1="${pts[i][0]}" y1="${pts[i][1]}" x2="${pts[i+1][0]}" y2="${pts[i+1][1]}" stroke="${PAL.steel}" stroke-width="2.4" stroke-linecap="round"/>`;return s+flechaS(pts.at(-2),pts.at(-1),PAL.steel)}
function svgDiag(){
  const g=D.diag,tx=o=>T(o.t);let s='',W,H;
  if(g.tipo==='proceso'){
    const t=g.nodos.map(tx),n=t.length,bw=Math.max(186,maxP(t)*FS*.6+30),gx=46,ls=t.map(x=>wrap(x,Math.floor((bw-24)/(FS*.54)))),h=Math.max(...ls.map(hBox)),cols=n<=5?n:Math.ceil(n/2),rows=Math.ceil(n/cols);
    W=cols*bw+(cols-1)*gx+60;H=rows*h+(rows-1)*60+56;
    ls.forEach((l,i)=>{const r=Math.floor(i/cols),c=i%cols,x=32+c*(bw+gx),y=28+r*(h+60);if(i){if(c)s+=flechaS([x-gx+3,y+h/2],[x-5,y+h/2],PAL.steel);else{const px=32+(cols-1)*(bw+gx)+bw/2,m=y-30;s+=quebrada([[px,y-58],[px,m],[x+bw/2,m],[x+bw/2,y-4]])}}s+=caja(x,y,bw,h,l,CO[i%5],{badge:i+1})});
  }else if(g.tipo==='ciclo'){
    const t=g.nodos.map(tx),n=t.length,bw=Math.max(205,maxP(t)*FS*.6+30),ls=t.map(x=>wrap(x,Math.floor((bw-24)/(FS*.54)))),h=Math.max(...ls.map(hBox)),rx=Math.max(330,n*62),ry=n>4?165:135;
    W=2*rx+bw+60;H=2*ry+h+56;const cx=W/2,cy=H/2,P=t.map((_,i)=>{const a=-Math.PI/2+2*Math.PI*i/n;return {x:cx+rx*Math.cos(a),y:cy+ry*Math.sin(a),w:bw,h}});
    P.forEach((p,i)=>{const q=P[(i+1)%n];s+=flechaS(borde(p,q.x,q.y,4),borde(q,p.x,p.y,5),PAL.steel)});P.forEach((p,i)=>s+=caja(p.x-bw/2,p.y-h/2,bw,h,ls[i],CO[i%5],{badge:i+1}));
  }else if(g.tipo==='jerarquia'){
    const ns=g.nodos,ch=i=>ns.filter(n=>n.padre===i),bw=Math.max(250,maxP(ns.map(tx))*FS*.6+30),gx=70,gy=14,ls={},Y={},DD={};ns.forEach(n=>ls[n.id]=wrap(tx(n),Math.floor((bw-24)/(FS*.54))));const h=Math.max(...Object.values(ls).map(hBox));let hoja=0;
    const pon=(n,d)=>{DD[n.id]=d;const c=ch(n.id);if(!c.length)Y[n.id]=hoja++*(h+gy);else{c.forEach(m=>pon(m,d+1));Y[n.id]=(Y[c[0].id]+Y[c.at(-1).id])/2}};pon(ns.find(n=>!n.padre),0);
    const pr=Math.max(...Object.values(DD))+1;W=pr*bw+(pr-1)*gx+56;H=hoja*(h+gy)-gy+56;
    ns.forEach(n=>{const x=28+DD[n.id]*(bw+gx),y=28+Y[n.id];if(n.padre){const px=x-gx,py=28+Y[n.padre]+h/2,m=px+gx/2;s+=quebrada(py===y+h/2?[[px+2,py],[x-5,py]]:[[px+2,py],[m,py],[m,y+h/2],[x-5,y+h/2]])}s+=caja(x,y,bw,h,ls[n.id],CO[DD[n.id]%5],{bold:!n.padre})});
  }else{
    const cs=g.columnas,k=cs.length,cw=k===2?470:350,ga=26,mc=Math.floor((cw-28)/(FS*.52)),hd=cs.map(c=>wrap(tx(c),mc)),hh=Math.max(...hd.map(l=>Math.max(54,l.length*LH+22))),it=cs.map(c=>c.items.map(x=>wrap(T(x),mc))),rows=Math.max(...it.map(x=>x.length)),rh=[...Array(rows)].map((_,r)=>Math.max(...it.map(c=>c[r]?hBox(c[r]):0)));
    W=k*cw+(k-1)*ga+56;let y=28;cs.forEach((c,i)=>s+=caja(28+i*(cw+ga),y,cw,hh,hd[i],['#C24420','#0B7566','#1F6FB2'][i],{fill:['#C24420','#0B7566','#1F6FB2'][i],txt:'#fff',bold:true}));y+=hh+14;
    rh.forEach((h,r)=>{it.forEach((c,i)=>{if(c[r])s+=caja(28+i*(cw+ga),y,cw,h,c[r],['#C24420','#0B7566','#1F6FB2'][i])});y+=h+12});H=y-12+28;
  }
  const des=g.tipo==='comparacion'?g.columnas.map(c=>tx(c)+': '+c.items.map(T).join('; ')).join('. '):g.nodos.map(tx).join(' → ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(T(g.titulo))}" font-family="'Instrument Sans',system-ui,sans-serif"><title>${esc(T(g.titulo))}</title><desc>${esc(des)}</desc>${s}</svg>`;
}

/* ── página de un tema ── */
let sel=null,tapa=false,paso=0;const vistas=new Set();
const nodo=i=>D.nodos.find(n=>n.id===i),frase=(e,pre='')=>`<button type="button" data-n="${e.a}">${esc(T(nodo(e.a).t))}</button> <em>${tapa&&!vistas.has(D.rel.indexOf(e))?'…?…':esc(T(e.t))}</em> <button type="button" data-n="${e.b}">${esc(T(nodo(e.b).t))}</button>`;
function pintaFicha(){
  const f=$('ficha');f.classList.toggle('vacia',!sel);if(!sel){f.innerHTML=`<h3>${TX[L][tapa?'iniP':'ini']}</h3><p>${TX[L][tapa?'iniPT':'iniT']}</p>`;return}
  const n=nodo(sel);f.innerHTML=`<div><p class="cat" style="color:${COL[n.cat]}">${TX[L][n.cat]}</p><h3>${esc(T(n.t))}</h3><p>${T(n.d)}</p>${n.f?`<div class="fm">${T(n.f)}</div>`:''}</div><ul aria-label="${TX[L].rel}">${D.rel.filter(e=>e.a===sel||e.b===sel).map(e=>`<li>${frase(e)}</li>`).join('')}</ul>`;
}
function estado(){
  const sv=$('mapa').querySelector('svg'),ve=new Set(paso?D.nodos.slice(0,paso).map(n=>n.id):D.nodos.map(n=>n.id));
  sv.classList.toggle('apaga',!!sel&&!paso);const cerca=new Set([sel]);D.rel.forEach(e=>{if(e.a===sel)cerca.add(e.b);if(e.b===sel)cerca.add(e.a)});
  sv.querySelectorAll('.nd').forEach(g=>{const i=g.dataset.n;g.classList.toggle('on',cerca.has(i));g.classList.toggle('sel',i===sel);g.classList.toggle('oculto',!ve.has(i));g.tabIndex=ve.has(i)?0:-1});
  sv.querySelectorAll('.rl').forEach(g=>{const {a,b,i}=g.dataset,t=tapa&&!vistas.has(+i);g.classList.toggle('on',a===sel||b===sel);g.classList.toggle('oculto',!(ve.has(a)&&ve.has(b)));g.classList.toggle('tapada',t);if(t){g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label',T(nodo(a).t)+' ? '+T(nodo(b).t))}else['tabindex','role','aria-label'].forEach(x=>g.removeAttribute(x))});
  $('bPaso').textContent=paso?`${TX[L].sig} (${paso}/${D.nodos.length})`:TX[L].paso;$('bTapa').textContent=TX[L][tapa?'destapa':'tapa'];$('bTapa').setAttribute('aria-pressed',tapa);
  $('relL').innerHTML=D.rel.map(e=>`<li>${frase(e)}</li>`).join('');pintaFicha();
}
function elige(i){sel=(sel===i&&!paso)?null:i;if(paso&&D.nodos.findIndex(n=>n.id===i)>=paso)paso=0;estado()}
function pintaTema(){
  const t=TX[L],h=n=>`tema_${n}.html`,n0=num(D.n),lq=L==='es'?'':L+'/';
  document.title=`${t.tema} ${n0}. ${T(D.tit)}`;$('mod').textContent=`${t.tema} ${n0} · ${T(D.modt)}`;$('tit').textContent=T(D.tit);$('q').textContent=T(D.q);
  $('nav').innerHTML=`<a href="../index.html">${t.ind}</a>`;
  $('ley').innerHTML=[...'cmrek'].filter(c=>D.nodos.some(n=>n.cat===c)).map(c=>`<li><span style="background:${COL[c]}"></span>${t[c]}</li>`).join('');
  $('mapa').innerHTML=svgMapa();$('dgT').textContent=T(D.diag.titulo);$('dg').innerHTML=svgDiag();
  $('ideas').innerHTML=D.ideas.map(x=>`<li>${T(x)}</li>`).join('');$('errs').innerHTML=D.err.map(x=>`<li>${T(x)}</li>`).join('');$('cErr').classList.toggle('hidden',!D.err.length);
  $('con').innerHTML=D.con.map(c=>`<li><a href="${h(c.n)}"><b>${t.tema} ${num(c.n)}. ${esc(T(c.tit))}</b>${esc(T(c.t))}</a></li>`).join('');
  $('seguir').innerHTML=[[`https://colab.research.google.com/github/fborrasumh/bioestadistica/blob/main/cuadernos/${lq}${D.cuad}`,t.cuad],[`${WEB}presentaciones/${lq}tema_${D.n}.html`,t.pres],[`${WEB}videos/ver.html?t=${n0}`,t.vid],...(+D.n?[[`${WEB}${L==='es'?'':'?lang='+L}#tema-${n0}`,t.app]]:[])].map(([u,x])=>`<a href="${u}" target="_blank" rel="noopener">${x}</a>`).join('');
  $('pn').innerHTML=(D.ant?`<a href="${h(D.ant)}">← ${t.tema} ${num(D.ant)}</a>`:'<span></span>')+(D.sig?`<a href="${h(D.sig)}">${t.tema} ${num(D.sig)} →</a>`:'');
  $('pie').textContent=t.pie;estado();
}
function iniciaTema(){
  botones(pintaTema);pintaTema();
  const ac=e=>{const r=e.target.closest('.rl.tapada'),n=e.target.closest('[data-n]');if(r){vistas.add(+r.dataset.i);estado();return true}if(n){elige(n.dataset.n);return true}};
  $('mapa').addEventListener('click',e=>{if(!ac(e)&&sel){sel=null;estado()}});
  $('mapa').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){if(ac(e))e.preventDefault()}});
  ['ficha','relL'].forEach(i=>$(i).addEventListener('click',e=>{const n=e.target.closest('[data-n]');if(n){sel=n.dataset.n;paso=0;estado()}}));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){sel=null;paso=0;estado()}});
  $('bPaso').onclick=()=>{paso=paso>=D.nodos.length?0:paso+1;sel=paso?D.nodos[paso-1].id:null;estado();const m=$('mapa'),g=paso&&m.querySelector(`.nd[data-n="${sel}"]`);if(g&&m.scrollWidth>m.clientWidth){const r=g.getBoundingClientRect(),q=m.getBoundingClientRect();m.scrollLeft+=r.left+r.width/2-q.left-q.width/2}};
  $('bTapa').onclick=()=>{tapa=!tapa;vistas.clear();sel=null;paso=0;estado()};$('bImp').onclick=()=>print();
}

/* ── índice ── */
function iniciaIndice(){
  const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const pinta=()=>{const t=TX[L],q=norm($('bq').value.trim());document.title=`${t.infs} · Bioestadística`;$('h').textContent=t.infs;$('lead').textContent=t.lead;$('bq').placeholder=t.busca;$('bq').setAttribute('aria-label',t.busca);$('nav').innerHTML=`<a href="${WEB}">${t.web}</a>`;$('pie').textContent=t.pie;let hay=0;
    $('lista').innerHTML=D.mods.map((m,i)=>{const ts=D.temas.filter(x=>x.mod===i&&(!q||norm(T(x.tit)+' '+T(x.q)+' '+T(x.cc)).includes(q)));hay+=ts.length;return ts.length?`<section><h2>${esc(T(m))}</h2><ul class="tl">${ts.map(x=>`<li><a href="temas/tema_${x.n}.html"><span class="n">${num(x.n)}</span><span><b>${esc(T(x.tit))}</b><span class="qq">${esc(T(x.q))}</span></span></a></li>`).join('')}</ul></section>`:''}).join('')||`<p>${t.nada}</p>`};
  botones(pinta);pinta();$('bq').addEventListener('input',pinta);
}
