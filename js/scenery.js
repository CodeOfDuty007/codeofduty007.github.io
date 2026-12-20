/* The mountain course. Each stop has a cached sky and treeline, an independent
   moving range, and a bank of much closer firs. The foreground animates the
   athlete, trail, water, birds and dust. All coordinates are in world units. */
(() => {
  'use strict';
  const {min,max,abs,cos,sin,round,ceil,floor,PI,atan2,pow}=Math;
  const TAU=2*PI;
  const clamp=(x,a=0,b=1)=>max(a,min(b,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
  const mod=(x,m)=>(x%m+m)%m;
  function random(i){
    let a=Math.imul(i^1907,0x744658b9);
    a=Math.imul(a^(a>>>16),0x472aa495);
    a=Math.imul(a^(a>>>12),0x1367824b);
    return ((a^(a>>>13))>>>0)/4294967296;
  }
  function noise(x,seed=0){
    const i=floor(x),u=x-i;
    return mix(random(i+seed),random(i+1+seed),u)-.5;
  }
  function ridge(x,seed){
    return .48*noise(x*.009,seed)+.28*noise(x*.018,seed+1122)+.12*noise(x*.053,seed+42)
      +.08*noise(x*.11,seed+133)+.035*noise(x*.215,seed+64)+.025*noise(x*.513,seed+11);
  }
  function line(c,x,y,a,b,color,w){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
  }
  function dot(c,x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
  }
  function gradient(c,x1,y1,x2,y2,colors){
    const g=c.createLinearGradient(x1,y1,x2,y2);
    for(const [at,color] of colors)g.addColorStop(at,color);
    return g;
  }
  function glow(c,x,y,r,color,a=1) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color+'ff');g.addColorStop(.28,color+'ac');g.addColorStop(.64,color+'43');g.addColorStop(1,color+'00');
    c.save();c.globalAlpha*=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  }
  // Zenith, middle sky, horizon, sun, reflected light, far ridge, glacial moraine,
  // middle forest, near forest, water and shore. The inks change with the route.
  // Geographic order is independent of the print IDs so shared links and
  // cached artwork can survive the addition of new stops.
  const order=[0,6,1,2,7,3,8,4,5];
  const finalStop=order.length-1;
  const heights=[549,549,531,525,584,546,544,557,536];
  const plates=[
    ['0b3c59','438396','ffd28e','fff0b0','ffaf5c','a68674','525566','244155','123243','568390','103545'],
    ['0c4263','3895ac','ffeccc','fff8de','ffe297','9daeb0','476c80','245866','154552','55b2b6','113945'],
    ['272949','ae5366','ffb579','ffdd84','ff7544','a46763','694052','403047','262139','ad6064','291f32'],
    ['050e28','122a4f','686997','d4e5f0','8cb6f0','474d81','2c3965','18284e','0e1e3d','2c4572','09182d'],
    ['1f3059','8b799f','ffb77a','ffd192','ff995c','ad7282','624e70','393555','22293f','9d7f89','142332'],
    ['104d6b','418aa0','ffdc93','fff1b0','ffc15c','997f77','575563','234359','11394b','478895','123043'],
    ['0d465a','479f9f','ffdf9d','fff8d0','ffcc7d','9fa582','46696a','245954','0e4347','4aa7a0','103b40'],
    ['1c2048','685085','ff936c','ffda8a','ff765d','965372','5b4065','352c55','201e42','9d5b77','171834'],
    ['041732','0b475e','619a9a','deffdc','70e5cc','40748b','244d6b','12334a','0b233d','245570','091b2f']
  ].map(row=>row.map(s=>[0,2,4].map(offset=>parseInt(s.slice(offset,offset+2),16))));
  const inks=order.map(id=>plates[id]);
  const plate=i=>'range-'+order[i];
  function ink(p,i){
    const a=inks[floor(p)][i],b=inks[ceil(p)][i],u=smooth(0,1,p%1);
    return '#'+a.map((v,j)=>round(mix(v,b[j],u)).toString(16).padStart(2,'0')).join('');
  }
  function sample(arr,p){return mix(arr[floor(p)],arr[ceil(p)],smooth(0,1,p%1));}
  function ground(x){
    const a=x*TAU/3000;
    return -31*sin(a)-13*sin(2*a+.06)-5*sin(3*a-.3)-2*sin(6*a+.7);
  }
  function strip(c,img,period,offset,y,h,from,to) {
    if(!img)return;
    const x0=from-mod(from+offset,period);
    for(let x=x0;x<to;x+=period)c.drawImage(img,x,y,period+.52,h);
  }
  function pine(c,atlas,index,x,y,h,w=.5){
    if(!atlas)return;
    const n=abs(index)%8,sw=atlas.width/4,sh=atlas.height/2;
    c.drawImage(atlas,(n%4)*sw,floor(n/4)*sh,sw,sh,x-h*w*.5,y-h,h*w,h*1.045);
  }
  // Mountain, shadow, and tree lines are all traced in the same projection.
  function silhouette(c,w,to,color,height,trees,shift,seed) {
    const pad=c.pad||0;
    c.fillStyle=color;c.beginPath();c.moveTo(-5-pad,to);
    for(let x=-4-pad;x<=w+4+pad;x+=2) {
      const y=height(x);
      if(trees){
        const k=floor((x+shift)*.5);
        const t=trees*(.17+random(k+seed)*.83);
        c.lineTo(x-1,y);c.lineTo(x,y-t);c.lineTo(x+1,y-1);
      }else c.lineTo(x,y);
    }
    c.lineTo(w+6+pad,to);c.closePath();c.fill();
  }
  function lookOut(c,x,y,s,night) {
    c.save();c.translate(x,y);c.scale(s,s);c.lineCap='round';
    for(const i of [-1,1]){
      line(c,14*i,0,11*i,-48,'#172234',3);
      line(c,14*i,0,-11*i,-21,'#172234',1.9);
      line(c,12*i,-21,-11*i,-44,'#172234',2);
    }
    line(c,8,-64,8,-91,'#172234',1.4);
    c.fillStyle='#132434';c.fillRect(-18,-66,36,20);c.fillRect(-24,-48,48,4);
    for(let i=-2;i<3;i++){
      c.fillStyle=night>.5?'#ffc25e':'#d57441';
      c.fillRect(i*6-2.4,-64,4.5,11);
    }
    c.fillStyle='#152437';c.beginPath();c.moveTo(-24,-65);c.lineTo(1,-76);c.lineTo(24,-65);c.fill();
    line(c,-24,-64,1,-75,'#ed7b3d',1.75);
    dot(c,8,-91,1.6,'#ff5522');
    if(night>.5)glow(c,-2,-58,37,'#ff7833',.55);
    c.restore();
  }

  class Scenery {
    constructor(bg,fg,repaint,loadError) {
      this.bg=bg;this.fg=fg;
      this.b=bg.getContext('2d',{alpha:false});
      this.f=fg.getContext('2d');
      this.images={};this.loading=new Set();
      this.time=0;this.roll=0;this.phase=.42;this.travel=0;this.px=0;this.py=0;
      this.gait=0;this.run=false;this.turn=1;
      this.changed=true;this.prints=new Map();this.banks=null;
      this.repaint=repaint;this.loadError=loadError;
      this.request(['range-0','trail','pines','verge','clouds']);
      this.resize();
    }
    request(names) {
      for(const name of names){
        if(this.loading.has(name))continue;
        this.loading.add(name);
        const img=new Image();
        img.decoding='async';
        img.onload=()=>{
          // Decode large transparent WebP sources once. Keeping each print at its
          // required size avoids per-frame decompression during a crossing.
          const print=document.createElement('canvas');
          const maxWidth=Math.max(this.bg.width*1.15,this.bg.height*1.4,1420);
          const size=name.startsWith('range-')?Math.min(1,maxWidth/img.width):
            name==='trail'||name==='verge'?Math.min(1,Math.max(.65,this.bg.height/1200)):1;
          print.width=round(img.width*size);print.height=round(img.height*size);
          const brush=print.getContext('2d');
          brush.imageSmoothingQuality='high';
          brush.drawImage(img,0,0,print.width,print.height);
          this.images[name]=print;
          if(name==='pines'||name==='clouds'){
            this.banks=null;this.prints.clear();
          }else if(name.startsWith('range-')){
            this.prints.delete(order.indexOf(Number(name.slice(6))));
          }else if(name==='aurora'){this.prints.delete(5);this.prints.delete(6);}
          this.changed=true;
          this.repaint();
        };
        img.onerror=()=>{
          if(name==='pines'||name==='clouds')this.images[name]=document.createElement('canvas');
          this.loadError(name);this.repaint();
        };
        img.src=new URL('assets/'+name+'.webp',document.baseURI).href;
      }
    }
    prepare(p){
      const i=round(p);
      this.request([plate(i)]);
      if(i===5||i===6)this.request(['aurora']);
    }
    preload(){
      if(navigator.connection?.saveData)return;
      this.request(order.slice(1).map(n=>'range-'+n).concat('aurora'));
    }
    resize(){
      const r=this.bg.getBoundingClientRect(),a=r.width/max(1,r.height);
      const dpr=min(window.devicePixelRatio||1,2.15,sqrtArea(r.width,r.height));
      this.w=1000*a;
      this.slim=1-smooth(.66,1.24,a);
      for(const canvas of [this.bg,this.fg]) {
        canvas.width=max(1,round(r.width*dpr));canvas.height=max(1,round(r.height*dpr));
        canvas.getContext('2d').setTransform(canvas.width/this.w,0,0,canvas.height/1000,0,0);
      }
      this.prints.clear();this.banks=null;
      this.changed=true;
    }
    makeLayer(top,bottom,pad) {
      const w=this.w+2*pad,h=bottom-top;
      const bitmap=document.createElement('canvas');
      const s=Math.min(1.62,this.bg.height/1000,Math.sqrt(1690000/(this.w*1000)));
      bitmap.width=ceil(w*s); bitmap.height=ceil(h*s);
      const c=bitmap.getContext('2d');
      c.scale(bitmap.width/w,bitmap.height/h);
      c.translate(pad,-top);c.pad=pad;
      return {c,bitmap,top,h,pad,w};
    }
    geometry(p){
      const sl=this.slim,q=1-.29*sl;
      return {
        sx:this.w*(sample([.514,.529,.559,.494,.52,.518,.507,.507,.533],p)-.226*sl-.103*sl*sample([0,0,0,0,0,1,.84,0,0],p)),
        sy:mix(sample([310,271,239,310,356,235,290,319,288],p),sample([508,499,498,510,527,477,481,513,512],p),sl),
        radius:sample([63,51,47,68,55,44,36,64,71],p)*q,
        horizon:609+sl*79,night:sample([0,0,0,0,0,1,.84,0,0],p)
      };
    }
    printStop(p){
      const cached=this.prints.get(p);
      if(cached)return cached;
      const w=this.w,sl=this.slim,q=1-.29*sl,d=this.images,u=0,v=0;
      const {sx,sy,radius,night,horizon}=this.geometry(p);
      const pad=ceil(w*.12+30);
      const color=Array.from({length:11},(_,i)=>ink(p,i));
      const sky=this.makeLayer(0,horizon+8,pad);
      let c=sky.c;
      c.fillStyle=gradient(c,0,0,0,horizon,[[0,color[0]],[.36,color[1]],[.82,color[2]],[1,color[4]]]);
      c.fillRect(-pad,0,w+pad*2,1000);
      if(night>.002) {
        c.save();c.globalAlpha=night;
        if(d.aurora){
          if(p===6){c.save();c.translate(w,35);c.scale(-1,1);c.globalCompositeOperation='screen';}
          c.drawImage(d.aurora,-pad,0,w+pad*2,555+sl*120);
          if(p===6)c.restore();
        }
        for(let i=0;i<350;i++)dot(c,random(i+84301)*w,random(i+71430)*490,random(41241+i)*1.17+.2,'#e3fbffad');
        c.restore();
      }
      glow(c,sx,sy,(475-night*147)*q,color[4],.93-night*.52);
      glow(c,sx,sy,186*q,color[3],.78-night*.46);
      if(d.clouds){
        c.save();
        c.globalAlpha=.58-night*.54;
        const cw=max(w*1.8,1600*q),ch=398*q;
        c.drawImage(d.clouds,(w-cw)*.49-p*85*q+u*11,31+sl*154+v*7,cw,ch);
        c.globalAlpha=.32-night*.28;
        c.drawImage(d.clouds,(w-cw)*.1-p*142*q+u*19,233+sl*168+v*11,cw*.92,ch*.52);
        c.restore();
      }
      if(night<.99)glow(c,sx,sy,radius*1.6,color[3],.4*(1-night));
      for(let j=0;j<3;j++) {
        const shift=125*p*(j+1)-u*(2+j*5);
        c.save();c.globalAlpha=.32+.13*j;
        silhouette(c,w,horizon+3,color[5],x=>{
          let xx=x/q+shift;
          return horizon-(205-j*39)*q+q*(ridge(xx,1422+j*72)*158+47*sin(xx*.00313+j*1.58));
        },0,0,j);c.restore();
      }
      const lake=this.makeLayer(horizon-466*q,horizon+300*q,pad);
      c=lake.c;
      const img=d[plate(p)];
      const width=max(w*1.055,(1-sl)*1420+sl*803),height=heights[order[p]]-sl*123;
      const reflection=img?[[img,w*(.765+.024*sl)-width*.5,width,height,1]]:[];
      // Morning atmospheric glow at the mouth of the pass.
      glow(c,sx,horizon-97*q,366*q,color[4],.64-night*.45);
      const valley=w*mix(.571,.439,sl)-sin(p*TAU)*q*63;
      const forest1=x=>{
        const xx=x/q+365*p-u*16;
        const f=clamp(abs(x-valley)/w*1.84,0,.94);
        return horizon-q*(46+pow(f,1.22)*164+ridge(xx,9635)*93+24*sin(xx*.0073))+v*8;
      };
      const forest2=x=>{
        const xx=x/q+491*p-u*24;
        const f=clamp(abs(x-valley)/w*1.75,0,.94);
        return horizon-q*(17+pow(f,1.57)*119+ridge(xx,305)*81+15*cos(xx*.0112))+v*11;
      };
      const tree1=gradient(c,0,horizon-275,0,horizon,[[0,color[6]],[1,color[5]]]);
      silhouette(c,w,horizon+4,tree1,forest1,3*q,p*365,425);
      const tree2=gradient(c,0,horizon-190,0,horizon,[[0,color[7]],[.86,color[6]],[1,color[6]]]);
      silhouette(c,w,horizon+2,tree2,forest2,7*q,p*491,84);
      c.save();
      c.globalAlpha=.53-night*.37;
      c.fillStyle=gradient(c,0,horizon-110*q,0,horizon+3,[[0,color[4]+'00'],[1,color[4]+'c0']]);
      c.fillRect(-pad,horizon-113*q,w+2*pad,120*q);
      c.restore();
      glow(c,sx-12,horizon-8,255*q,color[3],.6-night*.5);
      // Real scene reflection, compressed vertically and broken into ripples.
      const lakeHeight=278*q;
      c.fillStyle=color[6];
      c.fillRect(-pad,horizon,w+2*pad,lakeHeight+2);
      c.save();
      c.beginPath();c.rect(-pad,horizon,w+2*pad,lakeHeight);c.clip();
      c.translate(0,horizon);c.scale(1,-.53);
      for (const [img,x,width,height,opacity] of reflection) {
        c.globalAlpha=opacity*.73;
        c.drawImage(img,x,-height,width,height+2);
      }
      c.globalAlpha=.61;
      silhouette(c,w,0,color[6],x=>forest2(x)-horizon,3,0,0);
      c.restore();
      c.fillStyle=gradient(c,0,horizon,0,horizon+lakeHeight,[[0,color[9]+'76'],[.54,color[9]+'d4'],[1,color[10]]]);
      c.fillRect(-pad,horizon,w+2*pad,1000-horizon);
      glow(c,sx,horizon+8,188*q,color[4],.58-night*.31);
      for(let i=0;i<1280;i++){
         const y=random(i+1645)*205*q,x=(w+2*pad)*random(i+4675)-pad,l=(1+random(i+4541)*12)*(1+y/88);
         c.fillStyle=i%2?color[3]+'48':color[7]+'42';
         c.fillRect(x,horizon+y,l,.6+random(i)*1.35);
      }
      for(let i=0;i<216;i++){
        const y=random(i+7718)*198*q,x=sx+(random(i+3717)-.5)*(9+.8*y);
        c.fillStyle=color[3]+(i%3?'b6':'ff');
        c.fillRect(x,horizon+y,(random(i+177)*21+3)*q,random(i+576)*1.78+.6);
      }
      // Alternating tree-covered spits on the shore frame the valley.
      const far=valley+sin(p*3.6)*w*.06;
      for(let j=0;j<4;j++){
        const left=j%2===0;
        const edge=(left ? far-w*(.09+.061*j) : far+w*(.13+.047*j))+u*(15+j*7);
        const top=horizon+q*[19,26,60,74][j];
        const shift=p*(760+j*170)-u*(42+j*11);
        const hill=x=>{
          let dist=clamp((left?edge-x:x-edge)/w,0,.43);
          let rough=ridge(x/q+shift,519+j*300);
          return top-q*max(0,dist*(j<=1?315:500)+min(1,dist*14)*(rough*108+6*sin((x/q+shift)*.046)));
        };
        const height=x=>hill(x)+v*(8+j*5)*min(1,abs(edge-x)/w*11);
        c.save();
        c.beginPath();c.rect(left?-pad:edge,0,left?edge+pad:w-edge+pad,top+2);c.clip();
        silhouette(c,w,top+3,color[j<2?7:8],height,(j<2?12:23)*q,shift,91);
        c.restore();
        line(c,left?-pad:edge,top,left?edge:w+pad,top,color[3]+'6a',1.1);
        if(j>=2){
          for(let k=0;k<89;k++){
            const dx=random(611+k+j*733)*w*.33;
            const x=edge+(left?-1:1)*dx;
            if(x< -pad-50||x>w+pad+50)continue;
            pine(c,d.pines,k+j*5,x,height(x)+5,q*(8+random(k+142)*55)*smooth(0,80,dx));
          }
        }
      }
      // A narrow island with a fire lookout, just below the last switchback.
      for(const marker of [3,5]){
        const pos=w*(.864+(marker-p)*.89);
        if(pos<-.28*w||pos>w*1.22)continue;
        const y=horizon+93*q;
        const hill=x=>y-q*max(0,1-abs(x-pos)/(313*q))*(95+ridge((x-pos)/q,467)*62);
        c.save();c.beginPath();c.rect(pos-313*q,horizon-46*q,626*q,140*q);c.clip();
        silhouette(c,w,y+2,color[10],hill,5*q,0,1);
        for(let i=0;i<100;i++){
          const dx=(random(i+1374)-.5)*548*q;
          if(abs(dx)>32*q)pine(c,d.pines,i,pos+dx,hill(pos+dx)+6,random(i+844)*33*q+6);
        }
        c.restore();
        lookOut(c,pos,hill(pos)+4,q*.97,night);
      }
      const print={sky,lake};
      // Limit retained memory even on wide screens.
      if(this.prints.size>=3){
        const farthest=[...this.prints.keys()].sort((a,b)=>abs(b-p)-abs(a-p))[0];
        this.prints.delete(farthest);
      }
      this.prints.set(p,print);
      return print;
    }
    printBanks(){
      const w=this.w,q=1-.29*this.slim,d=this.images,sl=this.slim;
      const {horizon}=this.geometry(0);
      this.banks=this.makeLayer(horizon-320*q,1000,ceil(98*q));
      const c=this.banks.c;
      // Near banks hide the base of each tree, even in a tall phone viewport.
      for(const side of [0,1]){
        const turn=side?-1:1;
        const bankWidth=w*(side?.205:.269);
        const outer=side?w:0;
        const move=0;
        const start=outer+move;
        const bank=x=>{
          const frac=clamp((x-start)*turn/bankWidth,0,1.13);
          return horizon+q*(62+157*pow(frac,1.12)+ridge((x-start)/q,768+side)*92);
        };
        c.save();c.beginPath();
        c.rect(side?start-bankWidth:-200,horizon-188*q,side?bankWidth+260:bankWidth+200+move,500);c.clip();
        const coast=gradient(c,0,horizon,0,horizon+220*q,[[0,'#102d38'],[1,'#081e2b']]);
        silhouette(c,w,1000,coast,x=>bank(x)-4,18*q,move,168);
        c.restore();
        for(let i=0;i<65;i++){
          const dist=random(i+1492)*.97;
          const x=start+turn*bankWidth*dist;
          const base=bank(x)+q*18;
          const h=q*pow(1-dist*.91,1.33)*(49+random(i+825+side*81)*(side?287:312));
          pine(c,d.pines,i+side,x,base,h,.43+random(i+112)*.19);
        }
        for (let i=0;i<4;i++){
          const x=outer+turn*q*[5,89,45,138][i]+q*15*sin(i);
          const scale=mix(1,.48,sl);
          const h=q*[398,295,352,235][i]*scale;
          pine(c,d.pines,i+side+1,x,horizon+183*q,h,.44);
        }
      }
    }

    warm(p){
      if(!this.images.pines||!this.images.clouds||!this.images[plate(p)]||this.prints.has(p))return;
      this.printStop(p);
    }
    landscape(p) {
      const c=this.b,w=this.w,sl=this.slim,d=this.images;
      const q=1-.29*sl,u=this.px*q,v=this.py*q;
      const geo=this.geometry(p),{radius,night,horizon}=geo;
      const sx=geo.sx+u*5,sy=geo.sy+v*3;
      this.sx=sx;this.sy=sy;this.night=night;this.horizon=horizon;
      const i=floor(p),j=ceil(p),t=smooth(.05,.95,p-i);
      const a=this.printStop(i),b=i===j?a:this.printStop(j);
      if(!this.banks)this.printBanks();
      const paint=(layer,x,opacity=1,y=0)=>{
        if(opacity<=.001)return;
        c.globalAlpha=opacity;
        c.drawImage(layer.bitmap,x-layer.pad,layer.top+y,layer.w,layer.h);
        c.globalAlpha=1;
      };
      if(t<.999)paint(a.sky,u*5+(i-p)*w*.04);
      if(t>.001)paint(b.sky,u*5+(j-p)*w*.04,t);
      const sun=ink(p,3);
      dot(c,sx,sy,radius,sun);
      if(night>.02){
        c.save();c.globalAlpha=night*.13;
        for(let k=0;k<10;k++){
          const angle=random(k+134)*TAU,r=random(k+9413)*radius*.73;
          dot(c,sx+r*cos(angle),sy+r*sin(angle),random(k+130)*9,'#315073');
        }c.restore();
      }
      // Each checkpoint has a distinct mountain profile. Adjacent formations
      // cross the scene at a slower rate than the moraine or roadside trees.
      const spacing=max(w*.77,820*q);
      const peakx=w*(.765+.024*sl);
      for(let i=floor(p);i<=ceil(p);i++){
        if(i<0||i>finalStop)continue;
        const img=d[plate(i)],delta=i-p;
        if(!img||abs(delta)>.996)continue;
        const width=max(w*1.055,(1-sl)*1420+sl*803),height=heights[order[i]]-sl*123;
        const cx=peakx+spacing*delta+u*15;
        c.save();c.globalAlpha=1-smooth(.41,.997,abs(delta));
        c.drawImage(img,cx-width*.5,horizon-height+v*7,width,height+8);
        c.restore();
      }
      c.fillStyle=ink(p,9);
      c.fillRect(0,horizon+6,w,1000-horizon);
      // The retreating shore reveals the next valley as the peaks cross.
      paint(a.lake,u*24+(i-p)*w*.119,1-t*t,v*3);
      if(i!==j)paint(b.lake,u*24+(j-p)*w*.119,1-(1-t)*(1-t),v*3);
      paint(this.banks,56*u+q*22*sin(p*TAU*1.4),1,v*8);
    }
    // Three landmarks distinguish the personal chapters. Each follows the
    // same parallax camera and animation clock as the rider.
    waymarks(c,p,t) {
      const stop=round(p),sl=this.slim,q=1-.41*sl,w=this.w;
      if(![1,4,6].includes(stop))return;
      const fade=smooth(.48,.09,abs(p-stop));
      if(fade<.01)return;
      c.save();
      c.globalAlpha=fade;
      c.translate((stop-p)*w*.44+this.px*18*q,this.py*8*q);
      if(stop===1) {
        const balloon=(cx,cy,r,light,dark)=>{
          c.save();c.translate(cx,cy);c.scale(r,r);c.rotate(.036*sin(t*.44+cx*.001));
          for(const j of [-1,1]){
            line(c,j*6,31,j*4.5,42,'#253341',1.3);
            line(c,j*9,29,j*3,42,'#253341',.96);
          }
          c.fillStyle='#1e3441';c.fillRect(-5.5,41,11,7);
          c.fillStyle='#ae673c';c.fillRect(-5.2,42,8,4);
          line(c,-5.8,41,5.8,41,'#f1b563',1.4);
          const gore=(r,paint)=>{
            c.beginPath();c.moveTo(0,-29);
            c.bezierCurveTo(-r*.91,-29,-r*1.16,-10,-r*.87,2);
            c.bezierCurveTo(-r*.74,14,-r*.34,21,-r*.24,31);
            c.lineTo(r*.24,31);
            c.bezierCurveTo(r*.34,21,r*.74,14,r*.87,2);
            c.bezierCurveTo(r*1.16,-10,r*.91,-29,0,-29);
            c.fillStyle=paint;c.fill();
          };
          gore(30,dark);gore(26,'#ffcf77');gore(21,light);gore(13,'#ffe9a9');gore(6.7,light);
          gore(30,gradient(c,-25,0,26,5,[[0,'#fff7cc44'],[.3,'#ffeeaf00'],[.71,'#5b233b31'],[1,'#291934c9']]));
          line(c,-7,31,7,31,'#542737',3);line(c,-5,33,5,33,'#ff9d38',1.9);
          c.restore();
        };
        balloon(w*(.663-.074*sl)+q*14*sin(t*.24),mix(229,546,sl)+7*q*sin(.67*t),.49*q,'#11677a','#193342');
        balloon(w*(.594-.154*sl)+q*23*sin(t*.18),mix(172,511,sl)+13*q*sin(.48*t+.5),1.15*q,'#ef5533','#c43314');
      }
      if(stop===4){
        const valley=w*(.47-.45*sl),length=w-valley,base=mix(464,576,sl);
        const sag=u=>base-q*(225*u+96*u*u);
        const cabin=(u,dy,scale)=>{
          c.save();c.translate(valley+u*length,sag(u)+dy);c.scale(scale,scale);
          line(c,-6,-1,7,-5,'#0c1d33',3.5);
          line(c,0,-2,-2,11,'#142338',3);
          line(c,-2,10,4,13,'#142338',3);
          c.fillStyle='#131d37';
          c.beginPath();c.moveTo(-22,15);c.lineTo(-16,10);c.lineTo(16,10);c.lineTo(22,15);
          c.lineTo(20,42);c.lineTo(12,46);c.lineTo(-12,46);c.lineTo(-20,42);c.closePath();c.fill();
          c.fillStyle='#cb4128';c.fillRect(-19,32,38,9);
          c.fillStyle='#ff7840';c.fillRect(-19,33,24,7);
          line(c,-19,15,19,15,'#ff8c54',2);
          for(let k=-1;k<=1;k++){
            c.fillStyle=k>0?'#f09a67':'#ffda91';c.fillRect(-5+12*k,18,10,12);
          }
          glow(c,-10,23,27,'#ff8f39',.29);
          c.restore();
        };
        // The cable emerges from the shadow of the trees on the west side.
        c.lineWidth=1.9*q;
        c.strokeStyle=gradient(c,valley,0,w,0,[[0,'#0b183200'],[.17,'#0b18329a'],[1,'#0b1832ed']]);
        for(let n=0;n<2;n++){
          c.beginPath();
          for(let j=0;j<=104;j++)c.lineTo(valley+j*length/100,sag(j/100)+n*7*q);
          c.stroke();
        }
        for(let n=0;n<2;n++){
          const u=mod(n?.83-t*.023:.314+t*.023,1.15);
          c.globalAlpha=fade*smooth(.042,.145,u);
          cabin(u,n*7*q,(n?.72:.92)*q);
        }
      }
      if(stop===6) {
        // The nine stars trace the elevation profile, from trailhead to summit.
        const x0=w*(.51-.205*sl),sw=w*(.349+.177*sl),y0=mix(225,483,sl),sh=mix(106,61,sl);
        const stars=[[0,60],[.08,43],[.16,32],[.34,27],[.44,24],[.56,39],[.7,14],[.84,34],[1,9]];
        for(let n=0;n<stars.length;n++) {
          const [u,v]=stars[n],x=x0+sw*u,y=y0+sh*(v/65-.56);
          const luminance=.79+.21*cos(t*2.2-n*1.6);
          if(n){
            const [a,b]=stars[n-1];
            line(c,x0+sw*a,y0+sh*(b/65-.56),x,y,'#b6fdf998',1.38*q);
          }
          glow(c,x,y,20*q,'#82fcfa',luminance*.93);
          dot(c,x,y,(2.4+1.17*luminance)*q,'#effff4');
          if(n===8||n===3||n===0||n===6){
            const r=(5+8*luminance)*q;
            line(c,x,y-r,x,y+r,'#fbfff9d7',1.22*q);
            line(c,x-r*.66,y,x+r*.66,y,'#fbfff9d7',1.22*q);
          }
        }
      }
      c.restore();
    }

    summit(c,p,t){
      if(p<=finalStop-.27)return;
      // The last peak in the printed range is 57.2% across, 14.4% down.
      const w=this.w,sl=this.slim,q=1-.29*sl;
      const height=546-sl*123, width=max(w*1.055,(1-sl)*1420+sl*803);
      const x=w*(.765+.024*sl)+max(w*.77,820*q)*(finalStop-p)+this.px*q*15+width*.072;
      const y=this.horizon-height+(height+8)*.144+this.py*q*7+3;
      const wave=sin(t*3.2),tip=sin(t*3.2-.9);
      const scale=clamp((y-101)/43,.48,.94)*q;
      c.save();c.translate(x,y);c.scale(scale,scale);
      c.globalAlpha=smooth(finalStop-.26,finalStop-.006,p);
      line(c,0,0,0,-44,'#122d36',2.25);
      dot(c,0,-44,1.75,'#fff6d3');
      c.beginPath();c.moveTo(1,-42);
      c.bezierCurveTo(14,-46+wave*4,25,-37+tip*5,42,-42+tip*4);
      c.lineTo(33,-32+tip*5);c.lineTo(41,-24+tip*5);
      c.bezierCurveTo(23,-20+tip*4,13,-29+wave*4,1,-23);
      c.fillStyle='#fc5e21';c.fill();c.strokeStyle='#b6411b';c.lineWidth=1.2;c.stroke();
      c.fillStyle='#fff7d9';c.beginPath();c.moveTo(5,-29);c.lineTo(11,-38+wave*2);
      c.lineTo(17,-29);c.lineTo(13,-29);c.lineTo(11,-32);c.lineTo(9,-29);c.fill();
      c.restore();
    }
    atmosphere(c,p,t) {
      const w=this.w,q=1-this.slim*.29,sx=this.sx,night=this.night,y=this.horizon;
      c.save();
      for(let i=0;i<27;i++){
        const a=sin(i*59+t*1.52);
        if(a<=.2)continue;
        const x=sx+q*128*noise(i*4,66),dy=q*(6+126*random(i+22));
        line(c,x,y+dy,x+a*18*q,y+dy,'#fff7cfbb',1.19);
      }
      if(night>.05){
        for(let i=0;i<33;i++){
          const x=random(19181+i)*w,y=random(512+i)*400,r=sin(i*111+t*2.1);
          if(r>0){c.globalAlpha=r*night;dot(c,x,y,1.38,'#fbf5fa');}
        }
        const x=mod(t*360,w*3.7);
        if(x<w){c.globalAlpha=night*.73;line(c,x,86+x*.15,x-58,77+x*.15,'#e6fbfb',1.12);}
      }
      c.globalAlpha=1-night;
      c.lineCap='round';
      const bx=w*(.463-.192*this.slim)+q*(57*sin(t*.16)+48*sin(p*2))-17*this.px;
      const by=this.sy-q*(69-55*this.slim)+q*(17*sin(t*.274)-18*sin(p*.75));
      for(let i=0;i<6;i++){
        const x=bx+q*([33,-38,84,-11,-87,4][i]+sin(t*.59+i)*12);
        const y=by+q*([-21,-51,-42,-11,-32,-65][i]+8*cos(t*.51+i));
        const size=q*[9,7.6,5.2,8,6.7,5.2][i],wing=sin(3.01*t+i*6.1)*.37-.27;
        c.beginPath();
        c.moveTo(x-size,y+wing*size);
        c.quadraticCurveTo(x-.38*size,y+(wing-.25)*size,x,y+1);
        c.quadraticCurveTo(x+.38*size,y+(wing-.3)*size,x+size,y+(wing+.09)*size);
        c.strokeStyle='#222f36';c.lineWidth=1.23+size*.042;c.stroke();
      }
      c.restore();
    }
    foreground(p,t,boost) {
      const c=this.f,w=this.w,q=1-this.slim*.29,night=this.night;
      const isRun=this.run;
      const s=(isRun?1.51:1.66)*q;
      const x=w*(.657-.078*this.slim)+q*(12*sin(t*.4)+27*boost-14*this.px);
      const y=751+this.slim*34+6*sin(t*.74)*q;
      const belt=this.roll, unit=1.2*q;
      const h=x=>.72*q*(ground(belt+x/unit)-ground(belt));
      const span=isRun?35*s:53*s;
      const tangent=atan2(h(span)-h(-span),span*2);
      const slope=-.068+.03*sin(p*2.7)-.013*cos(t*.25);
      const dy=(h(span)+h(-span))*.5;
      c.save();c.translate(x,y);c.rotate(slope);
      // The moving track and rocks are one seamless strip. Anchor axle contact
      // to the road curve so both tyres stay planted across a change in grade.
      c.save();c.scale(unit,.72*q);
      const top=-190-ground(belt);
      strip(c,this.images.trail,3000,belt,top,502,-(w+380)/unit,(w+380)/unit);
      c.restore();
      if(night>.01) {
        c.save(); c.globalCompositeOperation='source-atop'; c.globalAlpha=night*.715;
        c.fillStyle='#0e2044';c.fillRect(-w-200,-135,w*2+400,580);
        c.restore();
      }
      if(night>.03){
        const bx=(isRun?28:60)*s,by=(isRun?-157:-112)*s;
        const g=c.createRadialGradient(bx,by,0,bx,by,310*q);
        g.addColorStop(0,'#fff5b8c7');g.addColorStop(1,'#fff5b800');
        c.save();c.globalAlpha=night;c.fillStyle=g;c.beginPath();c.moveTo(bx,by);c.lineTo(bx+344*q,25*q);c.lineTo(bx+345*q,by-4);c.fill();
        glow(c,bx,by,18*q,'#fff8be');c.restore();
      }
      c.save();c.translate(0,dy);c.rotate(tangent);
      c.fillStyle='#2717165c';c.beginPath();c.ellipse(-31*s,1.4*s,(isRun?54:98)*s,3.22*s,0,0,TAU);c.fill();
      if(!isRun) for(const i of [-1,1]){
        c.beginPath();c.ellipse(53*i*s,.74*s,13*s,1.8*s,0,0,TAU);c.fill();
      }
      c.restore();
      // Dust released behind a wheel or at a foot strike.
      for(let i=0;i<26;i++){
        const f=mod(t*(isRun?1.69:1.15)+random(i+531),1);
        const dx=-(isRun?34:56)*s-f*(66+60*random(i)+boost*108)*q;
        const yy=h(dx)-sin(f*PI*.8)*q*(7+41*random(i+132));
        c.globalAlpha=(1-f)*(.61+boost*.18)*(1-night*.65);
        dot(c,dx,yy,(1+random(i+894)*2.2)*q,'#ffe3a3');
      }
      c.globalAlpha=1;
      c.save();
      const size=1-.085*sin(this.turn*PI);
      c.translate(0,-q*14*sin(this.turn*PI));
      window.TrailAthlete.paint(c,isRun,0,dy,tangent,s*size,this.travel,this.phase);
      c.restore();
      if(night>.01){
        c.save();c.globalAlpha=night*.45;glow(c,(isRun?23:87)*s,(isRun?-161:-145)*s,14*q,'#fff2b5');c.restore();
      }
      c.restore();
      const vergeY=759+this.slim*43+5*sin(t*.62);
      c.save();c.translate(0,vergeY);c.scale(q,q);
      strip(c,this.images.verge,2400,belt*1.82,26,343,-80,w/q+90);
      c.restore();
      c.fillStyle=gradient(c,0,765,0,1000,[[0,'#03101b00'],[.28,'#06172127'],[.6,'#061721aa'],[1,'#03101bf5']]);
      c.fillRect(0,765,w,235);
      // Keep the tap and keyboard target steady while the rider bobs inside it.
      const footY=751+this.slim*34;
      this.actorBounds=[.657-.078*this.slim,(footY-170*s)/1000,(footY+10*s)/1000,(isRun?63:102)*s/w];
    }
    render(p,dt,boost,px,py,run,reduced) {
      if(!this.images.pines||!this.images['range-0']||!this.images.clouds||!this.images.trail){
        this.actorBounds=[.63,.51,.75,.11];
        return;
      }
      const targetX=reduced?0:px,targetY=reduced?0:py;
      const delta=1-Math.exp(-dt*6.7);
      this.px=reduced?0:mix(this.px,targetX,delta);
      this.py=reduced?0:mix(this.py,targetY,delta);
      this.time+=dt;
      if(this.nextRun!==run) {
        this.nextRun=run;
        this.turn=this.run===run?1:0;
      }
      this.turn=reduced?1:min(1,this.turn+dt*3.5);
      if(this.turn>=.5)this.run=run;
      const pace=this.run?293+boost*128:165+boost*347;
      const stride=pace*dt;
      this.travel+=stride;
      this.roll+=stride*(this.run?1.51:1.66)/1.2;
      this.phase=mod(this.phase+stride*(this.run?TAU/274:1/57),TAU);
      if(this.changed||this.lastP!==p||abs(this.lastX-this.px)>.012||abs(this.lastY-this.py)>.018){
        this.landscape(p);
        if(!this.painted){this.painted=true;this.bg.parentElement?.classList.add('painted');}
        this.changed=false;this.lastP=p;this.lastX=this.px;this.lastY=this.py;
      }
      this.f.clearRect(-1,-1,this.w+2,1002);
      this.atmosphere(this.f,p,this.time);
      this.waymarks(this.f,p,this.time);
      this.summit(this.f,p,this.time);
      this.foreground(p,this.time,boost);
    }
  }
  function sqrtArea(w,h){return Math.sqrt(2850000/max(1,w*h));}
  window.TrailScenery=Scenery;
})();
