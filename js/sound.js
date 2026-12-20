/* Optional local soundscape. The AudioContext is created by the sound switch. */
(() => {
  'use strict';
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context)return;
  let ctx,out,bed,breeze,trail,noise,enabled=false,previous=-1;
  let timer,foot=0,chirp=0,sampleTime=-1,stopped=false;
  const gain=(to,value)=>{
    const node=ctx.createGain();
    node.gain.value=value;node.connect(to);return node;
  };
  function filtered(to,freq,q,level) {
    const filter=ctx.createBiquadFilter();
    filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q;
    const amp=gain(to,level);
    filter.connect(amp);
    const wind=ctx.createBufferSource();
    wind.buffer=noise;wind.loop=true;wind.connect(filter);wind.start(0,Math.random()*3);
    return {amp:amp.gain,freq:filter.frequency};
  }
  function setup() {
    ctx=new Context();
    out=gain(ctx.destination,0);bed=gain(out,0);
    noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    breeze=filtered(bed,340,1,.18);
    trail=filtered(bed,1650,.7,.035);
    filtered(bed,108,.85,.28);
  }
  function ping(time,hz,end,level,duration) {
    const voice=ctx.createOscillator(),env=gain(out,0);
    voice.frequency.setValueAtTime(hz,time);
    voice.frequency.exponentialRampToValueAtTime(end,time+duration*.8);
    env.gain.setValueAtTime(.0001,time);
    env.gain.exponentialRampToValueAtTime(level,time+.018);
    env.gain.exponentialRampToValueAtTime(.0001,time+duration);
    voice.connect(env);voice.start(time);voice.stop(time+duration+.035);
  }
  function cue(i){
    if(!enabled||document.hidden||ctx.state!=='running')return;
    const t=ctx.currentTime+.014,note=[329.63,369.99,392,440,493.88,587.33,659.25,739.99,783.99][i];
    ping(t,note,note,.082,.89);
    ping(t+.1,note*1.5,note*1.5,.042,.87);
    if(i===8)ping(t+.23,note*2,note*2,.032,1.07);
  }
  function step(t,intensity){
    // A short filtered crunch and muted low foot strike.
    const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),env=gain(bed,0);
    src.buffer=noise;src.connect(f);f.type='lowpass';f.frequency.value=1420;
    f.frequency.exponentialRampToValueAtTime(350,t+.14);f.connect(env);
    env.gain.setValueAtTime(.0001,t);
    env.gain.exponentialRampToValueAtTime(.16+.12*intensity,t+.009);
    env.gain.exponentialRampToValueAtTime(.0001,t+.164);
    src.start(t,Math.random()*3);src.stop(t+.18);
    ping(t,109,51,.046+.012*intensity,.114);
  }
  async function toggle(){
    try{
      if(!ctx)setup();
      clearTimeout(timer);
      enabled=!enabled;
      if(enabled){
        // A browser without an audio device may leave resume() pending.
        // Keep navigation responsive and let the visitor try again.
        let timeout;
        try{
          await Promise.race([ctx.resume(),new Promise(resolve=>{timeout=setTimeout(resolve,1700);})]);
        }finally{clearTimeout(timeout);}
        if(ctx.state!=='running'){
          enabled=false;
          out.gain.value=0;
          return null;
        }
        if(enabled){
          out.gain.setTargetAtTime(.58,ctx.currentTime,.048);
          chirp=ctx.currentTime+2;sampleTime=-1;cue(0);
        }
      }else{
        out.gain.setTargetAtTime(0,ctx.currentTime,.024);
        timer=setTimeout(()=>{if(!enabled&&ctx.state==='running')ctx.suspend().catch(()=>{});},190);
      }
      return enabled;
    }catch{enabled=false;return null;}
  }
  function update(run,energy,p,paused,phase) {
    if(!enabled||ctx.state!=='running')return;
    const t=ctx.currentTime;
    if(stopped!==paused||sampleTime<0){
      stopped=paused;bed.gain.setTargetAtTime(paused?0:1,t,.08);
    }
    if(paused)return;
    if(sampleTime<0||t-sampleTime>.08){
      sampleTime=t;
      const night=Math.max(0,Math.min(1,p-4,7-p));
      breeze.freq.setTargetAtTime(290+Math.sin(.62*t)*82+energy*345,t,.23);
      breeze.amp.setTargetAtTime(.17+.08*Math.sin(.33*t)+energy*.095,t,.32);
      trail.amp.setTargetAtTime(run?.009:.025+.033*energy,t,.08);
      trail.freq.setTargetAtTime(1120+300*Math.sin(1.32*t)+energy*520,t,.15);
      if(t>chirp&&night<.45){
        chirp=t+8+Math.random()*14;
        const f=1740+Math.random()*275;
        ping(t,f,f*1.4,.017,.14);
        ping(t+.16,f*1.3,f*.85,.013,.21);
      }
    }
    const stride=Math.floor((phase+.18)/Math.PI)%2;
    if(run&&stride!==previous&&t>foot){foot=t+.161;step(t+.006,energy);}
    previous=stride;
  }
  function suspend(hidden) {
    if(!enabled)return;
    (hidden?ctx.suspend():ctx.resume()).catch(()=>{});
  }
  window.TrailSound={toggle,cue,update,suspend};
})();
