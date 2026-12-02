const BUILD='2026-11-30.1';
const $=(s,r=document)=>r.querySelector(s),h=(t,p={},...k)=>{const e=document.createElement(t);Object.assign(e,p);e.append(...k);return e},
btn=(t,f)=>h('button',{textContent:t,onclick:f}),S=JSON.parse(localStorage.zd||'{}'),save=()=>{localStorage.zd=JSON.stringify(S);prefs()},
WP=['radial-gradient(#1c1300,#0a0800)','linear-gradient(160deg,#0a0800,#3a2400)','#000'];
function prefs(){document.documentElement.style.setProperty('--a',S.a||'#ffb000');$('#desk').style.background=S.w||WP[0];document.body.classList.toggle('crt',S.c!==0)}
function toast(t){const e=h('div',{className:'toast',textContent:t});document.body.append(e);setTimeout(()=>e.remove(),6000)}
/* pixel icons: 8 bytes = 8x8 bitmap */
const IC={files:[0,0x70,0xFF,0x81,0x81,0x81,0x81,0xFF],edit:[0x7E,0x42,0x7A,0x42,0x7A,0x42,0x42,0x7E],calc:[0x7E,0x7E,0x42,0x7E,0x6A,0x7E,0x6A,0x7E],img:[0xFF,0x81,0x91,0x81,0x85,0x8B,0xB1,0xFF],media:[0xFF,0xA1,0xB1,0xB9,0xBD,0xB9,0xB1,0xFF],pdf:[0x7C,0x46,0x45,0x7F,0x7F,0x7F,0x7F,0x7F],set:[0x18,0xDB,0x7E,0xE7,0xE7,0x7E,0xDB,0x18],game:[0,0x7E,0xFF,0xDB,0xFF,0xE7,0x66,0],snake:[0x7C,0x04,0x04,0x7C,0x40,0x40,0x7E,0],mine:[0x10,0x92,0x54,0x38,0xFE,0x38,0x54,0x92]};
const icon=n=>{let s='<svg viewBox="0 0 8 8" shape-rendering="crispEdges">';IC[n].forEach((b,y)=>{for(let x=0;x<8;x++)if(b>>7-x&1)s+=`<rect x="${x}" y="${y}" width="1" height="1"/>`});return s+'</svg>'};
/* window manager */
let z=1;const wins=[];
function win(t,body,o={}){
 const w=h('div',{className:'win'}),tk=h('button',{textContent:t.slice(0,16),onclick:()=>{if(w.hidden){w.hidden=false;foc()}else if(w.classList.contains('on'))w.hidden=true;else foc()}}),
 tb=h('div',{className:'tb'},h('b',{textContent:t}),btn('_',()=>w.hidden=true),btn('\u25A1',()=>w.classList.toggle('max')),btn('\u00D7',cl)),
 api={el:w,task:tk,dirty:o.dirty||(()=>0)},n=wins.length%8*28;
 function foc(){w.style.zIndex=++z;wins.forEach(x=>{const a=x==api;x.el.classList.toggle('on',a);x.task.classList.toggle('on',a)})}
 function cl(){if(api.dirty()&&!confirm('Close without saving?'))return;o.onclose&&o.onclose();w.remove();tk.remove();wins.splice(wins.indexOf(api),1)}
 w.style.cssText=`left:${40+n}px;top:${56+n}px;width:${o.w||480}px;height:${o.h||340}px`;
 tb.onpointerdown=e=>{foc();if(e.target.tagName=='BUTTON'||w.classList.contains('max'))return;const dx=e.clientX-w.offsetLeft,dy=e.clientY-w.offsetTop;tb.setPointerCapture(e.pointerId);
  tb.onpointermove=m=>{w.style.left=m.clientX-dx+'px';w.style.top=Math.max(36,m.clientY-dy)+'px'};tb.onpointerup=()=>tb.onpointermove=null};
 tb.ondblclick=()=>w.classList.toggle('max');w.onpointerdown=foc;
 w.append(tb,h('div',{className:'bd'},...[].concat(body)));document.body.append(w);$('#tasks').append(tk);wins.push(api);foc();return api}
/* file helpers */
async function pick(multi=true){
 if(window.showOpenFilePicker)try{return(await showOpenFilePicker({multiple:multi})).map(hd=>({name:hd.name,hd,get:()=>hd.getFile()}))}catch(e){return[]}
 return new Promise(r=>{const i=h('input',{type:'file',multiple:multi,onchange:()=>r([...i.files].map(f=>({name:f.name,get:async()=>f})))});i.click()})}
async function openItem(it){const f=await it.get(),x=f.name.split('.').pop().toLowerCase();
 if(x=='pdf')pdf(f);else if(f.type.startsWith('image'))img(f);else if(/^(audio|video)/.test(f.type))media(f);else edit(it,await f.text())}
const pickOpen=async()=>(await pick(false)).forEach(openItem);
/* apps */
function files(){const list=h('div'),show=a=>list.replaceChildren(...a.map(it=>h('div',{className:'row',textContent:(it.dir?'\u25B8 ':'\u00B7 ')+it.name,ondblclick:()=>it.dir?ls(it.dir):openItem(it)})));
 const ls=async dh=>{const a=[];for await(const[n,e]of dh.entries())a.push(e.kind=='directory'?{name:n,dir:e}:{name:n,hd:e,get:()=>e.getFile()});show(a.sort((p,q)=>!p.dir-!q.dir||p.name.localeCompare(q.name)))};
 const folder=async()=>{if(window.showDirectoryPicker)try{ls(await showDirectoryPicker())}catch(e){}else{const i=h('input',{type:'file',webkitdirectory:true,onchange:()=>show([...i.files].map(f=>({name:f.webkitRelativePath,get:async()=>f})))});i.click()}};
 const w=win('Files',[h('div',{},btn('Open files',async()=>show(await pick())),btn('Open folder',folder)),h('p',{textContent:'Pick files or a folder, or drop files here. Double-click to open.'}),list]);
 w.el.ondragover=e=>e.preventDefault();w.el.ondrop=e=>{e.preventDefault();e.stopPropagation();show([...e.dataTransfer.files].map(f=>({name:f.name,get:async()=>f})))}}
function edit(it,txt=''){let hd=it&&it.hd,d=0,name=it?it.name:'Untitled.txt';const ta=h('textarea',{value:txt,oninput:()=>d=1});
 const sv=async()=>{try{if(!hd&&window.showSaveFilePicker)hd=await showSaveFilePicker({suggestedName:name});
  if(hd){const s=await hd.createWritable();await s.write(ta.value);await s.close();name=hd.name}else h('a',{href:URL.createObjectURL(new Blob([ta.value])),download:name}).click();d=0}catch(e){}};
 win('Editor - '+name,[h('div',{},btn('New',()=>edit()),btn('Open',pickOpen),btn('Save',sv)),ta],{dirty:()=>d});ta.focus()}
function calc(){const d=h('input',{value:''}),ev=()=>{try{if(!/^[\d+\-*/.() ]+$/.test(d.value))throw 0;d.value=String(Function('return '+d.value)())}catch(e){d.value='Error'}};
 d.onkeydown=e=>e.key=='Enter'&&ev();
 win('Calculator',[h('div',{className:'calc'},d,...'789/456*123-0.C+('.split('').map(k=>btn(k,()=>{if(k=='C')d.value='';else{if(d.value=='Error')d.value='';d.value+=k}})),btn(')',()=>d.value+=')'),btn('=',ev))],{w:300,h:360})}
function img(f){let z=1,r=0;const i=h('img',{src:URL.createObjectURL(f)}),u=()=>i.style.transform=`rotate(${r}deg) scale(${z})`;
 win(f.name,[h('div',{},btn('Zoom +',()=>{z*=1.2;u()}),btn('Zoom -',()=>{z/=1.2;u()}),btn('Rotate',()=>{r+=90;u()})),h('div',{className:'stage'},i)],{onclose:()=>URL.revokeObjectURL(i.src)})}
function media(f){const v=h('video',{src:URL.createObjectURL(f),controls:true});win(f.name,[v],{onclose:()=>{v.pause();URL.revokeObjectURL(v.src)}})}
function pdf(f){const u=URL.createObjectURL(f);win(f.name,[h('iframe',{src:u}),h('a',{href:u,target:'_blank',textContent:'PDF not showing? Open in a new tab',style:'color:var(--h)'})],{w:600,h:460,onclose:()=>URL.revokeObjectURL(u)})}
function settings(){const col=(k,l,v)=>btn(l,()=>{S[k]=v;save()}),pk=k=>h('input',{type:'color',oninput:e=>{S[k]=e.target.value;save()}});
 win('Settings',[h('b',{textContent:'Wallpaper'}),h('div',{},...WP.map((v,i)=>col('w','Wallpaper '+(i+1),v)),pk('w')),h('b',{textContent:'Theme color'}),
  h('div',{},...[['Amber','#ffb000'],['Green','#33ff66'],['Cyan','#33e0ff'],['Magenta','#ff4fd8']].map(([l,v])=>col('a',l,v)),pk('a')),
  h('label',{},h('input',{type:'checkbox',checked:S.c!==0,onchange:e=>{S.c=+e.target.checked;save()}}),' CRT scanlines')],{w:380,h:300})}
function games(){const n=h('input',{placeholder:'Game name'}),u=h('input',{placeholder:'https://you.github.io/game/'}),list=h('div'),G=S.g=S.g||[];
 const draw=()=>list.replaceChildren(...G.map((g,i)=>h('div',{},btn('Play '+g.name,()=>win(g.name,[h('iframe',{src:g.url,sandbox:'allow-scripts allow-same-origin allow-pointer-lock allow-popups'})],{w:640,h:480})),btn('\u00D7',()=>{G.splice(i,1);save();draw()}))));
 win('Game Launcher',[h('div',{},n,u,btn('Add',()=>{try{if(new URL(u.value).protocol!='https:'||!n.value)throw 0;G.push({name:n.value,url:u.value});n.value=u.value='';save();draw()}catch(e){toast('Enter a name and an https:// link')}})),list],{w:420,h:320});draw()}
function snake(){const cv=h('canvas',{width:300,height:300,tabIndex:0}),x=cv.getContext('2d');let s,d,f;
 const init=()=>{s=[[5,5]];d=[1,0];f=[10,10]};init();
 const t=setInterval(()=>{const p=[(s[0][0]+d[0]+20)%20,(s[0][1]+d[1]+20)%20];if(s.some(q=>q[0]==p[0]&&q[1]==p[1]))init();s.unshift(p);
  if(p[0]==f[0]&&p[1]==f[1])f=[Math.random()*20|0,Math.random()*20|0];else s.pop();
  x.fillStyle='#000';x.fillRect(0,0,300,300);x.fillStyle='#ffb000';s.forEach(q=>x.fillRect(q[0]*15,q[1]*15,14,14));x.fillStyle='#ffd166';x.fillRect(f[0]*15,f[1]*15,14,14)},110);
 cv.onkeydown=e=>{const k={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(k&&(k[0]+d[0]||k[1]+d[1])){d=k;e.preventDefault()}};
 win('Snake',[cv,'Click the game, then use the arrow keys'],{w:340,h:400,onclose:()=>clearInterval(t)});cv.focus()}
function mines(){const N=9,M=10,g=h('div',{className:'mg'}),st=h('span');let c,op,fl,over;
 const nb=i=>{const x=i%N,y=i/N|0,a=[];for(let dx=-1;dx<2;dx++)for(let dy=-1;dy<2;dy++){const X=x+dx,Y=y+dy;if((dx||dy)&&X>=0&&X<N&&Y>=0&&Y<N)a.push(Y*N+X)}return a},
 rev=i=>{if(op[i]||fl[i])return;op[i]=1;if(!c[i])nb(i).forEach(rev)},
 draw=()=>g.replaceChildren(...c.map((v,i)=>h('button',{textContent:op[i]?(v<0?'*':v||''):fl[i]?'F':'',
  onclick:()=>{if(over)return;if(c[i]<0){over=1;c.forEach((q,k)=>q<0&&(op[k]=1));st.textContent='Boom!'}else{rev(i);if(op.filter(Boolean).length==81-M){over=1;st.textContent='You win!'}}draw()},
  oncontextmenu:e=>{e.preventDefault();if(!op[i]&&!over){fl[i]=!fl[i];draw()}}}))),
 reset=()=>{c=Array(81).fill(0);op=[];fl=[];over=0;st.textContent='Right-click to flag';for(let m=0;m<M;){const i=Math.random()*81|0;if(c[i]>=0){c[i]=-1;m++}}
  for(let i=0;i<81;i++)if(c[i]>=0)c[i]=nb(i).filter(j=>c[j]<0).length;draw()};
 win('Minesweeper',[h('div',{},btn('Restart',reset),st),g],{w:320,h:380});reset()}
const APPS=[['Files','files',files],['Editor','edit',()=>edit()],['Calculator','calc',calc],['Images','img',pickOpen],['Media','media',pickOpen],['PDF','pdf',pickOpen],['Settings','set',settings],['Games','game',games],['Snake','snake',snake],['Minesweeper','mine',mines]];
const tile=([n,i,f],cb)=>h('button',{className:'ic',innerHTML:icon(i)+n,onclick:cb,ondblclick:()=>f(),onkeydown:e=>e.key=='Enter'&&f()});
APPS.forEach(a=>$('#desk').append(tile(a)));
const grid=$('#grid'),showGrid=()=>{const q=$('#q').value.toLowerCase();$('#apps').replaceChildren(...APPS.filter(a=>a[0].toLowerCase().includes(q)).map(a=>{const t=tile(a);t.onclick=()=>{grid.hidden=true;a[2]()};return t}))};
$('#start').onclick=()=>{grid.hidden=!grid.hidden;if(!grid.hidden){$('#q').value='';showGrid();$('#q').focus()}};$('#q').oninput=showGrid;
document.onkeydown=e=>e.key=='Escape'&&(grid.hidden=true);
document.body.ondragover=e=>e.preventDefault();document.body.ondrop=e=>{e.preventDefault();[...e.dataTransfer.files].forEach(f=>openItem({name:f.name,get:async()=>f}))};
setInterval(()=>$('#clock').textContent=new Date().toLocaleString([],{weekday:'short',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}),1000);
/* auto-update: every 45s, no-store fetch, one reload per new version, never while work is unsaved */
setInterval(async()=>{try{const v=(await(await fetch('version.json?t='+Date.now(),{cache:'no-store'})).json()).version;
 if(v==BUILD||sessionStorage.zdv==v)return;
 if(wins.some(x=>x.dirty()))return toast('Update '+v+' is ready. Save your work to apply it.');
 sessionStorage.zdv=v;location.replace(location.pathname+'?v='+v)}catch(e){}},45000);
/* boot */
prefs();const L=['[ OK ] mounting virtual drive','[ OK ] loading window manager','[ OK ] starting zerodyne services','[ OK ] ready'];let bi=0;
const bt=setInterval(()=>{$('#log').textContent+=L[bi++]+'\n';if(bi>=L.length)clearInterval(bt)},600);
setTimeout(()=>{$('#boot').style.opacity=0;$('#os').hidden=false;setTimeout(()=>$('#boot').remove(),800)},3200);
