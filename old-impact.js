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
function impact(e){
 const {kind:k,angle:a,combo:c,smash:s}=e,pan=cos(a)*.65;
 if(!k){source(158,46,.23,.43,0,'triangle');source(1400,214,.11,.3,0,'noise',pan);return}
 const p=k===2,r=randomize(e.hits*481);
 const f=[293.66,369.99,440,554.37,587.33,659.25,739.99,880][(c-1)%8];
 source(181,39,s?.51:.27,s?.93:.67,0,'sine');source(520,68,.13,.38,.002,'triangle',pan);
 source(4600,590,.092,.58,0,'noise',pan);source(7900,3700,.034,.41,.013,'noise',-pan);
 source(f*1.04,f,s?.98:.55,p?.24:.16,.018,'sine',pan);
 source(f*2.013,f*2,.29,.1,.015,'sine',-pan);
 if(p){source(f*1.5,f*1.5,.54,.126,.047);source(f*3.16,f*3.07,.41,.082,.03,'sine',pan)}
 for(let i=0;i<(s?26:p?7:4);i++){
  let delay=.012+pow(r(),1.8)*(s?.59:.119),x=820+3800*r();
  source(x,x*(.76+r()*.23),.045+r()*.24,(s?.15:.11)*(1-delay),delay,'sine',r()*1.85-.92)
 }
 if(s){
  source(96,28,.83,.82,.048);source(1450,86,.86,.5,.012,'noise');source(6300,970,.61,.3,.084,'noise');
  [293.66,440,587.33,739.99,880].forEach((h,i)=>source(h,h,1.14,.15,.082+i*.052,'sine',i*.36-.72))
 }
}
function soundEnd(){[440,587.33,739.99,880,1174.66].forEach((h,i)=>source(h,h,1.3,.21,.11*i))}
