{
const $=id=>document.getElementById(id);
const virhe=t=>{let v=$('virhe');if(!v){v=document.createElement('div');v.id='virhe';document.body.append(v)}v.textContent+=t+'\n'};
addEventListener('error',e=>{if(e.message)virhe(e.message+' '+(e.filename||'').split('/').pop()+':'+e.lineno)});
const par=new URLSearchParams(location.search),NOPEA=+par.get('nopea')||1;
const pyyda=NOPEA>1?f=>setTimeout(()=>f(performance.now()),50):f=>requestAnimationFrame(f);

/* ---------- Käsikirjoitus: askeleet järjestyksessä ----------
   huone ja kaytava: h/a/m/z = Hentryn, Heikki-sanin, Marccuksen ja Zenan ilme; kevyt = siirtymä vain sulaa; ilman kestoa napautus jatkaa.
   gl: s = varjostin, kesto sekunteina; jatka = sama kuva jatkuu ilman siirtymää; matka = painallus nopeuttaa. */
const A=[
 {k:'gl',s:'kello',O:0,kesto:8,musa:'valoisa_yo',who:'kertoja',fi:'Heikki-san korjaa kelloaan huoneessaan.',ja:'ヘイッキさんは自分の部屋で、時計を直している。'},
 {k:'gl',s:'kello',O:0,jatka:1,who:'aoi',fi:'Siitä loppui patteri. Eikä mulla oo oikeita työkaluja.',ja:'電池が切れたんだ。でも、直す道具がなくて。'},
 {k:'huone',h:'smile',a:'',who:'oskar',fi:'Mä toin puuttuvat.',ja:'足りない道具、持ってきた。'},
 {k:'gl',s:'kello',O:1,kesto:10},
 {k:'huone',h:'',a:'smile',who:'aoi',fi:'Pitäisitkö, Hentry, hetken tätä uutta patteria?',ja:'ヘントリー、この新しい電池、ちょっと持っててくれる？'},
 {k:'gl',s:'kasi',O:0,kesto:5.5},
 {k:'gl',s:'kasi',O:0,jatka:1,who:'aoi',fi:'Sulla on mustetta kädessä.',ja:'手に、インクがついてるよ。'},
 {k:'gl',s:'kasi',O:0,jatka:1,who:'oskar',fi:'Ei se lähde. Se on ollut siinä koulusta asti.',ja:'落ちないんだ。学校の頃から、ずっとある。'},
 {k:'huone',h:'',a:'surprise',kesto:3.5},
 {k:'huone',h:'sad',a:'surprise',who:'oskar',fi:'Kaveri löi kynällä. Terä meni sisään, ja muste jäi.',ja:'友達にペンで刺された。先が入って、インクが残った。'},
 {k:'huone',h:'',a:'surprise',kesto:3},
 {k:'huone',h:'',a:'surprise',who:'aoi',fi:'Sä et kyllä usko tätä.',ja:'信じてもらえないと思うけど。'},
 {k:'gl',s:'kasi',O:1,kesto:5.5,musa:''},
 {k:'gl',s:'kasi',O:1,jatka:1,who:'aoi',fi:'Mulle on käynyt ihan samalla tavalla.',ja:'僕にも、まったく同じことがあったんだ。'},
 {k:'gl',s:'kasi',O:1,jatka:1,who:'aoi',fi:'Koulussa, Kanazawassa. Kaveri löi kynällä, ja muste jäi munkin käteen.',ja:'金沢の学校で。友達にペンで刺されて、僕の手にもインクが残った。'},
 {k:'gl',s:'muisto',kesto:27},
 {k:'silmat',kesto:9},
 {k:'gl',s:'yhdista'},
 {k:'gl',s:'muste',kesto:20,m:'墨',n:'muste',matka:1},
 {k:'gl',s:'verkko',kesto:26,m:'網',n:'verkko',matka:1},
 {k:'gl',s:'aika',kesto:25,m:'時',n:'aika',matka:1},
 {k:'gl',s:'paino',kesto:27,m:'重',n:'paino',matka:1},
 {k:'gl',s:'symb',kesto:29,m:'二',n:'kaksi',matka:1},
 {k:'gl',s:'poika',O:1,kesto:32,matka:1},
 {k:'gl',s:'kammen',kesto:33,m:'掌',n:'kämmen',matka:1},
 {k:'gl',s:'ovi',O:0,kesto:7,who:'kertoja',fi:'Zena ja Marccus näkevät rappukäytävässä oven alta outoa valoa.',ja:'階段の踊り場で、ゼナとマルクスはドアの下から漏れる不思議な光を見る。'},
 {k:'kaytava',m:'surprise',z:'surprise',kesto:6,kevyt:1},
 {k:'gl',s:'aari',kesto:24,m:'眼',n:'silmä',matka:1},
 {k:'gl',s:'tyhja',kesto:17.5},
 {k:'huone',h:'surprise',a:'surprise',kesto:5},
 {k:'huone',h:'sad',a:'sad',kesto:4,musa:'hiljaisuus'},
 {k:'huone',h:'sad',a:'sad',who:'oskar',muru:1,kesto:6.5,fi:'Mä näin sen kaiken. Se oli niinku',ja:'全部、見えた。あれは、まるで'},
 {k:'huone',h:'sad',a:'sad',who:'aoi',muru:1,kesto:6.5,fi:'Me oltiin kaikki. Ja sit meitä ei ollut',ja:'僕らは全部だった。それから、いなくなって'},
 {k:'gl',s:'kello',O:2,kesto:8,tik:1},
 {k:'gl',s:'kello',O:2,jatka:1,tik:1,who:'oskar',fi:'Patteri on vielä mulla.',ja:'電池、まだ俺が持ってる。'},
 {k:'huone',h:'surprise',a:'surprise',kesto:3.5,tik:1},
 {k:'gl',s:'ovi',O:1,kesto:5.5,tik:1,kevyt:1},
 {k:'kaytava',m:'worry',z:'',kesto:4.5,tik:1,kevyt:1},
 {k:'huone',h:'',a:'sad',m:'worry',z:'',tik:1,kesto:4,kevyt:1},
 {k:'huone',h:'',a:'sad',m:'worry',z:'',tik:1,who:'aoi',fi:'Se, se… se oli poika. Äkkiä tunnen syvää ikävää.',ja:'あれは……あれは、男の子だった。急に、深い寂しさがこみ上げてくる。'},
 {k:'huone',h:'',a:'sad',m:'surprise',z:'surprise',tik:1,who:'elias yasmin',fi:'Mitä?',ja:'え？'},
 {k:'huone',h:'smile',a:'smile',m:'worry',z:'',tik:1,kesto:3.5},
 {k:'huone',h:'smile',a:'smile',m:'',z:'',tik:1,who:'aoi',fi:'Ei mitään.',ja:'なんでもない。',viimeinen:1}
];

/* ---------- WebGL ---------- */
const cv=$('gl'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
if(!gl)virhe('Selaimesi ei tue WebGL2-grafiikkaa. Kokeile uudempaa selainta tai kytke laitteistokiihdytys päälle.');
const OHJ={},kuvat={};let tyhjaVao,hVao,hN=0,pVao,pN=0,atlas,haamut,fbo=[];
const VS='#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}';
function kaanna(vs,fs,nimi){const p=gl.createProgram();
  const sh=[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]].map(([t,s])=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h);return h});
  gl.linkProgram(p);return{p,sh,nimi,u:null}}
function valmis(o){if(o.u)return o;
  if(!gl.getProgramParameter(o.p,gl.LINK_STATUS)&&!gl.isContextLost())virhe(o.nimi+': '+(gl.getProgramInfoLog(o.p)||'')+o.sh.map(h=>gl.getShaderInfoLog(h)).join('\n'));
  o.u={};for(const n of['R','M','T','P','H','J','O','A','E','F','K'])o.u[n]=gl.getUniformLocation(o.p,n);return o}
const lataa=k=>new Promise(r=>{const i=new Image();i.onload=()=>{kuvat[k]=i;r()};i.onerror=()=>r();i.src=KUVADATA[k]});
function tekstuuri(kuva,w,h){const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);
  if(kuva)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,kuva);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w||1,h||1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const[p,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);return x}
function alustaGL(){
  for(const k in VARJOT)OHJ[k]=kaanna(VS,YHTEINEN+VARJOT[k],k);
  OHJ.ylitys=kaanna(VS,YHTEINEN+YLITYS,'ylitys');
  OHJ.hiukkaset=kaanna(HIUKKAS_VS,HIUKKAS_FS,'hiukkaset');
  OHJ.siluetti=kaanna(POIKA_VS,HIUKKAS_FS,'siluetti');
  tyhjaVao=gl.createVertexArray();fbo=[];haamut=tekstuuri(kuvat.haamut);atlas=tekstuuri(kuvat.atlas);
  if(kuvat.oskar&&kuvat.aoi)teeHiukkaset()}
/* Poimii hahmokuvasta pisteitä; kasvoille ja ääriviivoille tulee eniten. */
function nayteet(img,n,peili,kasvot=.45){const w=256,h=384,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,w,h);
  const d=x.getImageData(0,0,w,h).data,l=(a,b)=>{const j=(b*w+a)*4;return d[j]*.3+d[j+1]*.6+d[j+2]*.1},o=[];let y=0;
  while(o.length<n&&y++<n*60){const a=1+Math.random()*(w-3)|0,b=1+(Math.random()<kasvot?Math.random()*.31:Math.random())*(h-3)|0,j=(b*w+a)*4;if(d[j+3]<200)continue;
    const e=Math.abs(l(a+1,b)-l(a-1,b))+Math.abs(l(a,b+1)-l(a,b-1));if(Math.random()>.42+e/60)continue;
    const X=(a+Math.random())/w-.5;o.push([(peili?-X:X)*1.22,(.5-(b+Math.random())/h)*1.83,d[j]/255,d[j+1]/255,d[j+2]/255])}
  return o}
function teeHiukkaset(){const n=90000,h=nayteet(kuvat.oskar,n,true),a=nayteet(kuvat.aoi,n,false);hN=Math.min(h.length,a.length);const D=new Float32Array(hN*14);
  for(let i=0;i<hN;i++)D.set([h[i][0],h[i][1],a[i][0],a[i][1],h[i][2],h[i][3],h[i][4],a[i][2],a[i][3],a[i][4],Math.random(),Math.random(),Math.random(),i%2],i*14);
  hVao=hiukkasVao(D);
  const b=nayteet(poikaKuva(),24000,false,0);pN=b.length;const E=new Float32Array(pN*14);
  b.forEach((q,i)=>{const o=a[Math.random()*a.length|0],x=(q[0]/1.22+.5)*256,y=(.5-q[1]/1.83)*384;
    E.set([o[0],o[1],q[0],q[1],o[2],o[3],o[4],q[2],q[3],q[4],Math.random(),Math.random(),Math.random(),x>154+Math.max(0,96-y)*.3&&y>70&&y<204?1:y>206?(x<128?2:3):0],i*14)});
  pVao=hiukkasVao(E)}
/* Nuoren miehen (n. 20 v) hoikka siluetti selin: vain ääriviiva ja himmeä sisus, ei yksityiskohtia. Pisteiden poimintaa varten. */
function poikaKuva(){const c=document.createElement('canvas');c.width=256;c.height=384;const x=c.getContext('2d');x.lineCap=x.lineJoin='round';
  const hahmo=(v,d)=>{x.fillStyle=x.strokeStyle=v;const pallo=(X,Y,a,b)=>{x.beginPath();x.ellipse(X,Y,a-d,b-d,0,0,7);x.fill()};
    const raaja=(...p)=>{for(let i=0;i+5<p.length;i+=3){const[X,Y,a,U,V,b]=p.slice(i,i+6),n=14;for(let k=0;k<=n;k++){const f=k/n;pallo(X+(U-X)*f,Y+(V-Y)*f,a+(b-a)*f,a+(b-a)*f)}}};
    pallo(128,28,14.5,19.5);raaja(128,46,7.5,128,66,8);
    for(const s of[-1,1]){raaja(128+s*5,60,7,128+s*28,77,8.5);raaja(128+s*31,80,8.5,128+s*37,126,6.2,128+s*39,134,6.2,128+s*42,180,4.6);pallo(128+s*42.5,191,5,10);
      raaja(128+s*11,190,14,128+s*13,266,9,128+s*13,282,9.4,128+s*13,362,5.2);pallo(128+s*14.5,371,6,7.5)}
    x.beginPath();x.moveTo(94+d,82);x.quadraticCurveTo(108,69+d,120,60+d);x.lineTo(136,60+d);x.quadraticCurveTo(148,69+d,162-d,82);x.quadraticCurveTo(154-d,122,149-d,150);x.quadraticCurveTo(150-d,172,153-d,194);x.lineTo(103+d,194);x.quadraticCurveTo(106+d,172,107+d,150);x.quadraticCurveTo(102+d,122,94+d,82);x.fill();
    for(const[X,Y,a]of[[116,17,5.5],[121,10,6],[129,7,6],[137,10,5.5],[141,18,5.5],[114,27,4.5],[142,27,4.5]])pallo(X,Y,a,a)};
  hahmo('#ffe9c4',0);hahmo('#c79a68',2.2);hahmo('#8c6a4c',4.5);return c}
function hiukkasVao(D){const hVao=gl.createVertexArray();gl.bindVertexArray(hVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,D,gl.STATIC_DRAW);
  [[2,0],[2,2],[3,4],[3,7],[4,10]].forEach(([s,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,56,o*4)});gl.bindVertexArray(null);return hVao}
function aseta(o,v){const u=valmis(o).u;gl.useProgram(o.p);gl.uniform2f(u.R,cv.width,cv.height);gl.uniform2f(u.M,v.M[0],v.M[1]);
  for(const k of['T','P','H','J','O'])gl.uniform1f(u[k],v[k]||0);gl.uniform1i(u.A,0)}
function piirraGL(s,v){gl.viewport(0,0,cv.width,cv.height);gl.disable(gl.BLEND);gl.bindVertexArray(tyhjaVao);aseta(OHJ[s],v);gl.drawArrays(gl.TRIANGLES,0,3);
  if((s==='symb'||s==='poika')&&hN){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    aseta(OHJ.hiukkaset,v);gl.bindVertexArray(hVao);gl.drawArrays(gl.POINTS,0,hN);
    if(s==='poika'){aseta(OHJ.siluetti,v);gl.bindVertexArray(pVao);gl.drawArrays(gl.POINTS,0,pN)}gl.disable(gl.BLEND)}}

/* Piirtää vanhan ja uuden maailman omille pinnoilleen ja sulattaa ne yhteen. null = musta (huone on DOM-kerros päällä). */
function piirraYlitys(ed,uusi,s,voima,siemen,aika){const w=cv.width,h=cv.height;
  [ed,uusi].forEach((x,i)=>{let b=fbo[i];if(!b||b.w!==w||b.h!==h){if(b){gl.deleteTexture(b.x);gl.deleteFramebuffer(b.f)}const x=tekstuuri(null,w,h),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x,0);b=fbo[i]={x,f,w,h};gl.bindTexture(gl.TEXTURE_2D,atlas)}
    gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);if(x)piirraGL(x[0],x[1]);else{gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT)}});
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.disable(gl.BLEND);gl.bindVertexArray(tyhjaVao);
  aseta(OHJ.ylitys,{T:aika,P:s,H:voima,J:siemen,O:siemen%3,M});const u=OHJ.ylitys.u;
  [[u.E,fbo[0].x],[u.F,fbo[1].x],[u.K,haamut]].forEach(([l,x],i)=>{gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform1i(l,i+1)});
  gl.drawArrays(gl.TRIANGLES,0,3);for(let i=0;i<2;i++){gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,null)}gl.activeTexture(gl.TEXTURE0)}

/* ---------- Tila ---------- */
const TALLE='van2-save-'+A.length; // askelmäärän muuttuessa vanha tallennus ei enää päde
const SIIRT=2.1,TAHTI=1.25,M=[0,0],Mk=[0,0];
let nyt=-1,t=0,Tv=0,J=0,yhtOk=0,iskettu=false,kaynnissa=false,edel=null,siirt=0,hiljaa=0,H=0,alas=false,valmisLoppu=false,ilmanKosk=0;
let laatu=1,avg=16,laatuT=0,viime=0,osoitin=[0,0];
const pehm=x=>x*x*(3-2*x);
/* Ennen pisteiden yhdistymistä kuvat vain sulavat toisiinsa. Vasta yhdistymisestä alkaen todellisuus repeää. */
const YHTYMA=A.findIndex(a=>a.s==='yhdista'),PALUU=A.findIndex(a=>a.s==='tyhja');
const voima=()=>{const a=A[nyt];const v=a.kevyt||a.s==='tyhja'||nyt<=YHTYMA?0:nyt<=PALUU+1?1:.5;return $('rauha').checked?v*.4:v};
const KERR=['huone','silmat','kaytava'];
/* Huone, käytävä ja katse ovat DOM-kerroksia: ne valottuvat piirtopinnan päälle screen-tilassa, joten tummat kohdat katoavat ensin. */
function kerrokset(){const v=voima();for(const id of KERR){const e=$(id).style;if(!siirt||$(id).hidden){e.mixBlendMode=e.filter=e.transform='';continue}
  const n=A[nyt].k===id?siirt:1-siirt,k=pehm(Math.min(1,n*1.15)),nyki=Math.random()<.22*v&&n<.95?1:0;
  e.mixBlendMode='screen';e.filter=`contrast(${1+(1-k)*1.6*v}) brightness(${k}) saturate(${1-(1-k)*.6*v})`;
  e.transform=`translate(${nyki*(Math.random()-.5)*5*v}vw,${nyki*(Math.random()-.5)*2*v}vh) scale(${1+(1-k)*.16*v+.012*v})`}}
const talleta=()=>{try{localStorage.setItem(TALLE,String(nyt))}catch(e){}};
function koko(){const d=Math.min(devicePixelRatio||1,1.5)*laatu,w=Math.max(2,innerWidth*d|0),h=Math.max(2,innerHeight*d|0);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}}

const hahmo=(n,k)=>$(k||'huone').querySelector('.'+n);
function ilme(id,e,k){const el=hahmo(id,k),src='kuvat/'+id+(e?'_'+e:'')+'.webp';if(el.dataset.s===src)return;el.dataset.s=src;
  const i=new Image();i.alt='';i.src=src;i.style.opacity=0;const vanhat=[...el.children];el.append(i);
  const nayta=()=>{i.style.opacity=1;setTimeout(()=>vanhat.forEach(x=>x.remove()),520)};i.decode().then(nayta,nayta)}
function rivi(a){const r=$('rivi'),b=r.firstElementChild;if(!a.fi){r.classList.remove('on');return}
  r.className='on '+a.who+(a.muru?' muru':'');b.textContent='';
  if(a.muru)a.fi.split(' ').forEach((sana,k)=>{if(k)b.append(' ');[...sana].forEach(c=>{const s=document.createElement('span');s.textContent=c;
    s.style.setProperty('--w',(1+Math.random()*1)+'s');s.style.setProperty('--x',(Math.random()*60-30)+'vw');s.style.setProperty('--y',(-20-Math.random()*60)+'vh');b.append(s)})});
  else if(a.viimeinen){b.append(a.fi.slice(0,-1));const s=document.createElement('span');s.id='lausepiste';s.textContent='.';b.append(s)}
  else b.textContent=a.fi;
  r.lastElementChild.textContent=a.ja}
function vihje(x){const v=$('vihje');if(x)v.textContent=x;v.classList.toggle('on',!!x)}

function mene(i,heti){
  const ed=A[nyt],a=A[i];if(!a){lopeta();return}
  nyt=i;talleta();
  if(!(a.jatka&&ed&&ed.s===a.s&&!heti)){
    const huoneesta=ed&&ed.k==='huone'&&a.k==='huone';
    if(!heti&&ed&&!huoneesta){edel={a:ed,t:Tv,J,P:ed.kesto?Math.min(1,t/ed.kesto):0};siirt=1e-4;Aani.ylitys(ed.s==='tyhja'?'paluu':a.s,voima())}else{edel=null;siirt=0}
    Tv=0;J=0;yhtOk=0;iskettu=false;ilmanKosk=0}
  t=0;hiljaa=0;
  for(const id of KERR){const el=$(id);const on=a.k===id,oli=!!edel&&edel.a.k===id;el.hidden=!(on||oli)}
  kerrokset();
  if(a.k==='huone'){ilme('oskar',a.h);ilme('aoi',a.a);if('m'in a)ilme('elias',a.m);if('z'in a)ilme('yasmin',a.z);
    hahmo('elias').classList.toggle('poissa',!('m'in a));hahmo('yasmin').classList.toggle('poissa',!('z'in a));$('huone').classList.toggle('pari','z'in a);
    for(const h of['oskar','aoi','elias','yasmin'])hahmo(h).classList.toggle('himmea',!!a.who&&!a.who.includes(h))}
  if(a.k==='kaytava'){ilme('elias',a.m,'kaytava');ilme('yasmin',a.z,'kaytava')}
  rivi(a);if(a.k!=='gl')$('loc').textContent=a.k==='kaytava'?'Käytävä, oven toisella puolella':'Heikki-sanin huone, maaliskuun yö';$('loc').classList.toggle('on',a.k==='huone'||a.k==='kaytava');vihje('');
  const mk=$('merkki');mk.classList.remove('on');
  if(a.n){setTimeout(()=>{if(nyt===i){mk.children[0].textContent=a.m;mk.children[1].textContent=a.n;mk.classList.add('on')}},1700);setTimeout(()=>{if(nyt===i)mk.classList.remove('on')},5600)}
  if('musa'in a)Aani.musa(a.musa);else if(heti)Aani.musa(a.k==='huone'?'valoisa_yo':'');
  Aani.tikitys(!!a.tik&&a.s!=='kello');if(a.tik&&a.s==='kello')setTimeout(()=>{if(A[nyt]&&A[nyt].tik)Aani.tikitys(true)},2000/NOPEA);Aani.tila(a.k==='gl'?a.s:a.k==='silmat'?'silmat':a.k==='kaytava'&&!a.tik?'ovi':'hiljaa');if(a.s==='ovi'&&a.tik)Aani.tila('hiljaa')}
/* Oven alta tuleva välke valaisee Marccuksen ja Zenan alhaalta. Hidas kohina, ei räpsyntää. */
function valke(a,T){const s=(x,k)=>{const i=Math.floor(x),f=pehm(x-i),h=n=>{const q=Math.sin(n*127.1+k*311.7)*43758.5;return q-Math.floor(q)};return h(i)*(1-f)+h(i+1)*f};
  const v=$('rauha').checked?.4:1,[b,c]=$('kaytava').querySelectorAll('.valo');if(a.tik){b.style.opacity=0;c.style.opacity=.34;return}
  const n=s(T*2.1,1),m=pehm(s(T*1.1,7)),l=.5+(n*.75-.2)*v;b.style.opacity=l*(1-m);c.style.opacity=l*m}
const seuraava=()=>mene(nyt+1);
function napautus(){const a=A[nyt];if(!a||!kaynnissa||siirt)return;
  if(a.viimeinen){if(t>1)lopeta()}
  else if(!a.kesto&&a.s!=='yhdista'){if(t>.5)seuraava()}
  else if((a.k==='huone'||a.k==='kaytava')&&t>1.2)seuraava()}

/* "Ei mitään." – lauseen piste kasvaa ja nielee huoneen. */
function lopeta(){if(valmisLoppu)return;valmisLoppu=true;const p=$('lausepiste'),n=$('nielu');
  const r=p?p.getBoundingClientRect():{left:innerWidth/2,width:0,bottom:innerHeight*.8,height:40};
  n.style.left=(r.left+r.width/2-6)+'px';n.style.top=(r.bottom-r.height*.3-6)+'px';n.getBoundingClientRect();n.style.transform=`scale(${Math.hypot(innerWidth,innerHeight)/5})`;
  Aani.kello();Aani.tikitys(false);
  setTimeout(()=>{if(!valmisLoppu)return;kaynnissa=false;$('ohj').hidden=true;try{localStorage.removeItem(TALLE)}catch(e){}
    Lopputekstit.aloita(()=>{if(!valmisLoppu)return;const l=$('loppu');l.hidden=false;l.getBoundingClientRect();l.classList.add('on');Aani.musa('teema',.4);
      $('uudelleen').focus({preventScroll:true})})},2900)}

/* ---------- Kehys ---------- */
function pisteet(){const m=Math.min(innerWidth,innerHeight),asp=innerWidth/m,se=Math.min(.8,asp*.46),sc=Math.min(Math.max(1.32,.62/se*1.32),2.1);return{x0:-se-.05/sc,x1:se+.05/sc,m}}
const arvot=(T,P,j,O)=>({T,P,H,J:j,O:O||0,M});
function piirra(a,dt){koko();const P=a.kesto?Math.min(1,t/a.kesto):0;
  const uusi=a.k==='gl'?[a.s,arvot(Tv,P,J,a.O)]:null;
  if(siirt&&edel){edel.t+=dt;piirraYlitys(edel.a.k==='gl'?[edel.a.s,arvot(edel.t,edel.P,edel.J,edel.a.O)]:null,uusi,siirt,voima(),nyt,performance.now()/1000%100)}
  else if(uusi)piirraGL(...uusi)}
function yhdistely(dt){const{x0,x1,m}=pisteet();
  if(J<.55){let v=J/.55;
    if(alas){const x=((osoitin[0]*2-innerWidth)/m-x0)/(x1-x0);if(x>v&&x-v<.45)v+=Math.min(x-v,dt*1.8);else v+=dt*.17;ilmanKosk=0}
    else{v=Math.max(0,v-dt*.05);ilmanKosk+=dt;if(ilmanKosk>30)v+=dt*.2}
    J=Math.min(.55,v*.55);vihje(t>3.5&&J<.12&&!alas?'Yhdistä pisteet.':'');
    if(J>=.5499){Aani.yhtyma();J=.5501;vihje('')}}
  else{J=Math.min(1,J+dt*.14);if(J>=1&&(yhtOk+=dt)>.9&&!siirt)seuraava()}}
function vuodet(T){const on=T>1.2&&T<24.5,k=pehm(Math.min(1,Math.max(0,(T-13)/9)));
  for(const[id,y]of[['vH',1996],['vA',2007]]){$(id).classList.toggle('on',on);$(id).querySelector('b').textContent=Math.round(y+(2027-y)*k)}}
function kehys(ms){pyyda(kehys);const raaka=ms-viime,dt=Math.min(.05,raaka/1000||0)*NOPEA;viime=ms;if(!kaynnissa||!gl||gl.isContextLost())return;
  const a=A[nyt];H+=((alas&&a.matka?1:0)-H)*Math.min(1,dt*3);for(let i=0;i<2;i++)M[i]+=(Mk[i]-M[i])*Math.min(1,dt*2.2);
  const nop=a.matka?1+H*1.1:a.s==='yhdista'||a.tik?1:TAHTI;t+=dt*nop;Tv+=dt*nop*(a.matka?($('rauha').checked?.55:1.35):1); // tikittävä kello käy oikeaa aikaa
  if(a.s==='tyhja'){ // tyhjyys etenee vasta, kun pelaaja on hetken aivan paikallaan
    hiljaa=Math.max(0,hiljaa-dt);
    if(t>5&&t<9){ilmanKosk+=dt;if(hiljaa>0&&ilmanKosk<22){t=Tv=5.01;vihje('Ole hetki aivan paikallasi.')}else vihje('')}
    H=hiljaa>0?1:0;if(t>=10&&!iskettu){iskettu=true;Aani.kello()}}
  if(a.s==='muisto'){if(Tv>=6&&!iskettu){iskettu=true;Aani.isku()}vuodet(Tv)}else{$('vH').classList.remove('on');$('vA').classList.remove('on')}
  if(a.s==='poika'&&t/a.kesto>.34&&!iskettu){iskettu=true;Aani.poika()}
  if(a.k==='kaytava')valke(a,Tv);else if(siirt&&edel&&edel.a.k==='kaytava')valke(edel.a,edel.t);
  if(a.s==='muste')vihje(t>5&&t<11&&!alas?'Pidä painettuna, niin vajoat syvemmälle.':'');
  if(siirt){siirt+=dt/SIIRT;
    if(siirt>=1){siirt=0;edel=null;for(const id of KERR)$(id).hidden=a.k!==id}kerrokset()}
  Aani.paivita(dt,Tv,a.kesto?t/a.kesto:0,H);
  piirra(a,dt);
  // tarkkuus mukautuu koneen nopeuteen
  if(raaka<200&&!siirt&&a.k==='gl'){avg+=(raaka-avg)*.06;laatuT+=dt;
    if(laatuT>1.4){if(avg>25&&laatu>(a.s==='poika'||a.s==='symb'?.62:.36)){laatu*=.82;laatuT=0;avg=18}else if(avg<13&&laatu<1){laatu=Math.min(1,laatu*1.12);laatuT=0;avg=17}}}
  if(a.s==='yhdista')yhdistely(dt);
  else if(a.kesto&&t>=a.kesto&&!siirt)seuraava()}

/* ---------- Ohjaus ---------- */
let liikeT=0;
function liiku(e){const v=osoitin;osoitin=[e.clientX,e.clientY];Mk[0]=e.clientX/innerWidth*2-1;Mk[1]=1-e.clientY/innerHeight*2;
  if(Math.hypot(v[0]-e.clientX,v[1]-e.clientY)>3){hiljaa=.8;document.body.classList.add('liikkuu');clearTimeout(liikeT);liikeT=setTimeout(()=>document.body.classList.remove('liikkuu'),2200)}}
const ohjain=e=>e.target.closest&&e.target.closest('button,a,label,input,#alku,#loppu,#krediitit');
addEventListener('pointermove',liiku);
addEventListener('pointerdown',e=>{if(ohjain(e))return;liiku(e);alas=true;hiljaa=.8;napautus()});
for(const n of['pointerup','pointercancel','blur','keyup'])addEventListener(n,()=>{alas=false});
addEventListener('contextmenu',e=>{if(kaynnissa)e.preventDefault()});
addEventListener('keydown',e=>{if(ohjain(e)||!kaynnissa||![' ','Enter','ArrowRight'].includes(e.key))return;e.preventDefault();if(e.repeat)return;
  hiljaa=.8;osoitin=[-innerWidth,0];alas=true;napautus()});
let aaniP=true;
$('bAani').onclick=()=>{aaniP=!aaniP;Aani.kytke(aaniP);$('bAani').textContent=aaniP?'Ääni päällä':'Ääni pois';$('bAani').setAttribute('aria-pressed',aaniP);$('bAani').blur()};
$('bOhita').onclick=()=>{$('bOhita').blur();if(A[nyt].viimeinen)lopeta();else seuraava()};
function tallennus(){let i=0;try{i=+localStorage.getItem(TALLE)||0}catch(e){}$('jatka').hidden=!(i>1&&i<A.length);return i}
function alkuun(){kaynnissa=false;if(Lopputekstit.kaynnissa){valmisLoppu=false;Lopputekstit.lopeta()}valmisLoppu=false;Aani.tila('hiljaa');Aani.musa('');Aani.tikitys(false);
  const n=$('nielu');n.style.transition='none';n.style.transform='scale(0)';n.getBoundingClientRect();n.style.transition='';
  $('loppu').classList.remove('on');for(const id of['loppu','ohj',...KERR])$(id).hidden=true;
  vihje('');for(const id of['rivi','merkki','loc','vH','vA'])$(id).classList.remove('on');
  const a=$('alku');a.classList.remove('imee');a.style.opacity=1;a.hidden=false;tallennus();$('aloita').focus({preventScroll:true})}
$('bAlku').onclick=alkuun;$('uudelleen').onclick=alkuun;
function aloita(i){const a=$('alku');if(a.classList.contains('imee')||!gl)return;Aani.luo();a.classList.add('imee');
  setTimeout(()=>{nyt=-1;edel=null;siirt=0;kaynnissa=true;$('ohj').hidden=false;mene(i,true);a.style.opacity=0;setTimeout(()=>{a.hidden=true},900)},1500)}
$('aloita').onclick=()=>aloita(0);$('jatka').onclick=()=>aloita(tallennus());
$('rauha').checked=matchMedia('(prefers-reduced-motion:reduce)').matches;
cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',alustaGL);

/* ---------- Käynnistys ja kehittäjän koekuvat ----------
   ?koe=muste:8,aika:20  piirtää arkin; ?askel=12&t=5 näyttää yhden askeleen; &aja jatkaa siitä.
   ?nopea=12 pelaa koko pelin itse pikakelauksella ja kirjaa askeleet konsoliin. */
function pelaaItse(){let ed=-2,sx=0;const osoita=(n,x,y)=>cv.dispatchEvent(new PointerEvent(n,{bubbles:true,clientX:x,clientY:y}));$('aloita').click();
  setInterval(()=>{if(nyt!==ed){ed=nyt;sx=0;console.log('ASKEL',nyt,A[nyt]&&(A[nyt].s||A[nyt].k),'virheet:'+($('virhe')?$('virhe').textContent:0),'gl:'+gl.getError())}
    if(!$('loppu').hidden){if(ed!==-9)console.log('LOPPU');ed=-9;nyt=-9;return}if(!kaynnissa)return;
    if(A[nyt].s==='yhdista'){const{x0,x1,m}=pisteet(),x=v=>(v*m+innerWidth)/2;if(!sx)osoita('pointerdown',x(x0),innerHeight/2);sx=Math.min(1,sx+.04);osoita('pointermove',x(x0+(x1-x0)*sx),innerHeight/2);if(sx===1)osoita('pointerup',0,0)}
    else if(!A[nyt].kesto){osoita('pointerdown',9,9);osoita('pointerup',9,9)}},120)}
function koearkki(){const w=+(par.get('w')||480),h=+(par.get('h')||270),n=Math.max(1,innerWidth/w|0),c=document.createElement('canvas');
  c.width=innerWidth;c.height=innerHeight;c.style.cssText='position:fixed;inset:0;z-index:30;background:#333';document.body.append(c);const x=c.getContext('2d');cv.width=w;cv.height=h;
  par.get('koe').split(',').forEach((l,i)=>{const[s,q,o]=l.split(':'),d=A.find(a=>a.s===s)||{},T=+q;
    if(s==='ylitys'){const e=A[T],f=A[T+1],z=(a,t,P)=>a.k==='gl'?[a.s,{T:t,P,H:0,J:a.s==='yhdista'?1:0,O:a.O||0,M:[0,0]}]:null;nyt=T+1;piirraYlitys(z(e,(e.kesto||6)*1.35,1),z(f,1.5,.05),+o,voima(),nyt,4+T+ +o*2)}
    else piirraGL(s,{T:s==='yhdista'?4:T,P:d.kesto?Math.min(1,T/d.kesto):0,H:0,J:s==='yhdista'?T:0,O:+o||0,M:[0,0]});x.drawImage(cv,(i%n)*w,(i/n|0)*h)});
  const e=gl.getError();if(e)virhe('GL-virhe '+e)}
function koeaskel(){$('alku').hidden=true;kaynnissa=true;mene(+par.get('askel'),true);t=Tv=+(par.get('t')||0);if(par.has('siirto')){mene(nyt+1);siirt=+par.get('siirto');kerrokset()}
  if(A[nyt].s==='yhdista')J=.3;if(A[nyt].s==='muisto')vuodet(Tv);laatu=.6;if(A[nyt].k==='kaytava')valke(A[nyt],Tv);piirra(A[nyt],0);if(par.has('loppu'))setTimeout(lopeta,300);if(par.has('aja'))pyyda(kehys)}
if(gl)Promise.all(['atlas','haamut','oskar','aoi'].map(lataa)).then(()=>{alustaGL();
  for(const k of['oskar','oskar_surprise','oskar_sad','oskar_smile','aoi','aoi_surprise','aoi_sad','aoi_smile','elias','elias_worry','elias_surprise','yasmin','yasmin_surprise','porras'])new Image().src='kuvat/'+k+'.webp';
  if(par.has('koe'))return koearkki();if(par.has('askel'))return koeaskel();tallennus();pyyda(kehys);if(par.has('nopea'))pelaaItse()});
}
