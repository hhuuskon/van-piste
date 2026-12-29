/* ---------- Lopputekstit: "Kuvia, joita en muista ottaneeni" ----------
   Käsikirjoitus: KASIKIRJOITUS-lopputekstit.md. Aikataulu on kirjoitettu 146 sekunnille ja venytetään
   soivan kappaleen pituiseksi. Nyt soi sama tunnari kuin alussa (käyttäjä 29.12.2026).
   Kuvat kuvat/loppu/01.webp ... 12.webp. Puuttuva kuva (esim. 07) jätetään pois, ja muiden aika venyy.
   Esitys (käyttäjä 29.12.2026): kuva 01 on Heikki-sanin pöytä ja kamera. Kuva lähestyy kameran näyttöä, kuvia
   selataan näytöllä, ja viimeisessä kuvassa sukelletaan näyttöön, jolloin kuva 12 täyttää ruudun ja tähti jää. */
const Lopputekstit=(()=>{
const TEKIJA='';  // Tarina ja idea: nimi tähän. Tyhjänä rivi jätetään pois.
const KUVAT=[
  {n:'01',t:'vän: Piste',liike:'lahelle'},
  {n:'02',t:TEKIJA&&'Tarina ja idea: '+TEKIJA,liike:'oikealle'},
  {n:'03',t:'Hahmot: Hentry, Heikki-san, Marccus, Zena',liike:'lahelle'},
  {n:'04',liike:'alas'},
  {n:'05',t:'Kuvat: Qwen-Image, Qwen-Image-Edit, SDXL',liike:'paikka'},
  {n:'06',t:'Musiikki: ACE-Step 1.5',liike:'ylos'},
  {n:'07',liike:'lahelle'},
  {n:'08',t:'Kellon ääni: Stable Audio Open 1.0. Powered by Stability AI.',liike:'lahelle'},
  {n:'09',t:'Kosminen matka piirretään ja soitetaan reaaliajassa',liike:'lahelle'},
  {n:'10',t:'Ensimmäinen osa: vän',liike:'ylos'},
  {n:'11',liike:'kauas'},
  {n:'12',liike:'paikka'},
];
const TAHTI={x:82.38,y:17.94}; // tähden paikka kuvassa 12 (% kuvan leveydestä ja korkeudesta)
const NAYTTO={x:37.6,y:51.38,w:12.19,h:17.26}; // kameran näytön kuva-ala kuvassa 01 (%), mitattu kuvasta
const NAYTTO_MUOTO='polygon(0 5.5%,100% 0,100% 92%,0 100%)'; // näyttö on hieman vinossa
const POYTA=6,ZOOM_LOPPU=12,KUVAT_LOPPU=119,SUKELLUS=3,TAHTI_YKSIN=128,TAHTI_POIS=140,KESTO=146;
const LAHI=2.5,SYVA=6.2; // näytön lähikuvan ja sukelluksen suurennos
const KAPPALE='tunnari';
let el,ajastimet=[],valmis=null,kaynnissa=false,K=1;
const aja=(s,f)=>ajastimet.push(setTimeout(f,s*K*1000));
const pituus=()=>new Promise(r=>{const a=new Audio('aanet/'+KAPPALE+'.mp3');a.preload='metadata';const ok=()=>r(isFinite(a.duration)&&a.duration>30?a.duration:KESTO);a.onloadedmetadata=ok;a.onerror=()=>r(KESTO);setTimeout(()=>r(KESTO),4000)});
function lataa(n){return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='kuvat/loppu/'+n+'.webp'})}
const cx=NAYTTO.x+NAYTTO.w/2,cy=NAYTTO.y+NAYTTO.h/2;
const zoom=s=>s===1?'none':`translate(${(50-cx)}%,${(50-cy)}%) scale(${s})`;
function rakenna(){el=document.createElement('section');el.id='krediitit';el.setAttribute('aria-label','Lopputekstit');
  el.innerHTML=`<div class="kehys"><div class="zoom" style="transform-origin:${cx}% ${cy}%"><div class="poyta"></div>
    <div class="naytto" style="left:${NAYTTO.x}%;top:${NAYTTO.y}%;width:${NAYTTO.w}%;height:${NAYTTO.h}%;clip-path:${NAYTTO_MUOTO}"><div class="rulla"></div><span class="hud"></span></div></div></div>
    <div class="kehys suuri"><div class="kuva12"></div></div><p class="teksti"></p><button class="nappi ohita">Ohita ›</button>`;
  document.body.append(el);el.querySelector('.ohita').onclick=lopeta}
async function aloita(kun){if(kaynnissa)return;kaynnissa=true;valmis=kun;if(!el)rakenna();
  K=(await pituus())/KESTO;
  const kaikki=(await Promise.all(KUVAT.map(async k=>({...k,img:await lataa(k.n)})))).filter(k=>k.img);
  const poyta=kaikki.find(k=>k.n==='01'),kuvat=kaikki.filter(k=>k.n!=='01');
  if(!kuvat.length){lopeta();return}
  const $=s=>el.querySelector(s),zm=$('.zoom'),rulla=$('.rulla'),hud=$('.hud'),teksti=$('.teksti'),suuri=$('.suuri'),k12=$('.kuva12');
  rulla.innerHTML='';k12.innerHTML='';$('.poyta').innerHTML='';teksti.classList.remove('on');
  suuri.className='kehys suuri';zm.className='zoom';zm.style.transition='none';zm.style.transform='none';zm.style.visibility='';
  if(poyta)$('.poyta').append(poyta.img);
  el.hidden=false;el.getBoundingClientRect();el.classList.add('on');
  Aani.musa(KAPPALE,.6);
  const nayta=()=>{}; // tekstit pois kuvien päältä (käyttäjä 29.12.2026); KUVAT-listan t-kentät jäävät talteen
  nayta(poyta&&poyta.t);
  aja(POYTA,()=>{zm.style.transition=`transform ${(ZOOM_LOPPU-POYTA)*K}s cubic-bezier(.45,0,.25,1)`;zm.style.transform=zoom(LAHI);zm.classList.add('lahi')});
  const vali=(KUVAT_LOPPU-ZOOM_LOPPU)/kuvat.length;let edellinen=null;
  kuvat.forEach((k,i)=>{const d=document.createElement('div');d.className='ruutu';d.append(k.img.cloneNode());rulla.append(d);
    aja(ZOOM_LOPPU-2+i*vali,()=>{if(edellinen){edellinen.classList.remove('on');edellinen.classList.add('pois')}
      d.classList.add('on');edellinen=d;hud.textContent=`▶ ${k.n}/12`;Aani.suljin();nayta(k.t)})});
  // Viimeinen kuva: sukelletaan näyttöön, ja koko ruudun kuva 12 tähtineen häivyttyy esiin.
  const viim=kuvat[kuvat.length-1];
  if(viim.n==='12'){const t=document.createElement('i');t.className='tahti';t.style.left=TAHTI.x+'%';t.style.top=TAHTI.y+'%';k12.append(viim.img,t)}
  else k12.append(viim.img);
  aja(KUVAT_LOPPU-1,()=>teksti.classList.remove('on'));
  aja(KUVAT_LOPPU-SUKELLUS,()=>{zm.style.transition=`transform ${SUKELLUS*1.3*K}s cubic-bezier(.6,0,.4,1)`;zm.style.transform=zoom(SYVA);
    suuri.style.setProperty('--h',SUKELLUS*K+'s');suuri.classList.add('on')});
  aja(KUVAT_LOPPU+.5,()=>{zm.style.visibility='hidden'});
  aja(KUVAT_LOPPU+1,()=>suuri.classList.add('tummuu'));
  aja(TAHTI_POIS,()=>suuri.classList.add('sammuu'));
  aja(KESTO,lopeta)}
function lopeta(){if(!kaynnissa)return;kaynnissa=false;ajastimet.forEach(clearTimeout);ajastimet=[];
  el.classList.remove('on');setTimeout(()=>{el.hidden=true},1600);
  const f=valmis;valmis=null;if(f)f()}
return{aloita,lopeta,get kaynnissa(){return kaynnissa}};
})();
