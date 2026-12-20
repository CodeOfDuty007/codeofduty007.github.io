/* Original side-view character rig. Bike coordinates are centimetres from the rear hub. */
(() => {
  'use strict';
  const {sin,cos,hypot,atan2,PI,min,max,sqrt} = Math, TAU=PI*2;
  const ink='#081725', blue='#163046', lit='#3d5261', gold='#ffad57', red='#fb461b';
  const shapes=new Map();
  let c;
  function shape(d,fill,outline,thickness=1) {
    let p=shapes.get(d);
    if (!p) { p=new Path2D(d); shapes.set(d,p); }
    if(fill){ c.fillStyle=fill; c.fill(p); }
    if(outline){ c.strokeStyle=outline; c.lineWidth=thickness; c.stroke(p); }
  }
  function line(a,b,color,width) {
    c.beginPath(); c.moveTo(a[0],a[1]); c.lineTo(b[0],b[1]);
    c.strokeStyle=color; c.lineWidth=width; c.stroke();
  }
  function disk(x,y,r,fill,stroke,width=1) {
    c.beginPath(); c.arc(x,y,r,0,TAU);
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function loc(x,y,angle=0){ c.save(); c.translate(x,y); if(angle)c.rotate(angle); }
  function end(){c.restore();}
  function offset(p,dx,dy,t=0){return [p[0]+dx*cos(t)-dy*sin(t),p[1]+dy*cos(t)+dx*sin(t)];}
  // Select the front or back solution to the two-bone chain for knees and elbows.
  function joint(a,b,l1,l2,side) {
    const x=b[0]-a[0], y=b[1]-a[1], d=max(0.001,hypot(x,y));
    const t=(d*d+l1*l1-l2*l2)/(2*d*d), r=sqrt(max(0,l1*l1/(d*d)-t*t))*side;
    return [a[0]+x*t-y*r, a[1]+y*t+x*r];
  }
  function segment(a,b,len){
    loc(a[0],a[1],atan2(a[0]-b[0],b[1]-a[1]));
    c.scale(1,hypot(b[0]-a[0],b[1]-a[1])/len);
  }
  function wheel(x,spin) {
    loc(x,0,spin);
    disk(0,0,32.25,null,ink,4.85);
    disk(0,0,32.82,null,'#9e7050',.88);
    disk(0,0,30,null,'#405061',.5);
    for (let s=0;s<24;s++) {
      const t=s*TAU/24;
      line([2*cos(t+1.25),2*sin(t+1.25)],[30*cos(t),30*sin(t)],'#102335ab',.43);
    }
    c.lineWidth=.93; c.strokeStyle='#d2d3bd'; c.beginPath();
    c.arc(0,0,31,1.15,1.47);c.stroke();
    c.beginPath();c.arc(0,0,31,4.33,4.46);c.stroke();
    line([0,-30],[0,-27.1],ink,.82);
    disk(0,0,7,'#64798970','#2a4251',.8);
    for(let i=0;i<6;i++) {
      c.rotate(PI/3);line([1,1],[6,2],'#213444',.62);
    }
    disk(0,0,2.6,ink);
    end();
  }
  function bicycle(spin,phase) {
    wheel(0,spin);wheel(106,spin);
    // Seat stays, tubes, forks and the cable housing.
    shape('M0 0L29 -44L43 6ZM29 -44L88 -52L91 -40L43 6M91 -40L106 0',null,ink,3);
    line([0,0],[29,-44],'#435662',1.6);
    line([2,.5],[43,6],ink,3.8);
    line([24,-58],[44,6],ink,4);
    line([27,-50],[42,3],'#67787a',1);
    line([28,-45],[88,-52],ink,4.7);
    line([28,-46.2],[88,-53.1],'#5d7279',1.2);
    line([89,-52],[92,-40],ink,6.4);
    line([92,-40],[43,6],ink,6.9);
    line([92,-39.2],[43,6.8],'#3c545f',1.55);
    line([92,-41],[46,3],'#254358',1.5);
    line([92,-40],[105,-2],ink,4.7);
    line([93,-39],[105,-6],'#f3662e',2.1);
    line([97,-26],[105,-6],blue,2.6);
    shape('M36 -41L59 -44L43 -25Z','#1d2a32',ink,1.1);
    line([38,-40],[56,-42],'#92735a',1);
    line([61,-9],[79,-26],'#fbe9ce',1.95);
    for(let x=63;x<80;x+=3.4)line([x,50-x],[x-2,53-x],ink,.73);
    // Under-saddle roll and saddle.
    shape('M9 -60L22 -59L21 -50Q19 -46 7 -52Z',blue,ink,1.6);
    line([11,-59],[10,-51],ink,2.2);
    line([7,-57],[14,-57],red,1.35);
    shape('M11 -63Q10 -66 17 -65Q21 -63 34 -63L38 -62L35 -60L18 -59Q12 -59 11 -63',ink);
    // Drop bars, stem and two brake cables.
    shape('M89 -51L86 -60L96 -62M95 -61C111 -62 110 -48 102 -47L97 -47',null,ink,3.55);
    shape('M99 -61Q99 -67 103 -66L104 -57L105 -51',null,ink,2.3);
    shape('M102 -59Q113 -43 93 -31M100 -60Q72 -55 85 -47',null,ink,.86);
    // Bottle and chainring.
    loc(52,-13,.8);
    shape('M-3 -11H2.7V-7L4 -5V7H-4V-5L-3 -7Z','#c5c5a5',ink,1.1);
    line([-4,-7],[3.6,-7],'#263c4c',2);
    line([-.5,-11],[-.5,-13],ink,1.5);line([-4,4],[4,4],ink,2.1);
    end();
    disk(0,0,6.5,'#223345',ink,.8); disk(0,0,4,null,lit,.9);
    disk(43,6,8.6,blue,ink,1.5);disk(43,6,6.1,ink,lit,.6);
    shape('M0 -6L43 -3M-1 6L0 12L40 15M0 0L-2 11',null,ink,1.2);
    disk(-2,11,2.2,ink);
    loc(43,6,phase);
    for(let n=0;n<5;n++){c.rotate(TAU/5);line([0,0],[8,0],lit,.6);}
    line([-16,0],[16,0],ink,2.7);
    end();
    disk(43,6,2,'#48575c',ink,.6);
  }

  function legs(hip,knee,ankle,footAngle,near,run) {
    segment(hip,knee,45);
    // The quadriceps and hamstrings follow the hip and knee.
    const skin=near?'#bb5c34':'#743729', glow=near?'#fc9953':'#ac5331', shade=near?'#723124':'#472537';
    shape('M-8 1Q-11 13 -6 25L-4.7 37Q-7 42 -3.5 49L3.8 48Q6 45 5 39L9 22Q13 3 6 -3Z',skin,ink,.77);
    shape('M4 17L-2 29L2.2 39L.5 47L4 46L5 37L7 29Z',shade);
    shape('M-5 32L-4 41L-5.1 43L-2 47L-2.6 40L-1.4 32Z',glow);
    shape('M-11 25Q-10 21 -11.5 12Q-14 -7 -4 -10Q6 -13 11 -4L11 15L7.2 29L6.3 32L-8.1 31Z',near?'#142a40':ink,ink,1);
    shape('M-11 14Q-3 12 4 1Q-1 4 3 0L10 -1L10 13L6 31L-7 30L-9 26L3 27L7 13L4 18L2 9Z',ink);
    if(near){
      shape('M-9 28L4 28L3 30L-8 30Z','#345066');
      shape('M-9 10Q-5 13 -2 15L-6 26L-8 22Z','#244259');
      shape('M-7 21H-1L1 23H-4L-7 25Z','#c4d4cb');
      line([9,0],[8.6,13],'#4b5960',.9);
    }
    end();
    segment(knee,ankle,43);
    shape('M-4 -2Q-5 3 -3.6 9L-3 19L-3.2 43L3.3 44Q3.6 31 5.8 24Q10.7 15 6.1 8L4 0Q3 -5 -4 -2Z',skin,ink,.78);
    shape('M0 3Q9 10 5.1 18L3.6 14L4 21L0 29Q3.8 17 0 12Z',shade);
    shape('M-4 1L-2 11L-.3 9Z',glow);
    // Ribbed socks.
    shape('M-3.7 24L6.2 24L3.2 40L3.6 45H-4.1Z',near?'#f1e8d3':'#9d9e90',ink,.68);
    shape('M3 25L.6 40L3.2 41L5.4 25Z',near?'#989b95':'#55606c');
    line([-3.6,26],[5.3,26],red,1.25);line([-3.5,28.3],[5,28.3],ink,.95);
    end();
    loc(...ankle,footAngle);
    shape('M-5.7 -2L-.3 -.5L3.7 -3L10 1L17 3.2L18.1 5.9L12 8L-5 7L-7 3Z',near?(run?'#ff5923':'#172f45'):ink,ink,1);
    shape('M-7 4L12 5L18 3.8L18.5 6.5L13 8.7L-6.2 7.6Z',near?'#ece2c9':'#879197',ink,.67);
    shape('M-5 -1L-2 2L1 2L0 4L-6 3Z',near?gold:'#9c6850');
    if(near){
      line([3,0],[8,1.9],'#ebe4cb',.85);
      line([6,1.4],[4,3.5],'#ffe4bd',.66);
    }
    end();
  }
  function arm(shoulder,elbow,wrist,near,running) {
    segment(shoulder,elbow,31);
    shape('M-5 -4Q-10 2 -6.5 14L-4 29Q-4 36 3.1 34Q5 31 5.6 23L6 7L4 -3Z',near?'#c96034':'#753525',ink,.9);
    shape('M-6.6 10L-4 27L-1 31L0 25L-1 20L0 12Z',near?'#fd9652':'#9a4b2e');
    shape('M-7 20L-9 4Q-9 -7 0 -8Q8 -9 8 2L7.4 19Z',near?red:'#ab2821',ink,.85);
    shape('M-8 1Q-5 -8 2 -7L5 -6L-4 -3L-5 5L-6 14Z','#ff9455');
    shape('M7 1L5 8L-7 14L-1 13L-6 18L7 18Z','#c42518');
    line([-6,17],[7,16],'#ffb165',1.35);
    end();
    segment(elbow,wrist,28);
    shape('M-3 -1Q-6 4 -4 12L-2 26L-3 29L3 28L4.8 13Q6.6 4 3 -2L0 -3Z',near?'#da6a36':'#83382a',ink,.9);
    shape('M4 2L0 6L3 5L-1 26L2 26L5 8Z',near?'#7b382c':'#522331');
    shape('M-3 4L-2 16L-.4 12L-.5 6Z','#ffa055');
    line([-2.8,24],[3,24],ink,3.4);
    if(near)line([-3.6,23.2],[-2.5,25.4],'#a1bdbb',1.2);
    end();
    loc(...wrist,running?-.51:0);
    shape('M-4 -2L.5 -4.4L3 -4.3L7 -2L7 2L4 5L0 4L-4 2Z',running?'#bd5730':ink,ink,.95);
    shape('M-2 -2L1 -3L4 -2L-.7 -.5Z',running?'#f78e4b':'#41566a');
    end();
  }

  function head(x,y,a,running) {
    loc(x,y,a);
    // Ear, brow, nose, jaw and glasses are drawn in head space.
    shape('M-7 7L-3 1L-8 -3L-2 -10L7 -9L10 -4L9 .4L12.5 4L10.4 5L9.3 9L7 12L2 11L-2 9L-4 12Z','#c46236',ink,.85);
    shape('M3 5L6 7L10 6L9 9L7 12L3 11L-2 7L-2 3Z','#452730');
    shape('M7 -3L9 -.2L12 4L9 4Z','#ff9a4c');
    shape('M-11 2L-8 -3L-11 -2L-8 -9L0 -11L5 -7L-.8 0L-2 3L-3 2L-5 6L-9 7L-8 4Z',ink);
    disk(-1,1,2.2,'#c86031');
    shape('M-1 -.4L10 -3.3L12 -2L10.4 1.5L5.9 2.6L4.1 .1Z',ink,ink,.7);
    shape('M5.8 -.6L10.8 -2L9.5 .2L7 .9Z','#86d3d5');
    if(!running) {
      shape('M-13 1L-15.3 -5Q-13 -15 -1 -16.4Q8 -18 13 -9L11 -5L5 -5L.7 -3L-3 -3L-6 .6Z','#162f43',ink,1.1);
      shape('M-13 -7Q-8 -16 3 -15L9 -13Q1 -12 -8 -3Z', '#f1dfc1');
      shape('M-14 -7L-10 -10L-11 -6L-3 -12L-1 -13L-7 -5L-2 -6L5 -12L11 -11L2 -4L-7 -.6L-12 0Z',ink);
      shape('M-14 -7L-7 -4L4 -8L11 -10L12 -8L4 -7L-8 -2L-14 -4Z','#ff5e29');
      line([-9,-1],[-3,3],ink,1.1);line([-3,3],[5,11],ink,1.35);line([2,-5],[1,7],ink,1.3);
    } else {
      shape('M-11 -1L-10 -7Q-7 -15 2 -14Q10 -13 10 -6L20 -4L18 -3L3 -4L-4 -4Z',red,ink,1);
      shape('M-9 -2L-6 -11L-1 -13L-2 -6L11 -6L20 -4L10 -3L-3 -4Z','#992e29');
      line([3,-9],[7,-8],'#fff8d8',1.7);
    }
    end();
  }
  function jersey(hip,shoulder,run) {
    segment(shoulder,hip,58);
    shape('M-7 -6Q-14 -1 -13 15L-12 29L-11 32L-13 35L-11 38L-13 44L-10 54L12 53L14 46L10 39Q11 26 14 15Q15 9 12 3L7 -5L2 -8Z',red,ink,1.15);
    shape('M-9 -1L-11 14L-9 24L-6 27L-9 30L-9 41L-6 46L-10 49L-11 43L-10 38L-12 35L-10 30L-12 17L-12 5Z','#ff9650');
    shape('M11 0L5 3L-1 14L1 23L-6 31L5 26L2 28L7 36L-6 41L3 40L0 43L-6 46L-9 52L12 53L13 46L7 40L10 39L9 33L12 19Z','#be281c');
    shape('M-10 49L-6 48L12 45L13 50L12 55L-10 54Z','#9a2420');
    shape('M-13 39L-5 38L-6 49L-11 50Z','#e33716');
    line([-11,49],[-8,50],gold,1);
    if(run){
      shape('M-13 35L-19 30L-18 7L-13 0L-1 -6L10 -4L12 4L15 8L13 22L9 27L5 31L-4 28L-13 29Z',blue,ink,1);
      shape('M-18 29L-14 6L-10 6L-10 25L-14 31L-13 36Z',ink);
      line([-12,26],[10,18],lit,1.6);line([-14,10],[-11,9],gold,2);
      shape('M10 8L15 9L13 19L9 21Z','#45616d');
      line([13,9],[14,5],'#c5cdb0',2);
    }
    end();
  }
  function bike(t,d,bob) {
    const phase=0.2+t, hip=[23+sin(t*2)*.75,-69+bob*1.05],
      shoulder=[68+sin(t*2-.5)*1.08,-102+bob*2.1],
      wrist=[99,-62];
    const leg=(a,near)=>{
      const pedal=[43+cos(a)*16.8,6+sin(a)*16.8];
      const shoeAngle=.13+.23*cos(a-.82);
      const ankle=offset(pedal,-8.6,-8.0,shoeAngle);
      const knee=joint(hip,ankle,45,44,-1);
      legs(hip,knee,ankle,shoeAngle,near,false);
      line([pedal[0]-4,pedal[1]],[pedal[0]+4,pedal[1]],ink,2.4);
      if(near)line([43,6],pedal,ink,2.65);
      disk(...pedal,1.3,lit);
    };
    leg(phase+PI,false);
    arm(shoulder,joint(shoulder,wrist,30,27,1),wrist,false,false);
    bicycle(d/34.5,phase);
    line(shoulder,offset(shoulder,13,-10),'#873824',12);
    head(shoulder[0]+16,shoulder[1]-13,.15+sin(t*2)*.023,false);
    jersey(hip,shoulder,false);
    leg(phase,true);
    arm(shoulder,joint(shoulder,wrist,30,27,1),wrist,true,false);
  }

  // Smooth gait cycle. The stance phase holds the shoe on the passing trail,
  // then the heel lifts, folds back and swings under the hip for the next step.
  const footfalls=[
    [0,30,-8,-.13],[.10,3,-8,.02],[.195,-23,-9,.12],[.258,-38,-18,.6],
    [.36,-52,-43,1.13],[.47,-42,-57,1.02],[.60,-15,-52,.79],
    [.73,10,-39,.32],[.86,32,-26,-.05],[.95,37,-13,-.22],[1,30,-8,-.13]
  ];
  function foot(phase) {
    let i=1;
    while(phase>footfalls[i][0])i++;
    const a=footfalls[i-1],b=footfalls[i];
    const v=(phase-a[0])/(b[0]-a[0]);
    const before=footfalls[i-2]||footfalls[9],after=footfalls[i+1]||footfalls[1];
    return [1,2,3].map(k=>a[k]+.5*v*(b[k]-before[k]+v*(2*before[k]-5*a[k]+4*b[k]-after[k]+v*(-before[k]+3*a[k]-3*b[k]+after[k]))));
  }
  function runner(t) {
    const phase=(t/TAU%1+1)%1;
    const bounce=cos(t*2-1.33);
    const hip=[-2,-88.2+bounce*3.9];
    const shoulder=[9+sin(t)*1.35,hip[1]-55.4+bounce*.5];
    const leg=(phase,near)=>{
      const [x,y,angle]=foot(phase);
      const ankle=[x,y],knee=joint(hip,ankle,45.5,44.5,-1);
      legs(hip,knee,ankle,angle,near,true);
    };
    const swing=(angle,near)=>{
      const turn=-cos(angle-.61)*.91-.12;
      const elbow=offset(shoulder,0,31,-turn);
      const wrist=offset(elbow,26,0,-.61-turn*.72);
      arm(shoulder,elbow,wrist,near,true);
    };
    leg((phase+.5)%1,false);
    swing(t+PI,false);
    line(shoulder,offset(shoulder,4.5,-13),'#933b27',12);
    jersey(hip,shoulder,true);
    head(shoulder[0]+6,shoulder[1]-18,sin(t*2)*.03,true);
    leg(phase,true);
    swing(t,true);
  }
  window.TrailAthlete={
    paint(ctx,run,x,y,angle,scale,travel,phase) {
      c=ctx;
      loc(x,y,angle); c.scale(scale,scale); c.lineCap='round'; c.lineJoin='round';
      if(run)runner(phase);
      else { c.translate(-53,-34.6);bike(phase,travel,cos(phase*2)); }
      end();
    }
  };
})();
