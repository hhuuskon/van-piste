/* Matkan ääni syntyy lennossa. Kaksi ääntä: Hentry (h) ja Heikki-san (a). Alussa ne huojuvat
   toisiaan vasten; matkan edetessä ero pienenee, kunnes ne ovat yksi sävel. Huoneissa soi ykkösosan musiikki. */
const Aani=(()=>{
let ac=null,ulos,kaiku,suod,vH,vA,gD,gS,shep=[],paalla=true,nyk=null,biisi=null,biisiK='',tik=null;
const ASET={ // f perussävel, e äänten ero (Hz), g voimakkuus, c suodatin, n nypyt/s, s nouseva Shepard-sävel
 kasi:{f:55,e:2.2,g:.10,c:240,n:0,s:0}, muisto:{f:49,e:5,g:.16,c:380,n:.25,s:0}, silmat:{f:55,e:3,g:.14,c:300,n:0,s:0},
 yhdista:{f:55,e:3,g:.20,c:480,n:.5,s:0}, muste:{f:55,e:1.4,g:.22,c:620,n:.7,s:0}, verkko:{f:65.4,e:1.1,g:.20,c:1200,n:3.2,s:0},
 aika:{f:58.3,e:.9,g:.20,c:900,n:1.6,s:.03}, paino:{f:36.7,e:.6,g:.34,c:420,n:.2,s:.02}, symb:{f:73.4,e:.35,g:.20,c:1500,n:2,s:0},
 poika:{f:73.4,e:.2,g:.11,c:620,n:.8,s:0}, ovi:{f:55,e:0,g:.13,c:105,n:0,s:0}, kammen:{f:55,e:.2,g:.20,c:1300,n:1.4,s:.09}, aari:{f:55,e:0,g:.26,c:2600,n:5,s:.12}, tyhja:{f:55,e:0,g:0,c:200,n:0,s:0}, hiljaa:{f:55,e:0,g:0,c:200,n:0,s:0}};
const ASTEIKKO=[1,9/8,6/5,3/2,8/5,2,9/4,12/5,3,16/5,4]; // hirajoshi
function luo(){if(ac)return;ac=new(window.AudioContext||window.webkitAudioContext)();
  const k=ac.createDynamicsCompressor();ulos=ac.createGain();ulos.gain.value=paalla?.9:0;ulos.connect(k);k.connect(ac.destination);
  const n=ac.sampleRate*4,b=ac.createBuffer(2,n,ac.sampleRate);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}
  kaiku=ac.createConvolver();kaiku.buffer=b;const kg=ac.createGain();kg.gain.value=.7;kaiku.connect(kg);kg.connect(ulos);
  suod=ac.createBiquadFilter();suod.type='lowpass';suod.frequency.value=200;suod.Q.value=1.2;
  gD=ac.createGain();gD.gain.value=0;suod.connect(gD);gD.connect(ulos);gD.connect(kaiku);
  const aani=pan=>{const p=ac.createStereoPanner();p.pan.value=pan;p.connect(suod);
    return[1,2,3,4.01].map((m,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=i<2?'sawtooth':'triangle';o.frequency.value=55*m;g.gain.value=[.5,.28,.22,.12][i];o.connect(g);g.connect(p);o.start();return{o,m}})};
  vH=aani(-.55);vA=aani(.55);
  gS=ac.createGain();gS.gain.value=0;gS.connect(ulos);gS.connect(kaiku);
  for(let i=0;i<7;i++){const o=ac.createOscillator(),g=ac.createGain();g.gain.value=0;o.connect(g);g.connect(gS);o.start();shep.push({o,g,i})}}
const ramp=(p,v,s)=>{p.cancelScheduledValues(ac.currentTime);p.setTargetAtTime(v,ac.currentTime,s)};
function tila(k){nyk=ASET[k]||ASET.hiljaa;if(!ac)return;const a=nyk,s=k==='tyhja'?.25:1.4;
  ramp(gD.gain,a.g,s);ramp(suod.frequency,a.c,s);ramp(gS.gain,a.s,s);
  vH.forEach(x=>ramp(x.o.frequency,(a.f-a.e/2)*x.m,1.2));vA.forEach(x=>ramp(x.o.frequency,(a.f+a.e/2)*x.m,1.2))}
function nyppaa(f,v,pan,pit){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),p=ac.createStereoPanner(),t=ac.currentTime;
  o.type='sine';o.frequency.value=f;p.pan.value=pan;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+pit);
  o.connect(g);g.connect(p);p.connect(ulos);p.connect(kaiku);o.start();o.stop(t+pit+.05)}
function paivita(dt,t,P,H){if(!ac||!nyk)return;
  suod.frequency.setTargetAtTime(nyk.c*(1+.35*Math.sin(t*.35)+H*.8+P*.4),ac.currentTime,.2);
  if(nyk.s)shep.forEach(x=>{const k=(x.i+t*.075)%7;x.o.frequency.value=55*Math.pow(2,k);x.g.gain.value=.5*Math.pow(Math.sin(Math.PI*k/7),2)});
  if(nyk.n&&Math.random()<nyk.n*dt*(1+H)){const vas=Math.random()<.5;
    nyppaa(nyk.f*(vas?4:8)*ASTEIKKO[Math.random()*ASTEIKKO.length|0],.05+.04*Math.random(),vas?-.6:.6,1.6+Math.random()*2)}}
function isku(){if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();
  o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(28,t+.5);g.gain.setValueAtTime(.8,t);g.gain.exponentialRampToValueAtTime(.001,t+1.6);
  o.connect(g);g.connect(ulos);g.connect(kaiku);o.start();o.stop(t+1.7);nyppaa(1760,.12,-.5,3);nyppaa(1760*1.012,.12,.5,3)}
/* Ylitykset: jokaisella maailmalla on oma siirtymä-äänensä, eikä mikään niistä toistu. Muut siirtymät ovat äänettömiä. */
function savel(tyyppi,f0,f1,alku,nousu,kesto,v,pan){const t=ac.currentTime+alku,o=ac.createOscillator(),g=ac.createGain(),p=ac.createStereoPanner();o.type=tyyppi;p.pan.value=pan||0;
  o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+kesto);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+nousu);g.gain.exponentialRampToValueAtTime(.0001,t+kesto);
  o.connect(g);g.connect(p);p.connect(ulos);p.connect(kaiku);o.start(t);o.stop(t+kesto+.05)}
function henkays(f0,f1,kesto,v){const t=ac.currentTime,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=kaiku.buffer;s.loop=true;s.loopEnd=1;b.type='lowpass';
  b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+kesto);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+kesto*.4);g.gain.exponentialRampToValueAtTime(.0001,t+kesto);
  s.connect(b);b.connect(g);g.connect(ulos);g.connect(kaiku);s.start();s.stop(t+kesto+.05)}
const YLITYKSET={
 muste(v){[0,.22,.38,.75,.95,1.4].forEach((t,i)=>savel('sine',520-i*55,150-i*12,t,.02,.35,.10*v,i%2?.5:-.5));savel('sine',70,38,.3,.3,1.9,.30*v)},           // pisaroita veteen
 verkko(v){for(let i=0;i<16;i++)savel('sine',262*ASTEIKKO[i%11]*(i>10?2:1),262*ASTEIKKO[i%11]*(i>10?2:1),.08*i+.02*(i%3),.01,.5,.045*v,(i%5-2)/2.5)},      // syttyvät hermosolut
 aika(v){[0,.42,.76,1.03,1.24,1.40,1.52].forEach((t,i)=>savel('triangle',1900-(i%2)*500,1300,t,.003,.05,.13*v,i%2?.4:-.4));savel('sine',147,146,1.62,.01,2.6,.20*v);savel('sine',221,219,1.62,.01,1.8,.09*v)}, // kello kiihtyy, gongi
 paino(v){savel('sine',120,24,0,.5,2.6,.48*v);savel('triangle',61,27,.1,.6,2.3,.14*v)},                                                                 // putoaminen
 symb(v){savel('sine',196,294,0,.7,2.4,.12*v,-.7);savel('sine',440,294,0,.7,2.4,.12*v,.7);savel('sine',147,147,.8,.8,1.9,.12*v)},                        // kaksi säveltä kohtaa
 kammen(v){[0,.26,.95,1.21].forEach((t,i)=>savel('sine',i%2?62:78,36,t,.015,.30,(i%2?.36:.50)*v))},                                                     // sydän
 aari(v){[110,165,220,277,330,440].forEach((f,i)=>savel('triangle',f*.985,f,.05*i,1.5,2.3,.055*v,(i-2.5)/3))},                                          // kuoro nousee
 ovi(v){henkays(2400,110,1.5,.09*v)},                                                                                                                // ovi sulkeutuu äänen eteen
 paluu(v){henkays(900,160,2.2,.10*v)}};                                                                                                                // uloshengitys
function ylitys(k,v){if(ac&&v>.05&&YLITYKSET[k])YLITYKSET[k](v)}
function yhtyma(){isku();[1,1.5,2,3,4].forEach((m,i)=>setTimeout(()=>nyppaa(220*m,.13,i%2?.4:-.4,6),i*90))}
/* Pojan sävelmä: muutama soittorasian ääni, sama vain kerran koko pelissä. */
function poika(){[[0,3],[.55,12/5],[1.1,2],[1.95,9/4],[2.5,3/2],[4.6,2],[5.15,12/5],[6.1,3]].forEach(([t,m])=>setTimeout(()=>nyppaa(293.7*m,.085,.35,3.2),t*1000))}
function kello(){nyppaa(880,.10,0,7)}
/* Kameran suljin: kaksi lyhyttä kohinanapsausta. */
function suljin(){if(!ac||!paalla)return;const sr=ac.sampleRate,n=sr*.16|0,b=ac.createBuffer(1,n,sr),d=b.getChannelData(0);
  for(let i=0;i<n;i++){const t=i/sr,v=t<.012?1-t/.012:t>.085&&t<.1?1-(t-.085)/.015:0;d[i]=(Math.random()*2-1)*v*.9}
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=3200;f.Q.value=.8;g.gain.value=.7;
  s.connect(f);f.connect(g);g.connect(ulos);s.start()}
function haivy(a,kohde,valmis){clearInterval(a._i);const alku=a.volume;let n=0;
  a._i=setInterval(()=>{n++;a.volume=Math.max(0,Math.min(1,alku+(kohde-alku)*n/40));if(n>=40){clearInterval(a._i);if(valmis)valmis()}},45)}
function musa(k,v){if(biisiK===k)return;const vanha=biisi;biisiK=k;biisi=null;if(vanha)haivy(vanha,0,()=>vanha.pause());if(!k)return;
  const a=new Audio('aanet/'+k+'.mp3');a.loop=true;a.volume=0;a._v=v||.45;biisi=a;if(paalla){a.play().catch(()=>{});haivy(a,a._v)}}
function tikitys(on){if(on&&!tik){tik=new Audio('aanet/tick.mp3');tik.loop=true;tik.volume=.35;if(paalla)tik.play().catch(()=>{})}else if(!on&&tik){tik.pause();tik=null}}
function kytke(v){paalla=v;if(ac)ramp(ulos.gain,v?.9:0,.1);
  [biisi,tik].forEach(a=>{if(!a)return;clearInterval(a._i);if(v){a.volume=a._v||.35;a.play().catch(()=>{})}else a.pause()})}
return{luo(){try{luo();ac.resume()}catch(e){}},tila(k){try{tila(k)}catch(e){}},paivita(...a){try{paivita(...a)}catch(e){}},isku,ylitys(k,v){try{ylitys(k,v)}catch(e){}},yhtyma,poika(){try{poika()}catch(e){}},kello,suljin(){try{suljin()}catch(e){}},musa,tikitys,kytke};
})();
