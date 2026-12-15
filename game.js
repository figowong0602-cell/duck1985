'use strict';
const $=id=>document.getElementById(id);
const icons={
pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
album:'M7 3h13v18H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3M4 18q0-3 3-3h13M9 3v12M12 11l2-3 2 2 1-1 2 2',
sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8M19 5q7 7 0 14',
mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m-6 0 6-6',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 3q-1 .3-1 2M12 17h.01',
minus:'M5 12h14',plus:'M5 12h14M12 5v14',fit:'M3 6h18v12H3z M8 12h8m-6-2-2 2 2 2m4-4 2 2-2 2',
expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',contract:'M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6',
chat:'M21 11q0 8-9 8l-2-.1L4 22l1-5q-3-2-3-6 0-8 10-8 9 0 9 8M7 10h.1m4.8 0h.1m4.8 0h.1',
x:'M6 6l12 12M6 18 18 6',tick:'M4 12l5 5L20 6',
bulb:'M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9zM10 21h4M12 17v-5l-2-2m2 2 2-2',
search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
camera:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0'
};
const svg=n=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[n]+'"/></svg>',ico=n=>'<i>'+svg(n)+'</i>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=svg(el.dataset.icon));
const levels=[
['懷舊茶餐廳','cafe','在茶餐廳，你最喜歡吃甚麼？',[['小白鴨',1227,284,57,50],['黑色電話',1471,516,125,94],['掛鐘',1440,77,138,155],['電視機',663,196,103,88],['太陽眼鏡',1083,650,100,54]]],
['北角叮叮車','tram','乘電車時，你最喜歡坐在哪裏？',[['小白鴨',514,655,79,72],['雀籠',1032,453,104,123],['摺扇',182,916,263,188],['紅白藍袋',659,771,138,211],['錄音帶機',1455,929,127,104]]],
['街坊辦館','store','如果有一元零用錢，你會買甚麼？',[['小白鴨',1364,468,78,80],['橘貓',635,849,162,91],['綠色磅',516,501,122,159],['淋花壺',928,846,123,108],['算盤',723,549,162,63]]]
];
levels.push(...Object.values(journey));
const total=levels.length;
const countCN='一 二 三 四 五 六 七 八 九 十 十一 十二 十三 十四 十五 十六 十七 十八'.split(' ');
const asset=id=>id+'.webp';
const empty=()=>levels.map(()=>[]);
const clips=[[[81,44,308,287],[391,58,658,277],[760,28,1011,294],[1087,46,1384,286],[1416,100,1765,231]],[[81,44,308,287],[427,298,638,588],[705,327,1067,572],[1115,305,1354,584],[1465,345,1715,563]],[[81,44,308,287],[378,659,675,843],[766,596,993,881],[1064,628,1364,868],[1410,650,1762,851]]];
const key='duck-1985-v3',view=$('view'),world=$('world'),modal=$('modal'),blank=()=>({stage:0,found:empty(),sound:true});
let state=blank(),ac,zoom=1,dx=0,dy=0,bw=0,bh=0,messageTimer,finishTimer,hintTimer,ring,aim=null;
try{const prev=JSON.parse(localStorage.getItem(key));if(Array.isArray(prev?.found)){
 state.sound=prev.sound!==false;
 state.found=levels.map((_,i)=>Array.isArray(prev.found[i])?[...new Set(prev.found[i].filter(n=>Number.isInteger(n)&&n>=0&&n<5))]:[]);
 state.stage=Number.isInteger(prev.stage)&&levels[prev.stage]?prev.stage:0;
 if(prev.found.length===3&&state.found.slice(0,3).every(a=>a.length===5))state.stage=3
}}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
function play(notes=[784,1047]){
 if(!state.sound)return;
 try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
 notes.forEach((f,i)=>{const osc=ac.createOscillator(),vol=ac.createGain(),t=ac.currentTime+i*.13;osc.type='sine';osc.frequency.value=f;
 vol.gain.setValueAtTime(.001,t);vol.gain.exponentialRampToValueAtTime(.14,t+.008);vol.gain.exponentialRampToValueAtTime(.0001,t+.55);
 osc.connect(vol);vol.connect(ac.destination);osc.start(t);osc.stop(t+.6)})}catch{}
}
function soundIcon(){let text=state.sound?'關閉音效':'開啟音效';$('sound').innerHTML=ico(state.sound?'sound':'mute');$('sound').title=text;$('sound').setAttribute('aria-label',text)}
$('sound').onclick=()=>{state.sound=!state.sound;soundIcon();save();play([830,830])};soundIcon();
const stage=()=>levels[state.stage],found=()=>state.found[state.stage],num=i=>'第'+countCN[i]+'關',collected=()=>state.found.filter(f=>f.length===5).length;
function notice(msg,ms=1500){clearTimeout(messageTimer);$('notice').textContent=msg;messageTimer=setTimeout(()=>$('notice').textContent='',ms)}
function clearHint(){clearTimeout(hintTimer);ring?.remove();ring=null}
function cutout(i){
 if(i===0)return duckIcon();
 // Each later scene has four illustrated objects, ordered like its target list.
 // The opening scenes keep their original object cards.
 let x,y,w,h,src,sw,sh;
 if(state.stage>=3 && i>0){
  const n=(state.stage-3)*4+i-1,cell=192,cols=12;
  x=(n%cols)*cell; y=Math.floor(n/cols)*cell;
  w=h=cell; src=asset('clues-v2'); sw=cols*cell; sh=5*cell;
 }else{
  const box=(clips[state.stage]||clips[0])[i];
  x=box[0]; y=box[1]; w=box[2]-x; h=box[3]-y;
  src=asset('items'); sw=1774; sh=887;
 }
 return '<svg viewBox="'+[x,y,w,h].join(' ')+'" aria-hidden="true"><defs><clipPath id="piece'+i+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/></clipPath></defs><image clip-path="url(#piece'+i+')" href="'+src+'" width="'+sw+'" height="'+sh+'"/></svg>'
}
// Hand-painted green checked hat sprites. Positions are in the 1536 × 1024 scene.
function duckIcon(){
 return '<svg viewBox="0 0 488 540" aria-hidden="true"><image href="'+asset('hat')+'" width="488" height="540"/></svg>'
}
function duckHTML(l,slot="play"){
 const [,cx,cy,w,h,,,right]=l[3][0],file=l[1];
 // Three early illustrations include the old character in the scenery.
 // Restore only the small area behind the new character, leaving the props in front.
 const inset={
 cafe:[286,205,143,'<path fill="#704931" d="M239 175Q241 154 261 154 Q287 154 288 198L307 209 342 185Q354 197 347 233L333 250 249 247 244 223 248 200 221 198 217 187Z"/><path fill="#bc8446" d="M244 244L347 245 338 257 247 257Z"/><path fill="#ecdbc5" d="M258 256L324 255 314 271 258 271Z"/><path d="M258 265L330 262" stroke="#a97942" stroke-width="3"/>'],
 tram:[284,222,201,'<path fill="#754331" d="M193 167L231 153Q230 146 270 134L301 152 301 228 341 233 368 224 369 278 357 292 216 299Q205 264 243 218L251 185 195 186Z"/><path fill="#4b5e20" d="M274 146L302 142 309 190 288 219Z"/><path fill="#552c16" d="M214 262L250 215 277 222 362 267 363 291 214 299Z"/><path d="M218 222L258 220" stroke="#e4ac78" stroke-width="6"/>'],
 store:[284,212,212,'<path fill="#644029" d="M194 150L235 130Q267 100 299 134L295 210 334 225 363 209Q383 251 337 291L310 308 249 293 216 257 234 221 237 200 253 197 251 166 194 166Z"/><path fill="#4e301f" d="M224 257L260 264 350 278 325 311 244 311 248 295Z"/>']
 }[file];
 const opening=!!inset;
 const [x,y,sz,back]=inset||[285,216,Math.max(w,h)*3.34,''];
 const side=opening||['hk4','hk6','hk8','hk10','hk12','hk14','hk16','hk17'].includes(file);
 const sprite=asset(side?'side':'hat');
 const ww=sz*488/540;
 const placement='<image href="'+sprite+'" x="'+(-ww/2)+'" y="'+(-sz/2)+'" width="'+ww+'" height="'+sz+'" transform="translate('+x+' '+y+') scale('+(right?1:-1)+' 1)"/>';
 const cut=file==='tram';
 const mask=cut?'<defs><clipPath id="basket-'+slot+'"><path d="M0 0H570V277L354 291 241 298 0 301Z"/></clipPath></defs>':'';
 const crop=cut?' clip-path="url(#basket-'+slot+')"':'';
 const repairId='underlay-'+slot;
 const repair=opening?'<defs><filter id="'+repairId+'" x="-18%" y="-18%" width="136%" height="136%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="3.1"/></filter></defs><g filter="url(#'+repairId+')">'+back+'</g>':'';
 const shade='<ellipse fill="#3c2318" opacity=".31" cx="'+x+'" cy="'+(y+sz*.462)+'" rx="'+sz*.24+'" ry="'+sz*.038+'"/>';
 return '<svg class="duck-layer" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" aria-hidden="true" viewBox="0 0 1536 1024"><g transform="translate('+(cx-95)+' '+(cy-72)+') scale(.333333333)">'+mask+'<g'+crop+'>'+repair+shade+placement+'</g></g></svg>';
}
function souvenir(){
 return '<div class="print"><svg viewBox="0 0 900 545" style="display:block;width:100%" role="img" aria-label="戴綠白格仔漁夫帽的小白鴨和婆婆的相機，身後是維港煙花"><image href="'+asset('hk18')+'" width="900" height="600"/><path fill="#8e4f2a" d="M0 423H900V545H0Z"/><path fill="#e8b475" d="M0 423H900V511H0Z"/><path stroke="#99623b" stroke-width="4" d="M0 480H900M0 510H900M0 522H900"/><ellipse cx="688" cy="473" rx="139" ry="19" fill="#40291d" opacity=".4"/><image href="'+asset('hat')+'" x="0" y="0" width="379" height="420" transform="translate(869 66) scale(-1 1)"/><ellipse cx="419" cy="477" rx="125" ry="14" fill="#40291d" opacity=".4"/><defs><clipPath id="vintage-camera"><rect x="289" y="250" width="248" height="248"/></clipPath></defs><g clip-path="url(#vintage-camera)"><image x="-2439" y="-742" href="'+asset('clues-v2')+'" width="2976" height="1240"/></g></svg></div>'
}
function render(){
 $('total').textContent=collected()+' / '+total;

 let f=found();$('bar').style.width=f.length*20+'%';$('count').textContent=f.length+' / 5';
 $('list').innerHTML=stage()[3].map((target,i)=>'<div class="item '+(f.includes(i)?'found':'')+'" aria-label="'+target[0]+(f.includes(i)?'已找到':'未找到')+'"><div class="object">'+cutout(i)+'</div>'+target[0]+'<i class="tick">'+svg('tick')+'</i></div>').join('');
 $('marks').replaceChildren();
 for(let n of f){let [,x,y,w,h]=stage()[3][n];const dot=spot('mark',x,y,w*1.12,h*1.12);dot.innerHTML=ico('tick')}
 $('hint').innerHTML=f.length===5?ico('camera')+'查看成果':ico('bulb')+'給我提示';
}
function spot(cls,x,y,w,h){
 let s=document.createElement('div');s.className=cls;Object.assign(s.style,{left:x/15.36+'%',top:y/10.24+'%',width:w/15.36+'%',height:h/10.24+'%'});$('marks').append(s);return s
}
function load(i){
 clearTimeout(finishTimer);clearHint();notice('');state.stage=i;$('scene').classList.toggle('tram',i===1||i>=3);save();let [title,id,chat]=stage();
 $('title').textContent=title;$('level').innerHTML=num(i)+' <small>／ 18</small>';$('talk').textContent=chat;
 $('duck').innerHTML=duckHTML(stage());
 $('scene').classList.add('waiting');
 const photo=$('photo');
 photo.onload=()=>{$('notice').classList.remove('retry');$('scene').classList.remove('waiting');if($('notice').textContent.includes('重新載入'))notice('')};
 photo.onerror=()=>{$('notice').classList.add('retry');$('scene').classList.remove('waiting');notice('未能載入，請按此重新載入',120000)};
 photo.src=asset(id);
 if(photo.complete&&photo.naturalWidth)photo.onload();
 $('photo').alt=title+'尋寶圖';fit();render();
}
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
function draw(){
 const W=bw*zoom,H=bh*zoom,X=view.clientWidth,Y=view.clientHeight;
 dx=W<=X?(X-W)/2:clamp(dx,X-W,0);dy=H<=Y?(Y-H)/2:clamp(dy,Y-H,0);
 world.style.transform='translate('+dx+'px,'+dy+'px) scale('+zoom+')';
}
function fit(){
 zoom=1;dx=dy=0;bw=Math.min(view.clientWidth,view.clientHeight*1.5);bh=bw/1.5;world.style.width=bw+'px';world.style.height=bh+'px';draw();hideAim();
}
function zoomAt(z,x=view.clientWidth/2,y=view.clientHeight/2){
 z=clamp(z,1,5);dx=x-(x-dx)*z/zoom;dy=y-(y-dy)*z/zoom;zoom=z;draw();
}
new ResizeObserver(fit).observe(view);
$('plus').onclick=()=>zoomAt(zoom*1.45);$('minus').onclick=()=>zoomAt(zoom/1.45);$('fit').onclick=fit;
function expand(){
 const on=document.body.classList.toggle('full');$('expand').innerHTML=ico(on?'contract':'expand');$('expand').title=on?'退出全屏':'全屏查看';$('expand').setAttribute('aria-label',$('expand').title);fit();
}
$('expand').onclick=expand;
$('notice').onclick=()=>{if(!$('photo').naturalWidth)load(state.stage)};
function select(x,y){
 if(!$('photo').complete||!$('photo').naturalWidth)return;
 const scale=bw*zoom/1536,px=(x-dx)/scale,py=(y-dy)/scale;
 if(px<0||py<0||px>1536||py>1024)return;
 const i=stage()[3].map(([,cx,cy,w,h],j)=>({j,dist:Math.max(Math.abs(px-cx)/Math.max(w*.54+4,17/scale),Math.abs(py-cy)/Math.max(h*.54+4,17/scale))})).filter(a=>a.dist<=1).sort((a,b)=>a.dist-b.dist)[0]?.j??-1;
 if(i<0){
  const rip=document.createElement('div');rip.className='ripple';rip.style.left=x+'px';rip.style.top=y+'px';view.append(rip);setTimeout(()=>rip.remove(),540);return
 }
 const name=stage()[3][i][0];if(found().includes(i)){notice(name+'已找到');return}
 clearHint();found().push(i);save();render();notice('找到'+name+'！  '+found().length+' / 5',1100);
 if(found().length===5){play([523,659,784,1047]);finishTimer=setTimeout(()=>{if(!modal.open)finish()},820)}
 else play();
}
$('hint').onclick=()=>{
 if(found().length===5){finish();return}
 const i=stage()[3].findIndex((_,i)=>!found().includes(i));
 const [name,x,y,w,h]=stage()[3][i];clearHint();fit();
 ring=spot('hintcircle',clamp(x+35,165,1371),clamp(y+42,160,864),355,330);
 notice('找找圈內的'+name,1800);hintTimer=setTimeout(clearHint,5200)
};
const points=new Map();let origin,moved=false,prevDist,prevCenter;
function point(e){let r=view.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
function pair(){let [a,b]=[...points.values()];return [Math.hypot(a[0]-b[0],a[1]-b[1])||1,[(a[0]+b[0])/2,(a[1]+b[1])/2]]}
view.onpointerdown=e=>{
 if(e.button!==0)return;
 hideAim();view.setPointerCapture(e.pointerId);let pos=point(e);points.set(e.pointerId,pos);
 if(points.size===1){origin=pos;moved=false}else{moved=true;[prevDist,prevCenter]=pair()}
};
view.onpointermove=e=>{
 let old=points.get(e.pointerId);if(!old)return;
 let pos=point(e);points.set(e.pointerId,pos);
 if(points.size>=2){
 const [dist,center]=pair();dx+=center[0]-prevCenter[0];dy+=center[1]-prevCenter[1];zoomAt(zoom*dist/prevDist,...center);prevDist=dist;prevCenter=center
 }else{
 if(!moved&&Math.hypot(pos[0]-origin[0],pos[1]-origin[1])>7)moved=true;
 if(moved){dx+=pos[0]-old[0];dy+=pos[1]-old[1];draw()}
 }
};
view.onpointerup=e=>{if(points.delete(e.pointerId)&&!moved&&!points.size)select(...point(e))};
view.onpointercancel=view.onlostpointercapture=e=>{points.delete(e.pointerId)};
view.addEventListener('wheel',e=>{e.preventDefault();zoomAt(zoom*Math.exp(-e.deltaY*.002),...point(e))},{passive:false});
function hideAim(){aim=null;$('aim').hidden=true}
view.onkeydown=e=>{
 const keys={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
 if(e.key==='+'||e.key==='=')return zoomAt(zoom*1.3);
 if(e.key==='-')return zoomAt(zoom/1.3);
 if(!keys[e.key]&&!['Enter',' '].includes(e.key))return;
 e.preventDefault();aim??=[view.clientWidth/2,view.clientHeight/2];
 if(keys[e.key]){let v=keys[e.key];aim=aim.map((a,i)=>clamp(a+v[i]*(e.shiftKey?36:9),0,i?view.clientHeight:view.clientWidth))}
 else select(...aim);
 $('aim').hidden=false;$('aim').style.left=aim[0]+'px';$('aim').style.top=aim[1]+'px'
};
document.addEventListener('keydown',e=>{if(!modal.open&&e.key==='Escape'&&document.body.classList.contains('full'))expand()});
function openCard(kicker,title,body){
 modal.classList.toggle('gallery',title==='我的相簿');
 clearTimeout(finishTimer);
 $('inside').innerHTML='<div class="stage">'+kicker+'</div><h2 id="caption">'+title+'</h2>'+body;
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
$('close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}};
function go(i){modal.close();if(document.body.classList.contains('full'))expand();load(i);window.scrollTo(0,0);play([830,830])}
function album(group=Math.floor(state.stage/6)){
 const visited=collected();
 const sections=['街坊日常','城市漫遊','節慶夜色'];
 const tabs=sections.map((name,i)=>'<button class="chapter" data-group="'+i+'" aria-pressed="'+(group===i)+'">'+name+'<small>'+(i*6+1)+' – '+(i*6+6)+'</small></button>').join('');
 const cards=levels.map(([name,file],i)=>{
 if(Math.floor(i/6)!==group)return '';
 let done=state.found[i].length===5;
 return '<button class="picture '+(i===state.stage?'current':'')+'" data-level="'+i+'"><span class="photo-mini"><img src="'+asset(file+'-sm')+'" alt="">'+duckHTML(levels[i],'album')+'</span><strong>'+name+'</strong><small>'+num(i)+' ‧ '+(done?'已完成':state.found[i].length+' / 5')+'</small>'+(done?ico('tick'):'')+'</button>'
 }).join('');
 openCard('香港 ‧ 1985','我的相簿','<p>已收集 '+visited+' / 18 張照片，選擇場景開始尋寶。</p><div class="chapters">'+tabs+'</div><div class="photos">'+cards+'</div>'+(visited===total?'<button class="primary" id="end">重溫結局</button>':'')+'<button class="secondary" id="reset">重新開始本關</button>');
 document.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>album(+b.dataset.group));
 document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>go(+b.dataset.level));
 $('reset').onclick=()=>confirmReset(false);if($('end'))$('end').onclick=ending;
}
$('level').onclick=$('album').onclick=()=>album();
function confirmReset(all){
 openCard('重新尋寶',all?'重新開始全部關卡？':'重新開始本關？','<p>'+(all?'全部關卡的尋寶進度和相簿紀錄將會清除。':'只會清除「'+stage()[0]+'」的進度。')+'</p><button class="primary" id="ok">確定重新開始</button><button class="secondary" id="back">取消</button>');
 $('ok').onclick=()=>{if(all)state.found=empty();else state.found[state.stage]=[];go(all?0:state.stage)};
 $('back').onclick=()=>album()
}
function finish(){
 const next=levels.map((_,k)=>(state.stage+k+1)%total).find(i=>state.found[i].length<5);
 openCard('相簿 ‧ '+collected()+' / 18','找齊五樣了！','<div class="print"><div class="snapshot"><img src="'+asset(stage()[1])+'" alt="'+stage()[0]+'">'+duckHTML(stage(),'result')+'</div></div><p>「'+stage()[0]+'」已收入相簿。</p><button class="primary" id="next">'+(next==null?'看看故事結局':'前往'+levels[next][0])+'</button><button class="secondary" id="again">再玩本關</button>');
 $('next').onclick=()=>next==null?ending():go(next);$('again').onclick=()=>{state.found[state.stage]=[];go(state.stage)}
}
function ending(){
 openCard('香港尋寶記 ‧ 完','相片背後的秘密',souvenir()+'<p>我把十八張照片翻過來，竟然拼出了一幅地圖！沿着小路走到街角，婆婆正站在門前。</p><p>「婆婆，你小時候也喜歡吃蛋撻嗎？」</p><p>婆婆笑着打開紙袋，裏面躺着兩個熱騰騰的蛋撻。</p><button class="primary" id="memories">查看相簿</button><button class="secondary" id="restart">再玩一次</button>');
 $('memories').onclick=()=>album();$('restart').onclick=()=>confirmReset(true)
}
$('help').onclick=()=>{
 openCard('小鴨子工作室','怎樣尋寶？','<p>小白鴨戴着綠白格仔漁夫帽，帶着婆婆的舊相機回到一九八五年。陪牠拍下十八張照片，找到回家的路吧！</p>'+[['search','依照五張小圖，在大圖中點選相應物件。不限時間，找錯也不扣分。'],['plus','用雙指、滾輪或加減鍵縮放，放大後拖動圖畫。按中間的按鈕還原全圖。'],['bulb','按「給我提示」，留意圖中閃動的黃圈。'],['album','找齊五樣便可收集一張照片。按關卡名稱或相簿即可選關或重玩，進度保存在此瀏覽器。']].map(([ic,text])=>'<div class="rules">'+ico(ic)+text+'</div>').join('')+'<button class="primary" id="start">繼續尋寶</button>');
 $('start').onclick=()=>{modal.close();play([830,830])}
};
load(state.stage);
