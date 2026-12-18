const $=s=>document.getElementById(s);
const tau=Math.PI*2, {PI,sin,cos,abs,min,max,floor,sqrt,pow}=Math;
const clamp=(v,a=0,b=1)=>max(a,min(b,v));
function randomize(s){return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
let offset=0,ac,master,speaker,destination,noise,trail,muted=false;
function audioStart(){
 try{
 if(!ac){
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  ac=new A({latencyHint:'interactive'});const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;comp.attack.value=.002;comp.release.value=.125;
  master=ac.createGain();master.gain.value=.67;master.connect(comp);speaker=ac.createGain();speaker.gain.value=muted?0:1;comp.connect(speaker);speaker.connect(ac.destination);
  if(ac.createMediaStreamDestination){destination=ac.createMediaStreamDestination();comp.connect(destination)}
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);let arr=noise.getChannelData(0),r=randomize(783);
  for(let i=0;i<arr.length;i++)arr[i]=r()*2-1;
  trail=ac.createConvolver();let ir=ac.createBuffer(2,Math.floor(ac.sampleRate*.72),ac.sampleRate);
  for(let j=0;j<2;j++){let a=ir.getChannelData(j);for(let i=0;i<a.length;i++)a[i]=(2*r()-1)*pow(1-i/a.length,4)*.6}
  trail.buffer=ir;let g=ac.createGain();g.gain.value=.17;trail.connect(g);g.connect(master)
 }
 if(ac.state==='suspended')ac.resume().catch(()=>{})
 }catch{}
}
function source(f,end,d,amp,t=0,type='sine',pan=0,decay=.002){
 if(!ac||!master||muted&&mode!=='film')return;
 const at=ac.currentTime+t+offset,g=ac.createGain();let n,out;
 if(type==='noise'){
 n=ac.createBufferSource();n.buffer=noise;out=ac.createBiquadFilter();out.type='bandpass';out.Q.value=.7;out.frequency.setValueAtTime(f,at);out.frequency.exponentialRampToValueAtTime(end,at+d);n.connect(out)
 }else{n=out=ac.createOscillator();n.type=type;n.frequency.setValueAtTime(f,at);n.frequency.exponentialRampToValueAtTime(end,at+d*.74)}
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(amp,at+decay);g.gain.exponentialRampToValueAtTime(.0001,at+d);
 out.connect(g);let b=g;if(pan&&ac.createStereoPanner){b=ac.createStereoPanner();b.pan.value=clamp(pan,-1,1);g.connect(b)}
 b.connect(master);if(trail&&f>310&&d>.12)b.connect(trail);n.start(at);n.stop(at+d+.01)
}
function impact(e,side=0){
 const {kind:k,combo:c,smash:s}=e,pan=side||((e.key-1.5)*.32);
 if(!k){source(127,46,.25,.45,0,'triangle',pan);source(970,214,.11,.25,0,'noise',pan);return}
 const r=randomize(e.hits*481), root=[293.665,220,246.942,196,293.665,220,196,293.665,246.942,220][e.old],pitch=[0,7,12,16,14,12,7,19][e.part];
 const f=root*2**(pitch/12);
 source(185,42,s?.45:.18,s?.81:.59,0,'sine',pan);
 source(720,119,.079,.38,.001,'triangle',pan);
 source(5300,700,.085,.59,0,'noise',pan);source(7500,2400,.061,.3,.011,'noise',-pan);
 source(f*1.015,f,s?.86:.57,.31,.004,'sine',pan);
 source(f*2.01,f*2,.28,.107,.006,'sine',-pan);
 source(f*3.07,f*3,.14,.073,.004,'sine',pan);
 if(c>=8)source(root*.5,root*.5,.48,.31,.008,'triangle',pan);
 if(c>=16)source(f*1.5,f*1.5,.49,.124,.058,'sine',pan);
 for(let i=0;i<(s?17:4);i++){
  let delay=.01+pow(r(),1.8)*(s?.51:.102),x=1100+4000*r();
  source(x,x*(.8+r()*.2),.049+r()*.24,(s?.127:.091)*(1-delay),delay,'sine',r()*1.85-.92)
 }
 if(s){
  source(99,32,.71,.78,.018);source(1350,86,.74,.47,.012,'noise');source(5900,1080,.54,.25,.064,'noise');
  [1,1.5,2,2.5,3].forEach((v,i)=>source(root*v,root*v,.95,.132,.036+i*.032,'sine',i*.32-.64))
 }
}
function soundEnd(){[440,587.33,739.99,880,1174.66].forEach((h,i)=>source(h,h,1.3,.21,.11*i))}
