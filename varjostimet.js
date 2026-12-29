/* Pisteen varjostimet (WebGL2). Jokainen kohtaus on yksi fragmenttivarjostin.
   Yhteiset uniformit: R tarkkuus, T kohtauksen aika (s), P eteneminen 0–1, H painallus 0–1,
   M osoitin (-1…1), J yhdistämisen aste, O kämmenen omistaja (0 Hentry, 1 Heikki-san). */
const YHTEINEN=`#version 300 es
precision highp float;
uniform vec2 R,M;uniform float T,P,H,J,O;uniform sampler2D A;
out vec4 ulos;
#define TAU 6.2831853
#define S smoothstep
const vec3 cH=vec3(.26,.64,.92), cA=vec3(1.,.72,.34);
const vec2 DOT=vec2(.05,-.05);
float PX=.004, DOTK=1., KELLO=0.; // KELLO: ranneke Heikki-sanin ranteessa; tarinassa kello on pöydällä
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n+3.7));}
float noi(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noi(p);p=rot(.6)*p*2.03+7.1;a*=.5;}return s;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float cap(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(ra,rb,h);}
float rbox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec3 stars(vec2 p,float n){vec3 c=vec3(0);for(int k=0;k<3;k++){vec2 q=p*n*(1.+float(k)*.7)+float(k)*17.3,i=floor(q),f=fract(q)-.5;vec2 r=h22(i);
  float d=length(f-(r-.5)*.7),b=pow(h21(i+9.1),14.);c+=b*(.006/(d*d+.0016))*mix(cH+.25,cA+.2,r.y)*(.7+.3*sin(T*2.+r.x*40.));}return c;}
vec3 sumu(vec2 p){float a=fbm(p*1.3+vec2(T*.012,0.)),b=fbm(p*1.3+a*2.2+5.),c=fbm(p*2.6-b*1.5+11.);
  vec3 k=mix(vec3(.02,.025,.075),vec3(.30,.12,.36),S(.35,.75,b));k=mix(k,cH*.65,S(.5,.85,c)*.7);k=mix(k,cA*.95,pow(S(.45,.9,a*b*2.6),2.)*.6);return k*(.35+b*b*2.);}

/* ---- Kämmen etäisyyskenttänä. Sormet ylös, peukalo vasemmalla (Heikki-sanin vasen käsi).
   Hentryn oikea käsi on sama peilattuna. ---- */
float hd(vec2 p){
  float d=rbox(p-vec2(0.,-.06),vec2(.36,.42),.2);
  d=smin(d,cap(p,vec2(-.26,.25),vec2(-.325,.92),.1,.078),.045);
  d=smin(d,cap(p,vec2(-.085,.3),vec2(-.1,1.06),.103,.08),.045);
  d=smin(d,cap(p,vec2(.095,.28),vec2(.13,.98),.1,.076),.045);
  d=smin(d,cap(p,vec2(.265,.2),vec2(.36,.74),.088,.066),.045);
  float t=smin(cap(p,vec2(-.2,-.28),vec2(-.55,.05),.19,.115),cap(p,vec2(-.55,.05),vec2(-.68,.36),.113,.078),.06);
  d=smin(d,t,.07);
  return smin(d,cap(p,vec2(0.,-.4),vec2(0.,-6.),.25,.24),.12);}
float viiva(float d,float w){return S(w+PX,w*.3,abs(d));}
float nivel(vec2 p,vec2 a,vec2 b,float h){vec2 d=normalize(b-a),q=p-mix(a,b,h);return viiva(dot(q,d)+.12*dot(q,vec2(d.y,-d.x))*dot(q,vec2(d.y,-d.x))*8.,.005)*S(.075,.045,abs(dot(q,vec2(d.y,-d.x))));}
float uurteet(vec2 p){float l=0.;
  vec2 c=p-vec2(-.42,-.27);float a=atan(c.y,c.x);
  l=max(l,viiva(length(c)-.37,.009)*S(-1.,-.6,a)*S(1.35,1.1,a));
  l=max(l,viiva(p.y-(.06-.32*p.x-.38*p.x*p.x),.008)*S(-.31,-.25,p.x)*S(.25,.12,p.x));
  l=max(l,viiva(p.y-(.135+.42*(p.x-.3)*(p.x-.3)),.008)*S(-.14,-.05,p.x)*S(.35,.3,p.x));
  l=max(l,.55*viiva(p.x-(.09+.1*p.y),.005)*S(-.35,-.25,p.y)*S(-.09,-.14,p.y));
  float n=0.;
  n+=nivel(p,vec2(-.26,.25),vec2(-.325,.92),.16)+nivel(p,vec2(-.26,.25),vec2(-.325,.92),.46)+nivel(p,vec2(-.26,.25),vec2(-.325,.92),.77);
  n+=nivel(p,vec2(-.085,.3),vec2(-.1,1.06),.14)+nivel(p,vec2(-.085,.3),vec2(-.1,1.06),.45)+nivel(p,vec2(-.085,.3),vec2(-.1,1.06),.77);
  n+=nivel(p,vec2(.095,.28),vec2(.13,.98),.15)+nivel(p,vec2(.095,.28),vec2(.13,.98),.46)+nivel(p,vec2(.095,.28),vec2(.13,.98),.77);
  n+=nivel(p,vec2(.265,.2),vec2(.36,.74),.2)+nivel(p,vec2(.265,.2),vec2(.36,.74),.5)+nivel(p,vec2(.265,.2),vec2(.36,.74),.78);
  return max(l,n*.7);}
float musteR(vec2 p){vec2 q=p-DOT;float a=atan(q.y,q.x);return length(q)-(.03+.0035*sin(a*3.+1.)+.002*sin(a*7.))*DOTK;}
vec4 kasi(vec2 p,float o){
  float d=hd(p);
  vec3 sk=mix(vec3(.945,.765,.635),vec3(.985,.865,.775),o),sh=sk*mix(vec3(.80,.63,.60),vec3(.84,.68,.68),o);
  float s=S(-.012,.012,hd(p+vec2(.055,-.045))+.045);
  vec3 c=mix(sk,sh,s*.85);
  c=mix(c,vec3(.93,.52,.44),.20*S(.3,.0,length(p-vec2(-.33,-.18)))+.14*S(.24,.0,length(p-vec2(.24,-.2)))+.12*S(.5,1.05,p.y));
  c=mix(c,sh*.60,uurteet(p)*.8);
  float m=musteR(p);
  c=mix(c,vec3(.23,.30,.48),.42*S(.05,-.0,m)*min(DOTK,1.));
  c=mix(c,vec3(.018,.02,.045),S(PX*1.2+.002,-.002,m)*step(.02,DOTK));
  // hiha; Heikki-sanilla lisäksi kellon ranneke
  float w=rbox(p-vec2(0.,-3.5),vec2(.36,2.5),.05)+.012*sin(p.y*22.)*(1.-o);
  if(p.y<-.5){vec3 hc=mix(vec3(.71,.70,.68),vec3(.98,.95,.88),o);hc*=1.-.20*S(-.2,.3,p.x+.05*sin(p.y*9.))-.13*S(.6,1.,sin(p.x*mix(18.,70.,o)+p.y*2.))*S(-1.3,-1.1,p.y);
    if(o>.5&&KELLO>.5){float b=rbox(p-vec2(0.,-.80),vec2(.262,.052),.02);c=mix(c,vec3(.93),S(PX,-PX,b));c=mix(c,vec3(.12,.11,.14),viiva(b,.010));d=min(d,b);}
    c=mix(c,hc,S(PX,-PX,w));c=mix(c,vec3(.13,.11,.15),viiva(w,.011));d=min(d,w);}
  c=mix(c,vec3(.13,.085,.10),S(.014+PX,.004,abs(d+.006)));
  return vec4(c,S(PX,-PX,d));}
vec2 uvv(){return (gl_FragCoord.xy*2.-R)/min(R.x,R.y);}
void loppu(vec3 c,float a){
  c=min(c,.75)+.25*(1.-exp(-max(c-.75,0.)*9.));
  c+=(h21(gl_FragCoord.xy+fract(T)*91.)-.5)/160.;
  ulos=vec4(c,a);}
`;

const VARJOT={
/* Heikki-sanin kello. Kaksivärinen teräs-kulta, jubilee-ranneke, päivyri WED 24 (24.3.2027 on keskiviikko). O=0 seisoo (10.09), O=1 takakansi auki ja vanha patteri pois, O=2 kello lähtee itsestään käyntiin. */
kello:`void kerr(inout vec3 c,float ds,float d,vec3 k){c*=1.-.42*S(.07,-.03,ds);c=mix(c,k,S(PX,-PX,d));c=mix(c,vec3(.07,.06,.09),S(.007+PX,.002,abs(d)));}
  float ran(vec2 p){float y=abs(p.y);return max(rbox(p,vec2(.245-.045*S(.4,1.6,y),3.2),.02),.30-y);}
  float runko(vec2 p){float y=abs(p.y),k=max(abs(p.x)-mix(.475,.325,S(.08,.60,y)),y-.565);return min(min(length(p)-.475,k),rbox(p-vec2(.505,0.),vec2(.035,.055),.012));}
  // jubilee: reunoissa leveät teräslenkit, keskellä kolme riviä pieniä kultaisia
  vec3 jubilee(vec2 p){float hw=.245-.045*S(.4,1.6,abs(p.y)),n=p.x/hw,x,y;vec3 k;const float L=.112;
    if(abs(n)>.44){x=(abs(n)-.72)/.28;y=fract(p.y/L)-.5;k=vec3(.70,.71,.75);}
    else{float c=(n+.44)/.2933,i=floor(c);x=fract(c)*2.-1.;y=fract(p.y/L+(i==1.?.5:0.))-.5;k=vec3(.84,.63,.27);}
    float v=.62+.52*S(.5,.0,abs(y-.10))+.42*S(.13,.0,abs(y-.16));v*=1.-.80*S(.40,.49,abs(y));v*=1.-.65*S(.80,1.,abs(x));return k*v;}
  float mrk(int m,vec2 p){if(p.x<0.||p.y<0.||p.x>=3.||p.y>=5.)return 0.;int b=14-((4-int(p.y))*3+int(p.x));return float((m>>b)&1);}
  float sana(int a,int b,int c,vec2 p){return mrk(a,p)+mrk(b,p-vec2(4.,0.))+mrk(c,p-vec2(8.,0.));}
  float jana(vec2 p,vec2 a,vec2 b){return cap(p,a,b,.0042,.0042);}
  float varsi(vec2 p){return rbox(p-vec2(0.,-.28),vec2(.016,.29),.006);}
  float kahva(vec2 p){return rbox(p-vec2(0.,-.86),vec2(.062+.006*sin(p.y*50.),.34),.05);}
  float pins(vec2 p,float g){p.x=abs(p.x);return min(cap(p,vec2(g,0.),vec2(.062,-.55),.007,.022),cap(p,vec2(.062,-.55),vec2(.012,-1.35),.022,.03));}
  float veitsi(vec2 p){return min(max(rbox(p-vec2(0.,-.2),vec2(.05,.22),.02),p.y*.8+p.x-.02),rbox(p-vec2(0.,-.66),vec2(.07,.27),.03));}
  vec3 metalli(vec2 p,float r){float a=atan(p.y,p.x);return vec3(.74,.75,.80)*(.82+.20*sin(a*2.+.8)+.08*sin(a*5.+r*9.));}
  float ratas(vec2 p,float r,float n,float w){float a=atan(p.y,p.x)+w;return length(p)-r-.010*S(-.3,.3,sin(a*n));}
  float osoitin(vec2 p,float a,float l,float b,float w){vec2 d=vec2(sin(a),cos(a));return cap(p,-d*b,d*l,w,w*.55);}
  vec3 paristo(vec2 p,float r){float d=length(p);vec3 c=metalli(p,1.)*1.08;c*=1.-.25*S(.012,.004,abs(d-r*.78));float x=min(rbox(p,vec2(r*.30,r*.055),.002),rbox(p,vec2(r*.055,r*.30),.002));return mix(c,vec3(.32,.33,.40),S(PX,-PX,x));}
  void main(){vec2 u=uvv();float por=R.y>R.x?1.35:1.;float z=(O<.5?mix(.56,1.02,S(0.,7.,T)):O<1.5?1.22:mix(1.12,.80,S(0.,8.,T)))*por;PX=2.*z/min(R.x,R.y);
    vec2 w=u*z+(O<.5?vec2(0.,.02):vec2(0.));vec2 sh=vec2(-.045,.055);
    // leikkuualusta ruutuineen
    vec2 g=abs(fract(rot(-.06)*w*3.2)-.5);float ru=S(.480,.494,max(g.x,g.y));vec3 c=vec3(.115,.36,.30)*(.88+.2*fbm(w*7.));c=mix(c,vec3(.40,.66,.56),ru*.45);
    vec2 q=rot(O<1.5?-.16:.14)*w;
    if(O>.5){ // Hentryn tuomat työkalut
      float t1=1.-S(.3,1.3,T),t2=1.-S(.7,1.7,T);if(O>1.5){t1=0.;t2=0.;}
      vec2 a=rot(.10)*(w-vec2(-.92-1.9*t1,.62)),b=rot(-.12)*(w-vec2(-1.22-1.9*t2,.50));
      kerr(c,varsi(a+sh),varsi(a),vec3(.78,.79,.84));kerr(c,kahva(a+sh),kahva(a),mix(vec3(.86,.38,.22),vec3(1.,.62,.40),S(.03,-.03,a.x+.02)));
      kerr(c,veitsi(b+sh),veitsi(b),b.y>-.40?vec3(.80,.81,.86):vec3(.20,.25,.42));}
    // ranneke ja kuori
    kerr(c,ran(q+sh),ran(q),jubilee(q));
    kerr(c,runko(q+sh),runko(q),vec3(.70,.71,.76)*(.88+.10*sin(q.y*9.+1.)+.018*sin(q.x*160.)));float r=length(q);
    {vec2 e=vec2(q.x,abs(q.y)-.530);float d=rbox(e,vec2(.236,.048),.010);vec3 k=abs(q.x)<.104?vec3(.84,.63,.27)*(1.-.6*S(.40,.5,abs(fract((q.x+.104)/.0693)-.5))):vec3(.72,.73,.78);kerr(c,1.,d,k*(.80+.38*S(.05,-.03,abs(e.y-.012))));}
    if(O<.5||O>1.5){ // etupuoli
      float a=atan(q.x,q.y);vec3 kul=vec3(.86,.64,.24);
      {float f=fract(a/TAU*72.),va=.62+.30*sin(a*2.-.9)+.14*sin(a*5.+1.);vec3 ur=mix(kul*.42,mix(kul,vec3(1.,.90,.58),.55),S(.05,.55,f)*S(1.,.62,f))*(.70+.62*va); // uritettu kultakehys
        kerr(c,1.,r-.470,ur);c=mix(c,vec3(.07,.06,.09),S(.004+PX,.001,abs(r-.412))*.8);c=mix(c,mix(kul,vec3(1.,.92,.62),.5+.5*sin(a*2.+2.)),S(PX,-PX,r-.410));}
      vec3 ta=vec3(.86,.86,.84)*(.95+.10*pow(.5+.5*cos(a*2.+1.1),3.)+.035*sin(a*46.)*S(.03,.2,r));c=mix(c,vec3(.20,.16,.12),S(.394+PX,.394-PX,r));c=mix(c,ta,S(.388+PX,.388-PX,r));
      float k5=abs(fract(a/TAU*12.+.5)-.5)/12.*TAU*r,k1=abs(fract(a/TAU*60.+.5)-.5)/60.*TAU*r;if(abs(a)<.2)k5=abs(k5-.013);
      float su=S(.268,.272,r)*S(.358,.354,r);c=mix(c,vec3(.16,.13,.12),S(.0095+PX,.0095-PX,k5)*su);c=mix(c,vec3(.93,.74,.34),S(.0050+PX,.0050-PX,k5)*su);c=mix(c,vec3(.35,.33,.32),S(.0024+PX,.0024-PX,k1)*S(.364,.367,r)*S(.382,.379,r));
      {vec2 v=q-vec2(.232,0.);float d=rbox(v,vec2(.094,.040),.004);c=mix(c,kul*.92,S(PX,-PX,d));c=mix(c,vec3(.22,.16,.10),S(.003+PX,.001,abs(d)));float i=rbox(v,vec2(.082,.029),.002);c=mix(c,vec3(.95,.95,.93),S(PX,-PX,i));
        if(i<0.){vec2 k=(v+vec2(.074,.021))/vec2(.0074,.0084);float m=0.;for(int j=0;j<4;j++){vec2 o=k+(vec2(j&1,j>>1)-.5)*.5*PX/vec2(.0074,.0084);m+=.25*min(1.,sana(23421,31143,27502,o)+sana(29671,23497,0,o-vec2(13.,0.)));}c=mix(c,vec3(.10,.10,.13),m*.92);c=mix(c,vec3(.55),S(PX,.0,abs(v.x-.0155))*.5);}}
      {vec2 v=q-vec2(0.,.185);if(abs(v.x)<.09&&abs(v.y)<.05){float d=min(min(jana(v,vec2(-.062,.020),vec2(-.045,-.018)),jana(v,vec2(-.045,-.018),vec2(-.028,.020))),min(min(jana(v,vec2(-.018,-.018),vec2(0.,.020)),jana(v,vec2(0.,.020),vec2(.018,-.018))),jana(v,vec2(-.010,-.006),vec2(.010,-.006))));
        d=min(d,min(min(jana(v,vec2(.032,-.018),vec2(.032,.020)),jana(v,vec2(.032,.020),vec2(.060,-.018))),jana(v,vec2(.060,-.018),vec2(.060,.020))));d=min(d,min(length(v-vec2(-.009,.034)),length(v-vec2(.009,.034)))-.0052);
        c=mix(c,vec3(.52,.36,.12),S(PX,-PX,d));}
        vec2 k=(q-vec2(-.0483,.128))/vec2(.0042,.0046);float m=0.;for(int j=0;j<4;j++){vec2 o=k+(vec2(j&1,j>>1)-.5)*.5*PX/vec2(.0042,.0046);m+=.25*min(1.,sana(31609,23407,11245,o)+sana(27565,29842,29351,o-vec2(12.,0.)));}c=mix(c,vec3(.25,.24,.26),m*.75*S(.0040,.0024,PX));}
      float sek=37.;if(O<.5)sek+=.55*exp(-fract(T)*7.)*S(6.4,3.6,T)*step(.0,T);else{float s=max(0.,T-2.);sek+=floor(s)+(s>0.?1.-.5*exp(-fract(s)*16.)*cos(fract(s)*50.)-1.+.0:0.);}
      float mi=(9.+(O>1.5?max(0.,sek-37.)/60.:0.))/60.*TAU,tu=(10.+9./60.)/12.*TAU,se=sek/60.*TAU;vec2 v=q+vec2(-.012,.016);
      float d1=osoitin(q,tu,.205,.045,.0125),d2=osoitin(q,mi,.325,.045,.0100),d3=osoitin(q,se,.350,.10,.0035);
      c*=1.-.28*S(.012,-.004,min(osoitin(v,tu,.205,.045,.0125),min(osoitin(v,mi,.325,.045,.010),osoitin(v,se,.350,.10,.0035))))*S(.39,.38,r);
      float d12=min(d1,d2);c=mix(c,vec3(.17,.12,.07),S(.0035+PX,.0035-PX,d12));c=mix(c,vec3(.93,.72,.30),S(PX,-PX,d12));c=mix(c,vec3(1.,.93,.68),S(PX,-PX,d12+.0062));
      c=mix(c,vec3(.74,.50,.16),S(PX,-PX,min(d3,r-.020)));c=mix(c,vec3(.20,.14,.08),S(.007+PX,.007-PX,r));
      float he=S(.02,.0,abs(dot(q,normalize(vec2(1.,.7)))+.16)-.035)+.6*S(.02,.0,abs(dot(q,normalize(vec2(1.,.7)))+.05)-.008);c+=.09*he*S(.388,.38,r);
      if(O>1.5){float s=T-2.;if(s>0.){float e=fract(s);c+=mix(cH,cA,step(.5,fract(floor(s)*.5)))*.55*exp(-e*3.2)*S(.05,.0,abs(r-.47-e*.5))*S(9.,2.,s);}
        vec2 l=w-vec2(.92,-.42);float dl=length(l)-.40;kerr(c,length(l+sh)-.40,dl,metalli(l,3.)*.92);c=mix(c,vec3(.45,.46,.53),S(.006,.0,abs(length(l)-.31))*.7);}
    }else{ // takapuoli: koneisto
      float au=S(3.1,4.6,T);float in_=S(.395+PX,.395-PX,r);vec3 ko=mix(vec3(.80,.63,.34),vec3(.93,.80,.52),.5+.5*sin(q.y*90.)*.4+.2*q.x);
      c=mix(c,vec3(.10,.09,.12),S(.415+PX,.415-PX,r));c=mix(c,ko*.80,in_);
      vec2 g1=q-vec2(-.17,.12),g2=q-vec2(-.20,-.09),g3=q-vec2(-.03,-.23);
      kerr(c,1.,ratas(g1,.105,22.,0.),vec3(.93,.77,.42));kerr(c,1.,length(g1)-.03,vec3(.75,.22,.30));kerr(c,1.,ratas(g2,.082,18.,.2),vec3(.80,.80,.85));kerr(c,1.,length(g2)-.018,vec3(.75,.22,.30));kerr(c,1.,ratas(g3,.066,14.,.1),vec3(.93,.77,.42));
      float ke=rbox(rot(.5)*(q-vec2(.17,-.22)),vec2(.105,.045),.02);kerr(c,1.,ke,mix(vec3(.70,.30,.16),vec3(.92,.52,.28),S(-.5,.5,sin(dot(q,vec2(.88,.48))*260.))));
      vec2 pk=vec2(.13,.13);vec2 s=q-pk;kerr(c,1.,length(s)-.150,vec3(.13,.12,.16));
      // tyhjässä kolossa näkyy kaksi kosketinta, kaksi pistettä
      c=mix(c,vec3(.95,.76,.38),S(.026+PX,.026-PX,length(s-vec2(-.06,0.)))+S(.026+PX,.026-PX,length(s-vec2(.06,0.))));c=mix(c,vec3(.03),S(.012+PX,.012-PX,length(s-vec2(-.06,0.)))+S(.012+PX,.012-PX,length(s-vec2(.06,0.))));
      float no=S(6.6,8.6,T);vec2 si=vec2(.55,.75)*no*1.6;vec2 b=s-rot(.16)*si*1.;float br=.138*(1.+.25*sin(no*3.14));kerr(c,no>.01?length(b+sh*(1.+no))-br:1.,length(b)-br,paristo(b,br));
      // pinsetit
      vec2 lep=vec2(1.02,.55),tar=rot(.16)*pk+si;vec2 ti=mix(lep+vec2(1.6*(1.-S(1.1,2.1,T)),0.),tar+vec2(.02,-.0),S(5.2,6.4,T));vec2 pp=rot(mix(.12,.62,S(5.2,6.4,T)))*(w-ti);float gg=mix(.055,.105,S(5.,5.8,T))-.0*T;
      // takakansi liukuu sivuun
      vec2 l=rot(au*2.4)*(q-vec2(1.02,-.52)*au);float dl=length(l)-.405;kerr(c,au>.01?length(q-vec2(1.02,-.52)*au+sh)-.405:1.,dl,metalli(l,2.)*.96);
      if(dl<0.){c=mix(c,vec3(.45,.46,.53),S(.006,.0,abs(length(l)-.31))*.7);float an=atan(l.y,l.x);c=mix(c,vec3(.25,.25,.31),S(PX,-PX,max(abs(length(l)-.365)-.018,abs(fract(an/TAU*6.)-.5)*TAU/6.*.365-.035)));}
      kerr(c,pins(pp+sh,gg),pins(pp,gg),vec3(.83,.84,.89)*(.85+.25*S(.03,-.01,pp.x)));}
    float l=S(2.3,.1,length(u-vec2(-.6,.7)));c*=(.30+1.02*l)*mix(vec3(.70,.72,1.),vec3(1.10,1.,.88),S(0.,.8,l));loppu(c,1.);}`,

/* Yksi kämmen lampun valossa. Kamera laskeutuu hitaasti pistettä kohti. */
kasi:`void main(){vec2 u=uvv();float z=mix(1.28,.62,S(0.,1.,T/13.));PX=2.*z/min(R.x,R.y);
  vec2 p=u*z+mix(vec2(0,.02),DOT*vec2(O*2.-1.,1.),S(0.,1.,T/9.));p.y+=1.6*exp(-T*2.4);
  vec2 w=u*z;float g=fbm(vec2(w.x*1.2,w.y*9.)+3.);
  vec3 c=mix(vec3(.17,.085,.075),vec3(.36,.19,.13),g)*(1.-.5*S(.48,.5,fract(w.y*1.4+.2))*S(.52,.5,fract(w.y*1.4+.2)));
  float l=S(2.1,.1,length(u-vec2(-.7,.8)));c*=.3+1.25*l;
  p.x*=O*2.-1.;float sd=hd(p-vec2(-.06*(O*2.-1.),-.09)*1.);c*=1.-.6*S(.16,-.05,sd);
  vec4 h=kasi(p,O);h.rgb*=mix(vec3(.72,.66,.86),vec3(1.09,1.,.90),S(.0,.85,l));c=mix(c,h.rgb,h.a);
  if(O<.5&&T>1.6){float pu=S(1.6,2.2,T),pr=.072*(1.+1.6*(1.-pu));vec2 k=p-vec2(-.13,.09);k.x=-k.x;float kd=length(k)-pr;c*=1.-.45*pu*S(.03,-.02,length(k+vec2(-.018,.022))-pr);
    float an=atan(k.y,k.x);vec3 me=vec3(.78,.79,.84)*(.88+.18*sin(an*2.+.8));me*=1.-.3*S(.008,.002,abs(length(k)-pr*.78));me=mix(me,vec3(.30,.31,.38),S(PX,-PX,min(rbox(k,vec2(.022,.004),.001),rbox(k,vec2(.004,.022),.001))));
    me=mix(me,vec3(.07,.06,.09),S(.006+PX,.001,abs(kd)));c=mix(c,me*mix(vec3(.75,.72,.9),vec3(1.1,1.,.9),l),S(PX,-PX,kd)*S(1.6,1.75,T));}
  float d=length(p-DOT);c+=mix(cH,cA,O)*S(4.,9.,T)*(.5+.5*sin(T*1.6))*.35*S(.02,.0,abs(d-.055));
  c*=1.-.45*dot(u,u)*.35;loppu(c,1.);}`,

/* Kaksi luokkahuonetta, yksitoista vuotta välissä, sama hetki. */
muisto:`void main(){vec2 q=uvv();bool la=R.x>R.y;float asp=max(R.x,R.y)/min(R.x,R.y);
  float raja=la?q.x+q.y*.10:-q.y+q.x*.06;float o=step(0.,raja);
  vec2 c0=la?vec2((o*2.-1.)*asp*.5,-.02):vec2(0.,(1.-2.*o)*asp*.5);
  float iku=S(13.,22.,T);float sc=mix(.70,1.,iku);float zz=la?1.22:1.5/ (asp*.62);
  vec2 p=(q-c0)*zz;PX=2.*zz/sc/min(R.x,R.y);
  float isku=6.,k=T-isku;float tar=exp(-max(k,0.)*5.)*step(0.,k);p+=.035*tar*vec2(sin(k*70.),cos(k*61.));
  // pulpetti, vihko
  float gr=fbm(vec2(p.x*1.1+o*9.,p.y*10.));vec3 c=mix(mix(vec3(.62,.60,.55),vec3(.80,.75,.64),gr),mix(vec3(.42,.24,.16),vec3(.60,.36,.22),gr),o);
  vec2 v=rot(mix(.16,-.13,o))*p;float vb=rbox(v-vec2(0,.05),vec2(.86,1.02),.03);c*=1.-.35*S(.09,-.02,rbox(v-vec2(.05,0.),vec2(.86,1.02),.03));
  vec3 pp=vec3(.97,.96,.92);float r1=S(.02,.0,abs(fract(v.y*7.)-.5))*.5;vec2 gg=abs(fract(v*5.5)-.5);float r2=S(.462,.485,max(gg.x,gg.y))*.55;
  pp=mix(pp,mix(vec3(.45,.60,.85),vec3(.45,.66,.45),o),mix(r1,r2,o));if(o<.5)pp=mix(pp,vec3(.9,.4,.4),S(.012,.004,abs(v.x+.66))*.7);
  c=mix(c,pp,S(PX,-PX,vb));
  // ikkunan valo ja sen varjot: Pohjanmaan lumi, Kanazawan terälehdet
  vec2 iv=rot(.5)*p;float ikk=S(.03,.06,abs(fract(iv.x*.9)-.5))*S(.02,.05,abs(fract(iv.y*.7+.2)-.5));
  c*=mix(mix(vec3(.50,.58,.78),vec3(.62,.50,.55),o),mix(vec3(.96,1.02,1.12),vec3(1.14,1.01,.90),o),ikk*S(1.6,.2,length(p-vec2(-.3,.3))));
  for(int i=0;i<9;i++){float f=float(i);vec2 hh=h22(vec2(f,o*7.+2.));vec2 pos=vec2(mod(hh.x*3.+T*mix(.05,.16,o)+.2*sin(T*.7+f),3.)-1.5,1.4-mod(hh.y*3.+T*(.10+.1*hh.x),2.9));
    vec2 e=rot(T*(hh.x-.5)*2.+f)*(p-pos);e.x*=mix(1.,1.8,o);c*=1.-.22*S(mix(.05,.075,o),.0,length(e));}
  // kämmen
  vec2 hp=p/sc;hp.x*=o*2.-1.;DOTK=k<0.?0.:mix(.25,1.,S(0.,1.6,k))*(1.+.5*tar);
  c*=1.-.5*S(.14,-.04,hd(hp-vec2(.05,-.08)));vec4 h=kasi(hp,o);h.rgb*=mix(vec3(.90,.95,1.05),vec3(1.05,.98,.92),o);c=mix(c,h.rgb,h.a);
  // muste leviää ihon alla suonia pitkin
  vec2 e=hp-DOT;float su=fbm(e*7.+o*20.)*.7+fbm(e*16.)*.3;float lev=S(0.,5.,k)*.42;c=mix(c,vec3(.10,.13,.28),.75*h.a*S(.06,-.03,length(e)+su*.35-lev*.72-.02)*step(0.,k)*(1.-iku*.96));
  // kynä
  float al=T<4.?mix(2.7,.62,S(2.2,4.,T)):T<5.75?.62+.03*sin(T*5.):mix(.66,0.,S(5.75,6.,T));if(k>.35)al=mix(0.,3.2,S(.35,1.7,k));
  vec2 dr=normalize(vec2(mix(-.62,.55,o),.95)),tip=vec2(DOT.x*(o*2.-1.),DOT.y)*sc+dr*al,w=p-tip;
  for(int j=0;j<2;j++){vec2 ww=j==0?w-vec2(.09,-.13)*(.25+al):w;float a=dot(ww,dr),b=dot(ww,vec2(dr.y,-dr.x));float ra=a<.30?mix(.007,.062,clamp(a/.30,0.,1.)):.062;float dd=max(abs(b)-ra,-a);
    if(j==0)c*=1.-.35*S(.03,-.02,dd);else{vec3 kc=a<.10?vec3(.72,.72,.76):mix(vec3(.13,.27,.66),vec3(.12,.12,.15),o);kc*=.72+.5*S(-.3,.4,-b/ra)+.5*S(.12,.0,abs(b/ra+.45));if(a>.30&&a<.34)kc=vec3(.86,.74,.42);kc=mix(kc,vec3(.06,.05,.09),S(.010,.004,abs(dd+.004)));c=mix(c,kc,S(PX,-PX,dd));}}
  // iskun hetki: väri pakenee, rengas kulkee molempien läpi
  float har=step(0.,k)*S(9.,3.,k);float l=dot(c,vec3(.3,.6,.1));c=mix(c,vec3(l)*mix(vec3(.80,.90,1.12),vec3(1.12,.96,.84),o),har*.85);
  float rr=length(p-vec2(DOT.x*(o*2.-1.),DOT.y)*sc);if(k>0.){c+=mix(cH,cA,o)*.8*exp(-k*.7)*S(.10,.0,abs(rr-k*.85));c+=mix(cH,cA,o)*.35*exp(-k*.5)*S(.05,.0,abs(rr-k*.45));c=mix(c,vec3(1.),.55*exp(-k*3.5));}
  // vuodet kuluvat: huone sammuu, käsi jää
  float yo=S(12.,24.,T);vec3 ta=vec3(.022,.028,.075)+stars(q+vec2(0.,T*.01),7.)*.5;c=mix(c,ta,yo*(1.-h.a));c*=1.-.18*yo;
  c=mix(c,vec3(.02,.02,.05),S(.022,.012,abs(raja))*(1.-yo));loppu(c,1.);}`,

/* Kaksi kättä pimeässä. Pelaaja vetää langan pisteestä pisteeseen. */
yhdista:`void main(){vec2 u=uvv();float asp=R.x/min(R.x,R.y);float se0=min(.80,asp*.46),sc=max(1.32,.62/se0*1.32);sc=min(sc,2.1);
  float se=se0*(1.-S(.55,1.,J)),ty=S(.45,.95,J);PX=2.*sc/min(R.x,R.y);
  vec3 c=vec3(.018,.022,.062)+sumu(u*.8)*(.12+.5*J)+stars(u,6.)*(.3+J);
  c+=(cH*S(1.1,0.,length(u+vec2(se,0.)))+cA*S(1.1,0.,length(u-vec2(se,0.))))*(.10+.12*J);
  for(int i=0;i<2;i++){float o=float(i),sg=o*2.-1.;vec2 p=(u-vec2(sg*se,.03*sin(T*.8+o*2.)))*sc;p.x*=sg;
    vec4 h=kasi(p,o);vec3 t=mix(cH,cA,o);float d=hd(p);
    vec3 yo=h.rgb*mix(vec3(.42,.48,.80),vec3(.84,.64,.60),o)+t*.35*S(-.14,0.,d);
    vec3 av=sumu(p*1.6+o*9.)*1.3+stars(p,9.)*1.5+t*1.2*S(.05,.0,abs(d));
    float m=musteR(p);av=mix(av,vec3(0),S(.004,-.002,m));
    c=mix(c,mix(yo,av,ty),h.a*mix(1.,.62,ty));c+=t*(.35+.65*ty)*.012/(abs(d)+.018)*S(.5,.0,abs(d));
    float r=length(p-DOT);c+=t*(.45+.35*sin(T*2.2+o*3.))*.009/(abs(r-.06)+.012)*S(.3,.05,r);}
  float x0=-se-DOT.x/sc,x1=se+DOT.x/sc,x=(u.x-x0)/max(x1-x0,.001),m=min(J/.55,1.);
  float y=DOT.y/sc+sin(x*TAU*1.5+T*2.6)*.05*sin(clamp(x,0.,1.)*3.1416)*(1.-ty)+(noi(vec2(x*7.,T*1.4))-.5)*.05*sin(clamp(x,0.,1.)*3.1416);
  float on=S(-.004,.004,x)*S(m+.004,m-.004,x)*step(.001,J);float dy=abs(u.y-y);
  float laaja=S(-.10,.06,x)*S(m+.03,m-.12,x)*step(.001,J)*S(.45,.0,dy);c+=mix(cH,cA,clamp(x,0.,1.))*(on*.007/(dy+.004)*S(.2,.0,dy)+laaja*.02/(dy+.05));c=mix(c,vec3(1),on*S(.006,.0,dy));
  if(J>.001&&m<1.){vec2 kp=vec2(mix(x0,x1,m),DOT.y/sc);c+=vec3(1.,.95,.9)*.012/(length(u-kp)+.012);}
  c+=vec3(1.,.97,.92)*S(.86,1.,J)*.05/(length(u-vec2(0,DOT.y/sc))+.03);loppu(c,1.);}`,

/* 1 Muste vedessä. Musteen sisällä on jo kaikki. */
muste:`void main(){vec2 u=uvv();float t=T*.12;vec2 p=u;p+=M*.05;
  vec2 w=vec2(fbm(p*2.1+t),fbm(p*2.1-t+4.7));vec2 w2=vec2(fbm(p*3.+w*2.6+vec2(1.7,9.2)+t),fbm(p*3.+w*2.6+vec2(8.3,2.8)-t));
  float kierto=1.6*exp(-length(p)*1.2)*T*.07;vec2 s=rot(kierto)*p;
  float a=length(s-vec2(.10*exp(-T*.25),0)),b=length(s+vec2(.10*exp(-T*.25),0));
  float r=min(a,b)+(w2.x-.5)*(.25+.09*T)+(w.y-.5)*.35;float lev=.03+pow(T*.085,1.5)+H*.15;
  float ink=S(lev,lev-.10-.012*T,r);float reuna=S(.0,.5,ink)*S(1.,.5,ink);
  vec3 vesi=mix(vec3(.96,.94,.89),vec3(.80,.86,.90),fbm(p*1.4+w*1.2)*.9);vesi*=1.-.12*length(u);
  vec3 si=mix(cH,cA,S(-.35,.35,s.x+(w2.y-.5)*.9));
  vec3 av=sumu(s*1.1+w2*.5)*S(5.,16.,T)*1.5+stars(s*(1.3-T*.018),7.)*S(6.,15.,T)*1.7;
  float gal=exp(-length(s)*2.1)*S(9.,20.,T);float an=atan(s.y,s.x);float spi=.5+.5*sin(an*2.+log(length(s)+.02)*5.-T*.5);av+=(si*spi*1.4+vec3(1.,.9,.75)*exp(-length(s)*7.))*gal;
  vec3 c=mix(vesi,vesi*mix(vec3(.45,.55,.8),si,.35),S(lev+.35,lev,r)*.55);
  c=mix(c,vec3(.02,.022,.06)+si*.10*w2.y+av,ink);c+=si*reuna*.20*S(3.,9.,T);loppu(c,1.);}`,

/* 2 Hermoverkko on kosminen verkko on aivot: sininen puolisko Hentry, kultainen Heikki-san. */
verkko:`vec2 gp(vec2 i){vec2 n=h22(i)*TAU;return vec2(sin(n.x+T*.5*(n.y*.2+.3)),cos(n.y+T*.4))*.36;}
  float sg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
  float ln(vec2 p,vec2 a,vec2 b,float w){float d=sg(p,a,b),l=length(a-b);return (S(w,.0,d)+.22*S(w*5.,.0,d))*S(1.35,.55,l);}
  vec2 lay(vec2 s,float w){s+=(vec2(noi(s*2.1),noi(s*2.1+8.))-.5)*.32;vec2 g=fract(s)-.5,i=floor(s);vec2 p[9];int k=0;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y);p[k++]=o+gp(i+o);}
    float m=0.,z=0.;for(int j=0;j<9;j++){m+=ln(g,p[4],p[j],w);vec2 q=g-p[j];float f=pow(.5+.5*sin(T*1.7+h21(i+vec2(j%3,j/3)-1.)*40.),6.);z+=(.0035+.010*f)/(dot(q,q)+.0016);
      vec2 kul=mix(p[4],p[j],fract(T*.55+h21(i+float(j))));vec2 e=g-kul;z+=.0011/(dot(e,e)+.0005)*step(.55,h21(i*1.7+float(j)));}
    m+=ln(g,p[1],p[3],w)+ln(g,p[1],p[5],w)+ln(g,p[7],p[3],w)+ln(g,p[7],p[5],w);return vec2(m,min(z,3.));}
  void main(){vec2 u=uvv();float k=S(.52,.80,P);vec2 q=rot(T*.03)*(u-M*.08);vec3 c=vec3(.010,.012,.038)+sumu(u*.7+3.)*.25*(1.-k);
    for(int i=0;i<4;i++){float z=fract(float(i)*.25+T*(.055+.0*H)),sz=mix(9.,.6,z),f=S(0.,.55,z)*S(1.,.78,z);vec2 s=q*sz+float(i)*21.7;vec2 l=lay(s,.022);
      float o=S(-.5,.5,q.x*1.2+(noi(s*.5)-.5)*1.6);vec3 v=mix(cH,cA,o);c+=(v*l.x*.62+mix(v,vec3(1),.45)*l.y*.42)*f*(1.-k);}
    if(k>0.){float z=mix(.36,1.08,S(.52,.92,P));vec2 b=u*z;b.y*=.94;float sd=sign(b.x),x=abs(b.x);float ko=fbm(b*3.+sd*4.);b.y+=.05*x;
      vec2 e=(vec2(x,b.y)-vec2(.20,0.))/vec2(.50-.07*b.y,.84);float d=(length(e)-1.)*.5+(ko-.5)*.05;d=max(d,.016+.010*sin(b.y*19.)-x);
      vec2 w=b+.05*vec2(fbm(b*5.+sd*7.),fbm(b*5.+13.+sd*3.));float g=0.;for(int i=0;i<8;i++){float fi=float(i);g+=sin(dot(w,vec2(cos(fi*.41+.1*sd),sin(fi*.41+.1*sd)))*31.+fi*fi*2.3+sd*fi);}g/=2.4;float ur=S(.42,.0,abs(g)),pin=S(-.1,1.1,abs(g));
      vec3 v=mix(cH,cA,step(0.,b.x));float inn=S(.008,-.012,d);vec2 l=lay(b*7.,.03),l2=lay(b*13.+5.,.04);
      float aa=pow(.5+.5*sin(length(b-vec2(.0,.05))*13.-T*3.2),5.);
      vec3 br=v*(.05+.62*pin*S(.02,-.30,d)+.12*pin)*(.7+.7*ko)+vec3(1.,.95,.9)*pow(pin,5.)*.22+v*(l.x*.10+l2.x*.05)+mix(v,vec3(1),.6)*l.y*.30+mix(v,vec3(1),.4)*ur*(aa*1.3+.05);br+=v*.9*S(.03,.0,abs(d+.008));
      vec3 ul=stars(u,6.)*.9+sumu(u*.6)*.22+mix(cH,cA,S(-.25,.25,b.x))*.035/(max(d,0.)+.05)*S(.7,.0,d);
      float sil=S(.07,.0,x)*S(.62,.5,abs(b.y))*pow(abs(sin(b.y*34.+T*sd*4.)),7.);br+=vec3(1.,.9,.8)*sil;c+=mix(ul,br,inn)*k+vec3(1.,.9,.8)*sil*k*.8;}
    loppu(c,1.);}`,

/* 3 Aika: ykkösosan kuvat kiertyvät logaritmisessa spiraalissa taaksepäin. */
aika:`void main(){vec2 u=uvv()-M*.05;float r=length(u)+1e-4,a=atan(u.y,u.x)+T*.035;float ph=T*.22+pow(P,3.)*9.;
  float aw=TAU/3.,lh=aw/1.79;a=mod(a+3.14159,TAU)-3.14159;float sy=log(r)/lh+a/TAU;vec2 g=vec2(a/aw,sy+ph);
  g.x+=0.;vec2 i=floor(g),f=fract(g);float id=mod(3.*i.y-i.x,9.);
  vec2 t=vec2(1.-f.x,f.y);float ink=P;vec2 pi=vec2(mod(id,3.),floor(id/3.));t=clamp(t,.012,.988);
  vec2 tx=(pi+vec2(t.x,1.-t.y))/3.;vec3 k=textureLod(A,tx,0.).rgb;
  float l=dot(k,vec3(.3,.59,.11));vec3 v=mix(cH,cA,.5+.5*sin(id*2.4+T*.3));
  float e1=S(.18,.40,P),e2=S(.52,.72,P),e3=S(.76,.97,P);
  vec3 c=mix(k,vec3(l)*vec3(1.12,.98,.80),e1*.65);
  float dx=dot(textureLod(A,tx+vec2(.0014,0),0.).rgb-textureLod(A,tx-vec2(.0014,0),0.).rgb,vec3(1)),dy=dot(textureLod(A,tx+vec2(0,.0025),0.).rgb-textureLod(A,tx-vec2(0,.0025),0.).rgb,vec3(1));
  float ed=clamp(length(vec2(dx,dy))*1.4,0.,1.6);c=mix(c,v*ed+vec3(.02,.02,.05),e2);c=mix(c,(v*ed*.8+stars(vec2(g.x*2.,g.y*1.3),4.)*1.6),e3);
  vec2 b=min(f,1.-f);float kh=min(b.x*aw,b.y*lh);c*=S(.0,.05,kh);c+=cA*.65*S(.012,.0,abs(kh-.012));
  float ti=S(.40,.48,abs(fract(a/TAU*60.)-.5))*S(.055,.045,b.y*lh)*S(.014,.02,b.y*lh);c+=vec3(1.,.9,.7)*ti*.7;
  for(int j=0;j<2;j++){float w=(j==0?-T*.9:T*.075)*(1.+3.*P*P)+float(j)*2.;vec2 h=rot(w)*u;float L=j==0?.86:.58;float d=max(abs(h.x)-.006*(1.+float(j)),max(-h.y,h.y-L));vec3 vv=j==0?cA:cH;c+=vv*(.9*S(.006,.0,d)+.10*S(.10,.0,d));}
  c*=S(.03,.30,r);float rm=.075+.02*sin(T*1.3)+.9*S(.93,1.,P);c+=mix(cH,cA,.5+.5*sin(a*1.+T))*.010/(abs(r-rm)+.010);c*=S(rm-.01,rm,r);
  c*=1.12-.18*r;loppu(c,1.);}`,

/* 4 Painovoima: pisteet ovat kaksi mustaa aukkoa. Valo taipuu niiden ympäri. */
paino:`float n3(vec3 p){vec2 a=p.xy+floor(p.z)*37.,b=a+37.;return mix(noi(a),noi(b),S(0.,1.,fract(p.z)));}
  vec3 tausta(vec3 d){vec3 c=vec3(0);vec2 s=vec2(atan(d.z,d.x),asin(clamp(d.y,-1.,1.)));float b=exp(-pow((d.y+.35*d.x)*2.6,2.));c+=mix(vec3(.10,.07,.22),vec3(.42,.24,.24),n3(d*4.))*b*(.35+n3(d*9.)*.8);
    vec3 q=d*26.,i=floor(q),f=fract(q)-.5;float h=h21(i.xy+i.z*19.7);c+=pow(h,18.)*S(.32,.0,length(f))*mix(cH+.3,cA+.3,fract(h*91.))*3.;
    q=d*55.;i=floor(q);f=fract(q)-.5;h=h21(i.xy+i.z*7.7);c+=pow(h,22.)*S(.36,.0,length(f))*2.;return c+vec3(.006,.007,.02);}
  vec4 kiekko(vec3 p,vec3 k,vec3 v,float rs,float su){vec2 q=p.xz-k.xz;float r=length(q);float a=atan(q.y,q.x);float m=S(rs*1.9,rs*2.5,r)*S(rs*6.2,rs*3.,r);
    float s=noi(vec2(r*9.,a*1.5+T*su/(r+.3)*2.4))*.6+noi(vec2(r*22.,sin(a)*3.+T*su))*.5;vec3 c=mix(v,vec3(1.,.96,.9),S(rs*3.6,rs*2.,r)*.8)*(.35+1.7*s*s)*(1.+.55*sin(a+1.4));return vec4(c*2.,m*clamp(s*1.3,0.,1.));}
  void main(){vec2 u=uvv();float ko=S(.50,.80,P),jl=max(0.,P-.80);u*=1.+.035*sin(length(u)*16.-T*5.)*S(.0,.05,jl)*exp(-jl*14.)*2.;
    float se=mix(1.75,.0,ko*ko*(3.-2.*ko)*.98),w=T*.35+ko*ko*16.;vec3 a=vec3(cos(w),0,sin(w))*se,b=-a;float rs=.34;
    float yaw=T*.05+M.x*.35,pi=.30+.22*sin(T*.09)+M.y*.25,ds=mix(6.8,4.4,S(.0,.75,P));if(R.y>R.x)ds*=1.45;
    vec3 ro=vec3(sin(yaw)*cos(pi),sin(pi),cos(yaw)*cos(pi))*ds,f=normalize(-ro),ri=normalize(cross(vec3(0,1,0),f)),up=cross(f,ri);vec3 v=normalize(f*1.75+ri*u.x+up*u.y),p=ro;
    vec3 c=vec3(0);float tr=1.;bool ka=false;float jit=h21(gl_FragCoord.xy)*.12;p+=v*jit;
    for(int i=0;i<96;i++){vec3 da=p-a,db=p-b;float ra=length(da),rb=length(db),mn=min(ra,rb);if(mn<rs*.92){ka=true;break;}if(dot(p,p)>90.&&dot(p,v)>0.)break;
      float dt=clamp(.16*mn,.03,.7);vec3 n=normalize(v-(da/(ra*ra*ra)+db/(rb*rb*rb))*.33*dt);vec3 np=p+n*dt;
      if(p.y*np.y<0.){vec3 x=mix(p,np,p.y/(p.y-np.y));float wa=S(-.45,.45,length(x-b)-length(x-a)+.35*S(.75,1.,ko)*sin(atan(x.z,x.x)*2.+length(x)*5.-T*1.5));vec4 k1=kiekko(x,a,cH*1.1,rs,1.),k2=kiekko(x,b,cA,rs,-1.);k1.a*=wa;k2.a*=1.-wa;vec4 k=vec4((k1.rgb*k1.a+k2.rgb*k2.a)/max(k1.a+k2.a,.001),k1.a+k2.a);c+=tr*k.rgb*k.a;tr*=1.-k.a*.75;}
      c+=tr*(cH/(ra*ra)+cA/(rb*rb))*.0022*dt*4.;p=np;v=n;}
    if(!ka)c+=tr*tausta(v);c+=vec3(1.,.96,.9)*S(.0,.03,jl)*exp(-jl*22.)*.55;loppu(c,1.);}`,

/* 5 Symbioosin tausta; hahmot piirretään hiukkasina päälle. */
symb:`void main(){vec2 u=uvv();float s=S(.48,.68,P);vec3 c=vec3(.008,.010,.032)+sumu(u*.55+vec2(T*.01,2.))*.24+stars(u+T*.003,6.)*.55;
  float x=mix(u.x,-u.x,s);c+=(cH*S(.9,.0,length(u+vec2(.6,0.)*(1.-2.*s)))+cA*S(.9,.0,length(u-vec2(.6,0.)*(1.-2.*s))))*.055;loppu(c,1.);}`,

/* Käytävän puolelta: suljettu ovi, jonka alta matka näkyy. O 0 = välke, O 1 = valo sammuu ja lamppu jää. */
ovi:`void main(){vec2 u=uvv();float zo=mix(1.12,.86,S(0.,7.,T));u=u*zo+vec2(0.,-.02);float y0=-.30,ra=.045,pp=1.5*zo/min(R.x,R.y)*2.;
  float n=noi(vec2(T*2.1,1.)),n2=noi(vec2(T*1.1,7.)),lev=.30+1.25*n*n;vec3 k=mix(cH,cA,S(.35,.65,n2))+.25*S(.62,.9,n);
  if(O>.5){float sa=S(.9,1.5,T),la=S(2.7,3.4,T);k=mix(k,vec3(1.,.66,.34),step(2.,T));lev=lev*(1.-sa)+.42*la;}
  vec3 c;float ax=abs(u.x);
  if(u.y>y0+ra){ // ovi, karmi ja seinä
    float r=fbm(vec2(u.x*9.+3.*noi(vec2(u.x*3.,u.y*.8)),u.y*1.1));vec3 puu=mix(vec3(.30,.17,.09),vec3(.46,.28,.14),r);
    float ur=abs(fract(u.x/.30+.5)-.5)*.30;puu*=.55+.45*S(.0,.012,ur);puu*=1.-.35*S(.02,.0,abs(u.y-y0-ra-.27))*step(ax,.74);
    c=ax<.76?puu:ax<.93?vec3(.34,.36,.46)*(.8+.2*S(.0,.02,abs(ax-.845))):mix(vec3(.13,.24,.24),vec3(.24,.20,.24),S(.62,.64,u.y+.18*ax));
    c*=1.-.75*S(pp*2.2,.0,abs(ax-.76))-.6*S(pp*2.,.0,abs(ax-.93));
    vec2 h=u-vec2(.60,.62);float kil=rbox(h,vec2(.045,.17),.03),ka=cap(h,vec2(0.,.05),vec2(-.20,.05),.022,.017);float kd=min(kil,ka);
    c=mix(c,vec3(.55,.40,.18)*(.8+.5*S(.02,-.02,h.y-.05)),S(pp,-pp,kd));c*=1.-.7*S(pp*1.6,.0,abs(kd));
    float yl=u.y-y0-ra;c*=vec3(.30,.33,.52)*(1.-.35*S(.2,1.3,u.y));c+=k*lev*.10*exp(-yl*5.)*S(1.25,.4,ax);
  }else if(u.y>y0){ // rako
    float si=S(.77,.74,ax);float hi=fbm(vec2(u.x*5.-T*.8,T*.7));c=mix(vec3(.02,.02,.04),k*lev*(.75+1.2*hi)+lev*.35,si);
  }else{ // lattia ja valon viuhka
    float d=y0-u.y,sy=1./(d+.22);vec2 f=vec2(u.x*sy*.9,sy*2.2);vec2 g=abs(fract(f*.8)-.5);float sau=S(.475,.5,max(g.x,g.y));
    c=vec3(.20,.19,.25)*(.75+.4*fbm(f*4.))*(1.-.55*sau)*.55;
    float vi=S(.0,.10+d*.7,.80+d*.65-ax)*exp(-d*1.7);float ju=fbm(vec2(u.x/(1.+d*1.3)*7.+T*.35,T*.55));if(O>.5)ju=mix(ju,.55,S(1.5,2.6,T));
    c+=(k*(.55+1.1*ju)+.12)*lev*vi*(1.-.4*sau);c+=stars(vec2(u.x,u.y*1.4)+vec2(0.,T*.05),5.)*lev*vi*1.2*(1.-O);}
  float ha=exp(-abs(u.y-y0-ra*.5)*9.)*S(1.0,.5,ax);c+=k*lev*ha*.38;loppu(c,1.);}`,

/* Heikki-san yksin. Tausta on lähes tyhjä, jotta irtautuminen näkyy selvästi. */
poika:`void main(){vec2 u=uvv();float asp=R.x/min(R.x,R.y),v=min(.40,asp*.46)*S(.36,.54,P),k=S(.70,.87,P);vec3 c=vec3(.006,.008,.024)+sumu(u*.5+vec2(T*.008,6.))*.10+stars(u+T*.002,5.)*.35;
  vec2 q=mix(vec2(-v,.0),vec2(0.,.30),k);float val=S(.15,.34,P)*(.75+.25*sin(T*2.6)*sin(T*1.7+2.));
  c+=vec3(.95,.62,.30)*.13*val*exp(-dot((u-q)*vec2(1.5,.8),(u-q)*vec2(1.5,.8))*mix(2.2,14.,k));loppu(c,1.);}`,

/* 6 Kämmen, jonka pisteessä on maailmankaikkeus, jossa on kämmen… Vuorotellen Hentryn ja Heikki-sanin. */
kammen:`vec3 taso(vec2 q,float n){float r=length(q),a=atan(q.y,q.x);float m=mod(n,4.);vec3 v=mod(n,2.)<.5?cH:cA,v2=mod(n,2.)<.5?cA:cH;vec3 c;
    float lr=log(r+.02);
    if(m<.5){c=sumu(q*1.1+n*3.)*1.2+stars(q,7.);float s=.5+.5*sin(a*2.+lr*5.-T*.6);c+=v*s*s*.55*S(1.8,.3,r)*(.4+fbm(q*4.));}
    else if(m<1.5){float d=9.;vec2 s=q*5.,i=floor(s),f=fract(s);float d2=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y);vec2 h=h22(i+o+n);h=.5+.4*sin(T*.7+h*TAU);float e=length(o+h-f);if(e<d){d2=d;d=e;}else d2=min(d2,e);}
      c=v*.10+mix(v,vec3(.9,.3,.5),.35)*(.42*S(.0,.35,d2-d))*(1.-d*.6)+v2*S(.16,.05,d)*.8+vec3(1.,.85,.8)*S(.06,.0,d2-d)*.35;}
    else if(m<2.5){c=vec3(.03,.02,.07)+sumu(q+n)*.4;for(int j=0;j<4;j++){float jf=float(j);vec2 e=rot(jf*.785+T*.12)*q;e.y*=2.6;float d=abs(length(e)-1.25);c+=mix(v,v2,mod(jf,2.))*.013/(d+.012);vec2 w=vec2(cos(T*(1.+jf*.3)+jf),sin(T*(1.+jf*.3)+jf))*1.25;c+=vec3(1.)*.012/(dot(e-w,e-w)+.004);}}
    else{vec2 s=vec2(a/TAU*24.,lr*5.-T*.4),i=floor(s),f=fract(s);float on=step(.45,h21(vec2(mod(i.x,24.),i.y)+n));vec2 b=min(f,1.-f);c=vec3(.035,.03,.085)+v2*on*S(.16,.26,min(b.x,b.y))*.75*(.5+.5*h21(i+3.));c+=v*.12*S(.10,.0,min(b.x,b.y));}
    return c*S(2.6,.6,r)+v*.02;}
  void main(){vec2 u=uvv()-M*.02;float F=6.*pow(P,1.35);float n0=floor(F),f=F-n0;f=mix(f,f*f*(3.-2.*f),.55);const float K=44.;vec3 c=vec3(0);vec2 pq=vec2(0);
    for(int i=-1;i<=1;i++){float n=n0+float(i);if(n<0.){pq=vec2(0);continue;}float o=mod(n,2.);vec2 q=rot(n*.55+f*.25)*u*1.32*pow(K,float(i)-f);
      float z=1.32*pow(K,float(i)-f);PX=2.*z/min(R.x,R.y);float mk=(i==-1||n<.5)?1.:S(.0295,.0265,length(pq)*1.);
      if(mk>0.){vec3 b=taso(q,n);vec2 p=q+DOT;vec4 h=kasi(p,o);vec3 v=o<.5?cH:cA;float d=hd(p);float ab=S(1.5,3.,n);
        vec3 av=mix(sumu(p*2.+n)*1.5+stars(p,10.)*1.6,taso(p*3.,n+1.)*.8,S(3.5,4.5,n))+v*1.4*S(.05,.0,abs(d+.01));vec3 hc=mix(h.rgb*mix(vec3(.80,.88,1.12),vec3(1.05,.95,.88),o),av,ab);
        b+=v*.03/(max(d,0.)+.06)*S(.8,0.,d);b=mix(b,hc,mix(h.a,S(PX,-PX,d),ab));float m=length(q);b=mix(b,vec3(.0,.0,.012),S(.033,.030,m));b+=v*.5*S(.012,.0,abs(m-.04))*(.6+.4*sin(T*2.));
        c=mix(c,b,mk);}
      pq=q;}
    c+=vec3(1.,.96,.9)*S(.93,1.,P)*.8;loppu(c,1.);}`,

/* 7 Äärimmäisyys: kaikki kerralla, yhdessä silmässä. */
aari:`void main(){vec2 u=uvv()-M*.04;float r=length(u),a=atan(u.y,u.x);float kas=S(0.,.35,P),ka2=S(.55,.95,P);vec3 c=vec3(.012,.010,.03);
    float N=mix(6.,12.,step(.5,P)),se=TAU/N;float b=abs(mod(a+T*.06,se)-se*.5);vec2 p=r*vec2(cos(b),sin(b)),p0=p;
    for(int i=0;i<5;i++){p=abs(fract(p*mix(1.28,1.52,kas)-vec2(T*.02,0.))-.5);p=rot(.35+T*.018)*p;float d=length(p)*exp(-r*.85);float w=mod(float(i),2.);vec3 v=mix(cH,cA,.5+.5*sin(float(i)*1.9+r*3.-T*.35));v=mix(v,vec3(.85,.30,.62),.28*w);
      d=abs(sin(d*8.+T*.45-r*2.))/8.;c+=v*pow(.0085/(d+.0015),1.25)*(.55+.45*kas);}
    c=max(c*.62-.05,0.)+(sumu(u*.6+4.)*.45+stars(u,6.)*.8)*S(.7,1.3,r);
    for(int j=0;j<3;j++){float jf=float(j),n=8.+jf*4.,sg=j==1?-1.:1.,s=TAU/n;float an=mod(a+T*.09*sg,s)-s*.5;vec2 q=r*vec2(sin(an),cos(an));float ra=.62+jf*.42+.03*sin(T+jf*2.);float sc=3.0-jf*.5;vec2 h=(q-vec2(0,ra))*sc;h.x*=sg;PX=.012;float d=hd(h);float mm=max(d,-(h.y+.72));vec3 v=j==1?cA:cH;
      float si=S(.01,-.01,mm);c=mix(c,sumu(h*1.5+jf*5.)*.7+stars(h,8.)*.5,si*.72*kas);c+=v*kas*(.8*S(.035,.0,abs(mm))+.10*S(.3,.0,abs(mm)));float m=length(h-DOT);c=mix(c,vec3(1.),kas*S(.06,.03,m));}
    float ri=.36+.02*sin(T*.9),iris=S(ri,ri-.012,r);float kv=S(-.02,.02,sin(a-T*.05)*r);float sy=fbm(vec2(a*7./TAU*6.,r*3.-T*.05)),sy2=noi(vec2(sin(a*18.)*4.,r*14.));vec3 iv=mix(cH,cA,S(-.12,.12,u.x+(sy-.5)*.2));
    vec3 ic=iv*(.25+1.1*pow(sy,1.5)+.35*sy2)*S(ri+.05,ri*.4,r)+iv*S(.05,.0,abs(r-ri*.56))*.7;float pu=mix(.10,.17,.5+.5*sin(T*.7))*(1.-ka2*.2);ic*=S(pu,pu+.03,r);ic+=(sumu(u*6.)+stars(u*3.,8.))*S(pu,pu-.03,r)*.8;ic+=vec3(1.)*S(.035,.02,length(u-vec2(-.07,.09)))*.9;
    c=mix(c,ic,iris*S(.08,.3,P));c+=iv*.012/(abs(r-ri)+.012)*S(.08,.3,P);
    float vk=S(.76,.99,P);c=mix(c,vec3(1.),vk*S(2.6*(1.-vk)+.0,0.,r*(1.-vk))*1.);c=mix(c,vec3(1),S(.90,1.,P));loppu(c,1.);}`,

/* 8 Ei mitään. */
tyhja:`void main(){vec2 u=uvv();float w=S(3.2,.2,T);vec3 c=vec3(w);float d=length(u+vec2(sin(T*31.),cos(T*27.))*.004*H);
    float t2=S(9.,12.,T);c+=vec3(1.)*t2*(S(.012,.006,d)+.0016/(d+.01)*.5);
    float pa=S(13.,16.,T);float rr=pa*3.2;vec3 kp=vec3(.957,.937,.902);float su=S(rr,rr-.12,d);c=mix(c,kp,su*step(.001,pa));c=mix(c,vec3(.02,.02,.045),S(.034,.028,d)*S(13.4,15.,T));loppu(c,1.);}`
};

/* Ylitys: kaksi maailmaa valottuu samalle filmille. E = vanha, F = uusi, K = haamukuvat (kasvot, silmät, kello).
   P eteneminen, H voima 0–1, J siemen, O tapa: 0 palava filmi, 1 liukuvat kaistat, 2 sisäkkäiset renkaat. */
const YLITYS=`uniform sampler2D E,F,K;
vec3 hae(sampler2D t,vec2 q,vec2 d){return vec3(texture(t,q+d).r,texture(t,q).g,texture(t,q-d).b);}
void main(){vec2 q=gl_FragCoord.xy/R,u=uvv();float s=P,mid=sin(3.14159*s),v=H*mid,r=length(u),tj=floor(T*13.);
  // filmi nykii ja kuva repeilee vaakakaistoiksi
  float nyk=step(.72,h21(vec2(tj,J)))*v;q.y+=nyk*.035*(h21(vec2(tj,3.))-.5);
  float ri=floor(q.y*mix(9.,34.,h21(vec2(tj,7.))));q.x+=(h21(vec2(ri,tj))-.5)*step(.80,h21(vec2(ri*1.7,tj+3.)))*.16*v;
  vec2 a=q,b=q;float n;
  if(O<.5){n=fbm(u*1.5+J*3.1)*1.15-.08;}
  else if(O<1.5){float k=floor((q.x+q.y*.12)*9.),h=h21(vec2(k,J));a.y+=(h-.5)*.55*s*H;b.y+=(h-.5)*-.55*(1.-s)*H;n=h*.75+.15*noi(u*5.);}
  else{float k=floor(r*5.),h=h21(vec2(k,J));float w=(h-.5)*2.6*H;vec2 c=(q-.5)*vec2(R.x/R.y,1.);vec2 ia=vec2(R.y/R.x,1.);a=.5+rot(w*s*s)*c*ia;b=.5+rot(-w*(1.-s)*(1.-s))*c*ia;n=clamp(r*.42+.22*h,0.,1.);}
  a=.5+(a-.5)*(1.-.30*s*s*H);b=.5+(b-.5)*(1.-.30*(1.-s)*(1.-s)*H);
  a=1.-abs(1.-abs(a));b=1.-abs(1.-abs(b)); // reunoilla kuva peilautuu
  vec2 d=u*.016*v+vec2(.010*nyk,0.);vec3 e=hae(E,a,d),f=hae(F,b,-d);
  n=mix(n,n*.6+.4*(1.-dot(e,vec3(.3,.6,.1))),.6*H);float th=mix(-.2,1.3,s),m=mix(s,S(n-.16,n+.05,th),S(.0,.2,H));
  vec3 c=mix(e,f,m);c=mix(c,1.-(1.-e*.80)*(1.-f*.80),.55*v);c=mix(c,c*c*(1.6-.6*c),.55*v);
  float ed=4.*m*(1.-m);c+=mix(vec3(1.,.36,.12),cH,O*.5)*ed*ed*.38*v;
  // haamut: Hentry, Heikki-san ja kolmas kuva leikkautuvat päälle
  float ka=R.x/R.y/1.795;for(int i=0;i<3;i++){float fi=float(i),x=(s-(.12+.25*fi))/.25;if(x<0.||x>1.||H<.6)continue;
    float id=i<2?2.*mod(J,3.)+fi:6.+mod(J,3.);vec2 t=gl_FragCoord.xy/R-.5;if(ka>1.)t.y/=ka;else t.x*=ka;t*=.92-.16*x;t.x+=(fi-1.)*.03*(x*2.-1.);t+=.5;t.x+=(h21(vec2(floor(t.y*22.),tj))-.5)*.022*nyk;t=clamp(t,.01,.99);
    vec3 g=texture(K,(vec2(mod(id,3.),floor(id/3.))+vec2(t.x,1.-t.y))/3.).rgb;float l=S(.10,.95,dot(g,vec3(.3,.6,.1)));vec3 vari=i==0?mix(cH,vec3(1),.25):i==1?mix(cA,vec3(1),.25):vec3(1.,.30,.17);
    float w=S(0.,.16,x)*S(1.,.55,x),sv=i==1?1.:-1.,va=S(1.25,.05,length(u*vec2(.75,1.)-vec2(sv*.45,.15)))*(.75+.25*noi(vec2(u.y*3.+T*2.,J)));
    c*=1.-.62*w;c=1.-(1.-min(c,1.))*(1.-pow(l,2.2)*vari*.78*va*w);c*=1.-.55*w*(1.-l)*va;}
  // valovuoto ja rae
  float vu=S(.75,.0,abs(q.x-fract(J*.37+s*.8)))*S(.2,1.,noi(vec2(q.y*2.+J,T*3.)));c+=vec3(.95,.34,.12)*vu*vu*.24*v;
  c+=(h21(gl_FragCoord.xy*.7+fract(T*7.)*50.)-.5)*.13*v;c*=1.-.22*v*r*r*.5;ulos=vec4(c,1.);}`;

/* Hiukkashahmot: jokaisella pisteellä on paikka sekä Hentryssä että Heikki-sanissa. */
const HIUKKAS_VS=`#version 300 es
precision highp float;layout(location=0) in vec2 aH;layout(location=1) in vec2 aA;layout(location=2) in vec3 kH;layout(location=3) in vec3 kA;layout(location=4) in vec4 s;
uniform vec2 R,M;uniform float T,P,H,O;out vec4 v;
#define S smoothstep
void main(){float asp=R.x/min(R.x,R.y),hy=R.y/min(R.x,R.y);float oma=step(.5,s.w);float se=min(.62,asp*.5),sc=min(1.,asp*.95);
  float d=s.x*.05;float t1=S(.03+d,.24+d,P),vaih=S(.44+d*1.6,.68+d*1.6,P),yht=S(.76,.88,P),loppu=S(.88+d,.985+d*.2,P);
  if(O>.5){t1=S(.0+d,.12+d,P);vaih=yht=loppu=0.;} // O=1: Heikki-san yksin, poika irtoaa hänestä
  float r=.04+1.35*pow(s.z,.85),an=floor(s.y*2.)*3.1416+(fract(s.y*2.)-.5)*(1.5-.5*s.z)*fract(s.y*77.)*2.-2.4*log(r+.12)+T*(.5-.22*s.z);vec2 gal=vec2(cos(an)*r,sin(an)*r*.42+cos(an)*r*.2);
  vec2 h=aH*sc,a=aA*sc;vec2 pH=h+vec2(-se,0),pA=a+vec2(se,0);
  vec2 koti=oma<.5?pH:pA,toinen=oma<.5?a+vec2(-0.,0)+vec2(se,0):h+vec2(-se,0);
  if(O>.5)koti=a+vec2(min(.40,asp*.46)*S(.36,.54,P),0.);vec2 p=mix(gal,koti,t1);float k=vaih*(1.-vaih)*4.;vec2 m=mix(koti,toinen,vaih);float he=vaih*9.4+s.y*1.2+oma*3.1416;m+=vec2(0.,sin(he)*.34+(s.z-.5)*.25)*k;m.x+=cos(he)*.10*k;p=mix(p,m,step(.0001,vaih));
  p.x=mix(p.x,p.x+(oma<.5?-se:se)*1.,yht);
  p=mix(p,vec2(0),loppu);p+=vec2(sin(T*1.3+s.x*40.),cos(T*1.1+s.y*40.))*.004*(1.-loppu);
  vec2 e=p-M*vec2(asp,hy);p+=normalize(e+1e-4)*.10*H*exp(-dot(e,e)*14.)*(1.-loppu);
  vec3 kc=mix(oma<.5?kH:kA,oma<.5?kA:kH,vaih),t=mix(vec3(.26,.64,.92),vec3(1.,.72,.34),oma);
  float muoto=t1*(1.-k*.8)*(1.-loppu);v=vec4(mix(t*(.6+s.x*.6),kc*.80+t*.07,muoto*.9),mix(.62,.88,muoto));v.rgb+=loppu*.3;if(O>.5){float ir=S(.34+d,.50+d,P),au=step(s.z,abs(aA.x)<.17?.74:.38);v.a*=(1.-.94*ir*au)*step(.5,oma);v.rgb*=1.-.35*S(.14,.30,P);if(oma<.5)p=vec2(9.);}
  gl_Position=vec4(p.x/asp,p.y/hy,0,1);gl_PointSize=max(1.6,min(R.x,R.y)/900.*mix(3.+4.*pow(s.x,8.),4.6+1.4*s.x,muoto));}`;
/* Poika: noin 20-vuotias, hoikka, pelkkä valosta piirtyvä siluetti selin. Heikki-sanin atomit syttyvät ensin
   siluetiksi hänen sisällään, siluetti liukuu irti viereen, koskettaa kättä ja kävelee pois, kunnes jäljellä on
   yksi tähti. Tätä ei selitetä missään. s.w: 0 vartalo, 1 oikea käsi, 2 ja 3 jalat. */
const POIKA_VS=`#version 300 es
precision highp float;layout(location=0) in vec2 aH;layout(location=1) in vec2 aA;layout(location=2) in vec3 kH;layout(location=3) in vec3 kA;layout(location=4) in vec4 s;
uniform vec2 R,M;uniform float T,P,H;out vec4 v;
#define S smoothstep
void main(){float asp=R.x/min(R.x,R.y),hy=R.y/min(R.x,R.y),sc=min(1.,asp*.95),d=s.x*.05,vali=min(.40,asp*.46);
  float ko=S(.13+d*1.4,.24+d*1.4,P),irto=S(.36+s.y*s.y*.05,.52+s.y*s.y*.07,P),kavely=S(.70,.87,P),askel=S(.68,.71,P);
  vec2 b=aA;float kasi=S(.54,.59,P)*(1.-S(.65,.68,P)),an=(.36+.02*sin(T*1.7))*kasi+.08*sin(T*4.6)*askel;
  if(s.w>.5&&s.w<1.5){vec2 o=vec2(.157,.543),q=b-o;b=o+vec2(cos(an)*q.x-sin(an)*q.y,sin(an)*q.x+cos(an)*q.y);}
  if(s.w>1.5)b.y+=max(0.,sin(T*4.6+s.w*3.1416))*.075*askel*S(-.15,-.9,b.y);
  b.y+=.008*sin(T*1.6)+.010*abs(sin(T*4.6))*askel;
  float z=1./(1.+kavely*kavely*70.);vec2 paikka=vec2(-vali*irto,-.20*sc),kauas=vec2(0.,.30);
  vec2 koti=mix(kauas,paikka,z)+b*1.06*sc*z;
  float k=ko*(1.-ko)*4.,k2=irto*(1.-irto)*4.;vec2 p=mix(aH*sc,koti,ko);
  p+=vec2(sin(s.y*6.28+T),cos(s.z*17.+T*.8))*(.10*k+.075*k2*s.z)*sc+vec2(sin(T*1.3+s.x*40.),cos(T*1.1+s.y*40.))*.003*z;
  // välke: jokainen atomi tuikkii omaan tahtiinsa, ja lisäksi koko hahmo hengittää valoa hitaammin
  float tui=pow(.5+.5*sin(T*(2.5+5.*s.x)+s.y*40.),4.),hen=.5+.5*sin(T*2.6+aA.y*5.)*sin(T*1.7+2.),syt=S(.15,.32,P);
  float kirk=mix(1.,.38+.42*hen+1.55*tui,syt),kipi=step(.965,s.y);
  vec3 vari=mix(kH,kA*.95+vec3(.10,.07,.03),ko);vari=mix(vari,vec3(.62,.84,1.),.75*step(.80,s.z)*syt);vari=mix(vari,vec3(1.,.90,.70),tui*.45*syt);
  float tahti=S(.83,.88,P),iso=step(.985,s.x)*tahti;vari=mix(vari,vec3(1.,.88,.68),tahti);
  float a=S(.0,.12,ko)*mix(.62,.95,max(tui,hen*.6));if(iso>.5)a=.10;
  float koko_=mix(3.6+1.2*s.x+2.6*tui*syt+kipi*tui*13.*syt*(1.-kavely),1.6,1.-z);if(kipi>.5&&iso<.5)a*=.55;if(iso>.5)koko_=(10.+30.*s.y)*(.65+.35*sin(T*3.1));
  v=vec4(min(vari*kirk,1.),a);gl_Position=vec4(p.x/asp,p.y/hy,0,1);gl_PointSize=max(2.4,min(R.x,R.y)/900.*koko_);}`;
const HIUKKAS_FS=`#version 300 es
precision highp float;in vec4 v;out vec4 o;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.15,d)*v.a;o=vec4(v.rgb*a,a*.96);}`;
