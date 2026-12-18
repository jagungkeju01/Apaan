"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],lerp=(a,b,k)=>a+(b-a)*k;
const E={},g=id=>E[id]||(E[id]=document.getElementById(id));
const EX={ // eo mata, by/ba/br alis, mc lengkung mulut, mo/mw bukaan/lebar, hr miring kepala, ln condong badan, lx/ly arah pandang
neutral:{eo:1,by:0,ba:0,br:0,mc:3,mo:0,mw:13,hr:0,ln:0,lx:0,ly:0},
smile:{eo:.12,by:-3,ba:-4,br:0,mc:11,mo:4,mw:16,hr:-3,ln:1,lx:0,ly:0},
suspicious:{eo:.6,by:3,ba:12,br:-7,mc:-1,mo:0,mw:12,hr:-4,ln:2,lx:4,ly:0},
thinking:{eo:.9,by:-3,ba:-6,br:-8,mc:0,mo:0,mw:9,hr:7,ln:-2,lx:-4,ly:-4},
surprised:{ir:.7,eo:1.3,by:-9,ba:-8,br:0,mc:0,mo:10,mw:7,hr:0,ln:-4,lx:0,ly:0},
confident:{eo:.8,by:-2,ba:6,br:-3,mc:9,mo:0,mw:16,hr:-5,ln:3,lx:2,ly:0},
serious:{eo:.85,by:4,ba:13,br:0,mc:-3,mo:0,mw:12,hr:0,ln:4,lx:0,ly:0}};
const GE={ // sudut sendi (derajat); lengan kiri: + = keluar, lengan kanan: - = keluar
rest:{lu:12,lf:-40,ru:-12,rf:40,f:0},explain:{lu:14,lf:-30,ru:-30,rf:105,f:0},
point:{lu:12,lf:-40,ru:-78,rf:6,f:1},finger:{lu:12,lf:-40,ru:-20,rf:165,f:1},
open:{lu:38,lf:68,ru:-38,rf:-68,f:0}};
const MODES={ // steps: [detik, ekspresi, gestur, bicara]
intro:{line:"Selamat malam. Duduklah, dan dengarkan baik-baik. Malam ini aku akan menceritakan sebuah kasus yang hampir tidak pernah terpecahkan.",end:8,steps:[[0,'smile','open',1],[3,'neutral','explain',1],[7,'neutral','rest',0]]},
explain:{line:"Semuanya bermula dari sebuah surat tanpa nama. Tidak ada cap pos, tidak ada tanda tangan, hanya satu kalimat yang aneh.",end:10,steps:[[0,'neutral','explain',1],[3,'thinking','finger',1],[6,'neutral','explain',1],[9,'neutral','rest',0]]},
clue:{line:"Lihat petunjuk ini. Ada lumpur di sepatu korban, padahal hari itu tidak hujan. Itu tidak masuk akal.",end:9,steps:[[0,'thinking','rest',1],[2.5,'suspicious','point',1],[5.5,'suspicious','finger',1],[8,'serious','rest',0]]},
twist:{line:"Tunggu. Ternyata korban tidak pernah meninggalkan rumah. Pelakunya ada di dalam sejak awal!",end:10,steps:[[0,'neutral','rest',1],[3,'surprised','rest',0],[4.5,'surprised','finger',1],[6.5,'serious','point',1],[9,'serious','rest',0]]},
conclusion:{line:"Jadi kesimpulannya jelas. Kasus ini terpecahkan, karena kebenaran selalu meninggalkan jejak.",end:9,steps:[[0,'serious','explain',1],[3.5,'confident','open',1],[7.5,'confident','rest',0]]}};
const VI={M:[12,0],A:[13,14],L:[17,18],E:[17,7],O:[8,13],U:[6,7]},VM={a:'A',e:'E',i:'E',o:'O',u:'U'};
const S={ir:1,...EX.neutral,...GE.rest},T={...S};
let at=0,last=0,speed=1,paused=false,talking=false,tts=false,lastB=0,mt=0,q=[],manual=0,nextB=2,bp=-1,
cur=null,lastMode='',tl=0,si=0,curEx='neutral',curG='rest',curU=null,raf=0;

function mark(){
 $$('[data-e]').forEach(b=>b.classList.toggle('on',b.dataset.e===curEx));
 $$('[data-g]').forEach(b=>b.classList.toggle('on',b.dataset.g===curG));
 $$('[data-m]').forEach(b=>b.classList.toggle('on',!!cur&&b.dataset.m===lastMode));
 $('#tk').classList.toggle('on',talking);$('#stage').classList.toggle('paused',paused);}
function setExpr(n){curEx=n;Object.assign(T,{ir:1},EX[n]);mark();}
function setGest(n){curG=n;Object.assign(T,GE[n]);mark();}
function setTalking(b){talking=b;if(!b){T.mw=EX[curEx].mw;T.mo=EX[curEx].mo;}mark();}
function talkTick(dt){
 if(!talking)return;mt-=dt;if(mt>0)return;let k;
 if(tts&&performance.now()-lastB<500){k=q.length?q.shift():'M';mt=.09+Math.random()*.05;}
 else{k='AEOALUME'[Math.random()*8|0];mt=.07+Math.random()*.12;}
 T.mw=VI[k][0];T.mo=VI[k][1];}

function stopSpeech(){curU=null;tts=false;manual=0;q=[];if('speechSynthesis' in window)speechSynthesis.cancel();setTalking(false);}
function speak(txt){
 stopSpeech();$('#sub').textContent=txt;
 if(!('speechSynthesis' in window)){manual=Math.max(1.5,txt.length*.065);setTalking(true);return;}
 const u=new SpeechSynthesisUtterance(txt);curU=u;u.lang='id-ID';u.rate=Math.min(speed,1.6);
 u.onstart=()=>{if(curU===u){tts=true;setTalking(true);}};
 u.onend=u.onerror=()=>{if(curU===u){tts=false;setTalking(false);}};
 u.onboundary=e=>{lastB=performance.now();const w=(txt.slice(e.charIndex).match(/^\S+/)||[''])[0];
  q=(w.match(/[aeiou]/gi)||[]).slice(0,4).map(v=>VM[v.toLowerCase()]);};
 speechSynthesis.speak(u);}

function play(n){
 stopSpeech();cur=MODES[n];lastMode=n;tl=0;si=0;paused=false;$('#sub').textContent=cur.line;
 if($('#voice').checked)speak(cur.line);mark();}
const ACT={
 play(){if(cur&&paused)ACT.resume();else play(lastMode||'intro');},
 pause(){if(!cur&&!talking)return;paused=true;if(tts)speechSynthesis.pause();mark();},
 resume(){paused=false;if('speechSynthesis' in window)speechSynthesis.resume();mark();},
 restart(){play(lastMode||'intro');},
 reset(){stopSpeech();cur=null;lastMode='';paused=false;$('#sub').textContent='';setExpr('neutral');setGest('rest');},
 talk(){if(talking)stopSpeech();else setTalking(true);},
 speak(){speak($('#txt').value.trim()||'...');},
 stop(){stopSpeech();}};

function computePose(bl){ // fungsi murni: state -> transform tiap layer (tanpa menyentuh DOM), siap dipakai timeline
 const s=Math.sin,a=at,f=v=>v.toFixed(2),w=s(a*1.3)*1.5,P={};
 const hr=S.hr+s(a*.7)*1.2+(talking?s(a*5.3)*1.4:0);
 P.body=`translate(0 ${f(s(a*1.7)*2.2)}) rotate(${f(S.ln+s(a*.5)*.8)} 0 200)`;
 P.head=`translate(0 ${f(s(a*1.7+.6)*1.1)}) rotate(${f(hr)})`;
 P.capG=`rotate(${f(-3-hr*.08+s(a*.9)*.5)} 0 -100)`;
 P.hairF=`rotate(${f(-S.hr*.2+s(a*1.1)*.8)} 0 -100)`;
 P.hairBack=`rotate(${f(s(a*.8+1)*.8)} 0 -90)`;
 P.armL=`translate(-74 40) rotate(${f(S.lu+w)})`;P.forL=`translate(0 80) rotate(${f(S.lf)})`;
 P.armR=`translate(74 40) rotate(${f(S.ru-w)})`;P.forR=`translate(0 80) rotate(${f(S.rf)})`;
 const o=Math.max(.05,S.eo*bl),ly=12-21*o,ir=`translate(${f(S.lx+s(a*.9)*.8)} ${f(S.ly)}) scale(${f(S.ir)})`;
 P.lidL=`translate(0 ${f(ly)}) rotate(${f(S.ba*.7)})`;P.lidR=`translate(0 ${f(ly)}) rotate(${f(-S.ba*.7)})`;
 const eyeOpen=Math.max(.08,Math.min(1.25,S.eo))*bl;
 P.eyeOpenL=`scale(1 ${f(eyeOpen)})`;P.eyeOpenR=`scale(1 ${f(eyeOpen)})`;
 P.irisL=ir;P.irisR=ir;
 P.browL=`translate(-20 ${f(-74+S.by)}) rotate(${f(S.ba)})`;P.browR=`translate(20 ${f(-74+S.by+S.br)}) rotate(${f(-S.ba)})`;
 const mw=S.mw,mo=S.mo,mc=S.mc;
 return{t:P,fing:Math.max(0,Math.min(1,S.f)),blink:bl,mouth:`M${f(-mw)} 0Q0 ${f(mc)} ${f(mw)} 0Q0 ${f(mo*1.7+mc)} ${f(-mw)} 0Z`};}
function render(p){
 for(const id in p.t)g(id).setAttribute('transform',p.t[id]);
 g('mouth').setAttribute('d',p.mouth);g('fing').setAttribute('opacity',p.fing);
 const smiling=curEx==='smile',blinkClosed=p.blink<.16;
 ['L','R'].forEach(side=>{
  const open=g('eyeOpen'+side),lid=g('lid'+side),smileEye=g('smileEye'+side);
  open.setAttribute('opacity',smiling?0:1);
  lid.setAttribute('opacity',!smiling&&blinkClosed?1:0);
  smileEye.setAttribute('opacity',smiling||blinkClosed?1:0);
 });
}
function draw(bl){render(computePose(bl));}

function frame(now){
 raf=requestAnimationFrame(frame);
 const raw=Math.min(.05,(now-last)/1000);last=now;
 const dt=paused?0:raw*speed;at+=dt;
 if(cur&&dt>0){tl+=dt;
  while(cur&&si<cur.steps.length&&tl>=cur.steps[si][0]){const[,e,gs,t]=cur.steps[si++];setExpr(e);setGest(gs);if(!tts)setTalking(!!t);}
  if(cur&&tl>=cur.end){cur=null;setExpr('neutral');setGest('rest');if(!tts)setTalking(false);mark();}}
 if(manual>0){manual-=dt;if(manual<=0){manual=0;setTalking(false);}}
 talkTick(dt);
 if(bp<0&&at>nextB)bp=0;
 let bl=1;if(bp>=0){bp+=dt/.17;bl=1-.92*Math.sin(Math.PI*Math.min(bp,1));if(bp>=1){bp=-1;nextB=at+1.8+Math.random()*3.6;}}
 const k=1-Math.exp(-9*dt);for(const p in T)S[p]=lerp(S[p],T[p],k);
 draw(bl);}

(function books(){const C=['#2a3f7a','#7a2a30','#3a4f8a','#6a4a30','#24346a','#8a3a3a','#4a5a8a'];
 let h='<rect x="0" y="12" width="128" height="322" fill="#1b1424" stroke="#000" stroke-width="4"/>';
 [95,170,245,320].forEach((yb,j)=>{let x=6,i=0;
  while(x<112){const bw=9+(i*7+j*3)%8,bh=38+(i*13+j*17)%27;h+=`<rect x="${x}" y="${yb-bh}" width="${bw}" height="${bh}" fill="${C[(i+j)%7]}" stroke="#000" stroke-width="2"/>`;x+=bw+1;i++;}
  h+=`<rect y="${yb}" width="128" height="8" fill="#3a281d" stroke="#000" stroke-width="3"/>`;});
 g('books').innerHTML=h;})();

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.e)setExpr(d.e);else if(d.g)setGest(d.g);else if(d.m)play(d.m);else if(d.a)ACT[d.a]();});
$('#spd').addEventListener('input',e=>{speed=+e.target.value;});
$('#zoom').addEventListener('input',e=>{g('cam').setAttribute('transform',`translate(400 260) scale(${e.target.value}) translate(-400 -260)`);});
setExpr('neutral');setGest('rest');draw(1);mark();
if(!raf)raf=requestAnimationFrame(frame);

window.rig={S,T,EX,GE,computePose,render,setExpr,setGest}; // API untuk milestone berikutnya
