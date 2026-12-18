const ink=['#4ae1ff','#ffc34e','#ff598c','#91f081'],letters=['D','F','J','K'],dirs=['←','↑','↓','→'];
let seed,day,chart=[],stages=[],ghost=null,lessMotion=typeof matchMedia!='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const multi=c=>1+min(4,floor(c/8)), limit=l=>l?l%10===7?8:min(7,4+floor(l/3)):4;
function compose(key){
 seed=key;chart=[];stages=[];let rnd=randomize(seed*3357+456),last=-1;
 const runs=['0312','3210','0202','1321','32123','10301','230123','01233210','102132','3012123'];
 for(let l=0;l<260;l++){
  const n=limit(l),id=l%10;stages.push(chart.length);
  let row=l===0?'0303':l===1?'1212':runs[(l+floor(rnd()*runs.length))%runs.length];
  let rot=l<2?0:floor(4*rnd()),flip=l>2&&rnd()>.55;
  for(let j=0;j<n;j++){
   let a=(+row[j%row.length]+rot)%4;if(flip)a=3-a;
   if(a===last&&(j===0||l<6||chart.at(-2)?.key===a))a=(a+1+floor(rnd()*3))%4;
   if(l>9&&rnd()<.23)a=(last+1+floor(rnd()*3))%4;
   chart.push({key:a,id,level:l,damage:j,finish:j===n-1});last=a
  }
 }
}
function readyState(){return {at:-3000,kind:0,key:-1,hits:0,combo:0,score:0,id:0,level:0,damage:0,smash:false,mistakes:0,peak:0,born:-3000,old:0}}
function input(e,key,at){
 let q=chart[e.hits],ok=q.key===key,smash=ok&&q.finish,combo=ok?e.combo+1:0,hits=e.hits+(ok?1:0),next=chart[hits];
 const clean=smash&&combo>=limit(q.level),gain=ok?(50*multi(combo)+(smash?clean?350:150:0)):0;
 return {key,at,kind:ok?clean?2:1:0,angle:(key-1.5)*.55,old:e.id,part:q.damage,n:limit(q.level),gain,smash,hits,combo,score:max(0,e.score+gain-(ok?0:75)),mistakes:e.mistakes+(ok?0:1),peak:max(combo,e.peak),born:smash?at:e.born,id:next.id,damage:next.damage,level:next.level}
}
// Compact replay of game actions only. The chart and scoring are rebuilt on receipt.
function encodeRun(list){
 let data='',last=0;for(let e of list){
  let tick=Math.round(e.at/10),code=(tick-last)*4+e.key;last=tick;
  while(code>=128){data+=String.fromCharCode(128+(code&127));code>>=7}data+=String.fromCharCode(code)
 }return btoa(data).replaceAll('/','_').replaceAll('+','-').replace(/=+$/,'')
}
function unpack(s){
 if(!s||s.length>2000||!/^[\w-]+$/.test(s))return null;
 try{
  let raw=atob(s.replaceAll('_','/').replaceAll('-','+')),out=[],time=0,e=readyState(),num=0,bits=0;
  for(let b of raw){let v=b.charCodeAt(0);num+=(v&127)<<bits;if(v&128){bits+=7;if(bits>7)return null;continue}
   time+=10*(num>>2);if(time>30000||out.length>=700)return null;
   e=input(e,num%4,min(29999,time));out.push(e);num=bits=0
  }return bits||!out.length?null:out
 }catch{return null}
}
// The demonstration is an authored pattern of game actions, with no player data.
const demoTimes=[0,278,525,762,1110,1320,1520,1720,2050,2230,2420,2640,2950,3150,3350,3560,3800,4100,4290,4490,4720,4920,5210,5410,5600,5800,6000,6310,6480,6660,6860,7060,7270,7600,7760,7930,8110,8270,8440,8610,8780];
let sprint=false;
function demoRun(){let e=readyState();return demoTimes.map((t,i)=>e=input(e,chart[i].key,t))}
