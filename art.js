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
gems.push(['CROWN','#ffc953','#622311','#87480a','#e17706','#ffac17','#ffdb36','#ffef8d','#fffbc8','#fffffd'],['FOX','#ff7647',...gems[5].slice(2)],['SWIFT','#39e0fe',...gems[1].slice(2)]);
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
function crystal(id,t,scale,cracks,burst=0,twist=0,pieces=4,part=-1){
 let [v,f]=surfaces[id],p=gems[id],pts=[],tri=[];
 const vtx=(i,n)=>v[i][n];let ay=.24*sin(t*1.33+.55)+twist,ax=.114*cos(t*1.62)+.06,m=R*(id===2?.633:.602)*scale;
 const cy=cos(ay),sy=sin(ay),cx=cos(ax),sx=sin(ax);
 c.save();c.translate(0,R*(-.026+.025*sin(t*2.1)));c.rotate(sin(t*1.03)*.042);
 for(let i=0;i<v.length;i++){
  let [x,y,z]=v[i],u=x*cy+z*sy,l=z*cy-x*sy,w=y*cx-l*sx,b=y*sx+l*cx;
  pts.push([u*m*(1+b*.072),w*m*(1+b*.072),b*m]);
 }
 for(let i=0;i<f.length;i++){
  const [ia,ib,ic,r,s,h]=f[i],a=pts[ia],b=pts[ib],d=pts[ic],z=a[2]+b[2]+d[2];
  tri.push([a,b,d,r,s,h,z,ia,ib,ic])
 }
 tri.sort((a,b)=>a[6]-b[6]);
 let bx=0,by=0,bright=-2;
 for(let i=0;i<tri.length;i++){
  const [a,b,d,r,s,h,z,ia,ib,ic]=tri[i];let x=(a[0]+b[0]+d[0])/3,y=(a[1]+b[1]+d[1])/3;
  let u=b[0]-a[0],l=b[1]-a[1],k=b[2]-a[2],j=d[0]-a[0],v=d[1]-a[1],o=d[2]-a[2];
  let nx=l*o-k*v,ny=k*j-u*o,nz=u*v-l*j,mag=sqrt(nx*nx+ny*ny+nz*nz)||1;
  nx/=mag;ny/=mag;nz/=mag;
  let lamp=-nx*.49-ny*.74+nz*.46,shine=pow(max(0,-nx*.35-ny*.42+nz*.838),33);
  let val=clamp(3.8+lamp*1.45+(r-.5)*4.0+shine*3.25+max(0,ny-.6)*2.5,2,9);
  let res=floor(val),second=clamp(res+(s>.47?1:-1)*(h>.73?3:2),2,9);
  if(s>.95&&ny<.4)second=9;
  
  let slice=(Math.atan2((vtx(ia,1)+vtx(ib,1)+vtx(ic,1)),vtx(ia,0)+vtx(ib,0)+vtx(ic,0))+PI)/tau;
  let shardId=min(pieces-1,floor(slice*pieces));
  // Skip alternating sectors so the silhouette holds together until the last beat.
  let order=(shardId%2===0?shardId/2:Math.ceil(pieces/2)+(shardId-1)/2);
  if(part!==-1&&order!==part)continue;
  if(order<cracks){
   if(burst)continue;
   path([a[0],a[1],b[0],b[1],d[0],d[1]],p[4]+'22',p[7]+'52',.85);continue
  }
  if(shine+.44*s>bright){bright=shine+.44*s;bx=x;by=y}
  let moved=burst>0||cracks>.001;
  if(moved){
   c.save();let dr=burst*(.65+1.55*h)+min(cracks,3)*(s>.66?.029:.011),ang=r*tau;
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
 if(!burst&&scale>.7&&part<0){glint(bx,by,R*(.024+.019*pow(sin(t*3),6)));if(cracks>.35){c.globalCompositeOperation='screen';glow(0,0,R*.37,p[6],min(cracks*.15,.43))}}
 c.restore()
}
const soft='#c3bdd6', hot='#ff4571', night='#080710';
function rect(x,y,w,h,r,col,stroke,sw=1){
 c.beginPath();c.roundRect(x,y,w,h,r);if(col){c.fillStyle=col;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=sw;c.stroke()}
}
function arrow(x,y,k,s,col){
 c.save();c.translate(x,y);c.rotate([-PI/2,0,PI,PI/2][k]);c.scale(s,s);c.lineJoin='round';
 path([-.49,-.034,0,-.52,.49,-.034,.325,.132,.116,-.076,.116,.482,-.116,.482,-.116,-.076,-.325,.132],col,col,.029);c.restore()
}
function ellipse(x,y,r,col,scale,opacity=1){c.save();c.translate(x,y);c.scale(1,scale);glow(0,0,r,col,opacity);c.restore()}
function sky(t,p,hit,w,h,e,age){
 c.fillStyle=night;c.fillRect(-X,-Y,w,h);
 let rr=randomize(14464);
 let tint=p[5];glow(0,-.03*R,2.98*R,tint,.18);
 glow(0,-.12*R,1.46*R,p[6],.16+hit*.18);
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<17;i++){
  let x=(rr()-.5)*R*3,b=rr()*R*.54,a=x-R*.69;
  let gradient=c.createLinearGradient(a,-Y,x,R*.86);
  gradient.addColorStop(0,tint+'00');gradient.addColorStop(.73,p[7]+'0a');gradient.addColorStop(1,tint+'00');
  path([a,-Y,a+b*.53,-Y,x+b*1.15,R,x,R],gradient)
 }
 for(let i=0;i<125;i++){
  let fx=(rr()-.5)*w,fy=((rr()*h+t*R*(.02+rr()*.077))%h)-Y,sz=rr()**4;
  c.globalAlpha=(.24+.7*sz)*(.65+.32*sin(i*11.3+t*2));if(i%24===0)glint(fx,fy,R*(.018+.023*sz));else disc(fx,fy,max(.55,R*(.002+sz*.008)),i%4?p[7]:white)
 }
 c.globalAlpha=1;
 let fy=R*.80;
 ellipse(0,fy,R*2.42,tint,.12,.24+hit*.2);
 ellipse(0,fy,R*1.34,p[5],.069,.55);
 ellipse(0,fy,R*.67,p[7],.049,.55);
 for(let i=0;i<34;i++){
  let x=(rr()-.5)*R*2.55,y=fy+R*(rr()-.5)*.18;
  line(x,y,x+R*rr()*.28,y,p[7]+'24',rr()*1.1)
 }
 c.restore();
 for(let i=0;i<26;i++){
  let a=i*2.4+t*.096,d=R*(.91+rr()*.78+.052*sin(i+t*1.9)),sz=R*(.012+.068*pow(rr(),2));
  c.save();c.globalAlpha=.38+.5*rr();shard(cos(a)*d,sin(a)*d*.62-.11*R,i+t*.35,sz,p,i);c.restore()
 }
}
function sparks(e,u,n){
 let rnd=randomize(e.hits*83),p=gems[e.old],s=e.smash;
 const b=(e.part%Math.ceil(e.n/2)*2+(e.part>=Math.ceil(e.n/2)?1:0)+.5)/e.n*tau-PI;
 let x=s?0:R*.46*cos(b),y=s?0:R*.46*sin(b);
 c.save();c.globalAlpha=clamp((1-u)*2.25);
 for(let i=0;i<n;i++){
  let a=s?rnd()*tau:b+(rnd()-.5)*3.4,v=rnd(),d=R*(1-pow(1-u,2.9))*(.36+v*2.1)*(s?1.61:.85);
  let xx=x+cos(a)*d,yy=y+sin(a)*d+R*(s?2.04:.92)*u*u*(.5+rnd()),z=(.22+rnd())*R*(s?.097:.057)*(1-u);
  if(i%3===0)line(xx,yy,xx-cos(a)*z*5,yy-sin(a)*z*5,i%2?p[8]:p[6],max(1,z*.15));
  else if(i%13===0)glint(xx,yy,z*.73);
  else shard(xx,yy,a+u*(i%8+5),z,p,i)
 }
 c.restore()
}
function pads(w,h,vs){
 let small=h<505,span=min(w*.93,h*(vs?.99:.805),685),gap=span*.031,bw=(span-3*gap)/4,bh=min(h*(small?.148:.118),bw*.91),cy=h*(small?.867:.864);
 return {span,gap,bw,bh,cy,start:w/2-span/2}
}
function keyboard(w,h,e,t,list,duel,keys,initializing){
 let {span,gap,bw,bh,cy,start}=pads(w,h,duel),active=chart[e.hits].key;
 if(!lessMotion)for(let j=list.length-1;j>=0;j--){
  let a=list[j],age=t-a.at;if(age<0)continue;if(age>195)break;if(!a.kind)continue;
  let u=age/195,x=start+(a.key+.5)*bw+a.key*gap,col=ink[a.key];
  c.save();c.globalAlpha=.95*pow(1-u,1.8);c.globalCompositeOperation='lighter';
  path([x-bw*.16,cy,X,Y,x+bw*.16,cy],col+'88');line(x,cy,X,Y,white,R*.014);
  glow(X+(x-X)*u,Y+(cy-Y)*u,R*.29,col,.71);c.restore()
 }
 for(let k=0;k<4;k++){
  let x=start+k*(bw+gap),a=list.findLast(o=>o.at<=t&&o.key===k&&t-o.at<117),lit=k===active,col=ink[k],down=a?1-(t-a.at)/117:0;
  const top=cy-bh*.5+down*bh*.083,r=min(18,bh*.18),b=bh*.083*(1-down);
  if(a&&!a.kind)col='#ff2858';
  if(lit||down)ellipse(x+bw*.5,cy,bw*1.24,col,.81,.26+down*.3);
  rect(x,top+b,bw,bh,r,lit?col+'98':'#302d41','#ffffff18');
  let grad=c.createLinearGradient(0,top,0,top+bh);grad.addColorStop(0,lit?white:'#343244');grad.addColorStop(lit?.2:.75,lit?col:'#1b1a27');grad.addColorStop(1,lit?col:'#14121f');
  rect(x,top,bw,bh,r,grad,lit?white:col+'97',lit?2:1.3);
  if(down)rect(x,top,bw,bh,r,col+'88');
  let s=min(bw,bh);arrow(x+bw*.5,top+bh*(keys?.398:.5),k,s*(keys?.444:.504),lit?night:col);
  if(keys)textAt(keys[k],x+bw*.5,top+bh*.812,min(20,bh*.225),'DM',lit?night:white)
 }
}
function sequence(e,w,h,at,duel){
 let n=6,span=min(w*.89,h*(duel?.95:.726),620),unit=span/6.3,y=h*(h<505?.64:.66),x=w*.5-unit*2.54,age=at-e.at;
 const miss=!e.kind&&age<200, bounce=lessMotion?0:miss?sin(age*.16)*unit*.075*(1-age/200):0;
 c.save();c.translate(bounce,0);
 for(let i=0;i<n;i++){
  let q=chart[e.hits+i],col=ink[q.key],big=i===0,s=unit*(big?1.00:.79),xx=x+(i+.075+(i>0&&e.kind&&!lessMotion?.34*pow(clamp(1-age/95),2):0))*unit;
  if(q.level!==e.level)c.globalAlpha=.49;
  if(big){
   glow(xx,y,unit*1.33,col,.3);
   rect(xx-s*.515,y-s*.515,s*1.03,s*1.03,s*.21,miss?'#ff385e':col,white,2);
   arrow(xx,y,q.key,s*.615,night);
  }else{
   rect(xx-s*.5,y-s*.5,s,s,s*.2,'#161421',col+'55',1.2);
   arrow(xx,y,q.key,s*.575,col)
  }
  if(q.finish&&i<n-1){
   let u=xx+unit*(big?.573:.5);
   path([u,y-s*.115,u+s*.066,y,u,y+s*.115,u-s*.066,y],white)
  }
  c.globalAlpha=1
 }
 c.restore()
}
function render(ctx,w,h,clock,e,all,at,showFilm=false,duel=0,keys=null,rival=null){
 c=ctx;ww=w;hh=h;video=showFilm;mobile=w/h<1.09||duel;tiny=h<505;
 const idle=at<0,secs=30000-max(0,at),age=idle?5000:max(0,at-e.at),s=e.smash;
 X=w*.5;Y=h*(tiny?.354:mobile?.384:.35);
 R=min(w*(mobile?.406:.244),h*(tiny?.228:mobile?.204:.24));
 if(lessMotion&&!video)clock=0;
 let p=gems[e.id],fade=clamp((at-e.born)/280),pulse=lessMotion?0:pow(clamp(1-age/205),2);
 c.save();c.translate(X,Y);sky(clock,p,pulse,w,h,e,age);
 let last=all.findLast(o=>o.smash&&o.at<=at),wave=last?(at-last.at)*.001:5;
 if(wave<.65&&!lessMotion){
  let u=wave/.65,pal=gems[last.old];
  c.save();c.globalAlpha=pow(1-u,2);glow(0,0,R*3.6,pal[5],.82);
  arc(R*(.28+3.1*sqrt(u)),0,tau,pal[7],R*.044*(1-u));
  let rnd=randomize(2121);
  for(let i=0;i<56;i++){
   let a=rnd()*tau,d=R*(.44+2.2*u+rnd()),v=R*(2+rnd()*2.5);
   path([cos(a)*d,sin(a)*d,cos(a-.008)*v,sin(a-.008)*v,cos(a+.008)*v,sin(a+.008)*v],pal[7]+'81')
  }
  c.restore()
 }
 let shock=pulse*(s?.047:.028)*R;c.translate(shock*sin(age*.145),shock*cos(age*.15));
 let zoom=lessMotion?1:1-pow(1-fade,3)*.76*cos(PI*fade*1.21)+pulse*.054;
 let radius=R;R*=1.27;
 crystal(e.id,clock,zoom,e.damage,0,(1-zoom)*1.5,limit(e.level));
 for(let j=all.length-1;j>=0;j--){
  let o=all[j],t=(at-o.at)/1000;if(t<0||!o.kind)continue;if(t>.88)break;
  let f=t/(o.smash?.47:.30);
  if(f<1&&!lessMotion){
   c.save();c.globalAlpha=(1-f)**1.74;
   crystal(o.old,clock,1,o.smash?0:0,pow(f,.76)*2.8,0,o.n,o.smash?-1:o.part);c.restore()
  }
  let u=t/(o.smash?.87:.48);
  if(u<1&&!lessMotion)sparks(o,u,o.smash?95:21)
 }
 R=radius;
 if(e.kind&&age<172){
  c.save();c.globalCompositeOperation='lighter';glow(0,0,R*(s?1.1:.71),gems[e.old][8],pulse*.8);c.restore()
 }
 if(!idle&&age<(s?560:341)){
  let u=age/(s?560:341),sz=R*(s?.385:.285),label=s?e.old===7?'CROWN!':e.kind===2?'PERFECT!':'SMASH!':e.kind?'+'+e.gain:'MISS';
  c.save();c.globalAlpha=clamp((1-u)*3.3);c.translate(s?0:(e.key>1?1:-1)*R*.81,R*((s?-.15:-.16)-.41*u));c.rotate(-.098);
  c.font=sz+'px Race';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle='#190c26';c.lineWidth=.154*sz;c.strokeText(label,0,0);c.fillStyle=e.kind?white:hot;c.fillText(label,0,0);c.restore()
 }
 c.restore();
 let f=mobile?min(w*.112,h*.064):min(w*.075,h*.126),lx=mobile?w*.159:w*.186,base=mobile?h*(duel?.109:video?.152:tiny?.174:.157):Y,tag=clamp(f*.256,11,16);
 let pct=sprint?clamp(e.hits/41):clamp(secs/30000);
 if(video){textAt('SHATTER',X,h*.049,w*.093,'Race',white)}
 let idx=String(e.level+1).padStart(2,'0');
 if(!duel&&!video&&!tiny){
  let low=mobile||w<1080,progressY=low?h*.959:h*.061;
  if(!ghost||!idle||!low)collection(e,X,progressY,min(w*.073,h*.043,40));
 }
 if(!duel&&!video&&mobile&&!tiny)base=max(base,92);
 if(duel)textAt('P'+duel,X,base-f*.59,tag,'DM',duel===1?ink[0]:ink[1]);
 textAt(duel?'SCORE':'S C O R E',lx,base-f*.656,tag,'DM',soft);
 textAt(e.score.toLocaleString('en-US'),lx,base,f*(1+pulse*.06),'Race',white,'center',lx*1.86);
 textAt(sprint?'SPRINT':duel?'TIME':'T I M E',w-lx,base-f*.656,tag,'DM',soft);
 textAt(sprint?(max(0,e.level>=8?e.at:at)/1000).toFixed(2):(max(0,secs)/1000).toFixed(1),w-lx,base,f,'Race',secs<5000?hot:white,'center',lx*1.82);
 let statY=mobile?base:base+f*.79,bx=mobile?X:lx;
 let chain=e.combo>0||duel||video;
 if(mobile&&!duel)textAt(chain?'COMBO':idx+' / '+p[0],bx,chain?statY-f*.61:statY,tag,'DM',soft);
 if(chain||!mobile)textAt(chain?(mobile?e.combo+'  ×'+multi(e.combo):e.combo+'  STREAK   ×'+multi(e.combo)):'×1  COMBO',bx,statY,f*(mobile?.69:.345),'Race',e.combo>=8?ink[1]:p[7]);
 if(!mobile){
  let unit=f*.14;
  for(let i=0;i<12;i++){c.fillStyle=pct*12>i?secs<5000?hot:white:'#ffffff33';c.fillRect(w-lx+unit*(i-5.89),statY-unit*.36,unit*.76,unit*.72)}
 }
 if(!idle||duel){rect(0,0,w*pct,3,0,secs<5000?hot:p[6])}
 const y=h*(tiny?.53:.563),l=limit(e.level);
 for(let i=0;i<l;i++){let dx=min(h*.024,w*.056),xx=X+(i-(l-1)*.5)*dx;
  rect(xx-dx*.386,y,dx*.772,max(3,dx*.186),2,i<e.damage?white:'#ffffff61')}
 if(!idle&&rival&&rival.length&&!video&&!duel){
  let ref=rival.findLast(q=>q.at<=at)?.score||0,delta=e.score-ref;
  if(sprint)delta=e.hits-(rival.findLast(q=>q.at<=at)?.hits||0);
  textAt((delta>0?'+':'')+delta+'  /  '+(sprint?'DEMO':rival===ghost?'RIVAL':'BEST'),mobile?X:lx,mobile?base+f*.62:base+f*1.25,tag,'DM',delta>=0?ink[3]:ink[2])
 }
 keyboard(w,h,e,at,all,duel,keys,idle);sequence(e,w,h,at,duel);
 let label=video?'CAN YOU BEAT IT?':duel?idx+'  /  '+p[0]:idle?(keys?'Match the first arrow with D F J K or the arrow keys':'Tap the matching key below'):idx+'  /  '+p[0]+'    ·    '+(l-e.damage)+' LEFT';
 if(sprint&&!video)label=idle?'41 hits. No misses. Beat 8.78s.':e.hits+' / 41    ·    '+e.mistakes+' MISSED';
 textAt(label,X,h*(tiny?.756:.759),video?w*.044:duel||!idle?clamp(h*.02,12,17):clamp(h*.023,14,21),video?'Race':idle?'Grotesk':'DM',idle||video?white:soft,'center',w*.94);
 if(idle&&!duel&&!video&&!tiny){
  textAt(sprint?(keys?'D F J K    /    ARROW KEYS':'TAP THE MATCHING KEY'):ghost?'BEAT  '+ghost.at(-1).score.toLocaleString('en-US'):'',X,h*.953,14,'DM',ink[1]);
 }
}
const outlines=forms.map(([verts])=>{let i=verts.findIndex(v=>v[2]>0);return verts.slice(0,i)});
const contourSizes=[24,10,7,26,5,17,37,8,14,12];
function collection(e,x,y,d){
 let first=e.level<8?0:8+floor((e.level-8)/10)*10,n=first?10:8;
 let firstX=x-(n-1)*d*.5;
 for(let j=0;j<n;j++){
  let l=first+j,id=l%10,v=outlines[id],col=gems[id][6],now=l===e.level,done=l<e.level,sz=d*(id===7?.406:now?.327:.251),cx=firstX+j*d;
  if(j<n-1)line(cx+d*.33,y,cx+d*.65,y,done?'#ffffffa1':'#ffffff2b',1);
  if(now||id===7)glow(cx,y,d*.75,col,.27);
  let points=v.slice(0,contourSizes[id]).flatMap(q=>[cx+q[0]*sz,y+q[1]*sz]);
  path(points,done||now||id===7?col:'#100e1c',now?white:done||id===7?col:'#9893aa',1.24);
  if(now)disc(cx,y+d*.481,1.6,white)
 }
}
