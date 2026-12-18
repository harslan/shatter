'use strict';
const stage=$('stage'),context=stage.getContext('2d',{alpha:false}),touch=matchMedia('(pointer:coarse)').matches;
let mode='ready',events=[],initial,cur,day,seed,started,pausedAt,frameW,frameH,nowAt=0,activeBest=0,unpress,recording,playIndex=0,playStart,filmIn=0,filmOut=0,filmView,lastFlash=0,oldInstruction='';
const stored=key=>{try{return +localStorage.getItem(key)||0}catch{return 0}};
function resize(){
 frameW=innerWidth;frameH=innerHeight;let d=min(2,devicePixelRatio||1,2300/max(frameW,frameH));stage.width=frameW*d;stage.height=frameH*d;context.setTransform(d,0,0,d,0,0)
}
function show(id,yes){$(id).hidden=!yes}
const delta=(a,b)=>Math.atan2(sin(a-b),cos(a-b));
const multi=c=>1+min(4,floor(c/4));
const limit=l=>min(6,4+floor(l/3));
const angleAt=(e,t)=>e.start+max(0,t-e.go)*e.rate;
function initialState(){
 day=new Date().toISOString().slice(0,10);seed=+day.replaceAll('-','');
 activeBest=stored('shatter-'+day);$('best').textContent=activeBest.toLocaleString('en-US');
 const a=-.88;
 initial=cur={at:-2000,start:a,target:a,width:.545,go:0,level:0,id:0,combo:0,score:0,damage:0,hits:0,kind:0,rate:0,smash:false};
 events=[];nowAt=0;mode='ready';page('game');caption()
}
function page(p){
 show('head',p==='game');show('action',p==='game');show('screen',p==='help'||p==='report');show('help',p==='help');show('report',p==='report');show('replayBar',p==='replay'||p==='film');
 $('menuIcon').setAttribute('d',mode==='ready'?'M8 9a4 4 0 1 1 6 3.5q-2 1-2 3M12 19v.1':'M8 5V19M16 5V19');
 $('menu').title=$('menu').ariaLabel=mode==='ready'?'How to play':'Pause';
 if(document.activeElement?.blur)document.activeElement.blur()
}
function caption(){
 let str=mode==='ready'?'Hit the <b>red zone</b> as the needle passes.':cur.hits<3?'Strike when the needle reaches the color.':String(cur.level+1).padStart(2,'0')+'  /  '+gems[cur.id][0]+'   ·   '+cur.damage+' / '+limit(cur.level);
 if(str!==oldInstruction){$('instruction').innerHTML=str;oldInstruction=str}
 document.documentElement.style.setProperty('--red',gems[cur.id][1])
}
function strike(){
 if(mode!=='ready'&&mode!=='live')return;
 let opening=mode==='ready',now=performance.now();
 if(opening){if(day!==new Date().toISOString().slice(0,10))initialState();audioStart();mode='live';page('game');started=now}
 let t=now-started;
 if(t>=30000){end();return}
 if(t<cur.go||t-cur.at<110)return;
 if(!opening&&ac&&ac.state==='suspended')audioStart();
 let a=angleAt(cur,t),distance=abs(delta(a,cur.target));
 let kind=distance<=cur.width*.315?2:distance<cur.width+.029?1:0;
 const hits=cur.hits+(kind?1:0),combo=kind?cur.combo+1:0;
 let damage=cur.damage+(kind?1:0),smash=damage===limit(cur.level);
 if(smash)damage=0;
 const level=cur.level+(smash?1:0),id=level%gems.length;
 const rnd=randomize((seed^0x59db2)+hits*77839);
 const gain=kind?((kind===2?100:55)*multi(combo)+(smash?300:0)):0;
 let start=a;
 let target=cur.target;
 if(kind)target=cur.target+1.9+rnd()*2.8;
 const width=max(.28,.572-.0073*hits),rate=min(.00685,.00355+hits*.000086);
 let go=t+(smash?285:kind?54:310);
 cur={at:t,angle:a,kind,old:cur.id,id,level,smash,hits,score:cur.score+gain,damage,combo,gain,start,target,width,rate,go};
 events.push(cur);impact(cur);caption();$('strike').classList.add('pressed');clearTimeout(unpress);unpress=setTimeout(()=>$('strike').classList.remove('pressed'),93);
 if(smash)$('status').textContent=gems[id][0]+'. Score '+cur.score;
 if(kind&&touch&&navigator.vibrate)navigator.vibrate(smash?[19,16,23]:kind===2?14:7);
}
let pausedFrom,finishedAt=0;
function help(){
 if(!['live','ready'].includes(mode))return;pausedFrom=mode;pausedAt=performance.now();mode='help';page('help');
 $('resume').textContent=pausedFrom==='ready'?'GOT IT':'RESUME';$('helpTitle').textContent=pausedFrom==='ready'?'HOW TO PLAY':'PAUSED';show('restart',pausedFrom==='live')
}
function resume(){if(mode!=='help')return;mode=pausedFrom;if(mode==='live'){started+=performance.now()-pausedAt;audioStart()}page('game')}
function end(){
 if(mode!=='live')return;finishedAt=performance.now();mode='over';page('report');soundEnd();
 const record=cur.score>activeBest;
 if(record){activeBest=cur.score;try{localStorage.setItem('shatter-'+day,activeBest)}catch{}}
 $('best').textContent=activeBest.toLocaleString('en-US');$('final').textContent=cur.score.toLocaleString('en-US');
 $('outcome').textContent=record?'NEW DAILY BEST':'TIME’S UP';
 const left=limit(cur.level)-cur.damage;
 const nextGem=['heart','star','bolt','butterfly','prism','flame','moon'][cur.id];
 $('endline').textContent=(cur.level?cur.level+' shattered. ':'')+(left===1?'Just one hit':left+' hits')+' short of the '+nextGem+'.';
 const stats=[[events.filter(e=>e.kind===2).length,'Perfect'],[Math.round(cur.hits/events.length*100)+'%','Accuracy'],[Math.max(...events.map(e=>e.combo)),'Streak']];
 $('stats').innerHTML=stats.map(([v,l])=>'<div><strong>'+v+'</strong><span>'+l+'</span></div>').join('');
 show('notice',false);show('copyText',false);show('movie',!!((window.VideoEncoder&&window.AudioEncoder&&window.OfflineAudioContext)||(window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream)));
 $('status').textContent='Time. '+cur.score+' points.'
}
function resultText(){
 let shapes=Array.from({length:cur.level},(_,i)=>['❤️','⭐','⚡','🦋','💎','🔥','🌙'][i%7]).join('');
 return 'SHATTER  ·  '+day+'\n'+(shapes?shapes+'\n':'')+cur.score.toLocaleString('en-US')+' points · '+cur.level+' shattered · '+events.filter(e=>e.kind===2).length+' perfect\nOne button. 30 seconds. Can you beat me?'
}
function notice(t){$('notice').textContent=t;show('notice',true)}
$('copy').onclick=async()=>{
 let s=resultText();try{await navigator.clipboard.writeText(s);notice('Score copied.')}catch{$('copyText').value=s;show('copyText',true);$('copyText').select();notice('Select and copy your score.')}
};
function play(film=false){
 audioStart();playStart=performance.now();mode=film?'film':'replay';page(mode);
 
 filmIn=film?startPoint():0;filmOut=film?filmIn+6700:30000;playIndex=events.findIndex(e=>e.at>=filmIn);if(playIndex<0)playIndex=events.length;
 $('closePlay').textContent=film?'Cancel export':'Back to results';show('notice',false)
}
function backToScore(abort=true){
 exportJob++;
 if(recording){let rec=recording;recording=null;rec.canceled=abort;
 if(rec.state!=='inactive')rec.stop()}
 mode='over';page('report')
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
function frame(now){
 if(mode==="encode"){requestAnimationFrame(frame);return}
 let at=-1,e=cur,clock=now*.001,film=mode==='film';
 if(mode==='live'||mode==='help'&&pausedFrom==='live'){
  at=max(0,(mode==='live'?now:pausedAt)-started);
  if(at>=30000)end();clock=at*.001;
 }else if(mode==='replay'||film){
  at=filmIn+max(0,now-playStart);clock=at*.001;
  while(playIndex<events.length&&events[playIndex].at<=at){impact(events[playIndex++])}
  e=events[playIndex-1]||initial;
  $('playInfo').textContent=film?'SAVING  '+floor(100*clamp((at-filmIn)/6700))+'%':'REPLAY  /  '+(at/1000).toFixed(1)+' s';
  if(film){
   makeMovieFrame(filmView,0,at-filmIn,at,e,events,cur.score,cur.level);
  }
  if(at>=filmOut){backToScore(false)}
 }else if(mode==='over'){at=30000;clock=30}
 if(!film&&(mode!=='over'||now-lastFlash>200)){render(context,frameW,frameH,clock,e,events,at);lastFlash=now}
 requestAnimationFrame(frame)
}
function pointer(e){if(e.button!==0)return;e.preventDefault();strike()}
stage.addEventListener('pointerdown',pointer);$('strike').addEventListener('pointerdown',pointer);$('strike').onclick=e=>{if(e.detail===0)strike()};
$('menu').onclick=help;$('resume').onclick=resume;$('restart').onclick=initialState;$('again').onclick=initialState;$('watch').onclick=()=>play();$('movie').onclick=clip;$('closePlay').onclick=()=>backToScore();
$('sound').onclick=()=>{
 muted=!muted;audioStart();if(speaker)speaker.gain.value=muted?0:1;
 $('sound').title=$('sound').ariaLabel=muted?'Enable sound':'Mute sound';$('waves').setAttribute('d',muted?'M16 9L22 15M22 9L16 15':'M16 8Q20 12 16 16M19 5Q26 12 19 19');$('sound').blur();if(!muted)source(660,660,.26,.18)
};
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.repeat||e.target.tagName==='TEXTAREA')return;
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(mode==='over'&&performance.now()-finishedAt>800){initialState();strike()}else if(mode==='help')resume();else strike()}
 if(e.key==='Escape'||e.key==='p'){if(mode==='help')resume();else if(['film','replay','encode'].includes(mode))backToScore();else if(mode==='live')help()}
 if(e.key==='Enter'&&mode==='over'&&e.target.tagName!=='BUTTON')initialState()
});
window.addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='live')help();else if(mode==='film'||mode==='replay'||mode==='encode')backToScore()}});
resize();initialState();for(let f of ['Race','Grotesk','DM'])document.fonts.load('40px '+f);requestAnimationFrame(frame)
