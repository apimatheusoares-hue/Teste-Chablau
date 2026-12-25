import {MODEP, ZFAR, BIOMES, SCEN_MIN, HOUSE_COLORS, SIGN_COLORS, SIGN_TEXTS, OBS, CAR_COLORS, LOW_KINDS, POWS, indiceBioma, CX, LANE_W, PLAYER_Y, LH, LW, PMAX, PNAME} from './dados.js';
import {entrarTemporada} from './temporadas/gerenciador.js';
import {rand, pick, irand, clamp} from './util.js';
import {app} from './estado.js';
import {SV, save, dadosTemporada} from './salvamento.js';
import {palSet, banner, burst, palStep, rain, snow, particles, smoke} from './efeitos.js';
import {sfx, audioInit, reiniciarMusica, vib, engineUpdate, musicTick} from './audio.js';
import {checkAch, prog, ganharMoedas} from './progresso.js';

function newGame(){
app.M=MODEP[SV.mode];
app.G={speed:app.M.s0,vs:app.M.s0,dist:0,distC:0,coins:0,scroll:0,lane:1,px:0,jumpY:0,jumpV:0,air:false,dj:false,slideT:0,runT:0,
chase:0.3,chaseVis:0.3,chaseX:0,sinceHit:0,hitCool:0,surge:0,fall:0,shake:0,
pw:{ima:0,escudo:0,turbo:0,pulo2:0},bat:null,
obs:[],pick:[],scen:[],forced:[],spawnIn:6,scenIn:1,safeLane:1,
nextEvent:8,weather:'',weatherT:0,rainA:0,fogA:0,nightA:0,snowA:0,cityW:1,mountW:0,biome:0,
banner:'',bannerT:0,bannerD:1,bq:[],lastEvent:'',smokeT:0,newBest:false,score:0,achT:0,
combo:0,comboT:0,bonus:0,inv:0,fury:0,nextFury:500,throwT:0,furyHit:false};
var ini=indiceBioma(0),b=BIOMES[ini];
app.G.biome=ini;app.G.snowA=b.neve?1:0;app.G.cityW=b.predios?1:0;app.G.mountW=b.montanhas?1:0;
palSet(ini);
for(var z=1.2;z<ZFAR;z+=rand(0.5,0.9))addScenery(z);
}
function addScenery(z){
var list=BIOMES[app.G.biome].sc;
for(var s=-1;s<=1;s+=2){
if(Math.random()<0.08)continue;
var k=pick(list);
app.G.scen.push({kind:k,side:s,lat:SCEN_MIN[k]+rand(0,0.6),z:z+rand(0,0.5),v:rand(0.85,1.2),color:pick(HOUSE_COLORS),color2:pick(SIGN_COLORS),text:pick(SIGN_TEXTS)});
}
}
function addObs(kind,lat){
if(app.temporada)kind=app.temporada.trocarObstaculo(kind);
var d=OBS[kind];
var o={kind:kind,lat:lat,z:ZFAR,halfW:d[0],low:d[1]==='low',high:d[1]==='high',tall:d[1]==='tall',vlat:0,dir:1,hit:false,smash:false,fly:0,spin:0,spinV:0,color:pick(CAR_COLORS),ph:rand(0,6)};
app.G.obs.push(o);return o;
}
function addPick(kind,lat,z){app.G.pick.push({kind:kind,lat:lat,z:z,ph:rand(0,6)});}
function spawnDog(){
var o=addObs('cachorro',0),tl=irand(3)-1,dir=Math.random()<0.5?-1:1,v=rand(1.3,2.0)*dir;
o.vlat=v;o.dir=dir;o.lat=tl-v*((ZFAR-1)/app.G.vs);
}
function genPattern(){
var r=Math.random(),sp=[],a,b,d=app.G.dist;
if(r<0.28)sp.push({kind:pick(LOW_KINDS),lanes:[irand(3)]});
else if(r<0.40)sp.push({kind:'carro',lanes:[irand(3)]});
else if(r<0.50)sp.push({kind:'barreira',lanes:irand(2)?[1,2]:[0,1]});
else if(r<0.62)sp.push({kind:Math.random()<0.5?'van':'onibus',lanes:irand(2)?[1,2]:[0,1]});
else if(r<0.77){
a=irand(3);b=(a+1+irand(2))%3;
sp.push({kind:Math.random()<0.6?'carro':pick(LOW_KINDS),lanes:[a]});
sp.push({kind:Math.random()<0.5?'carro':pick(LOW_KINDS),lanes:[b]});
}
else if(r<0.84&&d>200)sp.push({kind:'passarela',lanes:[0,1,2]});
else if(r<0.90&&d>200)sp.push({kind:'faixa',lanes:irand(2)?[1,2]:[0,1]});
else if(r<0.95&&d>150)sp.push({kind:'cone',lanes:[0]},{kind:'cone',lanes:[1]},{kind:'cone',lanes:[2]});
else sp.push({kind:pick(LOW_KINDS),lanes:[irand(3)]});
return sp;
}
function safeSet(sp){
var tall=[false,false,false],any=[false,false,false],free=[],pass=[],l;
sp.forEach(function(s){var t=OBS[s.kind][1]==='tall';s.lanes.forEach(function(x){any[x]=true;if(t)tall[x]=true;});});
for(l=0;l<3;l++){if(!any[l])free.push(l);if(!tall[l])pass.push(l);}
return free.length?free:pass;
}
/* o que cada item da fila G.forced faz: direto (ocupa a vez), padrao (obstáculos) ou item (coletável) */
var FORCADOS={
moedas:{direto:function(){for(var i=0;i<12;i++)addPick('moeda',Math.sin(i*0.6),ZFAR+i*0.75);app.G.spawnIn=12*0.75+3;}},
cachorro:{direto:function(gap){spawnDog();app.G.spawnIn=gap;}},
barreira:{padrao:function(){return [{kind:'barreira',lanes:irand(2)?[1,2]:[0,1]}];}},
cones:{padrao:function(){var i=irand(3);return [{kind:'cone',lanes:[i]},{kind:'cone',lanes:[(i+1+irand(2))%3]}];}},
energetico:{item:function(){return 'energetico';}},
poder:{item:function(){return pick(POWS);}}
};
function spawnPattern(){
var f=app.G.forced.length?app.G.forced.shift():'',gap=Math.max(2.4,rand(3.4,4.6)+app.G.vs*0.3+app.M.gap),sp=null,j;
var def=f?FORCADOS[f]:null;
if(def&&def.direto){def.direto(gap);return;}
if(def&&def.padrao)sp=def.padrao();
var safe=null;
if(!sp){
var tries=0,ok=false;
do{
sp=genPattern();tries++;safe=safeSet(sp);
ok=safe.some(function(l){return Math.abs(l-app.G.safeLane)<=1;});
}while(!ok&&tries<8);
if(!ok){sp=[{kind:pick(LOW_KINDS),lanes:[irand(3)]}];safe=safeSet(sp);}
var bestL=safe[0];
safe.forEach(function(l){if(Math.abs(l-app.G.safeLane)<Math.abs(bestL-app.G.safeLane))bestL=l;});
app.G.safeLane=bestL;
}
sp.forEach(function(s){var lat=0;s.lanes.forEach(function(l){lat+=l-1;});addObs(s.kind,lat/s.lanes.length);});
app.G.spawnIn=gap;
var mid=ZFAR+gap*0.5,sl=app.G.safeLane-1;
if(app.temporada&&!f&&Math.random()<app.temporada.chanceItem)addPick(app.temporada.item,sl,mid);
else if(!f&&Math.random()<0.08)addPick('caixa',sl,mid);
else if(def&&def.item)addPick(def.item(),sl,mid);
else if(Math.random()<0.1)addPick(pick(POWS),sl,mid);
else if(Math.random()<0.05)addPick('energetico',sl,mid);
else if(Math.random()<0.5)for(j=-1.5;j<=1.5;j+=1)addPick('moeda',sl,mid+j*0.7);
}
/* eventos da corrida: para criar um novo, basta acrescentar uma entrada */
function clima(tipo,dur){app.G.weather=tipo;app.G.weatherT=dur;}
function semClima(){return !app.G.weather&&!app.M.night;}
var EVENTOS_CORRIDA={
chuva:{msg:'🌧️ Chuva! A pista está escorregadia',pode:function(){return semClima()&&BIOMES[app.G.biome].chuva;},iniciar:function(){clima('chuva',12);}},
neblina:{msg:'🌫️ Neblina! Olho lá na frente',pode:semClima,iniciar:function(){clima('neblina',10);}},
noite:{msg:'🌙 Anoiteceu! Cuidado no escuro',pode:semClima,iniciar:function(){clima('noite',14);}},
acelera:{msg:'💨 O gordão acelerou a XJ!',iniciar:function(){app.G.chase=Math.min(0.92,app.G.chase+0.2);app.G.surge=4;}},
cachorro:{msg:'🐕 Cachorro solto na pista!',iniciar:function(){app.G.forced.push('cachorro','cachorro');}},
moedas:{msg:'💰 Chuva de moedas!',msgTemporada:'🌽 Chuva de milho!',iniciar:function(){app.G.forced.push('moedas');}},
obras:{msg:'🚧 Obras na pista!',iniciar:function(){app.G.forced.push('barreira','cones','barreira');}},
energetico:{msg:'⚡ Energético à vista! Pega ele',iniciar:function(){app.G.forced.push('energetico');}},
bastao:{msg:'🏏 Ele vai jogar o bastão! Saia da faixa ou pule',som:'bat',iniciar:function(){app.G.bat={t:0,lane:app.G.lane};}},
poder:{msg:'🎁 Power-up à vista!',iniciar:function(){app.G.forced.push('poder');}}
};
function startEvent(id){
var ev=id,ids=Object.keys(EVENTOS_CORRIDA);
if(!ev){
var tries=0;
do{ev=pick(ids);tries++;}
while(tries<30&&(ev===app.G.lastEvent||(EVENTOS_CORRIDA[ev].pode&&!EVENTOS_CORRIDA[ev].pode())));
}
var e=EVENTOS_CORRIDA[ev];
e.iniciar();
app.G.lastEvent=ev;SV.st.events++;
banner(app.temporada&&e.msgTemporada||e.msg,2.8);sfx(e.som||'event');
}
function startGame(){
audioInit();reiniciarMusica();
newGame();app.state='play';
/* corrida lisa: sem obstáculos, itens, eventos nem fúria */
app.G.spawnIn=Infinity;app.G.nextEvent=Infinity;app.G.nextFury=Infinity;app.G.scen.length=0;
banner('Vai! Corre!',1.4);
}
function toMenu(){entrarTemporada(null);newGame();app.state='menu';}
function gameOver(){
app.state='over';app.overT=0;
app.G.score=Math.floor(app.G.dist)+app.G.coins*10+app.G.bonus;
SV.st.runs++;
if(app.G.dist>SV.st.maxDist)SV.st.maxDist=Math.floor(app.G.dist);
if(app.temporada){var dt=dadosTemporada(app.temporada.id);if(app.G.score>dt.best){dt.best=app.G.score;app.G.newBest=true;}}
else if(app.G.score>SV.best[SV.mode]){SV.best[SV.mode]=app.G.score;app.G.newBest=true;}
app.G.bq=[];app.G.bannerT=0;
checkAch();save();
sfx('over');vib([100,60,200]);
}
function pause(){if(app.state==='play'){app.state='pause';save();engineUpdate();}}
/* ===== ações do jogador ===== */
/* quase bateu: reagiu no último instante */
function nearMiss(tipo){
app.G.obs.forEach(function(o){
if(o.hit||o.near||o.zr||app.G.pw.turbo>0)return;
if(o.z<1.15||o.z>1+app.G.vs*0.35||Math.abs(app.G.lane-1-o.lat)>=o.halfW+0.2)return;
if(tipo==='lado'||(tipo==='pulo'&&o.low)||(tipo==='baixo'&&o.high))o.near=true;
});
}
function move(d){
if(app.state!=='play')return;
if(app.G.inv>0)d=-d;
var n=clamp(app.G.lane+d,0,2);
if(n!==app.G.lane){nearMiss('lado');app.G.lane=n;}
}
function moveLeft(){move(-1);}
function moveRight(){move(1);}
function jump(){
if(app.state!=='play')return;
if(app.G.slideT>0)app.G.slideT=0;
if(!app.G.air)nearMiss('pulo');
if(!app.G.air){app.G.air=true;app.G.dj=false;app.G.jumpV=430;SV.st.jumps++;prog('jumps',1);sfx('jump');}
else if(app.G.pw.pulo2>0&&!app.G.dj){
app.G.dj=true;app.G.jumpV=400;SV.st.jumps++;prog('jumps',1);sfx('jump2');
burst(CX+app.G.px*LANE_W,PLAYER_Y-app.G.jumpY,8,'#a5d6a7',90);
}
}
function slide(){
if(app.state!=='play')return;
nearMiss('baixo');
if(app.G.air)app.G.jumpV=Math.min(app.G.jumpV,-650);
if(app.G.slideT<=0){SV.st.slides++;prog('slides',1);sfx('slide');}
app.G.slideT=0.6;
}
/* ===== atualização ===== */
function update(dt){
var play=(app.state==='play'),sp=play?app.G.vs:((app.state!=='pause'&&app.state!=='over')?3:0),i,o,p,s;
app.T+=dt;
app.G.scroll+=sp*dt;app.G.runT+=dt*(0.7+sp*0.12);
palStep(dt,app.G.biome);
for(i=app.G.scen.length-1;i>=0;i--){s=app.G.scen[i];s.z-=sp*dt;if(s.z<0.4)app.G.scen.splice(i,1);}
app.G.scenIn-=sp*dt;
if(app.G.scenIn<=0){addScenery(ZFAR+rand(0,0.4));app.G.scenIn=rand(0.5,0.9);}
var kr=Math.min(1,dt*1.5);
app.G.rainA+=((app.G.weather==='chuva'?1:0)-app.G.rainA)*kr;
app.G.fogA+=((app.G.weather==='neblina'?1:0)-app.G.fogA)*kr;
app.G.nightA+=((app.G.weather==='noite'?1:0)-app.G.nightA)*kr;
app.G.snowA+=((BIOMES[app.G.biome].neve?1:0)-app.G.snowA)*kr;
app.G.cityW+=((BIOMES[app.G.biome].predios?1:0)-app.G.cityW)*kr;
app.G.mountW+=((BIOMES[app.G.biome].montanhas?1:0)-app.G.mountW)*kr;
for(i=0;i<rain.length;i++){
p=rain[i];p.y+=p.s*dt;p.x-=p.s*0.12*dt;
if(p.y>LH){p.y=-20;p.x=rand(0,LW+60);}
if(p.x<-20)p.x=LW+10;
}
for(i=0;i<snow.length;i++){p=snow[i];p.y+=p.s*dt;if(p.y>LH+5){p.y=-5;p.x=rand(0,LW);}}
for(i=particles.length-1;i>=0;i--){
p=particles[i];p.life-=dt;
if(p.life<=0){particles.splice(i,1);continue;}
p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
if(p.smoke)p.size+=dt*10;
}
if(app.G.bannerT>0)app.G.bannerT-=dt;
else if(app.G.bq.length){var b=app.G.bq.shift();app.G.banner=b[0];app.G.bannerT=b[1];app.G.bannerD=b[1];}
if(app.shopMsgT>0)app.shopMsgT-=dt;
app.G.shake=Math.max(0,app.G.shake-dt);
app.G.hitCool=Math.max(0,app.G.hitCool-dt);
if(app.G.surge>0)app.G.surge-=dt;
if(app.G.fall>0)app.G.fall-=dt;
app.G.chaseVis+=(app.G.chase-app.G.chaseVis)*Math.min(1,dt*4);
app.G.chaseX+=(app.G.px-app.G.chaseX)*Math.min(1,dt*3.5);
app.G.smokeT-=dt;
if(app.G.smokeT<=0&&app.state==='menu'){
app.G.smokeT=0.06;
var cy=PLAYER_Y+56+(1-app.G.chaseVis)*160;
smoke(CX+app.G.chaseX*LANE_W+rand(-12,12),Math.min(cy-6,LH-4));
}
if(app.state==='over')app.overT+=dt;
if(app.state==='menu')app.G.chase=0.42+0.05*Math.sin(app.T*2);
engineUpdate();
if(!play)return;
musicTick();

for(var k in app.G.pw){if(app.G.pw[k]>0){app.G.pw[k]-=dt;if(app.G.pw[k]<=0){app.G.pw[k]=0;if(k==='turbo')app.G.hitCool=Math.max(app.G.hitCool,0.8);}}}
if(app.G.slideT>0)app.G.slideT-=dt;
app.G.speed=Math.min(app.M.smax,app.G.speed+app.M.acc*dt);
app.G.vs=app.G.speed+(app.G.pw.turbo>0?2.5:0);
var dd=app.G.vs*dt*2.4;
app.G.dist+=dd;app.G.distC+=dd;
if(app.G.distC>=1){var n=Math.floor(app.G.distC);app.G.distC-=n;SV.st.dist+=n;prog('dist',n);}
var nb=indiceBioma(app.G.dist);
if(nb!==app.G.biome){app.G.biome=nb;}
app.G.sinceHit+=dt;
if(app.G.sinceHit>4)app.G.chase=Math.max(0.18,app.G.chase-0.012*dt);
if(app.G.pw.turbo>0)app.G.chase=Math.max(0.15,app.G.chase-0.04*dt);
app.G.px+=(app.G.lane-1-app.G.px)*Math.min(1,(14-7*app.G.rainA)*dt);
if(app.G.air){
app.G.jumpY+=app.G.jumpV*dt;app.G.jumpV-=1500*dt;
if(app.G.jumpY<=0&&app.G.jumpV<0){app.G.jumpY=0;app.G.jumpV=0;app.G.air=false;app.G.dj=false;}
}
app.G.spawnIn-=app.G.vs*dt;
if(app.G.spawnIn<=0)spawnPattern();
if(app.G.inv>0)app.G.inv-=dt;
if(app.G.comboT>0){app.G.comboT-=dt;if(app.G.comboT<=0)app.G.combo=0;}
if(app.G.fury>0){
app.G.fury-=dt;app.G.spawnIn=3;app.G.throwT-=dt;app.G.surge=0.2;
if(app.G.throwT<=0&&app.G.fury>1.5&&!app.G.bat){app.G.bat={t:0,lane:app.G.lane,kind:pick(['bastao','barril','caixote'])};app.G.throwT=1.5;sfx('bat');}
if(app.G.fury<=0){
var premio=app.G.furyHit?30:60;
ganharMoedas(premio);
app.G.nextFury=app.G.dist+600;banner('🏆 Sobreviveu à fúria! +'+premio+(app.temporada?' de '+app.temporada.moeda:' moedas'),2.8);sfx('power');
}
}else if(app.G.dist>=app.G.nextFury){
app.G.fury=14;app.G.throwT=3;app.G.furyHit=false;
banner('😡 FÚRIA DO GORDÃO! Desvie ou pule',2.8);sfx('event');vib([80,50,80]);
}
if(app.G.fury<=0)app.G.nextEvent-=dt;
if(app.G.nextEvent<=0){startEvent();app.G.nextEvent=rand(11,18)*app.M.ev;}
if(app.M.night&&!play){app.G.weather='noite';app.G.weatherT=99;}
if(app.G.weather){app.G.weatherT-=dt;if(app.G.weatherT<=0)app.G.weather='';}
if(app.G.bat){
app.G.bat.t+=dt;
if(app.G.bat.t>=1.0){var bo=addObs(app.G.bat.kind||'bastao',app.G.bat.lane-1);bo.z=0.62;bo.zr=4;sfx('bat');app.G.bat=null;}
}
app.G.achT+=dt;
if(app.G.achT>=1){app.G.achT=0;checkAch();}

for(i=app.G.obs.length-1;i>=0;i--){
o=app.G.obs[i];
o.z-=(o.zr?-o.zr:app.G.vs)*dt;o.lat+=o.vlat*dt;
if(o.hit){o.fly+=dt;o.spin+=o.spinV*dt;}
if(o.near&&!o.hit&&!o.paid&&o.z<0.8){
o.paid=true;app.G.combo++;app.G.comboT=8;
var pts=10*Math.min(app.G.combo,10);app.G.bonus+=pts;
banner('😮 Quase! Combo x'+app.G.combo+'  +'+pts,1);sfx('coin');vib(20);
}
if(o.z<0.5||o.z>ZFAR+3){app.G.obs.splice(i,1);continue;}
if(!o.hit&&(app.G.hitCool<=0||app.G.pw.turbo>0)&&Math.abs(o.z-1)<0.2&&Math.abs(app.G.px-o.lat)<o.halfW+0.2){
var clear=o.low?app.G.jumpY>24:(o.high?app.G.slideT>0:false);
if(!clear)hitPlayer(o);
}
}
for(i=app.G.pick.length-1;i>=0;i--){
p=app.G.pick[i];p.z-=app.G.vs*dt;
if(app.G.pw.ima>0&&p.kind==='moeda'&&p.z<8){p.lat+=(app.G.px-p.lat)*Math.min(1,6*dt);p.z-=5*dt;}
if(p.z<0.5){app.G.pick.splice(i,1);continue;}
if(Math.abs(p.z-1)<0.25&&Math.abs(app.G.px-p.lat)<0.5){collect(p);app.G.pick.splice(i,1);}
}
if(app.G.chase>=1)gameOver();
}
function smashObs(o){
o.hit=true;
if(o.low||app.G.pw.turbo>0){o.smash=true;o.vlat=(Math.random()<0.5?-1:1)*rand(2.5,4);o.spinV=rand(-9,9);}
}
function hitPlayer(o){
var x=CX+app.G.px*LANE_W,y=PLAYER_Y-30;
if(app.G.pw.turbo>0){smashObs(o);burst(x,y,10,'#ffb74d',200);sfx('hit');vib(25);return;}
if(app.G.pw.escudo>0){app.G.pw.escudo=0;smashObs(o);app.G.hitCool=0.8;app.G.shake=0.2;burst(x,y,18,'#81d4fa',200);sfx('shield');vib(40);banner('🛡️ O escudo quebrou!',1.6);return;}
smashObs(o);
app.G.combo=0;app.G.comboT=0;app.G.furyHit=true;
app.G.chase=Math.min(1,app.G.chase+app.M.hit);app.G.hitCool=1.1;app.G.sinceHit=0;
app.G.speed=Math.max(app.M.s0,app.G.speed*0.82);app.G.shake=0.35;
burst(x,y,14,'#ffd54f',160);sfx('hit');vib([60,40,80]);
}
function collect(p){
var x=CX+app.G.px*LANE_W,y=PLAYER_Y-30-app.G.jumpY;
if(app.temporada&&app.temporada.itens[p.kind])app.temporada.itens[p.kind].pegar(x,y);
else if(p.kind==='moeda'){ganharMoedas(1);burst(x,y,6,'#ffe082',110);sfx('coin');}
else if(p.kind==='caixa'){
var r=Math.random();
if(r<0.35){ganharMoedas(25);banner('🎁 +25 '+(app.temporada?app.temporada.moeda:'moedas')+'!',1.8);sfx('buy');}
else if(r<0.7){var pw=pick(POWS);app.G.pw[pw]=PMAX[pw];SV.st.pow++;prog('pow',1);banner('🎁 '+PNAME[pw],1.8);sfx('power');}
else{app.G.inv=5;banner('🤪 Zoeira! Controles invertidos',2.2);sfx('no');vib([40,40,40]);}
burst(x,y,16,'#ce93d8',180);
}
else if(p.kind==='energetico'){
app.G.chase=Math.max(0.15,app.G.chase-0.28);app.G.surge=0;app.G.fall=1.4;SV.st.energ++;prog('energ',1);
banner('⚡ O gordão caiu da moto!',1.8);burst(x,y,16,'#81d4fa',180);sfx('power');vib(30);
}else{
app.G.pw[p.kind]=PMAX[p.kind];SV.st.pow++;prog('pow',1);
banner(PNAME[p.kind],1.8);burst(x,y,14,'#ffffff',170);sfx('power');vib(40);
}
}
export {newGame, startGame, toMenu, pause, moveLeft, moveRight, jump, slide, update};
