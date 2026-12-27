{
/* ====== NOME: cambiate solo questa riga quando avete deciso ====== */
const NOME = 'Nome startup';

const DURATA = 56, OGGI = new Date();
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const media = a => a.reduce((x,y) => x+y, 0) / a.length;
const ESE = {
  tallone:{n:'Scivolamento del tallone',p:'Da sdraiati'}, seduto:{n:'Flessione da seduti',p:'Su una sedia'},
  estens:{n:'Estensione da seduti',p:'Su una sedia'}, tesa:{n:'Sollevamento a gamba tesa',p:'Da sdraiati'}, squat:{n:'Mini squat',p:'In piedi, con appoggio'}
};
const MOD = {
  'Protesi di ginocchio':{target:90,plan:[{e:'tallone',s:3,r:10},{e:'seduto',s:3,r:10},{e:'tesa',s:2,r:10}]},
  'Ricostruzione del crociato':{target:90,plan:[{e:'tallone',s:3,r:12},{e:'estens',s:3,r:10},{e:'squat',s:2,r:10}]}
};

/* ---------- dati inventati ---------- */
let seme = 7; const rnd = () => (seme = (seme*16807) % 2147483647) / 2147483647;
function sessione(plan, g, flex, ok) {
  const ex = {}; let tot = 0, good = 0;
  plan.forEach((x,i) => { const t = x.s*x.r, k = clamp(Math.round(t*(ok + (i===1?-.06:.03))), 0, t); ex[x.e] = [k,t]; tot += t; good += k; });
  const err = tot-good, a = Math.round(err*.5), b = Math.round(err*.3);
  return {g, flex, ex, tot, ok:good, err:[a,b,err-a-b], min:Math.round(tot*.16+4)};
}
function crea(id,nome,eta,op,lato,g,kit,o) {
  const plan = o.plan || MOD[op].plan.map(x => ({...x})), sess = [];
  for (let d=1; d<=o.fino; d++) {
    if ((o.salta||[]).includes(d)) continue;
    const t = d/DURATA, c = (1-Math.exp(-2.6*t))/(1-Math.exp(-2.6));
    let f = o.f0+(o.f1-o.f0)*c + (rnd()*4-2); if (d===o.fino && o.ultimo) f = o.ultimo;
    let ok = clamp(o.ok+(rnd()*.06-.03), .3, .98);
    sess.push(sessione(plan, d, Math.round(f), ok));
  }
  return {id,nome,eta,op,lato,g,kit,target:o.target,plan,sess,log:o.log||[],chiuso:false};
}
const P='Protesi di ginocchio', L='Ricostruzione del crociato';
function iniziale() { seme = 7; return {
  rules:{giorni:3,calo:10,corrette:70},
  pats:[
    crea('ferri','Paolo Ferri',68,P,'destro',24,'K-03',{f0:52,f1:112,fino:20,salta:[6,13],ok:.84,target:95,log:[{g:15,t:'Piano aggiornato',x:'Obiettivo di flessione portato a 95°.'}]}),
    crea('monti','Carla Monti',71,P,'sinistro',31,'K-07',{f0:55,f1:117,fino:30,salta:[9,17,24],ultimo:85,ok:.83,target:105,log:[{g:22,t:'Piano aggiornato',x:'Obiettivo di flessione portato a 105°.'}]}),
    crea('santoro','Luca Santoro',26,L,'destro',18,'K-01',{f0:58,f1:132,fino:17,salta:[5],ok:.6,target:100}),
    crea('riva','Anna Riva',64,P,'destro',12,'K-09',{f0:50,f1:114,fino:11,salta:[7],ok:.86,target:85}),
    crea('bassi','Giorgio Bassi',73,P,'sinistro',45,'K-02',{f0:54,f1:119,fino:44,salta:[8,19,20,33],ok:.91,target:110,log:[{g:36,t:'Piano aggiornato',x:'Obiettivo di flessione portato a 110°.'}]}),
    crea('colombo','Marta Colombo',31,L,'sinistro',37,'K-05',{f0:60,f1:134,fino:36,salta:[12,26,31],ok:.9,target:125}),
    crea('galli','Enrico Galli',59,P,'destro',53,'K-11',{f0:56,f1:117,fino:52,salta:[10,28,42,46,50],ok:.9,target:120}),
    crea('greco','Sofia Greco',22,L,'destro',8,'K-06',{f0:57,f1:130,fino:7,ok:.8,target:85})
  ],
  kits:[['K-01','uso',3],['K-02','uso',4],['K-03','uso',3],['K-04','sanificare',4],['K-05','uso',2],['K-06','uso',4],['K-07','uso',3],['K-08','disponibile',3],['K-09','uso',4],['K-10','controllare',3],['K-11','uso',2],['K-12','disponibile',2]].map(([id,st,n]) => ({id,st,n}))
}; }
let S = iniziale(), sel = 'ferri', bozza = null;

/* ---------- regole ---------- */
const ult = p => p.sess[p.sess.length-1];
const perc = s => Math.round(s.ok/s.tot*100);
const fermo = p => p.sess.length ? Math.max(0, p.g-1-ult(p).g) : Math.max(0, p.g-1);
function avvisi(p) {
  const a = [], u = ult(p), R = S.rules, f = fermo(p);
  if (f >= R.giorni) a.push({k:'giorni',t:`${f} giorni consecutivi senza esercizi`,x:u ? `L’ultima sessione risale a ${f+1} giorni fa.` : 'Non ha ancora svolto la prima sessione.',m:'Buongiorno, ho visto che da qualche giorno non fa gli esercizi. Va tutto bene? Se ha un problema con il kit o con il ginocchio mi risponda qui.'});
  if (u) {
    const pr = p.sess.slice(-4,-1).map(s => s.flex);
    if (pr.length===3 && media(pr)-u.flex >= R.calo) a.push({k:'calo',t:`Flessione scesa di ${Math.round(media(pr)-u.flex)}°`,x:`Nell’ultima sessione ha raggiunto ${u.flex}°, contro una media di ${Math.round(media(pr))}° nelle tre precedenti.`,m:'Buongiorno, nell’ultima sessione ha piegato il ginocchio meno del solito. Ha sentito dolore o rigidità? Mi scriva, così valutiamo se modificare gli esercizi.'});
    if (perc(u) < R.corrette) a.push({k:'corrette',t:`Solo ${perc(u)}% di ripetizioni corrette`,x:`Errore più frequente: ${u.err[0]>=u.err[1]?'movimento troppo veloce':'flessione incompleta'}.`,m:'Ciao, ho visto che alcune ripetizioni sono troppo veloci. Prova a rallentare: conta fino a tre quando pieghi e fino a tre quando torni.'});
  }
  return a;
}
const raggiunto = p => p.sess.length>=3 && p.sess.slice(-3).every(s => s.flex>=p.target);
function costanza(p) { const da = Math.max(1,p.g-13), oggi = ult(p)?.g===p.g, a = oggi?p.g:p.g-1; const n = a-da+1; return n>0 ? [p.sess.filter(s => s.g>=da&&s.g<=a).length, n] : [0,0]; }
const quando = (g,p) => { const d = p.g-g; return d===0?'Oggi':d===1?'Ieri':new Date(OGGI.getFullYear(),OGGI.getMonth(),OGGI.getDate()-d).toLocaleDateString('it-IT',{day:'numeric',month:'long'}); };
const attivi = () => S.pats.filter(p => !p.chiuso);

/* ---------- disegno della gamba ---------- */
function gamba(a, target, scuro) {
  const K=[235,110], pol=(d,r)=>[K[0]+r*Math.cos(d*Math.PI/180),K[1]+r*Math.sin(d*Math.PI/180)].map(v=>v.toFixed(1)).join(' ');
  const forme = `<path d="M-20 58L235 72V148L-20 176Z"/><circle cx="235" cy="110" r="38"/><g transform="translate(235 110) rotate(${a.toFixed(1)})"><path d="M0-38C60-42 110-32 188-20V20C110 40 60 42 0 38Z"/><path d="M176-14L171-70C171-86 199-86 203-70L213 8C214 26 188 28 176 18Z"/></g>`;
  const blu = scuro?'#0B3A6F':'var(--blue)', ink='#10233A';
  return `<svg viewBox="0 14 470 ${target?368:330}" role="img" aria-label="Ginocchio piegato a ${Math.round(a)} gradi, con un sensore sulla coscia e uno sulla tibia">
  <path d="M${pol(0,150)}A150 150 0 0 1 ${pol(Math.max(a,1),150)}L235 110Z" fill="${blu}" opacity=".14"/><path d="M235 110H${385}" stroke="${blu}" stroke-width="3" stroke-dasharray="7 6"/>
  ${target?`<path d="M235 110L${pol(target,268)}" stroke="var(--or)" stroke-width="4" stroke-dasharray="9 7"/>`:''}
  <g fill="none" stroke="${ink}" stroke-width="6" stroke-linejoin="round">${forme}</g><g fill="var(--skin)">${forme}</g>
  <path d="M104 63Q116 118 106 168L142 166Q152 118 140 66Z" fill="${ink}"/><rect x="107" y="92" width="34" height="46" rx="10" fill="#F26B21" stroke="${ink}" stroke-width="4"/><circle cx="124" cy="104" r="3" fill="#fff"/>
  <g transform="translate(235 110) rotate(${a.toFixed(1)})"><path d="M66-40Q78 0 66 39L100 36Q112 0 100-36Z" fill="${ink}"/><rect x="61" y="-17" width="46" height="34" rx="10" fill="#F26B21" stroke="${ink}" stroke-width="4"/><circle cx="73" cy="0" r="3" fill="#fff"/></g>
  <path d="M${pol(0,150)}A150 150 0 0 1 ${pol(Math.max(a,1),150)}" fill="none" stroke="${blu}" stroke-width="4"/></svg>`;
}

/* ---------- pazienti ---------- */
function lista() {
  const q = $('#cerca').value.trim().toLowerCase(), v = attivi().filter(p => p.nome.toLowerCase().includes(q));
  const da = v.filter(p => avvisi(p).length), ok = v.filter(p => !avvisi(p).length), n = attivi().filter(p => avvisi(p).length).length;
  $('#tit').textContent = n===0 ? 'Nessun paziente da controllare' : n===1 ? '1 paziente da controllare' : `${n} pazienti da controllare`;
  const riga = (p,al) => `<a href="#p-${p.id}" class="${al?'al':''}" ${p.id===sel?'aria-current="page"':''}><b>${esc(p.nome)}</b><span class="mute">giorno ${p.g}</span><small>${al?avvisi(p)[0].t:!p.sess.length?'In attesa della prima sessione':raggiunto(p)?'Obiettivo raggiunto':'In linea con il piano'}</small></a>`;
  $('#elenco').innerHTML = (da.length?'<h2>Da controllare</h2>'+da.map(p=>riga(p,1)).join(''):'')+(ok.length?'<h2>In linea</h2>'+ok.map(p=>riga(p,0)).join(''):'')||'<p style="padding:14px 0">Nessun paziente con questo nome.</p>';
  const ss = attivi().reduce((t,p) => t+p.sess.filter(s => s.g>p.g-7).length, 0);
  $('#riep').textContent = `${attivi().length} pazienti seguiti, ${ss} sessioni ricevute negli ultimi 7 giorni.`;
}
function dettaglio() {
  const p = S.pats.find(x => x.id===sel), el = $('#det');
  if (!p || p.chiuso) { el.innerHTML = '<div class="card"><a id="back" href="#pazienti">Tutti i pazienti</a><h2>Scegli un paziente dall’elenco</h2></div>'; return; }
  const u = ult(p), a = avvisi(p), [cf,ct] = costanza(p);
  if (!bozza || bozza.id!==p.id) bozza = {id:p.id,target:p.target,plan:p.plan.map(x=>({...x}))};
  const mod = bozza.target!==p.target || JSON.stringify(bozza.plan)!==JSON.stringify(p.plan);
  const liberi = Object.keys(ESE).filter(k => !bozza.plan.some(x => x.e===k));
  const log = [...p.log.map((l,i)=>({...l,o:1+i})), ...p.sess.slice(-6).map(s => ({g:s.g,o:0,t:'Sessione ricevuta',x:`Flessione ${s.flex}°, ${s.ok} ripetizioni corrette su ${s.tot}, ${s.min} minuti.`}))].sort((x,y)=>y.g-x.g||y.o-x.o);
  el.innerHTML = `
  <div class="testa"><div><a id="back" href="#pazienti">Tutti i pazienti</a><h1>${esc(p.nome)}</h1><p>${p.eta} anni, ${p.op.toLowerCase()}, ginocchio ${p.lato}. Giorno ${p.g} di ${DURATA} a casa, kit ${p.kit}.</p></div>
  <div class="row"><button id="b-msg" data-a="msg">Scrivi al paziente</button><button id="b-fine" data-a="fine">Concludi percorso</button><button id="b-sim" class="pri" data-a="sim">Simula una sessione a casa</button></div></div>
  ${a.length ? a.map((v,i)=>`<div class="avviso"><div><h2>${v.t}</h2><p>${v.x}</p></div><button id="b-av${i}" class="pri" data-a="msg" data-k="${v.k}">Contatta il paziente</button></div>`).join('')
   : raggiunto(p) ? `<div class="avviso ok"><div><h2>Obiettivo raggiunto in tre sessioni di fila</h2><p>Puoi valutare un nuovo obiettivo nel piano di esercizi.</p></div></div>` : ''}
  <div class="due"><div class="card gamba"><h2>Flessione nell’ultima sessione</h2>
   ${u ? `${gamba(u.flex,p.target)}<div class="row" style="justify-content:space-between;align-items:end"><div><div class="num">${u.flex}°</div><span class="mute">obiettivo ${p.target}°, linea arancione</span></div></div>`
       : `${gamba(20,p.target)}<p>I dati arrivano dopo la prima sessione. L’obiettivo impostato è ${p.target}°.</p>`}</div>
  <div class="card" style="position:relative"><h2>Flessione massima, giorno per giorno</h2>
   ${u ? `<svg id="graf" role="img" aria-label="Andamento della flessione massima. Dal primo giorno ${p.sess[0].flex} gradi all’ultima sessione ${u.flex} gradi, obiettivo ${p.target} gradi"></svg><div id="tip" hidden></div><p class="mute" style="font-size:14px;margin-bottom:14px">Riquadro vuoto: giorno saltato. Fascia chiara: margine del sensore, circa 6°.</p>
   <div class="tri"><div><b>${cf} su ${ct}</b><span>giorni con esercizi, ultime 2 settimane</span></div><div><b>${perc(u)}%</b><span>ripetizioni corrette</span></div><div><b>${u.flex-p.sess[0].flex>=0?'+':'−'}${Math.abs(u.flex-p.sess[0].flex)}°</b><span>dalla prima sessione</span></div></div>
   <details><summary>Vedi gli ultimi dati in tabella</summary><table><thead><tr><th>Giorno</th><th>Flessione</th><th>Corrette</th><th>Minuti</th></tr></thead><tbody>${p.sess.slice(-7).reverse().map(s=>`<tr><td>${quando(s.g,p)}</td><td>${s.flex}°</td><td>${s.ok} / ${s.tot}</td><td>${s.min}</td></tr>`).join('')}</tbody></table></details>` : '<p style="padding:40px 0" class="mute">Nessuna sessione ricevuta.</p>'}</div></div>
  <div class="due" style="grid-template-columns:minmax(0,1fr)"><div class="card"><div class="row" style="justify-content:space-between;margin-bottom:10px"><h2>Piano di esercizi quotidiano</h2>
   <div class="step"><span style="width:auto;margin-right:6px">Obiettivo di flessione</span><button id="t-" data-a="tg" data-d="-5" aria-label="Riduci obiettivo">−</button><b style="min-width:48px">${bozza.target}°</b><button id="t+" data-a="tg" data-d="5" aria-label="Aumenta obiettivo">+</button></div></div>
   ${bozza.plan.map((x,i)=>{const q=u?.ex[x.e],c=q?Math.round(q[0]/q[1]*100):null;const st=(k,l)=>`<div class="step"><button id="${k}-${i}" data-a="st" data-i="${i}" data-k="${k}" data-d="-1" aria-label="Meno ${l}, ${ESE[x.e].n}">−</button><b>${x[k]}</b><button id="${k}+${i}" data-a="st" data-i="${i}" data-k="${k}" data-d="1" aria-label="Più ${l}, ${ESE[x.e].n}">+</button><span>${l}</span></div>`;
    return `<div class="ese"><div><b>${ESE[x.e].n}</b><br><span class="mute">${ESE[x.e].p}</span></div>${st('s','serie')}${st('r','rip.')}<div class="q">${c===null?'<span class="mute">Nessun dato</span>':`<span>${q[0]} corrette su ${q[1]}</span><div class="bar ${c<S.rules.corrette?'low':''}"><i style="width:${c}%"></i></div>`}</div><button class="x" id="x${i}" data-a="via" data-i="${i}" ${bozza.plan.length<2?'disabled':''} aria-label="Togli ${ESE[x.e].n}">×</button></div>`}).join('')}
   <div class="row" style="border-top:1px solid var(--line);padding-top:14px">${liberi.length?`<select id="agg" aria-label="Aggiungi un esercizio" style="width:auto;max-width:100%"><option value="">Aggiungi un esercizio</option>${liberi.map(k=>`<option value="${k}">${ESE[k].n}</option>`).join('')}</select>`:''}<button id="b-ann" data-a="annulla" style="margin-left:auto" ${mod?'':'disabled'}>Annulla modifiche</button><button id="b-inv" class="pri" data-a="invia" ${mod?'':'disabled'}>Invia il piano al paziente</button></div>
   ${u?`<p class="mute" style="margin-top:14px">Errori rilevati nell’ultima sessione: ${u.err[0]} movimento troppo veloce, ${u.err[1]} flessione incompleta, ${u.err[2]} estensione incompleta.</p>`:''}</div>
  <div class="card"><h2>Diario del percorso</h2><ul id="log" tabindex="0" aria-label="Diario del percorso">${log.map(l=>`<li><small>${quando(l.g,p)}</small><b>${l.t}.</b> ${esc(l.x)}</li>`).join('')||'<li>Il diario si riempie con sessioni, messaggi e modifiche del piano.</li>'}</ul></div></div>`;
  if (u) grafico(p);
}
function grafico(p) {
  const s = $('#graf'); if (!s) return; const W = s.clientWidth, H = 290; if (!W) return;
  const top = Math.max(110, p.target+12, ...p.sess.map(q=>q.flex+10)), l=40,r=20,t=12,b=46,N=Math.max(14,p.g), x=g=>l+(W-l-r)*(g-1)/(N-1), y=v=>t+(H-t-b)*(1-(v-30)/(top-30));
  const pts = p.sess, passo = N>40?14:7, u = ult(p), cw = Math.max(3,(W-l-r)/(N-1)-2);
  let h = [40,60,80,100,120,140].filter(v=>v<=top).map(v=>`<path d="M${l} ${y(v)}H${W-r}" stroke="var(--line)"/><text x="${l-8}" y="${y(v)+5}" text-anchor="end">${v}°</text>`).join('');
  h += `<path d="M${pts.map(q=>x(q.g)+' '+y(q.flex+6)).join('L')}L${[...pts].reverse().map(q=>x(q.g)+' '+y(q.flex-6)).join('L')}Z" fill="var(--blue)" opacity=".13"/>`;
  h += `<path d="M${l} ${y(p.target)}H${W-r}" stroke="var(--or)" stroke-width="2" stroke-dasharray="8 6"/><text x="${l+4}" y="${y(p.target)-8}" fill="var(--ink)" font-weight="700">Obiettivo ${p.target}°</text>`;
  h += `<path d="M${pts.map(q=>x(q.g)+' '+y(q.flex)).join('L')}" fill="none" stroke="var(--blue)" stroke-width="2.5" stroke-linejoin="round"/>`;
  h += `<circle cx="${x(u.g)}" cy="${y(u.flex)}" r="6" fill="var(--blue)" stroke="var(--card)" stroke-width="2"/>`;
  for (let g=1; g<=p.g; g++) { const f = pts.some(q=>q.g===g); if (g===p.g&&!f) continue; h += `<rect x="${x(g)-cw/2}" y="${H-b+8}" width="${cw}" height="9" rx="2" fill="${f?'var(--blue)':'none'}" stroke="${f?'none':'var(--or)'}" stroke-width="2"/>`; }
  for (let g=1; g<=N; g+=passo) h += `<text x="${x(g)}" y="${H-b+34}" text-anchor="${g===1?'start':'middle'}">${g===1?'Giorno 1':g}</text>`;
  h += `<path id="cur" stroke="var(--mute)" stroke-dasharray="3 3"/>`;
  s.setAttribute('viewBox',`0 0 ${W} ${H}`); s.innerHTML = `<g font-size="13" fill="var(--mute)">${h}</g>`;
  s.onpointermove = e => { const g = clamp(Math.round((e.offsetX-l)/(W-l-r)*(N-1))+1,1,p.g), q = pts.find(z=>z.g===g), T = $('#tip'); $('#cur').setAttribute('d',`M${x(g)} ${t}V${H-b}`);
    T.hidden = false; T.innerHTML = q?`<b>${q.flex}°</b> ${quando(g,p).toLowerCase()}<br>${perc(q)}% corrette, ${q.min} min`:`${quando(g,p)}: nessuna sessione`; T.style.top = s.offsetTop+30+'px'; T.style.left = clamp(s.offsetLeft+x(g)+12,8,s.offsetLeft+W-T.offsetWidth)+'px'; };
  s.onpointerleave = () => { $('#tip').hidden = true; $('#cur').removeAttribute('d'); };
}

/* ---------- kit e soglie ---------- */
function vistaKit() {
  const c = (st) => S.kits.filter(k=>k.st===st), tot = S.kits.reduce((t,k)=>t+k.n,0), uso = c('uso').length;
  const col = [['uso','In uso','A casa del paziente'],['sanificare','Da sanificare','Riconsegnati alla struttura'],['controllare','Da controllare','Sensori, fasce, base di ricarica'],['disponibile','Disponibili','Pronti per un nuovo paziente']];
  $('#kit').innerHTML = `<h1>${S.kits.length} kit per ${tot} pazienti seguiti finora</h1><p style="margin-top:8px">${uso} sono a casa dei pazienti. A fine percorso ogni kit rientra, viene sanificato e controllato, poi passa a un’altra persona.</p>
  <div class="board">${col.map(([st,t,d])=>`<div class="card"><h2>${t}: ${c(st).length}</h2><p class="flusso">${d}</p>${c(st).map(k=>{const p=attivi().find(x=>x.kit===k.id);return `<div class="k"><b>${k.id}</b><span class="mute">${k.n}° paziente${st==='uso'?'':' concluso'}</span>${p?`<a href="#p-${p.id}" style="color:var(--blue)">${esc(p.nome)}</a><span>Rientro previsto tra ${Math.max(0,DURATA-p.g)} giorni</span>`:''}${st==='sanificare'?`<button id="k-${k.id}" data-a="kit" data-k="${k.id}" data-v="controllare">Segna sanificato</button>`:st==='controllare'?`<button id="k-${k.id}" data-a="kit" data-k="${k.id}" data-v="disponibile">Controllo superato</button>`:st==='disponibile'?`<button id="k-${k.id}" data-a="nuovo" data-k="${k.id}">Assegna</button>`:''}</div>`}).join('')||'<p>Nessun kit in questa fase.</p>'}</div>`).join('')}</div>`;
}
function vistaSoglie() {
  const n = attivi().filter(p=>avvisi(p).length).length, R = S.rules;
  const r = (k,t,x,u,d) => `<div class="card"><div><h2>${t}</h2><p class="mute">${x}</p></div><div class="step"><button id="r-${k}" data-a="rg" data-k="${k}" data-d="-${d}" aria-label="Riduci: ${t}">−</button><b style="min-width:92px;font-size:24px">${R[k]}${u}</b><button id="r+${k}" data-a="rg" data-k="${k}" data-d="${d}" aria-label="Aumenta: ${t}">+</button></div></div>`;
  $('#soglie').innerHTML = `<h1>Con queste soglie, ${n} ${n===1?'paziente è':'pazienti sono'} da controllare</h1><p style="margin-top:8px;max-width:70ch">La piattaforma segnala, il fisioterapista decide. I valori sono esempi per la demo, da validare con un fisioterapista.</p>
  <div class="sg"><div class="sog">${r('giorni','Giorni consecutivi senza esercizi','Segnala chi si è fermato, prima della visita successiva.',R.giorni===1?' giorno':' giorni',1)}${r('calo','Calo della flessione','Confronta l’ultima sessione con la media delle tre precedenti. Il minimo è 7°, perché il margine del sensore è di circa 6°.','°',1)}${r('corrette','Ripetizioni corrette minime','Segnala chi si esercita, ma esegue male il movimento.','%',5)}</div><div class="card"><h2>Chi viene segnalato</h2>${attivi().filter(p=>avvisi(p).length).map(p=>`<p style="padding:12px 0;border-top:1px solid var(--line);margin-top:10px"><a href="#p-${p.id}" style="color:var(--blue);font-weight:700">${esc(p.nome)}</a><br>${avvisi(p).map(v=>v.t).join('<br>')}</p>`).join('')||'<p style="margin-top:10px">Nessuno, con questi valori.</p>'}</div></div>`;
}

/* ---------- finestre ---------- */
const D = $('#dlg'); let anim = 0;
const apri = h => { D.innerHTML = h; if (!D.open) D.showModal(); };
const avvisa = t => { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(avvisa.t); avvisa.t = setTimeout(()=>e.hidden=true,4200); };
D.addEventListener('close', () => { cancelAnimationFrame(anim); anim = 0; });
function dlgNuovo(k) {
  const lib = S.kits.filter(x=>x.st==='disponibile');
  if (!lib.length) return apri(`<h2 id="dt">Nessun kit disponibile</h2><p style="margin:12px 0 18px">Prima di aggiungere un paziente, completa la sanificazione e il controllo di un kit rientrato.</p><div class="row"><button data-a="vaikit" class="pri">Vai ai kit</button><button data-a="chiudi">Chiudi</button></div>`);
  apri(`<h2 id="dt">Nuovo paziente</h2><form id="fn"><label>Nome e cognome<input id="n-nome" required maxlength="40" autocomplete="off"></label><div class="dd"><label>Età<input id="n-eta" type="number" min="14" max="100" required></label><label>Ginocchio<select id="n-lato"><option>destro</option><option>sinistro</option></select></label></div><label>Intervento<select id="n-op">${Object.keys(MOD).map(o=>`<option>${o}</option>`).join('')}</select></label><label>Kit assegnato<select id="n-kit">${lib.map(x=>`<option ${x.id===k?'selected':''}>${x.id}</option>`).join('')}</select></label><p class="mute">Il piano parte da un modello per il tipo di intervento. Puoi modificarlo subito dopo.</p><div class="row"><button class="pri">Aggiungi e imposta il piano</button><button type="button" data-a="chiudi">Annulla</button></div></form>`);
}
function dlgMsg(p,k) {
  const v = avvisi(p).find(x=>x.k===k) || avvisi(p)[0];
  apri(`<h2 id="dt">Messaggio per ${esc(p.nome)}</h2><form id="fm"><label>Testo<textarea id="m-t" rows="6" required maxlength="400">${v?esc(v.m):''}</textarea></label><p class="mute">Arriva nell’app del paziente. In questa demo il messaggio resta solo nel diario.</p><div class="row"><button class="pri">Invia</button><button type="button" data-a="chiudi">Annulla</button></div></form>`);
}
function simula(p) {
  const pr = p.sess.filter(s=>s.g!==p.g).slice(-4).map(s=>s.flex), alto = pr.length ? Math.max(...pr.slice(-3)) : 60;
  const flex = Math.min(140, alto+2), n = 6, ex = ESE[p.plan[0].e].n;
  apri(`<h2 id="dt">A casa di ${esc(p.nome)}, nell’app del paziente</h2><div class="tel"><b>${ex}</b><div id="s-g"></div><div class="row" style="justify-content:space-around;flex-wrap:nowrap"><div><div class="big" id="s-a"></div>angolo</div><div><div class="big" id="s-n"></div>ripetizioni</div></div><div class="msg" id="s-m" style="margin-top:12px" aria-live="polite"></div></div><div class="row" style="justify-content:center;margin-top:16px"><button id="s-b" class="pri" data-a="simfine">Vai alla fine</button><button data-a="chiudi">Chiudi</button></div>`);
  let t0 = null; const T = 1900;
  const q = (a,k,m,no) => { $('#s-g').innerHTML = gamba(a,0,1); $('#s-a').textContent = Math.round(a)+'°'; $('#s-n').textContent = k+'/'+n; const e = $('#s-m'); if (e.textContent!==m) e.textContent = m; e.className = 'msg'+(no?' no':''); };
  /* sette movimenti: il terzo si ferma prima e non viene contato */
  const passo = t => { t0 ??= t; const i = Math.floor((t-t0)/T), f = ((t-t0)%T)/T; if (i>n) return fine();
    const corto = i===2, max = corto ? flex*.68 : flex-(i%2), a = 5+(max-5)*Math.sin(Math.PI*f); const fatte = (i>2?i-1:i)+(!corto&&f>.5?1:0);
    q(a, fatte, corto&&f>.35?'Piega ancora un po’, questa non conta':i===3&&f<.35?'Piega ancora un po’, questa non conta':f>.45?'Bene, ora torna piano':'Piega il ginocchio', (corto&&f>.35)||(i===3&&f<.35)); anim = requestAnimationFrame(passo); };
  const fine = () => { cancelAnimationFrame(anim); q(5,n,'Sessione finita, dati inviati al fisioterapista'); const b = $('#s-b'); b.textContent = 'Apri la scheda aggiornata'; b.dataset.a = 'simok'; b.focus(); };
  simula.fine = fine;
  simula.salva = () => { const s = sessione(p.plan,p.g,flex,Math.max(.8,p.sess.length?ult(p).ok/ult(p).tot:.8)); if (ult(p)?.g===p.g) p.sess.pop(); p.sess.push(s); };
  anim = requestAnimationFrame(passo);
}

/* ---------- azioni ---------- */
const az = {
  nuovo:d=>dlgNuovo(d.k), chiudi:()=>D.close(), vaikit:()=>{D.close();location.hash='kit'},
  msg:(d,p)=>dlgMsg(p,d.k), sim:(d,p)=>simula(p), simfine:()=>simula.fine(),
  simok:(d,p)=>{simula.salva();D.close();tutto();avvisa('Nuova sessione ricevuta: grafico e segnalazioni sono aggiornati.')},
  tg:d=>{bozza.target=clamp(bozza.target+ +d.d,60,140);dettaglio()},
  st:d=>{const x=bozza.plan[d.i];x[d.k]=clamp(x[d.k]+ +d.d,1,d.k==='s'?6:20);dettaglio()},
  via:d=>{bozza.plan.splice(d.i,1);dettaglio()}, annulla:()=>{bozza=null;dettaglio()},
  invia:(d,p)=>{const c=[];if(bozza.target!==p.target)c.push(`Obiettivo di flessione da ${p.target}° a ${bozza.target}°.`);
    for(const x of bozza.plan){const v=p.plan.find(y=>y.e===x.e);if(!v)c.push(`Aggiunto ${ESE[x.e].n}, ${x.s} serie da ${x.r}.`);else if(v.s!==x.s||v.r!==x.r)c.push(`${ESE[x.e].n}: ${x.s} serie da ${x.r}.`)}
    for(const v of p.plan)if(!bozza.plan.some(x=>x.e===v.e))c.push(`Tolto ${ESE[v.e].n}.`);
    p.target=bozza.target;p.plan=bozza.plan;bozza=null;p.log.push({g:p.g,t:'Piano aggiornato',x:c.join(' ')});tutto();avvisa('Piano inviato. Il paziente lo trova nell’app alla prossima sessione.')},
  fine:(d,p)=>apri(`<h2 id="dt">Concludere il percorso di ${esc(p.nome)}?</h2><p style="margin:12px 0 18px">È al giorno ${p.g} di ${DURATA}. Il paziente esce dall’elenco e il kit ${p.kit} passa tra quelli da sanificare.</p><div class="row"><button class="pri" data-a="fineok">Concludi e ritira il kit</button><button data-a="chiudi">Annulla</button></div>`),
  fineok:(d,p)=>{p.chiuso=true;S.kits.find(k=>k.id===p.kit).st='sanificare';sel=attivi()[0]?.id;D.close();location.hash='kit';tutto();avvisa(`Percorso concluso. Il kit ${p.kit} è da sanificare.`)},
  kit:d=>{S.kits.find(k=>k.id===d.k).st=d.v;tutto()},
  rg:d=>{const m={giorni:[1,7],calo:[7,25],corrette:[50,90]}[d.k];S.rules[d.k]=clamp(S.rules[d.k]+ +d.d,...m);tutto()}
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b||b.disabled) return; const id = b.id; az[b.dataset.a](b.dataset, S.pats.find(p=>p.id===sel)); if (id&&!D.open) document.getElementById(id)?.focus({preventScroll:true}); });
document.addEventListener('change', e => { if (e.target.id==='agg'&&e.target.value) { bozza.plan.push({e:e.target.value,s:2,r:10}); dettaglio(); } });
document.addEventListener('submit', e => { e.preventDefault();
  if (e.target.id==='fm') { const p = S.pats.find(x=>x.id===sel), t = $('#m-t').value.trim(); if (!t) return; p.log.push({g:p.g,t:'Messaggio inviato',x:t}); D.close(); tutto(); avvisa('Messaggio aggiunto al diario del paziente.'); }
  if (e.target.id==='fn') { const nome = $('#n-nome').value.trim(); if (!nome) return; const op = $('#n-op').value, k = S.kits.find(x=>x.id===$('#n-kit').value), id = 'n'+(S.pats.length+1);
    S.pats.push({id,nome,eta:+$('#n-eta').value,op,lato:$('#n-lato').value,g:1,kit:k.id,target:MOD[op].target,plan:MOD[op].plan.map(x=>({...x})),sess:[],log:[{g:1,t:'Percorso avviato',x:`Kit ${k.id} consegnato alla dimissione.`}],chiuso:false});
    k.st='uso'; k.n++; $('#cerca').value=''; D.close(); location.hash='p-'+id; avvisa(`Paziente aggiunto con il kit ${k.id}. Ora puoi adattare il piano.`); }
});
$('#cerca').addEventListener('input', lista);
function tutto() { lista(); dettaglio(); vistaKit(); vistaSoglie(); }
function rotta() {
  const h = location.hash.slice(1), v = ['kit','soglie'].includes(h) ? h : 'pazienti', pid = h.startsWith('p-') ? h.slice(2) : null;
  if (pid && pid!==sel && S.pats.some(p=>p.id===pid&&!p.chiuso)) { sel = pid; bozza = null; }
  $('#paz').hidden = v!=='pazienti'; $('#kit').hidden = v!=='kit'; $('#soglie').hidden = v!=='soglie'; $('#paz').classList.toggle('apri',!!pid);
  document.querySelectorAll('nav a').forEach(a => a.hash==='#'+v ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
  tutto(); scrollTo(0,0);
}
$('#brand').textContent = NOME;
addEventListener('hashchange', rotta);
const ro = new ResizeObserver(() => { const p = S.pats.find(x=>x.id===sel); if (p?.sess.length&&!p.chiuso) grafico(p); }); ro.observe($('#det'));
rotta();
}
