const app=document.getElementById('app'),KEY='quinta-vinilo1',TS=firebase.database.ServerValue.TIMESTAMP;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
document.getElementById('fl').innerHTML=[...Array(14)].map((_,i)=>{const x=i*29+4,y=[8,12,15,17,17,16,13,11,9,8,8,9,9,8][i];return `<path d="M${x} ${y}h23l-11.5 ${i%2?26:30}z" fill="${['#d3263f','#08707c','#fff'][i%3]}"/>`}).join('');
const rnd=()=>Math.random().toString(36).slice(2,10),copy=x=>JSON.parse(JSON.stringify(x));
const noDraft=r=>({r,slot:null,guess:'',title:'',artist:'',traca:false});
const said=a=>[a.title,a.artist].filter(Boolean).join(', ');
// L: lo que recuerda este móvil. G: la partida. T: los equipos. open: partidas públicas.
let L={code:null,name:'',fixed:false,set:{packs:{es:true,in:true,na:true},from:1940,goal:10,custom:'',pub:true},D:noDraft(0)};
let db=null,me=null,online=true,G,T,open=null,note='Conectando…',err='',info='',sending=false,creating=false,ask=false,typed='',stops=[],parts=[],view='',mazo={};
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(L))}catch{}};
const pool=()=>[...Object.keys(PACK).filter(k=>L.set.packs[k]).flatMap(k=>parse(PACK[k][1])),...parse(L.set.custom)].filter(s=>s.y>=L.set.from);
const lamp=on=>`<svg viewBox="0 0 20 28" aria-hidden="true"><path d="M10 0v5" stroke="var(--ink)" stroke-width="2"/><ellipse cx="10" cy="14" rx="8.5" ry="9" fill="${on?'#d3263f':'none'}" stroke="var(--ink)" stroke-width="1.5"/>${on?'<ellipse cx="10" cy="14" rx="3.5" ry="9" fill="#ff8f6b"/>':''}<path d="M7 24h6" stroke="var(--ink)" stroke-width="2.5"/></svg>`;
const card=s=>`<div class="song"><span class="year">${+s.y}</span><span><b>${e(s.t)}</b><br>${e(s.a)}</span></div>`;
const btn=(a,t,c='',x='')=>`<button class="b ${c}" data-a="${a}" ${x}>${t}</button>`;
const tog=(a,t,on,v='')=>btn(a,t,'',`data-v="${e(v)}" aria-pressed="${!!on}"`);
const pic=w=>SNAIL.replace('<svg',`<svg width="${w}"`);
const mine=()=>T?.find(t=>t.id===me);
const players=()=>T.filter(t=>!t.fixed),fixedDj=()=>T.find(t=>t.fixed);
const nm=id=>T.find(t=>t.id===id)?.n||'Un equipo';
const ansOf=t=>t.a&&t.a.r===G.round?t.a:null;
const guessers=()=>players().filter(t=>t.id!==G.dj&&G.p[t.id]);
const ref=()=>G.by||G.dj;
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const named=(x,s)=>{x=norm(x);return [s.t,s.t.replace(/\(.*?\)/g,'')].some(v=>norm(v)&&x.includes(norm(v)))&&s.a.split(/ y |,|&/).some(v=>norm(v)&&x.includes(norm(v)))};
const fits=(l,i,y)=>(i===0||l[i-1].y<=y)&&(i===l.length||l[i].y>=y);
const pts=r=>(r.ok?(r.traca?2:1):(r.traca?-1:0))+(r.name?1:0)+(r.exact?1:0);
const sign=n=>n>0?'+'+n:n<0?'−'+-n:'0';
const url=()=>location.origin+location.pathname+'#'+L.code;

// Pantallas: cada una devuelve trozos de HTML
const board=()=>`<section class="card"><h3>Farolillos</h3>${players().map(t=>{const s=+G.p[t.id]?.s||0;return `<div class="score"><span><b>${e(t.n)}</b>${t.id===me?' (vosotros)':''}: ${s}</span><div class="lamps">${[...Array(Math.min(20,+G.goal||10))].map((_,j)=>lamp(j<s)).join('')}</div></div>`}).join('')}</section>`;
const line=()=>{const l=G.p[me]?.l;return l?`<details class="card"><summary>Vuestra línea del tiempo (${l.length})</summary><div class="tl">${l.map(card).join('')}</div></details>`:''};
const foot=()=>G.ph==='guess'&&G.dj!==me?btn('takeover','El DJ no está: pinchamos nosotros','quiet'):'';
const bar=()=>{const t=mine();return ask?`<section class="card"><h3>¿Finalizar la partida para todos?</h3><div class="row">${btn('finish','Sí, finalizar','go')}${btn('noask','Seguir jugando')}</div></section>`:`<nav class="bar"><span><b>Partida ${e(L.code)}</b>${t?'<br>'+e(t.n):''}${!online?'<br>Sin conexión, reintentando…':sending?'<br>Guardando…':''}</span><span class="acts">${btn('leave','Salir')}${t&&G&&G.ph!=='end'?btn('ask','Finalizar'):''}</span></nav>`};
const who=()=>`<label for="tname"><b>Nombre de vuestro equipo</b></label><input id="tname" maxlength="24" autocomplete="off" placeholder="Los cuñados">${tog('fixed','Este móvil solo pincha (DJ fijo)',L.fixed)}`;
const RULES=`<section class="card"><h3>Cómo se juega</h3><ol><li>Cada equipo empieza con una canción en su línea del tiempo.</li><li>Uno pincha: ve la canción en secreto y la pone en Spotify o YouTube, o la tararea.</li><li>Los demás la colocan por año en su línea, en secreto y a la vez.</li><li>Quien pincha destapa y valida. En la siguiente canción pincha otro.</li><li>Sitio bien: 1 farolillo. Título y artista: 1 más. Año exacto: 1 más.</li><li>Con la traca, acertar el sitio vale 2 y fallarlo quita 1.</li></ol></section>`;
const V={
wait(){return [`<section class="card big">${pic(190)}<h1>La Quinta del Vinilo</h1><p>${e(note)}</p></section>`]},
home(){const make=creating||(open&&!open.length);return [`<header class="hero"><div><h1>La Quinta del Vinilo</h1><p>Un móvil por equipo. Suena un tema y todos lo colocáis por su año.</p></div>${SNAIL}</header>`,
`<section class="card">${who()}<p class="small">Los demás verán este nombre.</p></section>`,
open===null?`<section class="card"><p>Buscando partidas…</p></section>`:open.length?`<section class="card"><h3>Partidas públicas</h3>${open.map(g=>btn('join',`Entrar en la de ${e(g.n)}`,'go',`data-v="${e(g.id)}"`)).join('')}</section>`:'',
`<section class="card"><label for="typed"><b>¿Tenéis un código?</b></label><div class="code-row"><input class="code" id="typed" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCDEF">${btn('typed','Entrar')}</div></section>`,
make?`<section class="card"><h3>Partida nueva</h3><b>¿Quién puede entrar?</b><div class="row">${tog('pub','Pública',L.set.pub,'1')}${tog('pub','Privada',!L.set.pub,'')}</div><p class="small">${L.set.pub?'Sale en la lista y entra cualquiera.':'No sale en la lista. Se entra con el código o el enlace.'}</p><b>Canciones</b><div class="row">${Object.keys(PACK).map(k=>tog('pack',PACK[k][0],L.set.packs[k],k)).join('')}</div><b>Desde qué año</b><div class="row">${[[1940,'Todas'],[1980,'1980'],[2000,'2000']].map(([y,t])=>tog('from',t,L.set.from===y,y)).join('')}</div><b>Farolillos para ganar</b><div class="row">${[6,10,15].map(g=>tog('goal',g,L.set.goal===g,g)).join('')}</div></section>`:open?btn('new','Crear una partida'):'',
make?`<details class="card"><summary>Añadir canciones vuestras</summary><textarea id="custom" rows="4" aria-label="Canciones propias" placeholder="Título; Artista; Año"></textarea><p class="small">Una por línea: Título; Artista; Año</p></details>${btn('create','Crear la partida','go')}`:'',
RULES,`<p class="small"><a href="../">Ver todos los juegos</a></p>`]},
gone(){return [`<section class="card big"><h2 tabindex="-1">Esa partida no existe</h2><p>Puede que haya terminado o que el código tenga una errata.</p>${btn('leave','Volver al inicio','go')}</section>`]},
join(){return [`<h2 tabindex="-1">Os han invitado a jugar</h2><section class="card">${who()}${btn('enter','Entrar en la partida','go')}</section>`,RULES]},
lobby(){const n=players().length,ok=fixedDj()?n>=1:n>=2;return [`<section class="card big">${pic(150)}<h2 tabindex="-1">${G.pub?'Partida pública':'Partida privada'}</h2><span class="year codigo">${e(L.code)}</span><p>Pasad el enlace a los demás equipos, o que escriban este código.</p></section>`,
`${btn('share','Compartir el enlace')}${info?`<p role="status">${e(info)}</p>`:''}`,
`<section class="card"><h3>Ya están dentro</h3>${T.map(t=>`<p><b>${e(t.n)}</b>${t.fixed?' · DJ fijo':''}${t.id===me?' (vosotros)':''}</p>`).join('')}</section>`,
btn('start','Empezar a jugar','go',ok?'':'disabled'),ok?'':`<p>Falta al menos otro equipo.</p>`]},
dj(){const q=encodeURIComponent(G.song.t+' '+G.song.a),g=guessers(),d=g.filter(ansOf);return [`<h2 tabindex="-1">Os toca pinchar</h2><section class="card big"><p class="title">${e(G.song.t)}</p><p>${e(G.song.a)}</p></section><div class="row"><a class="b" target="_blank" rel="noopener" href="https://open.spotify.com/search/${q}">Buscar en Spotify</a><a class="b" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${q}">Buscar en YouTube</a></div><p>Que nadie vea esta pantalla.</p>`,
`<section class="card"><h3>Han respondido ${d.length} de ${g.length}</h3>${g.map(t=>`<p>${e(t.n)}: <b>${ansOf(t)?'listo':'pensando'}</b></p>`).join('')}</section>`,
btn('reveal',d.length<g.length?'Destapar sin esperar':'Destapar la canción',d.length<g.length?'':'go',d.length?'':'disabled'),
d.length?'':btn('swap','No la conocemos, cambiar','quiet'),board()]},
guess(){const l=G.p[me].l,D=L.D;const slot=i=>btn('slot',D.slot===i?'La ponemos aquí':i===0?`Antes de ${+l[0].y}`:i===l.length?`Después de ${+l[i-1].y}`:l[i-1].y===l[i].y?`También en ${+l[i].y}`:`Entre ${+l[i-1].y} y ${+l[i].y}`,'slot',`data-v="${i}" aria-pressed="${D.slot===i}"`);
return [`<h2 tabindex="-1">¿Dónde va?</h2><p>Pincha <b>${e(nm(G.dj))}</b>. Responded en secreto.</p>`,`<section class="tl">${slot(0)}${l.map((s,i)=>card(s)+slot(i+1)).join('')}</section>`,
`<section class="card"><p><b>Título y artista</b>: si acertáis los dos, 1 farolillo extra</p><label for="gtitle">Título de la canción</label><input id="gtitle" maxlength="70" autocomplete="off"><label for="gartist">Artista o grupo</label><input id="gartist" maxlength="70" autocomplete="off"><label for="guess"><b>Año exacto</b>, 1 farolillo extra</label><input id="guess" inputmode="numeric" maxlength="4" autocomplete="off"></section>`,
`<section class="card">${tog('traca',D.traca?'Traca encendida: +2 o −1':'Tirar la traca: +2 o −1',D.traca)}</section>`,btn('send','Listo, enviar','go',D.slot===null?'disabled':''),board(),foot()]},
sent(){const w=guessers().filter(t=>!ansOf(t));return [`<section class="card big">${pic(170)}<h2 tabindex="-1">Respuesta enviada</h2><p>${w.length?'Esperando a: '+w.map(t=>e(t.n)).join(', '):`Ya estáis todos. Destapa ${e(nm(G.dj))}.`}</p></section>`,w.length?'':btn('reveal','El DJ no está, destapar nosotros','quiet'),btn('edit','Cambiar la respuesta'),board(),line(),foot()]},
late(){return [`<section class="card big">${pic(170)}<h2 tabindex="-1">Entráis en la próxima canción</h2></section>`,board(),foot()]},
reveal(){const judge=ref()===me,r=G.res[me];return [`<h2 tabindex="-1">${r&&!r.none?(r.ok?'¡Bien colocada!':'Ese no era el sitio'):'Era esta'}</h2><section class="card big"><span class="year">${+G.song.y}</span><p class="title">${e(G.song.t)}</p><p>${e(G.song.a)}</p></section>`,
`<section class="card"><h3>En esta canción</h3>${players().filter(t=>G.res[t.id]).map(t=>{const x=G.res[t.id];return `<div class="res"><p><b>${e(t.n)}: ${sign(pts(x))}</b><br>${x.none?'Sin respuesta':[(x.ok?'Sitio bien':'Sitio mal')+(x.traca?', con traca':''),`Año: ${x.guess?e(x.guess)+(x.exact?', clavado':', no es'):'sin responder'}`,`Título: <b>${e(x.title||'sin responder')}</b>`,`Artista: <b>${e(x.artist||'sin responder')}</b>`].join('<br>')}</p>${judge&&!x.none?`<p>¿Título y artista bien?</p><div class="row">${tog('judge','Sí, +1',x.name,t.id+':1')}${tog('judge','No',!x.name,t.id+':0')}</div>`:''}</div>`}).join('')}</section>`,
judge?btn('next','Siguiente canción','go'):`<p>${e(nm(ref()))} valida y pasa a la siguiente.</p>`,line(),judge?'':btn('next','No están, pasar nosotros','quiet')]},
end(){const P=players().filter(t=>G.p[t.id]),m=Math.max(0,...P.map(t=>+G.p[t.id].s)),w=P.filter(t=>+G.p[t.id].s===m);return [`<section class="card big">${pic(210)}<h2 tabindex="-1">${w.length>1?'Empate:':'Gana'} ${w.map(t=>e(t.n)).join(' y ')}</h2><p>${m} farolillos encendidos</p></section>`,board(),btn('start','Otra con los mismos equipos','go'),P.map(t=>`<details class="card"><summary>Línea de ${e(t.n)}</summary><div class="tl">${G.p[t.id].l.map(card).join('')}</div></details>`).join(''),btn('leave','Volver al inicio')]}
};
const pick=()=>{if(!me)return 'wait';if(!L.code)return 'home';if(G===undefined||!T){note='Entrando en la partida…';return 'wait'}if(!G)return 'gone';
const t=mine();if(!t)return 'join';if(G.ph==='lobby'||G.ph==='end'||G.ph==='reveal')return G.ph;if(G.dj===me)return 'dj';
if(!G.p[me])return 'late';if(L.D.r!==G.round){const a=ansOf(t);L.D=a?{...noDraft(G.round),...a}:noDraft(G.round)}return ansOf(t)&&!L.D.edit?'sent':'guess'};
// Cada trozo se repinta solo si cambia, para no borrar lo que alguien escribe.
function render(){const v=pick(),was=view;if(v!==view){ask=false;info=''}const h=V[v]();if(L.code&&me&&v!=='gone')h.unshift(bar());h.unshift(err?`<p class="card alert" role="alert">${e(err)}</p>`:'');
if(v!==view){app.innerHTML='';parts=[];view=v}while(app.children.length<h.length)app.append(Object.assign(document.createElement('div'),{className:'part'}));
h.forEach((x,i)=>{if(parts[i]!==x){const el=app.children[i],o=el.querySelector('details')?.open;el.innerHTML=x;if(o)el.querySelector('details')?.setAttribute('open','')}});parts=h;
const vals={tname:L.name,custom:L.set.custom,typed,gtitle:L.D.title,gartist:L.D.artist,guess:L.D.guess};for(const k in vals){const i=document.getElementById(k);if(i&&i.value!==vals[k])i.value=vals[k]}
keep();if(was&&was!==v){scrollTo(0,0);app.querySelector('h2')?.focus({preventScroll:true})}}

// Firebase: partidas, equipos, mazos y lista cuelgan de "vinilo"
const root=()=>db.ref('vinilo'),okCode=c=>/^[A-Z]{6}$/.test(c);
const read=s=>{try{return s.exists()?JSON.parse(typeof s.val()==='string'?s.val():s.val().j):null}catch{return null}};
const denied=x=>/permission.denied/i.test((x?.code||'')+(x?.message||''));
const limit=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no({code:'timeout'}),ms))]);
const listed=g=>g.pub&&g.ph!=='end'?{at:TS,n:String(g.host||'Un equipo').slice(0,24)}:null;
const packG=g=>({at:TS,rev:g.rev,j:JSON.stringify(g)});
const packT=({id,...t})=>JSON.stringify(t);
const say=x=>{err=x?.code==='timeout'?'La conexión va lenta. Se guardará en cuanto vuelva.':x?.code==='nogame'?'No existe ninguna partida con ese código.':denied(x)?'No se ha podido guardar. Si acabáis de montar la web, faltan las reglas de Firebase.':'Algo ha fallado. Probad otra vez.'};
const putG=async(g,extra={})=>{const base=G?.rev||0;g.rev=base+1;const c=L.code;try{await root().update({[`partidas/${c}`]:packG(g),[`lista/${c}`]:listed(g),...extra});if(L.code===c&&G&&(G.rev||0)<g.rev)G=g}catch(x){if(denied(x)&&G&&G.rev>base)return;throw x}};
const putMe=x=>root().update({[`equipos/${L.code}/${me}`]:packT({...mine(),...x})});
const wipe=c=>({[`partidas/${c}`]:null,[`lista/${c}`]:null,[`mazos/${c}`]:null});
function watch(){stops.forEach(f=>f());stops=[];G=undefined;T=null;mazo={};history.replaceState(null,'',L.code?'#'+L.code:location.pathname);if(!L.code)return;
const on=(path,fn)=>{const r=root().child(path),bad=x=>{say(x);render()};r.on('value',fn,bad);stops.push(()=>r.off('value',fn))};
on('partidas/'+L.code,s=>{G=read(s);render()});
on('equipos/'+L.code,s=>{const l=[];s.forEach(d=>{const t=read(d);if(t&&typeof t==='object')l.push({...t,id:d.key})});T=l.sort((a,b)=>a.at-b.at||(a.id<b.id?-1:1));render()})}
const newTeam=()=>({n:L.name.trim()||(L.fixed?'DJ':'Equipo '+rnd().slice(0,2).toUpperCase()),at:Date.now(),fixed:!!L.fixed});
const go=c=>{L.code=c;L.D=noDraft(-1);typed='';creating=false;watch()};
const visit=async c=>{if(!okCode(c))throw{code:'nogame'};const s=await root().child('partidas/'+c).get();if(!s.exists())throw{code:'nogame'};if(L.name.trim()||L.fixed){const had=await root().child(`equipos/${c}/${me}`).get();if(!had.exists())await root().update({[`equipos/${c}/${me}`]:packT(newTeam())})}go(c)};
const cards=async g=>{if(mazo.id!==g.deckId){const s=await root().child('mazos/'+L.code).get();mazo={id:s.val()?.id,cards:read(s)}}if(mazo.id!==g.deckId||!mazo.cards)throw{code:'mazo'};return mazo.cards};
const deal=(g,D)=>{for(const t of players())if(!g.p[t.id]&&g.pos<D.length)g.p[t.id]={s:0,l:[D[g.pos++]]}};
const newSong=(g,dj,D)=>{const s=D[g.pos++];g.round++;g.res={};g.by=null;if(!s){g.ph='end';return}Object.assign(g,{song:s,dj,ph:'guess'})};
const A={
new(){creating=true},fixed(){L.fixed=!L.fixed},pub(v){L.set.pub=!!v},pack(v){L.set.packs[v]=!L.set.packs[v]},from(v){L.set.from=+v},goal(v){L.set.goal=+v},ask(){ask=true},noask(){ask=false},
async create(){const d=pool();if(d.length<30){err='Hay muy pocas canciones. Elegid más listas o más años.';return}
const n=new Uint32Array(6);crypto.getRandomValues(n);const c=[...n].map(x=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[x%24]).join(''),id=rnd(),t=newTeam();
const g={rev:1,ph:'lobby',round:0,goal:L.set.goal,pub:L.set.pub,host:t.n,deckId:id,pos:0,p:{},res:{},song:null,dj:null};
await root().update({[`partidas/${c}`]:packG(g),[`mazos/${c}`]:{id,j:JSON.stringify(d)},[`lista/${c}`]:listed(g),[`equipos/${c}/${me}`]:packT(t)});go(c)},
join(v){return visit(v)},typed(){return visit(typed)},enter(){return root().update({[`equipos/${L.code}/${me}`]:packT(newTeam())})},
async share(){const x={title:'La Quinta del Vinilo',text:'¡Jugamos a La Quinta del Vinilo! Partida '+L.code,url:url()};if(navigator.share)try{await navigator.share(x);return}catch(z){if(z?.name==='AbortError')return}try{await navigator.clipboard.writeText(x.url);info='Enlace copiado. Pegadlo donde queráis.'}catch{info='Copiad este enlace: '+x.url}},
leave(){const c=L.code,inside=!!mine(),alone=T&&!T.some(t=>t.id!==me),live=!!G;L.code=null;creating=false;watch();if(inside)return root().update({[`equipos/${c}/${me}`]:null,...(alone&&live?wipe(c):{})})},
finish(){ask=false;if(G.ph==='lobby'){const c=L.code;L.code=null;watch();return root().update({...wipe(c),[`equipos/${c}`]:null})}const g=copy(G);g.ph='end';g.res={};return putG(g)},
async start(){const g=copy(G),d=(await cards(g)).slice();for(let i=d.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[d[i],d[j]]=[d[j],d[i]]}g.deckId=rnd();g.pos=0;g.p={};deal(g,d);newSong(g,(fixedDj()||players()[0]).id,d);await putG(g,{[`mazos/${L.code}`]:{id:g.deckId,j:JSON.stringify(d)}})},
async swap(){const g=copy(G);newSong(g,G.dj,await cards(g));return putG(g)},async takeover(){const g=copy(G);newSong(g,me,await cards(g));return putG(g)},
slot(v){L.D.slot=+v},traca(){L.D.traca=!L.D.traca},edit(){L.D.edit=true},
async send(){if(L.D.slot===null)return;const {edit,...a}=L.D;await putMe({a});delete L.D.edit},
reveal(){const g=copy(G);for(const t of guessers()){const a=ansOf(t),l=g.p[t.id].l,i=+a?.slot;g.res[t.id]=a&&i>=0&&i<=l.length?{ok:fits(l,i,g.song.y),slot:i,traca:!!a.traca,exact:+a.guess===g.song.y,guess:String(a.guess||''),title:String(a.title||''),artist:String(a.artist||''),name:named(said(a),g.song)}:{none:true}}g.ph='reveal';g.by=me;return putG(g)},
judge(v){const g=copy(G),[i,k]=v.split(':');g.res[i].name=k==='1';return putG(g)},
async next(){const g=copy(G),D=await cards(g);for(const id in g.res){const r=g.res[id],p=g.p[id];if(!p)continue;p.s=Math.max(0,p.s+pts(r));if(r.ok)p.l.splice(r.slot,0,g.song)}
const P=players(),f=fixedDj(),i=P.findIndex(t=>t.id===g.dj)+1,wrap=!!f||i>=P.length,sc=P.map(t=>g.p[t.id]?.s||0),m=Math.max(...sc);
if(wrap&&m>=g.goal&&sc.filter(s=>s===m).length===1){g.ph='end';g.res={}}else{deal(g,D);newSong(g,f?f.id:P[i%P.length].id,D)}return putG(g)}
};
// Los toques van en cola: uno rápido no se pierde y uno repetido no cuenta doble.
let queue=Promise.resolve();const pending=new Set();
app.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,v=b.dataset.v,k=a+'|'+v,at=view,round=G?.round;
if(a==='leave'){err='';Promise.resolve(A.leave()).catch(()=>{});render();return}
if(a==='share'){A.share().then(render);return}
if(pending.has(k))return;pending.add(k);
queue=queue.then(async()=>{if(at!==pick()||round!==G?.round)return;err='';try{const p=A[a](v);sending=!!p?.then;render();if(p?.then)await limit(p,8000)}catch(x){say(x)}sending=false;render();
if(['slot','traca','judge','pub','pack','from','goal','fixed'].includes(a))[...app.querySelectorAll(`[data-a="${a}"]`)].find(x=>(x.dataset.v||'')===(v||''))?.focus({preventScroll:true})}).catch(()=>{}).finally(()=>pending.delete(k))});
app.addEventListener('input',({target:t})=>{if(t.id==='tname')L.name=t.value;if(t.id==='custom')L.set.custom=t.value;if(t.id==='gtitle')L.D.title=t.value;if(t.id==='gartist')L.D.artist=t.value;if(t.id==='guess')L.D.guess=t.value=t.value.replace(/\D/g,'');if(t.id==='typed')typed=t.value=t.value.toUpperCase().replace(/[^A-Z]/g,'');keep()});
const fromHash=()=>{const c=location.hash.slice(1).toUpperCase();return okCode(c)?c:null};
addEventListener('hashchange',()=>{const c=fromHash();if(me&&c&&c!==L.code)go(c),render()});
try{const o=JSON.parse(localStorage.getItem(KEY));if(o)L={...L,...o,set:{...L.set,...o.set}}}catch{}
{const c=fromHash();if(c&&c!==L.code){L.code=c;L.D=noDraft(-1)}}
render();
const slow=setTimeout(()=>{if(!me){note='Está tardando. Mirad la conexión del móvil.';render()}},10000);
(async()=>{try{firebase.initializeApp(FIREBASE);db=firebase.database();me=(await firebase.auth().signInAnonymously()).user.uid;clearTimeout(slow);
db.ref('.info/connected').on('value',s=>{const v=!!s.val();if(v!==online){online=v;render()}});
root().child('lista').orderByChild('at').limitToLast(30).on('value',s=>{const l=[],now=Date.now(),old=[];s.forEach(d=>{const x=d.val();if(now-x.at>864e5+6e5)old.push(d.key);else if(now-x.at<432e5)l.unshift({id:d.key,n:x.n})});open=l;if(!L.code)render();
for(const c of old.slice(0,3))root().update({...wipe(c),[`equipos/${c}`]:null}).catch(()=>{})},x=>{open=[];say(x);render()});
watch();render()}catch(x){clearTimeout(slow);note=/operation-not-allowed|admin-restricted/.test(x?.code||'')?'Falta activar el acceso anónimo en Firebase.':'No se ha podido conectar. Mirad la conexión y recargad la página.';render()}})();
