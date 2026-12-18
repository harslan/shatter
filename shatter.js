'use strict';
const stage=$('stage'),context=stage.getContext('2d',{alpha:false}),touch=matchMedia('(pointer:coarse)').matches;
let frameW,frameH,mode='ready',duel=false,player=[],initial,cur,events,started,pausedAt,pausedFrom,finishedAt=0,activeBest=0,race=null,recording,playIndex,playStart,filmIn,filmOut,filmView,latestFrame=-100,rematch=false;
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
function show(id,yes){$(id).hidden=!yes}
const today=()=>new Date().toISOString().slice(0,10);
const format=s=>s.toLocaleString('en-US');
const shareKey=()=> 'glass-v2-'+day;
function page(p){
 show('head',p==='game'&&!duel);show('controls',p==='game'&&mode!=='count');
 show('pause',duel&&mode==='live');show('screen',p==='help'||p==='report');show('help',p==='help');show('report',p==='report');show('replayBar',p==='replay'||p==='film');
 $('menuIcon').setAttribute('d',mode==='ready'?'M8 9a4 4 0 1 1 6 3.5q-2 1-2 3M12 19v.1':'M8 5V19M16 5V19');
 $('menu').title=$('menu').ariaLabel=mode==='ready'?'How to play':'Pause';
 show('duel',mode==='ready'&&!sprint);
 if(document.activeElement?.blur)document.activeElement.blur()
}
function setup(vs=false){
 duel=vs;
 let parts=location.hash.slice(1).split('.');
 day=today();ghost=null;sprint=!duel&&parts[0]==='crown';
 if(sprint){day='2026-12-17';compose(20261217);ghost=demoRun()}
 if(!duel&&parts[0]==='race'&&/^20\d\d-\d\d-\d\d$/.test(parts[1])){
  day=parts[1];compose(+day.replaceAll('-',''));ghost=unpack(parts[2]);if(!ghost)day=today()
 }
 compose(+day.replaceAll('-',''));
 initial=readyState();player=[{e:initial,list:[]},{e:initial,list:[]}];$('status').textContent='';cur=initial;events=player[0].list;
 let best=unpack(get(shareKey()));race=ghost||best;activeBest=best?.at(-1).score||0;
 $('best').textContent=sprint?'8.78s':format(activeBest);$('record').title=sprint?'Time to beat':'Personal best';$('record').querySelector('div').firstChild.nodeValue=sprint?'DEMO':'BEST';mode='ready';page('game');resize();
 if(duel)help()
}
function sides(){
 return duel&&frameH>frameW
}
function viewport(i){
 if(!duel)return {w:frameW,h:frameH,x:0,y:0,flip:false};
 if(sides())return {w:frameW,h:frameH/2,x:0,y:i?0:frameH/2,flip:!!i};
 return {w:frameW/2,h:frameH,x:i?frameW/2:0,y:0,flip:false}
}
function resize(){
 frameW=innerWidth;frameH=innerHeight;let d=min(2,devicePixelRatio||1,2300/max(frameW,frameH));
 stage.width=frameW*d;stage.height=frameH*d;context.setTransform(d,0,0,d,0,0);
 $('controls').replaceChildren();
 for(let i=0;i<1+duel;i++){
  let {x,y,w,h,flip}=viewport(i),{span,gap,bw,bh,cy,start}=pads(w,h,duel);
  for(let k=0;k<4;k++){
   let b=document.createElement('button');b.className='pad';
   b.ariaLabel=(duel?'P'+(i+1)+' ':'')+['Left','Up','Down','Right'][k];
   let left=x+start+(flip?3-k:k)*(bw+gap)-gap/2,top=y+(flip?h-cy:cy)-bh*.652;
   Object.assign(b.style,{left:left+'px',top:top+'px',width:bw+gap+'px',height:bh*1.31+'px'});
   b.addEventListener('pointerdown',ev=>{if(ev.button!==0)return;ev.preventDefault();hit(k,i)});
   b.onclick=ev=>{if(!ev.detail)hit(k,i)};$('controls').appendChild(b)
  }
 }
}
function hit(key,i){
 if(mode!=='ready'&&mode!=='live'||i&&!duel)return;
 let now=performance.now();
 if(mode==='ready'){
  if(duel)return;
  if(!ghost&&day!==today())setup();
  if(key!==chart[0].key){player[0].e={...initial,at:-1,key};$('controls').classList.add('nudge');$('status').textContent='Start with the left arrow';audioStart();source(160,50,.15,.31);setTimeout(()=>{$('controls').classList.remove('nudge');if(mode==='ready')player[0].e=initial},250);return}
  audioStart();started=now;mode='live';page('game')
 }
 let t=now-started;if(t>=30000){end();return}
 let a=player[i];
 if(a.list.length>=700)return;
 if(ac&&ac.state==='suspended')audioStart();
 let e=a.e=input(a.e,key,t);a.list.push(e);if(!i)cur=e;
 impact(e,duel?(i?.72:-.72):0);if(e.smash)$('status').textContent=gems[e.id][0]+'. Score '+e.score;
 if(sprint&&e.level>=8){mode='finish';show('head',false);show('controls',false)}
 if(!duel&&touch&&navigator.vibrate&&e.smash)navigator.vibrate(17)
}
function help(){
 if(!['live','ready'].includes(mode))return;pausedFrom=mode;pausedAt=performance.now();mode='help';page('help');
 const ready=pausedFrom==='ready';
 $('resume').textContent=ready?(duel?'START DUEL':'GOT IT'):'RESUME';
 $('helpTitle').textContent=ready?(duel?'DUEL':'HOW TO PLAY'):'PAUSED';
 $('guide').textContent=duel?(touch?'Lay the phone flat in portrait. Sit at opposite ends. Each player taps the matching key on their side.':'Player 1 uses D F J K. Player 2 uses the arrow keys. Press the direction at the front of your own row.'):'Match the first arrow using the pads below it, your arrow keys or D F J K. The next one moves into place immediately.';
 $('explain').textContent=duel?'Same pattern, same 30 seconds. Each clean gem adds 350. A miss costs 75 points and resets your streak. Highest score wins.':'Break a gem without a miss for 350 bonus points. The eighth gem is the crown. Every 8 hits in a row raise your multiplier, up to ×5. A miss costs 75 and resets your streak.';
 $('tip').textContent=duel?'Ready after the countdown.':ghost?'You’re racing a saved run. Your live lead or gap appears below your score.':'30 seconds. New pattern at midnight UTC. Replay to race today’s best on this device.';
 if(sprint)$('tip').textContent='Break the crown in 41 correct hits without a miss. Beat the scripted demo time of 8.78s. You have 30s to finish.';
 show('restart',!ready);show('solo',duel||!!ghost);show('crown',!duel&&ready&&!sprint);$('solo').textContent=duel?'Back to solo':'Exit challenge';show('classic',!duel&&ready&&location.protocol!=='file:')
}
function count(){
 mode='count';page('game');started=performance.now()+3000;audioStart();lastTick=4
}
function resume(){if(mode!=='help')return;mode=pausedFrom;
 if(mode==='live'){started+=performance.now()-pausedAt;audioStart()}else if(duel){count();return}page('game')
}
function end(){
 if(!['live','finish'].includes(mode))return;finishedAt=performance.now();mode='over';page('report');soundEnd();
 let tie=false;
 if(duel){
  let [a,b]=player;tie=a.e.score===b.e.score;
  let victor=b.e.score>a.e.score||tie&&b.e.hits>a.e.hits?b:a;cur=victor.e;events=victor.list;
  $('outcome').textContent=tie?'DRAW':(victor===a?'PLAYER 1':'PLAYER 2')+' WINS';
  $('endline').textContent='P1   '+format(a.e.score)+'    /    P2   '+format(b.e.score);
 }else{
  let record=cur.score>activeBest&&!sprint;
  if(record){activeBest=cur.score;save(shareKey(),encodeRun(events))}
  $('best').textContent=format(activeBest);
  let gap=race?cur.score-race.at(-1).score:0;
  $('outcome').textContent=ghost?(gap>0?'YOU WIN':gap===0?'DRAW':'RIVAL WINS'):cur.level>=8&&cur.mistakes===0?'FLAWLESS RUN':record?'NEW DAILY BEST':'TIME’S UP';
  let left=limit(cur.level)-cur.damage;
  $('endline').textContent=(race?(gap>0?'+':'')+format(gap)+' vs '+(ghost?'rival':'best')+'  ·  ':'')+(cur.level<8?(stages[8]-cur.hits)+' more hit'+(stages[8]-cur.hits===1?'':'s')+' to break the crown.':left+' more to break the '+gems[cur.id][0].toLowerCase()+'.')
 }
 $('final').textContent=format(cur.score);
 if(sprint){
  const finish=cur.level>=8,gap=Math.round(cur.at)-8780;
  $('outcome').textContent=!finish?'TIME’S UP':cur.mistakes?'CROWN BROKEN':gap<0?'YOU BEAT THE DEMO':gap===0?'DEMO MATCHED':'CROWN BROKEN';
  $('final').textContent=finish?(cur.at/1000).toFixed(3)+'s':cur.hits+' / 41';
  $('endline').textContent=!finish?(41-cur.hits)+' more to break the crown.':cur.mistakes?cur.mistakes+' missed. Try for a clean 41.':gap===0?'A perfect tie.':(abs(gap)/1000).toFixed(3)+'s '+(gap>0?'behind':'ahead of')+' the demo.';
 }
 $('final').style.fontSize=sprint?'clamp(55px, min(20vw,14vh),126px)':'';
 const stats=[[cur.level,'Broken'],[(events.length?Math.round(cur.hits/events.length*100):0)+'%','Accuracy'],[cur.peak,'Best streak']];
 $('stats').innerHTML=stats.map(([v,l])=>'<div><strong>'+v+'</strong><span>'+l+'</span></div>').join('');
 $('again').textContent=duel?'REMATCH':'PLAY AGAIN';$('switch').textContent=duel?'Back to solo':ghost?'Exit challenge':'Play a duel';
 show('notice',false);show('copyText',false);show('movie',!!events.length&&!!cur.hits&&!!((window.VideoEncoder&&window.AudioEncoder&&window.OfflineAudioContext)||(window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream)));
 show('watch',events.length>0);show('copy',events.length>0);
 $('watch').lastChild.textContent=duel?'Top run':'Replay';
 $('status').textContent=$('outcome').textContent+' '+cur.score+' points.'
}
function resultText(){
 if(sprint)return 'SHATTER  /  '+(cur.level>=8?(cur.at/1000).toFixed(3)+'s · '+cur.mistakes+' missed':cur.hits+' of 41 hits')+'\nCan you break the crown in 8.78s?\nhttps://harslan.github.io/shatter/#crown';
 let shapes=Array.from({length:min(10,cur.level)},(_,i)=>['❤️','⭐','⚡','🦋','💎','🔥','🌙','👑','🦊','🐦'][i]).join('');
 let url=(location.protocol==='file:'?'https://harslan.github.io/shatter/':location.origin+location.pathname)+'#race.'+day+'.'+encodeRun(events);
 return 'SHATTER  /  '+day+'\n'+(shapes?shapes+'\n':'')+format(cur.score)+' points · '+cur.level+' broken · '+cur.peak+' in a row\nCan you beat my run in 30 seconds?\n'+url
}
function notice(t){$('notice').textContent=t;show('notice',true)}
$('copy').onclick=async()=>{
 let s=resultText();$('copyText').value=s;show('copyText',true);try{await navigator.clipboard.writeText(s);notice('Challenge link copied.')}catch{$('copyText').value=s;show('copyText',true);$('copyText').select();notice('Select and copy your score.')}
};
function play(film=false){
 audioStart();playStart=performance.now();duelView=duel;duel=false;mode=film?'film':'replay';page(mode);
 
 filmIn=film?startPoint():0;filmOut=film?filmIn+6700:sprint&&cur.level>=8?cur.at+800:30000;playIndex=events.findIndex(e=>e.at>=filmIn);if(playIndex<0)playIndex=events.length;
 $('closePlay').textContent=film?'Cancel export':'Back to results';show('notice',false)
}
function backToScore(abort=true){
 exportJob++;
 if(recording){let rec=recording;recording=null;rec.canceled=abort;
 if(rec.state!=='inactive')rec.stop()}
 if(mode!=='encode')duel=duelView;mode='over';page('report')
}
function liveClip(){
 if(recording)return;
 try{
 audioStart();
 let film=document.createElement('canvas');film.width=720;film.height=1280;filmView=film.getContext('2d',{alpha:false});
 let stream=film.captureStream(30);if(destination){const track=destination.stream.getAudioTracks()[0];if(track)stream.addTrack(track.clone())}
 const mime=['video/mp4;codecs=avc1.42001f,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(f=>MediaRecorder.isTypeSupported(f));
 const rec=new MediaRecorder(stream,{...(mime?{mimeType:mime}:{}),videoBitsPerSecond:5500000});
 const data=[];rec.ondataavailable=e=>{if(e.data.size)data.push(e.data)};
 rec.onstop=()=>{
  stream.getTracks().forEach(track=>track.stop());if(rec.canceled)return;
  if(!data.length){notice('Video unavailable in this browser. Use Replay to watch the round.');return}
  movieLink(new Blob(data,{type:rec.mimeType||mime}),cur.score)
 };
 rec.onerror=()=>{backToScore();notice('Recording failed. Replay is still available.')};
 recording=rec;play(true);rec.start()
 }catch{backToScore();notice('Video export needs a browser with MediaRecorder support.')}
}
let lastTick=4,duelView=false;
function drawSide(i,now){
 let {x,y,w,h,flip}=viewport(i),p=player[i],t=mode==='live'||mode==='finish'?max(0,now-started):mode==='over'?30000:mode==='help'&&pausedFrom==='live'?max(0,pausedAt-started):-1;
 let ctx=context;ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();if(flip){ctx.translate(w,h);ctx.rotate(PI)}
 render(ctx,w,h,(t<0?now:t)*.001,p.e,p.list,t,false,duel?i+1:0,touch||i?null:letters,race);
 if(mode==='count'){
  let v=Math.ceil((started-now)/1000);
  if(lastTick!==v){lastTick=v;source(330,330,.27,.28)}
  ctx.fillStyle='#090711aa';ctx.fillRect(0,0,w,h);textAt(String(v),w/2,h*.414,min(w*.39,h*.35),'Race',white);
  textAt(touch?'P'+(i+1):i?'P2   /   ARROW KEYS':'P1   /   D F J K',w*.5,h*.675,min(w*.058,h*.06),'DM',i?ink[1]:ink[0])
 }
 ctx.restore()
}
function frame(now){
 requestAnimationFrame(frame);
 if(mode==='encode')return;
 if(mode==='count'&&now>=started){mode='live';page('game');source(880,880,.33,.26)}
 if(mode==='live'&&now-started>=30000||mode==='finish'&&now-started>=cur.at+670)end();
 if(mode==='replay'||mode==='film'){
  let film=mode==='film',at=filmIn+max(0,now-playStart);
  while(playIndex<events.length&&events[playIndex].at<=at)impact(events[playIndex++]);
  let e=events[playIndex-1]||initial;
  $('playInfo').textContent=film?'SAVING  '+floor(100*clamp((at-filmIn)/6700))+'%':'REPLAY  /  '+(at/1000).toFixed(1)+' s';
  if(film)makeMovieFrame(filmView,0,at-filmIn,at,e,events,cur.score,cur.level);
  render(context,frameW,frameH,at*.001,e,events,at);
  if(at>=filmOut)backToScore(false);return
 }
 if(['over','help','ready'].includes(mode)&&now-latestFrame<(mode==='ready'?30:180))return;
 latestFrame=now;drawSide(0,now);
 if(duel){
  drawSide(1,now);if(sides())line(0,frameH/2,frameW,frameH/2,'#fff5',2);else line(frameW/2,0,frameW/2,frameH,'#fff5',2)
 }
}
function again(){let vs=duel;setup(vs);if(vs)count()}
function solo(){if(location.hash)try{history.replaceState(null,'',location.pathname+location.search)}catch{}setup()}
$('crown').onclick=()=>{location.hash='crown'};$('duel').onclick=()=>setup(true);$('switch').onclick=()=>duel||ghost?solo():setup(true);$('solo').onclick=solo;$('pause').onclick=help;
$('menu').onclick=help;$('resume').onclick=resume;$('restart').onclick=again;$('again').onclick=again;$('watch').onclick=()=>play();$('movie').onclick=clip;$('closePlay').onclick=()=>backToScore();
$('sound').onclick=()=>{
 muted=!muted;audioStart();if(speaker)speaker.gain.value=muted?0:1;
 $('sound').title=$('sound').ariaLabel=muted?'Enable sound':'Mute sound';$('waves').setAttribute('d',muted?'M16 9L22 15M22 9L16 15':'M16 8Q20 12 16 16M19 5Q26 12 19 19');$('sound').blur();if(!muted)source(660,660,.26,.18)
};
document.addEventListener('keydown',ev=>{
 if(ev.metaKey||ev.ctrlKey||ev.altKey||ev.repeat||ev.target.tagName==='TEXTAREA')return;
 if(ev.key==='Escape'||ev.key==='p'){if(mode==='help'){if(duel&&pausedFrom==='ready')solo();else resume()}else if(['film','replay','encode'].includes(mode))backToScore();else if(mode==='live')help();return}
 if((ev.code==='Space'||ev.key==='Enter')&&ev.target.tagName!=='BUTTON'){
  ev.preventDefault();if(mode==='over'&&performance.now()-finishedAt>450)again();else if(mode==='help')resume();return
 }
 let k=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].indexOf(ev.key),i=k>=0&&duel?1:0;
 if(k<0)k=letters.indexOf(ev.code.slice(3));if(k<0)k=letters.indexOf(ev.key.toUpperCase());
 if(k>=0){ev.preventDefault();hit(k,i)}
});
window.addEventListener('resize',resize);window.addEventListener('hashchange',()=>{if(['film','replay','encode'].includes(mode))backToScore();setup()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='live')help();else if(mode==='count')setup(true);else if(mode==='film'||mode==='replay'||mode==='encode')backToScore()}});
setup();for(let f of ['Race','Grotesk','DM'])document.fonts.load('40px '+f);requestAnimationFrame(frame)
