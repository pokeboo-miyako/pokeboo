/* 効果音。すべてその場で合成するので音声ファイルは不要。Snd.play(名前, 番号) */
window.makeSnd=function(AC){
let c=null,out,noise,mixBus=null,off=false;const KEY='pokeboo-mute';try{off=localStorage.getItem(KEY)==='1'}catch{}
const init=()=>{if(c)return;c=AC();const k=c.createDynamicsCompressor();k.threshold.value=-14;k.ratio.value=5;out=c.createGain();out.gain.value=off?0:1;out.connect(k);k.connect(c.destination);
 noise=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1};
const env=(t,a,v,d,to)=>{const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(to||out);return g};
const tone=(t,f0,f1,d,v,type='sine',to)=>{const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);o.connect(env(t,.004,v,d,to));o.start(t);o.stop(t+d+.05)};
const hiss=(t,f0,f1,q,d,v,a=.004,to)=>{const s=c.createBufferSource(),f=c.createBiquadFilter();s.buffer=noise;s.loop=true;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+a+d);s.connect(f);f.connect(env(t,a,v,d,to));s.start(t,Math.random()*.5);s.stop(t+a+d+.05)};
/* 琉球音階(ド ミ ファ ソ シ)の、はじく音 */
const SC=[0,4,5,7,11],hz=n=>392*2**((SC[((n%5)+5)%5]+12*Math.floor(n/5))/12);
const pluck=(t,n,v=.3)=>{const f=hz(n);tone(t,f*1.012,f,.42,v,'triangle');tone(t,f*2,f*2,.16,v*.35);tone(t,f*3.01,f*3,.07,v*.2,'square');hiss(t,2600,1800,1.5,.02,v*.5)};
const plop=(t,k=1,v=.45,to)=>{tone(t,190*k,85*k,.13,v,'sine',to);hiss(t,900*k,380,1.2,.07,v*.45,.004,to)};
const S={
 tap:t=>{tone(t,620,880,.09,.75,'triangle');hiss(t,2400,2000,2,.02,.4)},
 back:t=>tone(t,700,430,.11,.75,'triangle'),
 size:(t,i)=>[0,1,2].slice(0,i+1).forEach(k=>pluck(t+k*.07,k*2,.26)),
 rice:t=>{for(let i=0;i<9;i++)hiss(t+i*.028+Math.random()*.012,4200+Math.random()*2500,3000,3,.03,.2);tone(t+.24,150,75,.16,.4)},
 fish:(t,i)=>{for(let k=0;k<5;k++)plop(t+.2+k*.075,.9+i*.12+k*.05,.34);pluck(t,i,.18)},
 sauce:t=>{hiss(t,500,1300,2.5,.55,.6,.25);for(let k=0;k<7;k++)tone(t+.15+k*.09+Math.random()*.03,240+Math.random()*160,420+Math.random()*260,.06,.13)},
 top:(t,i)=>{pluck(t,i,.5);plop(t+.3,1.3,.35)},
 less:t=>{tone(t,520,240,.15,.8,'triangle')},
 mix:t=>{mixBus=c.createGain();mixBus.connect(out);for(let k=0;k<15;k++){const u=t+.4+k*.235+Math.random()*.03;hiss(u,420,1100,1.6,.12,.36,.05,mixBus);plop(u+.05,.8+Math.random()*.5,.2,mixBus);if(k%2===0)[2093,3170,4710].forEach((f,j)=>tone(u,f,f*.998,.2-j*.04,.05/(j+1),'sine',mixBus))}},
 plate:t=>{for(let k=0;k<18;k++)plop(t+.75+k*.06,.85+Math.random()*.6,.24,mixBus||out)},
 stop:()=>{mixBus?.gain.setTargetAtTime(0,c.currentTime,.03);mixBus=null},
 done:t=>[0,1,2,3,4,5].forEach((n,k)=>pluck(t+k*.095,n,.3)),
 fin:t=>{[0,2,3,4,5,7].forEach((n,k)=>pluck(t+k*.09,n,.28));[5,7,8].forEach(n=>pluck(t+.62,n,.2))},
 shut:t=>{hiss(t,700,350,.8,.8,.1,.25);tone(t+1,170,70,.12,.6);hiss(t+1,1600,700,1,.06,.5);hiss(t+1.09,2800,2200,3,.025,.4)},
 open:t=>{hiss(t,2800,2200,3,.025,.4);tone(t+.02,120,210,.1,.4);hiss(t+.05,350,800,.8,.7,.1,.25)},
 grab:t=>tone(t,330,420,.06,.4)};
return{play(n,i=0){try{init();if(off&&n!=='stop')return;c.state==='suspended'&&c.resume?.();S[n]?.(c.currentTime+.005,i)}catch{}},
 unlock(){try{init();c.state!=='running'&&c.resume()}catch{}},
 get muted(){return off},mute(v){off=v;try{localStorage.setItem(KEY,v?'1':'0')}catch{}if(c)out.gain.setTargetAtTime(v?0:1,c.currentTime,.01)}}};
window.Snd=makeSnd(()=>new(window.AudioContext||window.webkitAudioContext)());
