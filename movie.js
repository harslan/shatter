// Encode a replay at fixed timestamps so that a slow device never skips a strike.
function webm(packets,w,h,seconds,rate){
 const join=(...arr)=>{let a=new Uint8Array(arr.reduce((n,b)=>n+b.length,0)),i=0;for(let b of arr){a.set(b,i);i+=b.length}return a};
 function uint(n,sz=1){while(n>=256**sz)sz++;let b=new Uint8Array(sz);for(let i=sz-1;i>=0;i--){b[i]=n%256;n=floor(n/256)}return b}
 function fl(x){let a=new Uint8Array(8);new DataView(a.buffer).setFloat64(0,x);return a}
 const txt=str=>new TextEncoder().encode(str);
 function tag(id,...body){
  if(typeof body[0]==='number')body=[uint(body[0])];if(typeof body[0]==='string')body=[txt(body[0])];
  let n=body.reduce((sum,chunk)=>sum+chunk.length,0),k=1;while(n>=128**k-1)k++;
  return join(uint(id),uint(n+128**k,k),...body)
 }
 const head=tag(0x1a45dfa3,tag(0x4286,1),tag(0x42f7,1),tag(0x42f2,4),tag(0x42f3,8),tag(0x4282,'webm'),tag(0x4287,4),tag(0x4285,2));
 const details=tag(0x1549a966,tag(0x2ad7b1,1000000),tag(0x4d80,'Shatter'),tag(0x5741,'Shatter'),tag(0x4489,fl(seconds*1000)));
 const vt=tag(0xae,tag(0xd7,1),tag(0x73c5,1),tag(0x83,1),tag(0x86,'V_VP8'),tag(0x23e383,Math.round(1e9/rate)),tag(0xe0,tag(0xb0,w),tag(0xba,h)));
 const opus=join(txt('OpusHead'),Uint8Array.of(1,2,56,1,128,187,0,0,0,0,0));
 const au=tag(0xae,tag(0xd7,2),tag(0x73c5,2),tag(0x83,2),tag(0x86,'A_OPUS'),tag(0x63a2,opus),tag(0x56aa,6500000),tag(0x56bb,80000000),tag(0xe1,tag(0xb5,fl(48000)),tag(0x9f,2)));
 const tracks=tag(0x1654ae6b,vt,au);
 const blocks=packets.sort((a,b)=>a.t-b.t).map(p=>tag(0xa3,uint(128+p.track),uint(max(0,Math.round(p.t/1000)),2),uint(p.key?128:0),p.data));
 return new Blob([head,tag(0x18538067,details,tracks,tag(0x1f43b675,tag(0xe7,0),...blocks))],{type:'video/webm'})
}
let exportJob=0;
function makeMovieFrame(ctx,i,ms,ts,event,list,score,level){
 render(ctx,720,1280,ts*.001,event,list,ts,true);
 if(ms>5770){c.save();c.globalAlpha=clamp((ms-5770)/190);c.fillStyle="#090915";c.fillRect(0,0,720,1280);textAt('SHATTER',360,334,92,'Race',"#ff4376");textAt(sprint&&level>=8?(list.at(-1).at/1000).toFixed(3)+'s':score.toLocaleString('en-US'),360,582,sprint?142:196,'Race',white);textAt(sprint?'CROWN SPRINT':level+' BROKEN   /   30 SEC',360,739,32,'DM',white);textAt('YOUR TURN.',360,950,95,'Race',white);c.restore()}
}
function movieLink(file,score){
 const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download='Shatter-'+score+(file.type.includes('mp4')?'.mp4':'.webm');a.textContent='Download highlight';a.style.color='#ffb9d9';
 notice('Clip ready. ');$('notice').appendChild(a);a.click();setTimeout(()=>URL.revokeObjectURL(url),600000)
}
function startPoint(){
 let smashes=events.filter(e=>e.smash);
 if(!smashes.length)return clamp(events.filter(e=>e.kind).at(-1).at-2800,0,24200);
 let high=-1,base=0;
 for(const e of smashes){
  const t=clamp(e.at-375,0,24200);
  const q=events.filter(a=>a.at>=t&&a.at<t+5580).reduce((n,a)=>n+(a.smash?19:0)+a.kind+(a.kind?1:-1),0)+(e.at-t<500?12:0);
  if(q>high){base=t;high=q}
 }
 return base
}
async function clip(){
 if(mode!=='over')return;
 if(!window.VideoEncoder||!window.AudioEncoder||!window.OfflineAudioContext)return liveClip();
 const job=++exportJob,abort=()=>job!==exportJob;
 let ve,ae;
 try{
  const config={codec:'vp8',width:720,height:1280,framerate:30,bitrate:4500000,latencyMode:'realtime',hardwareAcceleration:'prefer-software'};
  const soundConfig={codec:'opus',sampleRate:48000,numberOfChannels:2,bitrate:128000};
  if(!(await VideoEncoder.isConfigSupported(config)).supported||!(await AudioEncoder.isConfigSupported(soundConfig)).supported)return liveClip();
  if(abort()||mode!=='over')return;
  const list=events.slice(),score=cur.score,level=cur.level,base=startPoint();
  mode='encode';page('film');$('closePlay').textContent='Cancel export';$('playInfo').textContent='PREPARING HIGHLIGHT';
  const packets=[],record=track=>chunk=>{let data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);packets.push({data,key:chunk.type==='key',t:chunk.timestamp,track})};
  let error=null;
  ve=new VideoEncoder({output:record(1),error:err=>error=err});ve.configure(config);
  ae=new AudioEncoder({output:record(2),error:err=>error=err});ae.configure(soundConfig);
  let off=new OfflineAudioContext(2,48000*6.7,48000);
  const prev=[ac,master,noise,trail,muted];
  try{
    ac=off;master=ac.createGain();master.gain.value=.58;const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;comp.attack.value=.002;comp.release.value=.125;master.connect(comp);comp.connect(ac.destination);trail=null;muted=false;
    if(!noise){noise=ac.createBuffer(1,48000,48000);let data=noise.getChannelData(0),r=randomize(783);for(let i=0;i<data.length;i++)data[i]=r()*2-1}
    for(const e of list){if(e.at<base||e.at>base+5750)continue;offset=(e.at-base)/1000;impact(e)}
    offset=5.84;soundEnd()
  }finally{offset=0;[ac,master,noise,trail,muted]=prev}
  const samples=await off.startRendering();if(abort())return;
  for(let i=0;i<samples.length;i+=960){const n=min(960,samples.length-i),data=new Float32Array(n*2);for(let j=0;j<2;j++)data.set(samples.getChannelData(j).subarray(i,i+n),j*n);
    const block=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(i/48000*1e6),data});ae.encode(block);block.close()
  }
  await ae.flush();
  const canvas=document.createElement('canvas');canvas.width=720;canvas.height=1280;
  const view=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  let k=0;
  for(let i=0;i<201;i++){
   if(abort())return;if(error)throw error;
   let ms=i*1000/30,ts=base+ms;
   while(k<list.length&&list[k].at<=ts)k++;
   makeMovieFrame(view,i,ms,ts,list[k-1]||initial,list,score,level);
   let frame=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/30),duration:33333});ve.encode(frame,{keyFrame:i%60===0});frame.close();
   if(i%5===0||ve.encodeQueueSize>6){
    $('playInfo').textContent='SAVING  '+floor(i/2)+'%';
    const hh=frameH*.79,ww=hh*9/16;
    context.fillStyle=paper;context.fillRect(0,0,frameW,frameH);context.drawImage(canvas,(frameW-ww)/2,0,ww,hh);
    if(ve.encodeQueueSize>6)await ve.flush();await new Promise(r=>setTimeout(r,0))
   }
  }
  await ve.flush();if(error)throw error;if(abort())return;
  if(packets.filter(p=>p.track===1).length!==201)throw Error('Frame count');
  const file=webm(packets,720,1280,6.7,30);backToScore(false);movieLink(file,score)
 }catch(err){if(!abort()){backToScore();liveClip()}}
 finally{for(let encoder of [ae,ve])if(encoder&&encoder.state!=='closed')encoder.close()}
}
