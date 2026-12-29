/* Alkukuvat: ykkösosan alkuanimaatio ja tunnusmusiikki. Lopun logo on VÄN II, ja sen jälkeen
   avautuu pisteen aloitusvalikko. Kuva seuraa kappaleen kulkua (audio.currentTime, 95 s). */
(()=>{
const $=id=>document.getElementById(id),par=new URLSearchParams(location.search);
const IN=$('intro'),CV=$('introC'),CX=CV.getContext('2d',{alpha:false}),LY=$('introL'),GATE=$('introGate'),SKIP=$('introSkip');
const POLKU='kuvat/intro/',LOPPU=88;
/* Kuvakäsikirjoitus on ajoitettu vanhaan 95 s tunnariin. Uusi miesääniversio (Suno cover, 122 s) on sama kappale
   eri tahdissa: ankkurit on haettu vertaamalla kappaleita (kroma + MFCC, DTW). Äänen aika muunnetaan
   käsikirjoituksen ajaksi paloittain lineaarisesti. Alkukuvat päättyvät uuden kappaleen hiljaiseen taukoon. Kappaleen alusta on leikattu 5,9 s hiljaista pianoa
   (käyttäjä 29.12.2026), joten avaustekstien aika tiivistyy hieman.
   Ensimmäistä kuvaa lyhennetty 2 s, jotta laulun alku osuu Marccuksen ensimmäiseen kuvaan (käyttäjä 29.12.2026).
   Jokaisella on kolme omaa kuvaa, kesämaisema on lyhyt, ja yhteiskuvat alkavat 52 s kohdalla, kun kertosäe nousee
   täyteen voimaansa. Toinen viilto osuu kertosäkeen toiseen iskuun (~59,7 s). */
const ANK_K=[0,1.5,7.5,14,36,45,77,79.4,84,88],ANK_A=[0,.6,4.2,8.49,47,52,77.41,79.74,84.84,89.21];
const kuvaa=(x,X,Y)=>{if(x<=X[0])return Y[0];for(let i=1;i<X.length;i++)if(x<=X[i])return Y[i-1]+(Y[i]-Y[i-1])*(x-X[i-1])/(X[i]-X[i-1]);return Y.at(-1)+(x-X.at(-1))};
const kasikirjoitus=a=>kuvaa(a,ANK_A,ANK_K),aaneen=k=>kuvaa(k,ANK_K,ANK_A);
const HAHMOT=[['elias','Marccus','マーカス'],['yasmin','Zena','ゼナ'],['oskar','Hentry','ヘントリー'],['aoi','Heikki-san','ヘイッキさん']];
const SLOT=[14,19.5,25,30.5],SLOTPIT=5.5;
const vahva=matchMedia('(prefers-reduced-motion: reduce)').matches?0.35:1;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),seg=(t,a,b)=>cl((t-a)/(b-a)),eo=x=>1-Math.pow(1-x,3),ei=x=>x*x*x,eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const el=(h,c,s)=>{const d=document.createElement('div');d.className=c;d.innerHTML=h;if(s)d.style.cssText=s;LY.appendChild(d);return d};
const KUVAT=[['tausta_kaivopuisto',0,14.4],['elias_koodi',14,16.05],['elias_leipoo',15.85,17.95],['elias_sali',17.75,19.90],['yasmin_kirjasto',19.50,21.55],['yasmin_ruoka',21.35,23.45],['yasmin_sorsat',23.25,25.40],
  ['oskar_monkey',25,27.05],['oskar_piiri',26.85,28.95],['oskar_kissa',28.75,30.90],['aoi_kuvaa',30.50,32.55],['aoi_tennis',32.35,34.45],['aoi_ratsastus',34.25,36.60],['tausta_puisto',36,45.4],
  ['ryhma_piknik',45,49.4],['ryhma_ratikka',49,53.4],['ryhma_peli',53,57.4],['ryhma_kokko',57,61.4],['ryhma_suomenlinna',61,65.4],['ryhma_kakku',65,69.4],['ryhma_ranta',69,73.4],['ryhma_pyora',73,78.2]];
let kuvat=[],haive=0;
let A=null,kaynnissa=false,raf=0,edel=0,rak=false,nimi=[],teksti,teksti2,viilto,logo,kirj=[];
function rakenna(){if(rak)return;rak=true;
  kuvat=KUVAT.map(([n])=>{const i=new Image();i.onload=()=>{i.ok=true};i.src=POLKU+'k_'+n+'.webp';return i});
  teksti=el('<b style="font-size:clamp(30px,5vw,56px)">Helsinki</b><span>白い夜 · kesäyö</span>','nm','left:50%;top:42%');
  teksti2=el('<b style="font-size:clamp(28px,4.6vw,52px)">Yksi kesä. Neljä kaverusta.</b><span>一つの夏、四人の仲間</span>','nm','left:50%;top:42%');
  HAHMOT.forEach(([id,n,ja],i)=>{nimi[i]=el(`<b>${n}</b><span>${ja}</span>`,'nm','top:30%')});
  viilto=el('','slash');
  logo=el('<b>'+'VÄN II'.split('').map(c=>`<i>${c}</i>`).join('')+'</b>','logo');
  kirj=[...logo.querySelectorAll('i')];koko();lehdet()}
/* ---- lehdet ja tuuli (canvas) ---- */
const VARIT=['#9cc46a','#b9d36c','#e8c05a','#f4e3a1','#7fae5a','#f0b46a'];let L=[],V=[],W=1,H=1,DPR=1;
/* Koon muutos ei arvo lehtiä uudelleen eikä tyhjennä kuvaa kesken kaiken: uusi koko otetaan käyttöön vasta piirrettäessä. */
let uusiKoko=false;
function koko(){DPR=Math.min(1.5,devicePixelRatio||1);W=IN.clientWidth||innerWidth;H=IN.clientHeight||innerHeight;const w=Math.round(W*DPR),h=Math.round(H*DPR);if(CV.width!==w||CV.height!==h){CV.width=w;CV.height=h}uusiKoko=false}
function lehdet(){const n=Math.round((W<700?42:72)*vahva);L=Array.from({length:n},()=>lehti(true));V=Array.from({length:Math.round(26*vahva)},()=>viiva(true))}
function lehti(alussa){const z=.45+Math.random()*.9;return{x:alussa?Math.random()*W:-40-Math.random()*W*.3,y:Math.random()*H,z,s:(7+Math.random()*9)*z*(W<700?.8:1),r:Math.random()*6.3,sp:(Math.random()-.5)*3,f:Math.random()*6.3,fs:2+Math.random()*3,c:VARIT[Math.random()*VARIT.length|0]}}
function viiva(alussa){return{x:alussa?Math.random()*W:-W*.4*Math.random(),y:Math.random()*H,l:80+Math.random()*220,a:Math.random()*6.3,v:.8+Math.random()*.6}}
function tuuli(t){let w=.35+.25*Math.sin(t*.7);
  SLOT.forEach(s=>{w+=1.6*Math.exp(-Math.pow((t-(s+SLOTPIT-.35))/.45,2))});
  w+=1.2*seg(t,6.5,9)*(1-seg(t,12,14));w+=.9*seg(t,44,46);w+=1.2*Math.exp(-Math.pow((t-55.2)/.6,2));
  w+=5.5*seg(t,76.5,78.6)*(1-seg(t,80.5,84));return w}
const PAL=[[0,'#070b1c','#1c2450','#2f3668'],[9,'#141c44','#4a4f86','#b58a9a'],[36,'#24306a','#7b78b0','#f0b79a'],[45,'#3d5aa6','#9fb3e0','#f7cfa8'],[77,'#3b4a8c','#b39ac0','#f6c2a0'],[84,'#1a2250','#5a5a8e','#d99a85']];
const hx=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),mix=(a,b,k)=>'rgb('+hx(a).map((v,i)=>Math.round(v+(hx(b)[i]-v)*k)).join(',')+')';
function taivas(t){let j=0;while(j<PAL.length-2&&t>PAL[j+1][0])j++;const a=PAL[j],b=PAL[j+1],k=eio(seg(t,a[0],b[0]));
  const g=CX.createLinearGradient(0,0,0,H);g.addColorStop(0,mix(a[1],b[1],k));g.addColorStop(.6,mix(a[2],b[2],k));g.addColorStop(1,mix(a[3],b[3],k));CX.fillStyle=g;CX.fillRect(0,0,W,H);
  const vk=.18+.22*seg(t,40,46)-.1*seg(t,80,86),rg=CX.createRadialGradient(W*.72,H*.62,0,W*.72,H*.62,H*.9);rg.addColorStop(0,`rgba(255,226,180,${vk})`);rg.addColorStop(1,'rgba(255,226,180,0)');CX.fillStyle=rg;CX.fillRect(0,0,W,H)}
/* Uusi kuva häivytetään edellisen päälle, ja edellinen pysyy täysin näkyvissä, kunnes uusi peittää sen.
   Näin tausta ei välähdä läpi kuvien vaihtuessa. Vain viimeinen kuva häipyy taivaaseen. */
function kuvaTila(i,t){const[,a,b]=KUVAT[i],s=KUVAT[i+1],e=s?s[1]+.5:b;return{o:t>=e?0:seg(t,a,a+.5)*(s?1:1-seg(t,b-.9,b)),z:seg(t,a,e)}}
/* Kaikki kuvat piirretään samalle pinnalle. Muistissa on purettuna vain nykyinen ja seuraava kuva,
   joten selaimen näyttömuisti ei täyty. (Aiemmin 18 koko ruudun DOM-kerrosta, jotka vilkkuivat.) */
const purettu=new Map();
function bittikartta(i){const k=kuvat[i];if(!k.ok)return null;let b=purettu.get(i);
  if(b===undefined){purettu.set(i,null);if(window.createImageBitmap)createImageBitmap(k).then(x=>{if(purettu.has(i))purettu.set(i,x);else x.close()}).catch(()=>{});b=null}
  return b||k}
function kuvaPinta(t){let p=0;KUVAT.forEach(([,a],i)=>{const{o,z}=kuvaTila(i,t);
    if(t>a-2.5&&(t<a||o>0)){const k=bittikartta(i);if(k&&o>0){const iw=k.width,ih=k.height,m=Math.max(W/iw,H/ih)*(1.04+.08*z);CX.globalAlpha=o;CX.drawImage(k,(W-iw*m)/2,(H-ih*m)/2,iw*m,ih*m);p=Math.max(p,o)}}
    else if(purettu.has(i)){const b=purettu.get(i);if(b)b.close();purettu.delete(i)}});return p}
function piirra(t,dt){if(uusiKoko)koko();CX.setTransform(DPR,0,0,DPR,0,0);CX.globalAlpha=1;taivas(t);
  const p=kuvaPinta(t);if(p>0){CX.globalAlpha=.08*p;taivas(t)}CX.globalAlpha=1;const w=tuuli(t);
  if(w>.9){CX.lineCap='round';V.forEach(v=>{v.x+=w*700*v.v*dt;if(v.x-v.l>W){Object.assign(v,viiva(false))}
    CX.strokeStyle=`rgba(255,250,240,${cl((w-.9)*.18,0,.45)})`;CX.lineWidth=1.2;CX.beginPath();CX.moveTo(v.x-v.l,v.y);CX.quadraticCurveTo(v.x-v.l/2,v.y-12*Math.sin(v.a+t),v.x,v.y);CX.stroke()})}
  L.forEach(p=>{p.x+=(w*190+30)*p.z*dt;p.y+=(26+Math.sin(t*1.3+p.f)*30)*p.z*dt-w*4*dt*Math.sin(p.f);p.r+=p.sp*dt*(1+w*.6);p.f+=p.fs*dt*(1+w*.3);
    if(p.x>W+40||p.y>H+40||p.y<-60)Object.assign(p,lehti(false),{y:Math.random()*H*(p.y>H?.5:1)});
    CX.save();CX.translate(p.x,p.y);CX.rotate(p.r);CX.scale(Math.cos(p.f),1);CX.globalAlpha=.55+.45*p.z;CX.fillStyle=p.c;
    CX.beginPath();CX.moveTo(0,-p.s);CX.quadraticCurveTo(p.s*.85,0,0,p.s);CX.quadraticCurveTo(-p.s*.85,0,0,-p.s);CX.fill();
    CX.strokeStyle='rgba(60,70,30,.35)';CX.lineWidth=.8;CX.beginPath();CX.moveTo(0,-p.s*.8);CX.lineTo(0,p.s*1.15);CX.stroke();CX.restore()});CX.globalAlpha=1;
  const f=.7*Math.exp(-Math.pow((t-79.4)/.4,2))*vahva;if(f>.004){CX.fillStyle=`rgba(255,248,232,${f})`;CX.fillRect(0,0,W,H)}}
/* ---- DOM-ajoitus: jokainen ruutu lasketaan suoraan ajasta t ---- */
const aseta=(d,o,tr)=>{const n=o>.002;d.style.visibility=n?'visible':'hidden';if(n){d.style.opacity=o;d.style.transform=tr||''}};
function nayta(t){
  {const a=eo(seg(t,1.5,3)),b=seg(t,5.2,6.6);aseta(teksti,a*(1-b),`translate(-50%,-50%) translateY(${(1-a)*20-b*10}px)`)}
  {const a=eo(seg(t,7.5,9)),b=seg(t,12.4,13.8);aseta(teksti2,a*(1-b),`translate(-50%,-50%) translateX(${b*160}px)`)}
  HAHMOT.forEach((_,i)=>{const s=SLOT[i],oik=i%2===0,a=eo(seg(t,s,s+.9)),b=ei(seg(t,s+SLOTPIT-.75,s+SLOTPIT));
    const n=nimi[i];n.style.left=oik?'8%':'auto';n.style.right=oik?'auto':'8%';n.style.textAlign=oik?'left':'right';const na=eo(seg(t,s+.35,s+1.3));
    aseta(n,na*(1-b),`translateX(${(1-na)*(oik?-6:6)+b*30}vw)`)});
  {const v=Math.max(seg(t,44.2,45)*(1-seg(t,45,46)),seg(t,54.7,55.2)*(1-seg(t,55.2,56)));aseta(viilto,v*.9,`rotate(-12deg) scaleX(${v})`)}
  aseta(logo,t>79?1-seg(t,86,LOPPU):0);kirj.forEach((c,i)=>{const s=79.4+i*.5,a=eo(seg(t,s,s+.9));c.style.opacity=a;c.style.transform=`translateX(${(1-a)*-40}px) rotate(${(1-a)*-10}deg)`})}
/* Kello kulkee aina eteenpäin ruudun tahdissa. Jos ääni on edellä tai jäljessä, kello kiirehtii tai hidastaa hieman;
   se ei hyppää taaksepäin, vaikka ääni takkuaisi. Alussa odotetaan hetki, että ääni lähtee soimaan. */
let kello=0,odotus=0;
function kehys(nyt){const raaka=Math.max(0,(nyt-edel)/1000||0);edel=nyt;const soi=A&&!A.paused;
  if(soi&&!A.currentTime&&!kello&&odotus<4)odotus+=raaka;
  else{const ero=soi&&A.currentTime?A.currentTime-kello-raaka:0;kello=ero>1.5?A.currentTime:kello+raaka*cl(1+ero*1.2,.5,1.5)}
  const t=kasikirjoitus(kello);if(t>LOPPU-1.6)document.body.classList.remove('alkukuvat');
  piirra(t,Math.min(.05,raaka));nayta(t);IN.style.opacity=1-seg(t,LOPPU-1.4,LOPPU);if(t>=LOPPU){lopeta();return}raf=requestAnimationFrame(kehys)}
/* Lopuksi (tai ohitettaessa) paljastuu pisteen aloitusvalikko ja musiikki häipyy. */
function lopeta(){if(IN.hidden)return;kaynnissa=false;cancelAnimationFrame(raf);document.body.classList.remove('alkukuvat');purettu.forEach(b=>b&&b.close());purettu.clear();
  if(A&&!A.paused){const a=A,v=a.volume;let k=0;haive=setInterval(()=>{k++;a.volume=Math.max(0,v*(1-k/16));if(k>=16){clearInterval(haive);a.pause()}},50)}
  IN.hidden=true;IN.style.opacity=1;$('alku').inert=false;$('aloita').focus({preventScroll:true})}
function aani(){if(!A){A=new Audio('aanet/tunnari.mp3');A.preload='auto'}}
function soita(){rakenna();aani();clearInterval(haive);GATE.hidden=true;kaynnissa=true;A.currentTime=0;A.volume=.9;
  kello=odotus=0;A.play().catch(()=>{});edel=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(kehys)}
function avaa(heti){IN.hidden=false;IN.style.opacity=1;$('alku').inert=true;document.body.classList.add('alkukuvat');rakenna();aani();koko();GATE.hidden=!!heti;
  if(heti)soita();else{CX.setTransform(DPR,0,0,DPR,0,0);taivas(0);nayta(0)}}
IN.addEventListener('click',e=>{if(!kaynnissa&&e.target!==SKIP)soita()});
SKIP.onclick=e=>{e.stopPropagation();lopeta()};
document.addEventListener('keydown',e=>{if(IN.hidden)return;e.stopPropagation();
  if(e.key==='Escape'){e.preventDefault();lopeta()}else if(!kaynnissa&&e.target!==SKIP&&(e.key===' '||e.key==='Enter')){e.preventDefault();soita()}},true);
addEventListener('resize',()=>{if(IN.hidden)return;uusiKoko=true;if(!kaynnissa)piirra(0,0)});
$('bIntro').onclick=()=>avaa(true);
/* ?intro=83 näyttää yhden hetken pysäytettynä, ?intro=83&aja jatkaa siitä; kehityksen testitilat ohittavat alkukuvat. */
if(par.has('aja')&&par.has('intro')){avaa(true);const s=+par.get('intro');A.currentTime=aaneen(s);kello=aaneen(s)}
else if(par.has('intro')){avaa(false);GATE.hidden=true;kaynnissa=true;const t=+par.get('intro'),n=()=>{piirra(t,0);nayta(t)};n();kuvat.forEach(k=>k.addEventListener('load',n));addEventListener('resize',n)}
else if(!['koe','askel','nopea','valikko'].some(p=>par.has(p)))avaa(false);
})();
