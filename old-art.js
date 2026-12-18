const black='#19191e',red='#ed203c',paper='#f7f5f0',gray='#706e70',white='#ffffff';
const gems=[
 ['HEART','#ed203c','#470022','#92001f','#ca0027','#fa0039','#ff2e55','#ff6563','#ffb5a7','#fff2ed'],
 ['STAR','#1666f3','#151653','#112696','#0032de','#0063fa','#0093ff','#43dfff','#9ffcfd','#efffff'],
 ['VOLT','#e78400','#5b1e11','#a33706','#db6505','#ff9200','#ffbb00','#ffdc2e','#fff59d','#fffedc'],
 ['WINGS','#8934eb','#270957','#481585','#680ed7','#9832ed','#bc50ff','#e38cff','#fea8ff','#fff2ff'],
 ['PRISM','#009878','#00323a','#005254','#007265','#00ac87','#14dc96','#59fab7','#9effed','#ecfff7'],
 ['FLAME','#fc4911','#530615','#a51607','#db2e09','#ff5210','#ff7d15','#ffb642','#ffdf90','#fffddc'],
 ['MOON','#d72286','#580036','#8b004f','#c80077','#f12496','#ff61b8','#ff94cd','#ffd3ee','#fff6ff']
];
const surfaces=forms.map(([v,f])=>{let r=randomize(196);return [v,f.map((q,i)=>[...q,r(),r(),r()]) ]});
let c,ww,hh,X,Y,R,mobile,tiny,video,px;
function textAt(str,x,y,size,font='Race',color=black,align='center',maxWidth){
 c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.font=size+'px '+font+', sans-serif';c.fillText(str,x,y,maxWidth||ww)
}
function disc(x,y,r,col){if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function path(pts,fill,stroke,width=1,close=true){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);if(close)c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}}
function line(x,y,u,v,col,w=1){path([x,y,u,v],null,col,w,false)}
function arc(r,a,b,col,w){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(0,0,r,a,b);c.stroke()}
function glow(x,y,r,color,opacity=1){
 c.save();c.globalAlpha*=opacity;let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');disc(x,y,r,g);c.restore()
}
function shard(x,y,a,size,p,i){
 c.save();c.translate(x,y);c.rotate(a);c.scale(size,size);
 path([-.39,-.7,.65,-.48,-.13,1.2],p[3+i%4]);
 path([-.39,-.7,.65,-.48,.04,.15],p[6+i%3]);path([-.39,-.7,.04,.15,-.13,1.2],p[2+i%2]);c.restore()
}
function glint(x,y,size){
 c.save();c.translate(x,y);c.rotate(.21);glow(0,0,size*1.7,white,.55);path([-size,0,-size*.13,-size*.11,0,-size*1.5,size*.11,-size*.1,size,0,size*.12,size*.12,0,size*1.4,-size*.1,size*.1],white);c.restore()
}
function heartShadow(z){
 c.save();c.translate(0,R*.706);c.scale(1,.102);glow(0,0,R*.637,'#371517',.23*z);glow(0,0,R*.32,'#261c23',.12*z);c.restore()
}
function crystal(id,t,scale,cracks,burst=0,twist=0){
 let [v,f]=surfaces[id],p=gems[id],pts=[],tri=[];
 let ay=.24*sin(t*1.33+.55)+twist,ax=.114*cos(t*1.62)+.06,m=R*(id===2?.633:.602)*scale;
 const cy=cos(ay),sy=sin(ay),cx=cos(ax),sx=sin(ax);
 c.save();c.translate(0,R*(-.026+.025*sin(t*2.1)));c.rotate(sin(t*1.03)*.042);
 for(let i=0;i<v.length;i++){
  let [x,y,z]=v[i],u=x*cy+z*sy,l=z*cy-x*sy,w=y*cx-l*sx,b=y*sx+l*cx;
  pts.push([u*m*(1+b*.072),w*m*(1+b*.072),b*m]);
 }
 for(let i=0;i<f.length;i++){
  const [ia,ib,ic,r,s,h]=f[i],a=pts[ia],b=pts[ib],d=pts[ic],z=a[2]+b[2]+d[2];
  tri.push([a,b,d,r,s,h,z])
 }
 tri.sort((a,b)=>a[6]-b[6]);
 let bx=0,by=0,bright=-2;
 for(let i=0;i<tri.length;i++){
  const [a,b,d,r,s,h,z]=tri[i];let x=(a[0]+b[0]+d[0])/3,y=(a[1]+b[1]+d[1])/3;
  let u=b[0]-a[0],l=b[1]-a[1],k=b[2]-a[2],j=d[0]-a[0],v=d[1]-a[1],o=d[2]-a[2];
  let nx=l*o-k*v,ny=k*j-u*o,nz=u*v-l*j,mag=sqrt(nx*nx+ny*ny+nz*nz)||1;
  nx/=mag;ny/=mag;nz/=mag;
  let lamp=-nx*.49-ny*.74+nz*.46,shine=pow(max(0,-nx*.35-ny*.42+nz*.838),33);
  let val=clamp(3.8+lamp*1.45+(r-.5)*4.0+shine*3.25+max(0,ny-.6)*2.5,2,9);
  let res=floor(val),second=clamp(res+(s>.47?1:-1)*(h>.73?3:2),2,9);
  if(s>.95&&ny<.4)second=9;
  if(shine+.44*s>bright){bright=shine+.44*s;bx=x;by=y}
  let moved=burst>0||cracks>.001;
  if(moved){
   c.save();let dr=burst*(.65+1.55*h)+cracks*(s>.66?.057:.011),ang=r*tau;
   c.translate(x+dr*(x+sin(ang)*m*.47),y+dr*(y+cos(ang)*m*.47)+m*.24*burst**2);
   c.rotate(burst*(s-.5)*6+(h-.5)*cracks*.074);let sc=max(.06,1-burst*.23);c.scale(sc,sc);c.translate(-x,-y)
  }
  let g=c.createLinearGradient(a[0],a[1],d[0],d[1]);g.addColorStop(0,p[res]);g.addColorStop(1,p[second]);
  let face=[a[0],a[1],b[0],b[1],d[0],d[1]];
  path(face,g,p[res],.64);
  if(r>.52)line(b[0],b[1],d[0],d[1],'#fffbee70',min(1,m*.006));
  if(h>.77){path([a[0],a[1],b[0],b[1],x,y],s>.45?'#fff4eb38':'#22001e29')}
  if(moved)c.restore()
 }
 if(!burst&&scale>.7){glint(bx,by,R*(.024+.019*pow(sin(t*3),6)));if(cracks>.35){c.globalCompositeOperation='screen';glow(0,0,R*.37,p[6],cracks*.36)}}
 c.restore()
}
function zone(e,ang,t,age){
 const col=gems[e.id][1],center=e.target,d=e.width;
 c.save();c.lineCap='butt';
 arc(R,0,tau,'#19191b17',R*.072);
 arc(R-.075*R,0,tau,'#19191b40',.9);
 arc(R*1.095,0,tau,'#19191b2e',1);
 for(let i=0;i<120;i++){
  let a=i*tau/120,u=cos(a),v=sin(a),b=i%10===0,r=i%5===0;
  let from=R*(b?.945:r?.976:.994),to=R*1.034;
  line(u*from,v*from,u*to,v*to,b?black:r?'#393940':'#5a565d8a',b?2.5:r?1.5:1)
 }
 for(let i=0;i<4;i++){c.rotate(PI/2);line(1.08*R,0,1.14*R,0,black,1.5)}
 let on=abs(delta(ang,center))<d;let z=R*(.102+(on?.016:0));
 if(on){c.shadowColor=col+'78';c.shadowBlur=22}
 arc(R,center-d,center+d,col,z);c.shadowBlur=0;
 arc(R,center-d*.28,center+d*.28,'#ffffff45',z);
 arc(R,center-.009,center+.009,white,z*1.03);
 for(let b of [-1,1]){let a=center+b*d;line(.91*R*cos(a),.91*R*sin(a),1.09*R*cos(a),1.09*R*sin(a),col,2)}
 for(let i=0;i<22;i++)arc(R*.881,ang-(i+1)*.021,ang-i*.021,'rgba(22,20,25,'+(.4*(1-i/22))+')',R*.017*(1-i/23));
 c.rotate(ang);
 const rr=max(11,R*.07);
 c.translate(R,0);
 c.shadowColor='#26132336';c.shadowBlur=5;c.shadowOffsetY=3;
 path([-rr*2.42,0,rr*1.44,-rr*1.12,rr*1.44,rr*1.12],black,white,2);c.shadowBlur=0;c.shadowOffsetY=0;
 disc(rr*.42,0,rr*.31,on?white:col);
 c.restore()
}
function splinters(e,age){
 const p=gems[e.old],r=randomize(779+e.hits*35);let a=e.angle,x=cos(a)*R*.92,y=sin(a)*R*.92;
 if(age<.24){
  c.save();c.globalAlpha=1-age/.24;
  if(e.kind){
   let q=age/.24;
   c.rotate(a);path([R,-R*.064*(1-q),-R*.32,0,R,R*.064*(1-q)],p[1]);path([R,-R*.022,0,0,R,R*.022],white)
  }else{disc(x,y,15+age*70,'#242427');line(x-6,y-6,x+6,y+6,white,3);line(x-6,y+6,x+6,y-6,white,3)}
  c.restore()
 }
 if(!e.kind)return;
 let duration=e.smash?1.2:.62;
 if(age>=duration)return;
 let w=age/duration;
 c.save();c.globalAlpha=clamp((1-w)*2.1);
 for(let j=0;j<(e.smash?93:29);j++){
  let b=r()*tau,power=r()*2+.5,mass=.3+r(),speed=(1-pow(1-w,3))*(e.smash?1.43:.68)*power*R;
  let dx=cos(b),dy=sin(b),u=e.smash?0:x*.76,v=e.smash?0:y*.76;
  let xx=u+dx*speed,yy=v+dy*speed+R*(e.smash?2.4:.9)*w*w*mass;
  let z=(e.smash?.087:.054)*mass*R*(1-w);
  if(j%3===0)line(xx,yy,xx-dx*z*4,yy-dy*z*4,p[j%5+3],max(1,z*.18));
  else shard(xx,yy,b+mass*w*14,z,p,j)
 }
 c.restore()
}
function displayUI(e,secs,age,p){
 let left=mobile?ww*.19:(ww/2-R*1.195)*.5,base=mobile?hh*.193:Y;
 let f=mobile?min(ww*.125,hh*.079):min(ww*.084,hh*.139,left*.63);
 let tag=clamp(f*.18,12,19),n=mobile?0:f*.04;
 let pulse=age<.17&&e.kind?1+.135*sin(PI*age/.17):1;
 textAt('S C O R E',left,base-f*.71,tag,'DM',gray);
 textAt(e.score.toLocaleString('en-US'),left-n,base,f*pulse,'Race',age<.095&&e.kind?p[1]:black,'center',left*1.78);
 textAt('T I M E',ww-left,base-f*.71,tag,'DM',gray);
 textAt((max(0,secs)/1000).toFixed(1),ww-left-n,base,f,'Race',secs<5000?red:black);
 let y=base+f*.718;
 if(mobile){
  textAt('×'+multi(e.combo),ww*.5,base-f*.19,f*.65,'Race',p[1]);textAt('COMBO',ww*.5,base+f*.35,12,'DM',gray)
 }else{
  let fs=clamp(f*.25,22,34);
  textAt('×'+multi(e.combo)+'  COMBO',left,y,fs,'Race',e.combo?p[1]:gray);
 }
 if(!mobile){
 let x=ww-left-f*.63;
 for(let i=0;i<15;i++){c.fillStyle=i*2000<secs?(secs<5000?red:black):'#19191c20';c.fillRect(x+i*f*.086,y-f*.046,f*.059,f*.092)}
 }
}
function render(ctx,w,h,clock,e,all,at,showFilm=false){
 c=ctx;ww=w;hh=h;video=showFilm;mobile=w/h<.91;tiny=h<540;
 let idle=at<0,secs=30000-max(0,at);X=w*.5;Y=h*(video?.495:mobile?.494:tiny?.421:.445);
 R=mobile?min(w*.38,h*(video?.218:.208)):min(h*(tiny?.286:.299),w*.25);
 let age=idle?9:max(0,at-e.at)/1000,ang=idle?e.target+sin(clock*2.5)*.112:angleAt(e,at);
 let p=gems[e.id],s=e.smash,hit=e.kind>0&&age<.56;
 let shock=hit?pow(max(0,1-age/(s?.46:.23)),2):0;
 let dark=s&&age<.48?pow(sin(pow(age/.48,.59)*PI),1.2):0;
 c.fillStyle=paper;c.fillRect(0,0,w,h);
 c.save();c.translate(X,Y);
 glow(0,0,R*1.57,p[7],.16+shock*.45);
 const grid=clamp(w/40,24,52);
 for(let i=-Math.ceil(X/grid);i<=X/grid;i++)for(let j=-Math.ceil(Y/grid);j<=(h-Y)/grid;j++){
 let d=(i*i+j*j)*grid*grid/(R*R);if(d<.84)continue;
 c.fillStyle='rgba(40,30,35,'+min(.13,.018*d)+')';c.fillRect(i*grid,j*grid,1.3,1.3)
 }
 if(dark>0){
  c.save();c.globalAlpha=dark;c.scale(1,1);glow(0,0,R*3.15,'#110820',.95);glow(0,0,R*1.65,gems[e.old][1],.84);c.restore()
 }
 if(hit||e.at>=0&&!idle&&age<.17){
  let amp=(s?.049:e.kind?.027:.014)*R*max(0,1-age/.22);
  c.translate(amp*sin(age*211),amp*cos(age*177))
 }
 let open=s?clamp((age-.085)/.33):1;
 let zoom=s?1-pow(1-open,3)*cos(open*PI*1.16):1+.08*shock*sin(age*44);
 heartShadow(zoom);
 let r=randomize(1111);
 for(let i=0;i<16;i++){
  let a=i*tau/16+clock*.096,dist=R*(.72+.119*r()+.024*sin(i+clock*1.9));let x=cos(a)*dist,y=sin(a)*dist;
  shard(x,y,i+sin(clock+i),R*(.011+.045*pow(r(),2)),p,i)
 }
 if(hit){
  c.globalAlpha=clamp(1-age/.4);arc(R*(.41+age*2.78),0,tau,gems[e.old][1],3.1);c.globalAlpha=1
 }
 if(zoom>.035)crystal(e.id,clock,zoom,e.damage/limit(e.level),0,s?(1-open)*2.2:0);
 if(s&&age<.535){
  c.save();c.globalAlpha=pow(1-age/.535,1.18);crystal(e.old,clock,1,0,pow(age/.535,.73)*2.28);c.restore()
 }
 for(let a=all.length-1;a>=0;a--){let j=all[a],span=(at-j.at)/1000;if(span<0)continue;if(span>1.23)break;splinters(j,span)}
 zone(e,ang,clock,age);
 let g=limit(e.level);
 for(let i=0;i<g;i++){c.save();c.translate((i-(g-1)*.5)*R*.096,R*.77);c.rotate(.7854);let q=max(6,R*.043);c.fillStyle=i<e.damage?p[1]:'#24202a33';c.fillRect(-q/2,-q/2,q,q);c.restore()}
 if(!idle&&age<(s?.82:.55)){
  let u=clamp(age/(s?.82:.55)),xx=0,yy=-R*(.54+.17*u),sz=R*(s?.235:.183)*(1+.21*sin(PI*min(u*3,1)));
  c.save();c.globalAlpha=clamp((1-u)*4);c.translate(xx,yy);c.rotate(-.085);
  let label=s?'SHATTER!':e.kind===2?'PERFECT':e.kind?'HIT':'MISS';
  c.font=sz+'px Race';c.textAlign='center';c.textBaseline='middle';c.strokeStyle=paper;c.lineJoin='round';c.lineWidth=sz*.135;c.strokeText(label,0,0);c.fillStyle=e.kind?gems[e.old][1]:black;c.fillText(label,0,0);c.restore();
  if(e.gain){c.save();c.globalAlpha=clamp((1-u)*3);let sign=cos(e.angle)<0?-1:1;
  let a=mobile?R*.89*sign:R*1.27*sign,b=mobile?-R*.88:clamp(sin(e.angle)*R,-R,R);textAt('+'+e.gain,a,b-R*u*.4,R*.148,'Race',black);c.restore()}
 }
 c.restore();
 displayUI(e,secs,age,p);
 if(video){
  textAt('SHATTER',w/2,h*.07,w*.106,'Race',black);
  textAt('ONE TAP   /   30 SECONDS',w/2,h*.119,w*.031,'DM',gray);
  textAt(String(e.level+1).padStart(2,'0')+'   /   '+p[0],w/2,h*.777,w*.047,'DM',p[1]);
  textAt('CAN YOU BEAT IT?',w/2,h*.86,w*.084,'Race',black)
 }
}
