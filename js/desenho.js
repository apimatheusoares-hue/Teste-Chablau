import {LW, LH, HORIZON, PO, CX, LANE_W, ZNEAR, ZFAR, SHIRTS, CHARS, PLAYER_Y, BIKES, POWS, PMAX, MODEP, TABN, SHOP, KEYS} from './dados.js';
import {TEMPORADAS, temporadaPorId, emUso} from './temporadas/gerenciador.js';
import {rgba, clamp} from './util.js';
import {app} from './estado.js';
import {SV, dadosTemporada} from './salvamento.js';
import {PC, clouds, hills1, hills2, buildings, lamps, particles, snow, rain, stars, palStr} from './efeitos.js';
import {mtext, ACH} from './progresso.js';

var canvas=document.getElementById('c');
var ctx=canvas.getContext('2d');
var dpr=Math.min(window.devicePixelRatio||1,2);
function resize(){
var sc=Math.min((window.innerWidth-12)/LW,(window.innerHeight-12)/LH);
if(!(sc>0)) sc=1;
var cw=Math.floor(LW*sc),ch=Math.floor(LH*sc);
canvas.style.width=cw+'px'; canvas.style.height=ch+'px';
canvas.width=Math.floor(cw*dpr); canvas.height=Math.floor(ch*dpr);
}
window.addEventListener('resize',resize);
window.addEventListener('orientationchange',resize);
resize();
function projY(z){return HORIZON+PO/z;}
function projX(l,z){return CX+l*LANE_W/z;}
function rrect(x,y,w,h,r){
ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);
ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);
ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();
}
function fillRR(x,y,w,h,r,c){ctx.fillStyle=c;rrect(x,y,w,h,r);ctx.fill();}
function ell(x,y,rx,ry,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();}
function circle(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
function poly(p,c){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.closePath();ctx.fill();}
function line(x1,y1,x2,y2,w,c){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
function txt(s,x,y,font,c,al){ctx.font=font;ctx.fillStyle=c;ctx.textAlign=al||'center';ctx.textBaseline='middle';ctx.fillText(s,x,y);}
function outlined(s,x,y,font,c,oc,ow){ctx.font=font;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=ow;ctx.strokeStyle=oc;ctx.strokeText(s,x,y);ctx.fillStyle=c;ctx.fillText(s,x,y);}
var HITS=[];
/* ===== desenho: céu e chão ===== */
function cloud(x,y,s){
ctx.fillStyle='rgba(255,255,255,0.92)';
[[0,0,22],[18,4,16],[-18,5,15],[6,-9,15]].forEach(function(c){ctx.beginPath();ctx.arc(x+c[0]*s,y+c[1]*s,c[2]*s,0,Math.PI*2);ctx.fill();});
}
function drawSky(){
var i,g=ctx.createLinearGradient(0,0,0,HORIZON);
g.addColorStop(0,PC.sky0);g.addColorStop(1,PC.sky1);
ctx.fillStyle=g;ctx.fillRect(-20,-20,LW+40,HORIZON+20);
var sg=ctx.createRadialGradient(272,98,4,272,98,52);
sg.addColorStop(0,'rgba(255,252,210,1)');sg.addColorStop(0.35,'rgba(255,232,130,0.85)');sg.addColorStop(1,'rgba(255,220,100,0)');
ctx.fillStyle=sg;ctx.fillRect(212,40,120,120);
clouds.forEach(function(c){cloud(((c.x+app.T*6*c.s)%(LW+160))-80,c.y,c.s);});
if(app.G.mountW>0.02){
ctx.save();ctx.globalAlpha=app.G.mountW;
poly([-10,HORIZON,50,HORIZON-64,120,HORIZON],'#cfd8dc');poly([90,HORIZON,170,HORIZON-92,260,HORIZON],'#b0bec5');poly([220,HORIZON,300,HORIZON-70,380,HORIZON],'#cfd8dc');
poly([35,HORIZON-44,50,HORIZON-64,65,HORIZON-44],'#ffffff');poly([150,HORIZON-62,170,HORIZON-92,190,HORIZON-62],'#ffffff');poly([285,HORIZON-48,300,HORIZON-70,315,HORIZON-48],'#ffffff');
ctx.restore();
}
var pts=[hills1,hills2],cols=[PC.h1,PC.h2];
for(var h=0;h<2;h++){
ctx.fillStyle=cols[h];ctx.beginPath();ctx.moveTo(-10,HORIZON+1);
for(i=0;i<pts[h].length;i++)ctx.lineTo(i*30,pts[h][i]);
ctx.lineTo(LW+10,HORIZON+1);ctx.closePath();ctx.fill();
}
if(app.G.cityW>0.02){
ctx.save();ctx.globalAlpha=app.G.cityW;
for(i=0;i<buildings.length;i++){
var b=buildings[i];rect(b.x,HORIZON-b.h,b.w,b.h+1,'rgba(120,140,170,0.9)');
rect(b.x+3,HORIZON-b.h+5,3,4,'rgba(255,255,255,0.55)');rect(b.x+b.w-7,HORIZON-b.h+5,3,4,'rgba(255,255,255,0.55)');
}
ctx.restore();
}
}
function drawGround(){
var sc=app.G.scroll,i,zA,zB,yA,yB,P;
ctx.fillStyle=PC.gA;ctx.fillRect(-20,HORIZON,LW+40,LH-HORIZON+20);
P=1.2;
for(i=Math.floor((sc+ZNEAR)/P);i<Math.floor((sc+ZNEAR)/P)+36;i++){
zA=Math.max(i*P-sc,ZNEAR);zB=Math.min(i*P-sc+P,40);
if(zA>=zB||(i&1))continue;
yA=projY(zA);yB=projY(zB);
rect(-20,yB,LW+40,yA-yB+1,PC.gB);
}
function strip(l1,l2,c){
var zf=300;
poly([projX(l1,zf),projY(zf),projX(l2,zf),projY(zf),projX(l2,ZNEAR),projY(ZNEAR),projX(l1,ZNEAR),projY(ZNEAR)],c);
}
strip(-1.95,1.95,PC.walk);
strip(-1.5,1.5,PC.rA);
function band(l1,l2,per,len,zmax,col,odd){
var k,za,zb;
for(k=Math.floor((sc+ZNEAR)/per);k<Math.floor((sc+ZNEAR)/per)+Math.ceil(zmax/per)+1;k++){
if(odd!==null&&((k&1)!==odd))continue;
za=Math.max(k*per-sc,ZNEAR);zb=Math.min(k*per-sc+len,zmax);
if(za>=zb)continue;
poly([projX(l1,zb),projY(zb),projX(l2,zb),projY(zb),projX(l2,za),projY(za),projX(l1,za),projY(za)],col);
}
}
band(-1.5,1.5,1.2,1.2,40,PC.rB,1);
var cp=0.8,k,za,zb;
for(k=Math.floor((sc+ZNEAR)/cp);k<Math.floor((sc+ZNEAR)/cp)+52;k++){
za=Math.max(k*cp-sc,ZNEAR);zb=Math.min(k*cp-sc+cp,40);
if(za>=zb)continue;
var cc=(k&1)?'#e53935':'#f5f5f5';
poly([projX(-1.66,zb),projY(zb),projX(-1.5,zb),projY(zb),projX(-1.5,za),projY(za),projX(-1.66,za),projY(za)],cc);
poly([projX(1.5,zb),projY(zb),projX(1.66,zb),projY(zb),projX(1.66,za),projY(za),projX(1.5,za),projY(za)],cc);
}
band(-0.535,-0.465,1.6,0.8,40,'#eeeeee',null);
band(0.465,0.535,1.6,0.8,40,'#eeeeee',null);
if(app.G.bat&&app.G.bat.t<1.0){
var bl=app.G.bat.lane-1,al=0.22+0.15*Math.sin(app.T*20);
poly([projX(bl-0.5,6),projY(6),projX(bl+0.5,6),projY(6),projX(bl+0.5,0.62),projY(0.62),projX(bl-0.5,0.62),projY(0.62)],rgba(255,40,40,al));
}
}
/* ===== desenho: cenário ===== */
function drawScenery(s){
var z=s.z,sc=1/z,alpha=clamp((ZFAR+1-z)/2.5,0,1);
if(alpha<=0.01)return;
var x=CX+s.side*s.lat*LANE_W*sc,y=projY(z),k=sc*s.v;
if(x<-160||x>LW+160)return;
ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);
ctx.scale(k*((s.side<0&&s.kind!=='placa')?-1:1),k);
ell(0,0,22,5,'rgba(0,0,0,0.18)');
switch(s.kind){
case 'tree':
rect(-4,-34,8,34,'#6d4c2a');circle(0,-54,24,'#2e7d32');circle(-15,-44,16,'#388e3c');circle(15,-44,16,'#43a047');circle(-6,-62,10,'#66bb6a');break;
case 'pine':
rect(-3,-16,6,16,'#5d4037');poly([-22,-14,22,-14,0,-52],'#1b5e20');poly([-18,-36,18,-36,0,-70],'#2e7d32');poly([-13,-58,13,-58,0,-88],'#388e3c');break;
case 'snowpine':
rect(-3,-16,6,16,'#5d4037');poly([-22,-14,22,-14,0,-52],'#1b5e20');poly([-18,-36,18,-36,0,-70],'#2e7d32');poly([-13,-58,13,-58,0,-88],'#388e3c');
poly([-14,-40,14,-40,0,-52],'rgba(255,255,255,0.9)');poly([-11,-62,11,-62,0,-70],'rgba(255,255,255,0.9)');poly([-7,-80,7,-80,0,-88],'#ffffff');break;
case 'bush':
circle(-13,-9,10,'#2e7d32');circle(13,-9,10,'#2e7d32');circle(0,-13,13,'#388e3c');circle(-5,-14,3,'#f48fb1');circle(7,-10,3,'#fff176');break;
case 'house':
rect(-35,-48,70,48,s.color);rect(18,-78,8,20,'#7b3b2a');poly([-42,-48,42,-48,0,-82],'#a1332e');
rect(-7,-26,14,26,'#5d4037');rect(-29,-38,14,14,'#bde3ff');rect(15,-38,14,14,'#bde3ff');
rect(-23,-38,2,14,'#ffffff');rect(21,-38,2,14,'#ffffff');break;
case 'poste':
rect(-2,-96,4,96,'#555555');rect(-24,-98,26,3,'#555555');circle(-22,-94,5,'#fff6b0');break;
case 'placa':
rect(-30,-60,4,60,'#6d4c2a');rect(26,-60,4,60,'#6d4c2a');rect(-44,-98,88,42,s.color2);
ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.strokeRect(-42,-96,84,38);
txt(s.text,0,-77,'bold 14px Arial','#ffffff','center');break;
case 'barraca':
rect(-30,-36,60,36,'#ffcc80');rect(-24,-26,48,6,'#8d6e63');
for(var i=0;i<6;i++){
var a0=-34+i*11.33,b0=-40+i*13.33;
poly([a0,-54,a0+11.33,-54,b0+13.33,-38,b0,-38],(i%2)?'#e53935':'#ffffff');
}
break;
case 'palm':
line(0,0,5,-70,9,'#8d6e4a');
[[-28,-62],[26,-64],[-18,-86],[20,-84],[5,-96]].forEach(function(l){line(5,-72,5+l[0],l[1],6,'#2e9d4a');});
circle(2,-72,5,'#6d4c2a');circle(9,-70,4,'#6d4c2a');break;
case 'umbrella':
rect(-2,-50,4,50,'#eeeeee');
ctx.fillStyle='#e53935';ctx.beginPath();ctx.arc(0,-50,30,Math.PI,0);ctx.closePath();ctx.fill();
ctx.fillStyle='#ffffff';ctx.beginPath();ctx.moveTo(0,-50);ctx.arc(0,-50,30,Math.PI*1.33,Math.PI*1.66);ctx.closePath();ctx.fill();
rect(-26,-3,52,3,'#fdd835');break;
case 'rock':
circle(-8,-8,11,'#8d8d94');circle(8,-10,13,'#9e9ea6');circle(0,-18,10,'#b0b0b8');break;
case 'cactus':
rect(-5,-52,10,52,'#2e7d32');rect(-20,-36,15,6,'#2e7d32');rect(-20,-50,6,20,'#2e7d32');rect(5,-28,15,6,'#2e7d32');rect(14,-42,6,20,'#2e7d32');circle(0,-54,2.5,'#f48fb1');break;
case 'dead':
rect(-3,-44,6,44,'#6d5a4a');line(0,-30,-18,-52,3,'#6d5a4a');line(0,-24,16,-44,3,'#6d5a4a');line(0,-40,10,-60,3,'#6d5a4a');break;
case 'snowman':
circle(0,-14,15,'#ffffff');circle(0,-37,11,'#ffffff');circle(0,-54,8,'#ffffff');
rect(-8,-62,16,3,'#333333');rect(-5,-71,10,9,'#333333');poly([0,-54,12,-52,0,-50],'#ff6d00');
circle(-3,-56,1.3,'#111111');circle(3,-56,1.3,'#111111');circle(0,-36,1.5,'#111111');circle(0,-28,1.5,'#111111');break;
}
ctx.restore();
if(s.kind==='poste')lamps.push({x:x-s.side*22*k,y:y-95*k,r:60*k});
}
/* ===== desenho: obstáculos e itens ===== */
function drawIcon(kind,x,y,s){
ctx.save();ctx.translate(x,y);ctx.scale(s,s);
if(kind==='ima'){
circle(0,0,15,'#c62828');ctx.strokeStyle='#ffffff';ctx.lineWidth=4;ctx.lineCap='butt';ctx.beginPath();ctx.arc(0,-1,7,0,Math.PI);ctx.stroke();
rect(-9,-9,4,7,'#ffffff');rect(5,-9,4,7,'#ffffff');
}else if(kind==='escudo'){
circle(0,0,15,'#1565c0');poly([-7,-8,7,-8,7,1,0,9,-7,1],'#ffffff');
}else if(kind==='turbo'){
circle(0,0,15,'#ef6c00');poly([2,-10,-6,2,-1,2,-3,10,6,-3,1,-3],'#fff176');
}else{
circle(0,0,15,'#2e7d32');poly([-8,0,0,-8,8,0,8,4,0,-4,-8,4],'#ffffff');poly([-8,6,0,-2,8,6,8,10,0,2,-8,10],'#ffffff');
}
ctx.restore();
}
function drawObstacle(o){
var z=o.z,sc=1/z,alpha=clamp((ZFAR+1-z)/2.5,0,1);
if(alpha<=0.01)return;
var x=projX(o.lat,z),y=projY(z),i;
ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.scale(sc,sc);
ell(0,0,o.halfW*LANE_W*0.85,6,'rgba(0,0,0,0.25)');
if(o.hit&&o.smash){ctx.translate(0,-Math.sin(Math.min(o.fly*5,Math.PI))*46);ctx.rotate(o.spin);}
if(app.temporada&&app.temporada.obstaculos[o.kind])app.temporada.obstaculos[o.kind](ctx,o);
else switch(o.kind){
case 'caixote':
rect(-20,-40,40,40,'#c98a3c');rect(-20,-40,40,7,'#e0a85a');
ctx.strokeStyle='#7a4c14';ctx.lineWidth=3;ctx.strokeRect(-20,-40,40,40);
ctx.beginPath();ctx.moveTo(-20,-40);ctx.lineTo(20,0);ctx.moveTo(20,-40);ctx.lineTo(-20,0);ctx.stroke();break;
case 'cone':
rect(-18,-4,36,4,'#333333');poly([-14,-4,14,-4,0,-46],'#ff6a00');poly([-8,-24,8,-24,10,-16,-10,-16],'#ffffff');break;
case 'barril':
rect(-17,-42,34,42,'#d33a2c');ell(0,-1,17,5,'#b02a1e');ell(0,-42,17,6,'#ef6a5e');
rect(-17,-30,34,3,'#7a1a12');rect(-17,-14,34,3,'#7a1a12');break;
case 'poca':
ell(0,-4,28,9,'#17171c');ell(-6,-6,11,3,'rgba(130,110,220,0.55)');ell(9,-3,7,2,'rgba(90,200,160,0.45)');break;
case 'buraco':
ell(0,-3,34,12,'#8a7a66');ell(0,-3,29,9,'#2a1c10');ell(0,-2,22,6,'#0d0804');break;
case 'barreira':
rect(-50,-34,5,34,'#555555');rect(45,-34,5,34,'#555555');
for(i=0;i<10;i++)rect(-57+i*11.4,-34,11.4,16,(i%2)?'#ffffff':'#e53935');
ctx.strokeStyle='#333333';ctx.lineWidth=2;ctx.strokeRect(-57,-34,114,16);
circle(-50,-40,5,(Math.sin(app.T*9)>0)?'#ffe600':'#7a6a00');circle(50,-40,5,(Math.sin(app.T*9)>0)?'#7a6a00':'#ffe600');break;
case 'carro':
rect(-22,-8,8,8,'#111111');rect(14,-8,8,8,'#111111');
fillRR(-23,-28,46,22,5,o.color);poly([-17,-27,17,-27,13,-44,-13,-44],o.color);
poly([-13,-29,13,-29,10,-41,-10,-41],'#27384d');
rect(-22,-22,9,6,'#ff2a2a');rect(13,-22,9,6,'#ff2a2a');rect(-8,-14,16,7,'#fafafa');rect(-23,-9,46,3,'rgba(0,0,0,0.3)');break;
case 'van':
rect(-50,-10,16,10,'#111111');rect(34,-10,16,10,'#111111');
fillRR(-57,-88,114,80,6,o.color);rect(-57,-16,114,8,'rgba(0,0,0,0.25)');
rect(-40,-78,30,20,'#27384d');rect(10,-78,30,20,'#27384d');rect(-1,-88,2,72,'rgba(0,0,0,0.35)');
rect(-56,-44,7,24,'#ff2a2a');rect(49,-44,7,24,'#ff2a2a');rect(-10,-26,20,9,'#fafafa');
txt('ENTREGAS',0,-50,'bold 11px Arial','rgba(0,0,0,0.55)','center');break;
case 'onibus':
rect(-50,-10,16,10,'#111111');rect(34,-10,16,10,'#111111');
fillRR(-57,-96,114,88,6,'#d32f2f');rect(-57,-50,114,7,'#ffffff');rect(-57,-16,114,8,'rgba(0,0,0,0.25)');
for(i=0;i<4;i++)rect(-50+i*26,-88,22,24,'#27384d');
rect(-56,-40,7,22,'#ff9800');rect(49,-40,7,22,'#ff9800');rect(-10,-26,20,9,'#fafafa');
txt('CIRCULAR',0,-32,'bold 10px Arial','#ffffff','center');break;
case 'passarela':
rect(-112,-100,8,100,'#7c7c85');rect(104,-100,8,100,'#7c7c85');
rect(-112,-92,224,30,'#9a9aa5');rect(-112,-92,224,5,'#b8b8c4');
for(i=0;i<14;i++)rect(-112+i*16,-66,8,4,'#ffd600');
txt('ABAIXE ▼',0,-77,'bold 14px Arial','#222222','center');break;
case 'faixa':
rect(-60,-96,4,96,'#6d4c2a');rect(56,-96,4,96,'#6d4c2a');
rect(-57,-90,114,30,'#fdd835');rect(-57,-64,114,4,'#f9a825');
txt('PROMOÇÃO ▼',0,-76,'bold 13px Arial','#b71c1c','center');break;
case 'bastao':
ctx.translate(0,-30);ctx.rotate(app.T*18);fillRR(-4,-30,8,60,4,'#a8741a');fillRR(-5,-30,10,14,4,'#c58b2b');break;
case 'cachorro':
ctx.scale(o.dir,1);
var ph=Math.sin(app.T*18+o.ph)*6;
line(-8,-10,-8+ph,0,4,'#7a4a1c');line(8,-10,8-ph,0,4,'#7a4a1c');line(-2,-10,-2-ph,0,4,'#7a4a1c');line(4,-10,4+ph,0,4,'#7a4a1c');
line(-14,-18,-22,-28,3,'#a1662f');ell(0,-17,15,7,'#a1662f');circle(15,-23,7,'#a1662f');
poly([12,-28,16,-36,19,-28],'#7a4a1c');circle(20,-23,2.5,'#222222');circle(17,-25,1.3,'#111111');break;
}
ctx.restore();
}
function drawPickup(p){
if(p.kind==='caixa'){
var k=1/p.z,cx=projX(p.lat,p.z),cy=projY(p.z)-30*k+Math.sin(app.T*4+p.ph)*3*k;
ctx.save();ctx.globalAlpha=clamp((ZFAR+1-p.z)/2.5,0,1);ctx.translate(cx,cy);ctx.scale(k,k);
fillRR(-17,-17,34,34,6,'#8e24aa');rect(-3,-17,6,34,'#ffd54f');rect(-17,-3,34,6,'#ffd54f');
outlined('?',0,1,'bold 24px Arial','#ffffff','#4a0072',5);
ctx.restore();return;
}
var z=p.z,sc=1/z,alpha=clamp((ZFAR+1-z)/2.5,0,1);
if(alpha<=0.01)return;
ctx.save();ctx.globalAlpha=alpha;ctx.translate(projX(p.lat,z),projY(z));ctx.scale(sc,sc);
if(app.temporada&&app.temporada.itens[p.kind]){app.temporada.itens[p.kind].desenhar(ctx,p);ctx.restore();return;}
ell(0,0,10,3,'rgba(0,0,0,0.25)');
var bob=Math.sin(app.T*4+p.ph)*3;
if(p.kind==='moeda'){
var w=Math.abs(Math.cos(app.T*5+p.ph))*9+2;
ell(0,-26+bob,w,10,'#ffb300');ell(0,-26+bob,Math.max(1,w*0.6),7,'#ffd54f');
}else if(p.kind==='energetico'){
circle(0,-32+bob,19,'rgba(100,200,255,0.25)');
rect(-7,-44+bob,14,24,'#1e88e5');rect(-7,-44+bob,14,4,'#cfd8dc');
poly([2,-40+bob,-4,-31+bob,0,-31+bob,-2,-23+bob,5,-34+bob,1,-34+bob],'#fff176');
}else{
circle(0,-32+bob,22,'rgba(255,255,255,0.28)');
drawIcon(p.kind,0,-32+bob,1.25);
}
ctx.restore();
}
/* ===== desenho: personagens ===== */
function runner(sh,ch,ph,air,extra){
var S=extra?{c:extra.cor,num:''}:SHIRTS[sh],C=CHARS[ch],l1=air?7:Math.max(0,ph)*9,l2=air?7:Math.max(0,-ph)*9,a=air?0.9:ph*0.7;
rect(-10,-26,8,22-l1,'#263a7a');ell(-6,-3-l1,6,3.5,'#ffffff');
rect(2,-26,8,22-l2,'#263a7a');ell(6,-3-l2,6,3.5,'#ffffff');
ctx.save();ctx.translate(-15,-54);ctx.rotate(a);fillRR(-3,0,6,20,3,S.c);circle(0,21,3.5,C.skin);ctx.restore();
ctx.save();ctx.translate(15,-54);ctx.rotate(-a);fillRR(-3,0,6,20,3,S.c);circle(0,21,3.5,C.skin);ctx.restore();
fillRR(-14,-58,28,34,6,S.c);txt(S.num,0,-40,'bold 14px Arial','#ffffff','center');
if(extra)extra.desenhar(ctx);
if(C.st===1)fillRR(-11,-70,22,28,9,C.hair);
circle(0,-68,11,C.st===2?C.skin:C.hair);ell(-11,-67,2.5,4,C.skin);ell(11,-67,2.5,4,C.skin);
if(C.st===2){line(0,-79,0,-91,2,'#cfd8dc');circle(0,-92,3,'#f44336');}
}
function drawPlayer(){
var x=CX+app.G.px*LANE_W,py=PLAYER_Y-app.G.jumpY;
ell(x,PLAYER_Y+1,Math.max(8,17-app.G.jumpY*0.12),5,'rgba(0,0,0,0.3)');
if(app.G.hitCool>0&&app.G.pw.turbo<=0&&Math.floor(app.T*14)%2===0)return;
ctx.save();ctx.translate(x,py);
ctx.rotate(clamp((app.G.lane-1-app.G.px)*0.25,-0.25,0.25));
if(app.G.slideT>0)ctx.scale(1.25,0.55);
if(app.G.pw.turbo>0){poly([-10,0,10,0,0,28+Math.sin(app.T*50)*6],'#ff9100');poly([-5,0,5,0,0,16],'#ffee58');}
runner(SV.eq.sh,SV.eq.ch,app.G.air?0:Math.sin(app.G.runT*13),app.G.air,emUso('camisa'));
ctx.restore();
if(app.G.pw.escudo>0){
circle(x,py-38,48,rgba(80,200,255,0.16));
ctx.strokeStyle=rgba(120,220,255,0.55+0.3*Math.sin(app.T*8));ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,py-38,48,0,Math.PI*2);ctx.stroke();
}
if(app.G.pw.ima>0){
ctx.strokeStyle=rgba(255,80,80,0.5);ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,py-38,56+Math.sin(app.T*6)*4,0,Math.PI*2);ctx.stroke();
}
}
function chaserSprite(bk,surge,moto,chapeu){
var B=BIKES[bk];
if(moto)B={c:moto.cor,jk:B.jk,hm:B.hm};
if(surge){
var f=8+Math.sin(app.T*40)*4;
poly([-22,-16,-12,-16,-17,-16+f+10],'#ff9100');poly([12,-16,22,-16,17,-16+f+10],'#ff9100');
poly([-19,-16,-15,-16,-17,-16+f+3],'#ffee58');poly([15,-16,19,-16,17,-16+f+3],'#ffee58');
}
rect(-22,-22,10,5,'#9e9e9e');rect(12,-22,10,5,'#9e9e9e');
fillRR(-6,-30,12,30,5,'#1c1c1c');
fillRR(-10,-46,20,16,4,B.c);rect(-12,-45,24,13,'#fafafa');
ctx.strokeStyle='#222222';ctx.lineWidth=1.5;ctx.strokeRect(-12,-45,24,13);
txt('XJ',0,-38,'bold 11px Arial','#111111','center');
rect(-8,-54,16,6,'#ff2a2a');fillRR(-16,-62,32,10,4,'#2b2b2b');
line(-22,-98,-34,-70,11,B.jk);circle(-36,-68,5,'#222222');
ell(0,-88,28,27,B.jk);rect(-4,-112,8,46,'#ffe082');
var ba=0.35+Math.sin(app.T*8)*0.45;
line(22,-98,34,-108,11,B.jk);
ctx.save();ctx.translate(34,-110);ctx.rotate(ba);fillRR(-4,-62,8,62,4,'#a8741a');fillRR(-5,-62,10,16,4,'#c58b2b');ctx.restore();
circle(34,-110,6,'#f1c27d');
circle(0,-122,14,B.hm);rect(-2,-136,4,26,B.hm==='#fafafa'?'#c62828':'#ffffff');
if(moto)moto.desenhar(ctx);
if(chapeu)chapeu.desenhar(ctx);
}
function drawChaser(){
var cv=app.G.chaseVis,x=CX+app.G.chaseX*LANE_W,y=PLAYER_Y+56+(1-cv)*160,k=1+(1-cv)*0.25;
var pf=app.G.fall>0?1-app.G.fall/1.4:0;
ctx.save();ctx.translate(x,y);ctx.scale(k,k);
ell(0,2,32,7,'rgba(0,0,0,0.3)');
if(app.G.fall>0){
if(pf<0.7){ctx.translate(pf*100,pf*pf*260);ctx.rotate(pf*2.4);}
else ctx.globalAlpha=(pf-0.7)/0.3;
}else ctx.rotate(clamp((app.G.px-app.G.chaseX)*0.18,-0.2,0.2));
chaserSprite(SV.eq.bk,app.G.surge>0&&app.G.fall<=0,emUso('moto'),emUso('chapeu'));
ctx.restore();
var em=app.G.fall>0?'😵':(cv>0.85?'😡':(cv>0.65?'😠':(app.G.surge>0?'🔥':'')));
if(em){
var bx=x-48*k,by=y-128*k;
fillRR(bx-18,by-15,36,30,12,'rgba(255,255,255,0.92)');
txt(em,bx,by,'20px Arial','#000000','center');
}
}
function drawWorld(){
var items=[],i,it;
lamps.length=0;
for(i=0;i<app.G.scen.length;i++)items.push({z:app.G.scen[i].z,t:0,o:app.G.scen[i]});
for(i=0;i<app.G.obs.length;i++)items.push({z:app.G.obs[i].z,t:1,o:app.G.obs[i]});
for(i=0;i<app.G.pick.length;i++)items.push({z:app.G.pick[i].z,t:2,o:app.G.pick[i]});
if(app.state==='play'||app.state==='pause'||app.state==='over'){items.push({z:1,t:3,o:null});items.push({z:0.95,t:4,o:null});}
items.sort(function(a,b){return b.z-a.z;});
for(i=0;i<items.length;i++){
it=items[i];
if(it.t===0)drawScenery(it.o);else if(it.t===1)drawObstacle(it.o);else if(it.t===2)drawPickup(it.o);
else if(it.t===3)drawPlayer();else drawChaser();
}
if(app.G.bat&&app.G.bat.t<1.0){
var bx=projX(app.G.bat.lane-1,2.2),by=projY(2.2)-70;
circle(bx,by,13,'#e53935');txt('!',bx,by,'bold 18px Arial','#ffffff','center');
}
}
function drawParticles(){
for(var i=0;i<particles.length;i++){
var p=particles[i],a=p.life/p.max;
if(p.smoke){circle(p.x,p.y,p.size,rgba(190,190,190,a*0.5));}
else{ctx.globalAlpha=clamp(a,0,1);rect(p.x-p.size/2,p.y-p.size/2,p.size,p.size,p.color);ctx.globalAlpha=1;}
}
}
function drawWeather(){
var i,a0=0.3+0.6*app.G.fogA,yEnd=HORIZON+110+300*app.G.fogA;
var g=ctx.createLinearGradient(0,HORIZON-40,0,yEnd);
g.addColorStop(0,rgba(225,232,240,a0));g.addColorStop(1,rgba(225,232,240,0));
ctx.fillStyle=g;ctx.fillRect(-20,HORIZON-40,LW+40,yEnd-HORIZON+40);
if(app.G.snowA>0.02){
ctx.fillStyle=rgba(255,255,255,0.85*app.G.snowA);
for(i=0;i<snow.length;i++){var f=snow[i];ctx.beginPath();ctx.arc(f.x+Math.sin(app.T*1.5+f.p)*8,f.y,1.8,0,Math.PI*2);ctx.fill();}
}
if(app.G.rainA>0.02){
ctx.fillStyle=rgba(40,55,80,0.28*app.G.rainA);ctx.fillRect(-20,-20,LW+40,LH+40);
ctx.strokeStyle=rgba(200,220,255,0.55*app.G.rainA);ctx.lineWidth=1.2;ctx.beginPath();
for(i=0;i<rain.length;i++){var d=rain[i];ctx.moveTo(d.x,d.y);ctx.lineTo(d.x-d.l*0.12,d.y+d.l);}
ctx.stroke();
}
if(app.G.pw.turbo>0){
ctx.strokeStyle='rgba(255,255,255,0.3)';ctx.lineWidth=2;ctx.beginPath();
for(i=0;i<16;i++){var lx=(i*47+app.T*500)%LW,len=60+(i%3)*30;ctx.moveTo(lx,HORIZON+30+(i*37)%260);ctx.lineTo(lx+(lx-CX)*0.15,HORIZON+30+(i*37)%260+len);}
ctx.stroke();
}
if(app.G.nightA>0.02){
ctx.fillStyle=rgba(6,10,38,0.62*app.G.nightA);ctx.fillRect(-20,-20,LW+40,LH+40);
for(i=0;i<stars.length;i++){var s=stars[i];rect(s.x,s.y,2,2,rgba(255,255,255,app.G.nightA*(0.5+0.5*Math.sin(app.T*3+s.p))));}
ctx.save();ctx.globalCompositeOperation='lighter';
for(i=0;i<lamps.length;i++){
var l=lamps[i],rg=ctx.createRadialGradient(l.x,l.y,0,l.x,l.y,l.r);
rg.addColorStop(0,rgba(255,230,140,0.55*app.G.nightA));rg.addColorStop(1,rgba(255,230,140,0));
ctx.fillStyle=rg;ctx.fillRect(l.x-l.r,l.y-l.r,l.r*2,l.r*2);
}
var cx=CX+app.G.chaseX*LANE_W,cy=PLAYER_Y-60,lg=ctx.createLinearGradient(0,cy,0,HORIZON+30);
lg.addColorStop(0,rgba(255,240,170,0.38*app.G.nightA));lg.addColorStop(1,rgba(255,240,170,0));
ctx.fillStyle=lg;ctx.beginPath();ctx.moveTo(cx-10,cy);ctx.lineTo(cx+10,cy);ctx.lineTo(CX+60,HORIZON+30);ctx.lineTo(CX-60,HORIZON+30);ctx.closePath();ctx.fill();
ctx.restore();
}
}
/* ===== desenho: interface ===== */
function button(label,cx,cy,w,h,c1,c2,size){
fillRR(cx-w/2,cy-h/2+4,w,h,h/2,c2);fillRR(cx-w/2,cy-h/2,w,h,h/2,c1);
txt(label,cx,cy,'bold '+size+'px Arial','#ffffff','center');
}
function btn(id,label,cx,cy,w,h,c1,c2,size){
HITS.push({id:id,x:cx-w/2,y:cy-h/2,w:w,h:h});
button(label,cx,cy,w,h,c1,c2,size);
}
function drawBanner(yy){
if(app.G.bannerT<=0)return;
var a=clamp(app.G.bannerT/0.4,0,1),enter=clamp((app.G.bannerD-app.G.bannerT)/0.25,0,1);
ctx.font='bold 15px Arial';
var w=Math.min(LW-16,ctx.measureText(app.G.banner).width+36),y=yy-(1-enter)*18;
ctx.save();ctx.globalAlpha=a;
fillRR(LW/2-w/2,y-18,w,36,18,'rgba(0,0,0,0.72)');
txt(app.G.banner,LW/2,y,'bold 15px Arial','#ffeb3b','center');
ctx.restore();
}
function recorde(){return app.temporada?dadosTemporada(app.temporada.id).best:SV.best[SV.mode];}
function drawHUD(){
fillRR(8,8,LW-16,34,10,'rgba(0,0,0,0.45)');
txt('🏃 '+Math.floor(app.G.dist)+' m',18,26,'bold 15px Arial','#ffffff','left');
txt((app.temporada?app.temporada.icone:'💰')+' '+app.G.coins,150,26,'bold 15px Arial','#ffe082','left');
txt('🏆 '+recorde(),LW-18,26,'bold 15px Arial','#ffffff','right');
var bx=14,by=50,bw=LW-28,bh=12;
fillRR(bx,by,bw,bh,6,'rgba(0,0,0,0.55)');
var c=app.G.chase<0.5?'#4cd964':(app.G.chase<0.75?'#ffb300':'#ff3b30');
if(app.G.chase>0.02)fillRR(bx,by,Math.max(12,bw*app.G.chase),bh,6,c);
txt('PERIGO',bx+8,by+6,'bold 9px Arial','#ffffff','left');
txt('🏍️',clamp(bx+bw*app.G.chase,bx+8,bx+bw-8),by+6,'14px Arial','#ffffff','center');
var st=[];
if(app.G.fury>0)st.push('😡 Fúria '+Math.ceil(app.G.fury)+'s');
if(app.G.combo>0)st.push('🔥 Combo x'+app.G.combo);
if(app.G.inv>0)st.push('🤪 Invertido '+Math.ceil(app.G.inv)+'s');
if(st.length)outlined(st.join('   '),LW/2,158,'bold 16px Arial','#ffffff','#000000',4);
var pwx=14;
POWS.forEach(function(k){
var t=app.G.pw[k];
if(t>0){
fillRR(pwx,68,52,24,12,'rgba(0,0,0,0.5)');drawIcon(k,pwx+13,80,0.62);
rect(pwx+26,76,22,6,'rgba(255,255,255,0.25)');rect(pwx+26,76,22*clamp(t/PMAX[k],0,1),6,'#ffffff');
pwx+=58;
}
});
circle(LW-30,LH-30,20,'rgba(0,0,0,0.45)');rect(LW-37,LH-39,5,18,'#ffffff');rect(LW-28,LH-39,5,18,'#ffffff');
HITS.push({id:'pause',x:LW-56,y:LH-56,w:52,h:52});
}
function toggles(y){
btn('snd',SV.sound?'Som: LIGADO':'Som: desligado',95,y,156,38,SV.sound?'#2e7d32':'#546e7a',SV.sound?'#1b5e20':'#37474f',14);
btn('vib',SV.vib?'Vibração: LIGADA':'Vibração: desl.',265,y,156,38,SV.vib?'#2e7d32':'#546e7a',SV.vib?'#1b5e20':'#37474f',14);
}
var TITULO="'Lilita One','Arial Black',sans-serif";
if(document.fonts)document.fonts.load("40px 'Lilita One'").catch(function(){});
function titulo(s,x,y,size,cor){outlined(s,x,y,size+'px '+TITULO,cor||'#ffffff','#14306b',8);}
/* botão arredondado com borda branca */
function botao(id,label,y,w,h,cor,sombra,letra,size){
var x=LW/2;HITS.push({id:id,x:x-w/2,y:y-h/2,w:w,h:h+6});
fillRR(x-w/2,y-h/2+6,w,h,h/2,sombra);fillRR(x-w/2,y-h/2,w,h,h/2,'#ffffff');fillRR(x-w/2+3,y-h/2+3,w-6,h-6,h/2-3,cor);
txt(label,x,y+1,size+'px '+TITULO,letra,'center');
}
function redondo(id,label,x,y,cor,icone){
HITS.push({id:id,x:x-40,y:y-32,w:80,h:88});
circle(x,y+4,31,'rgba(0,0,0,0.25)');circle(x,y,31,'#ffffff');circle(x,y,28,cor);
txt(icone,x,y+1,'26px Arial','#ffffff','center');
fillRR(x-37,y+37,74,20,10,'#1f2a44');txt(label,x,y+47,'13px '+TITULO,'#ffffff','center');
}
function saldo(s,y){
ctx.font='20px '+TITULO;var w=ctx.measureText(s).width+36;
fillRR(LW/2-w/2,y-19,w,38,19,'#ffffff');txt(s,LW/2,y+1,'20px '+TITULO,'#14306b','center');
}
function drawMenu(){
ctx.save();ctx.translate(LW/2,86);ctx.rotate(-0.05);titulo('CHABLAU',0,0,66);ctx.restore();
txt('Fuja do gordão da XJ!',LW/2,136,'18px '+TITULO,'#0e2458','center');
saldo('💰 '+SV.wallet,180);
botao('play','▶  JOGAR',348,260,82,'#23802a','#145218','#ffffff',36);
fillRR(105,404,150,34,17,'rgba(20,48,107,0.9)');txt('Modo: '+MODEP[SV.mode].n+'  ›',LW/2,422,'15px '+TITULO,'#ffffff','center');
HITS.push({id:'mode',x:105,y:398,w:150,h:46});
botao('events','EVENTOS',480,260,54,'#ffb300','#b36b00','#3a2200',22);
redondo('shop','Loja',84,552,'#1668d6','🛒');
redondo('missions','Missões',180,552,'#6a1fc2','🏆');
redondo('config','Ajustes',276,552,'#34456b','⚙️');
}
function painel(nome){rect(0,0,LW,LH,'rgba(8,10,24,0.6)');titulo(nome,LW/2,52,36,'#ffd54f');}
function drawConfig(){
painel('AJUSTES');toggles(130);
fillRR(30,190,LW-60,130,16,'rgba(0,0,0,0.45)');
['Como jogar','Deslize ◀ ▶  troca de faixa','Deslize ▲ ou toque  pula','Deslize ▼  escorrega por baixo'].forEach(function(l,i){
txt(l,LW/2,214+i*28,(i?'':'bold ')+'15px Arial','#ffffff','center');});
botao('back','VOLTAR',604,200,44,'#546e7a','#37474f','#ffffff',18);
}
function drawEvents(){
painel('EVENTOS');
TEMPORADAS.forEach(function(t,i){
botao('ev:'+t.id,t.icone+'  '+t.nome,140+i*84,300,66,'#d84315','#8e2a0c','#ffffff',24);
});
fillRR(30,140+TEMPORADAS.length*84-33,300,66,33,'rgba(255,255,255,0.15)');
txt('🎄 Natal: em breve',LW/2,140+TEMPORADAS.length*84,'20px '+TITULO,'#ffffff','center');
botao('back','VOLTAR',604,200,44,'#546e7a','#37474f','#ffffff',18);
}
function drawEvent(){
var t=temporadaPorId(app.eventoId),d=dadosTemporada(t.id);
painel(t.nome.toUpperCase());
saldo(t.icone+' '+d.moeda,112);
txt('🏆 Recorde da festa: '+d.best+' pts',LW/2,164,'bold 16px Arial','#ffffff','center');
txt('Pule as fogueiras e junte milho.',LW/2,234,'15px Arial','#ffffff','center');
txt('Balão vale 5 de milho!',LW/2,258,'15px Arial','#ffffff','center');
botao('evplay','▶  JOGAR',348,260,76,'#23802a','#145218','#ffffff',32);
botao('evshop','LOJA DA FESTA',446,260,54,'#ffb300','#b36b00','#3a2200',21);
botao('back','TELA INICIAL',604,200,44,'#546e7a','#37474f','#ffffff',18);
}
function drawEvShop(){
var t=temporadaPorId(app.eventoId),d=dadosTemporada(t.id);
painel('LOJA DA FESTA');saldo(t.icone+' '+d.moeda,108);
t.loja.forEach(function(it,i){
var y=150+i*132,tem=d.own.indexOf(it.id)>=0,uso=d.eq[it.tipo]===it.id;
HITS.push({id:'evitem'+i,x:20,y:y,w:320,h:120});
fillRR(20,y,320,120,14,uso?'rgba(46,204,113,0.4)':'rgba(0,0,0,0.5)');
ctx.save();
if(it.tipo==='camisa'){ctx.translate(76,y+106);ctx.scale(1.05,1.05);runner(SV.eq.sh,SV.eq.ch,0,false,it);}
else{ctx.translate(76,y+108);ctx.scale(0.65,0.65);chaserSprite(SV.eq.bk,false,it.tipo==='moto'?it:null,it.tipo==='chapeu'?it:null);}
ctx.restore();
txt(it.n,140,y+34,'bold 14px Arial','#ffffff','left');
txt(tem?(uso?'EM USO (toque para tirar)':'TOQUE PARA USAR'):t.icone+' '+it.p,140,y+76,'bold 14px Arial',tem?'#69f0ae':(d.moeda>=it.p?'#ffe082':'#ff8a80'),'left');
});
if(app.shopMsgT>0)txt(app.shopMsg,LW/2,560,'bold 15px Arial','#ff8a80','center');
botao('evback','VOLTAR',604,200,44,'#546e7a','#37474f','#ffffff',18);
}
function drawPause(){
rect(0,0,LW,LH,'rgba(8,10,24,0.7)');
outlined('PAUSADO',LW/2,170,'bold 48px Arial','#ffd54f','#5a1a00',8);
txt('🏃 '+Math.floor(app.G.dist)+' m   '+(app.temporada?app.temporada.icone:'💰')+' '+app.G.coins,LW/2,232,'bold 18px Arial','#ffffff','center');
btn('resume','CONTINUAR',LW/2,310,250,62,'#2ecc71','#1e8449',26);
btn('menu','TELA INICIAL',LW/2,390,200,46,'#3d7bd9','#27529a',18);
toggles(460);
}
function drawOver(){
rect(0,0,LW,LH,'rgba(8,4,10,0.72)');
outlined('CHABLAU!',LW/2,100,'bold 52px Arial','#ff5252','#3a0000',9);
txt('O gordão te pegou!  ('+app.M.n+')',LW/2,150,'bold 18px Arial','#ffffff','center');
fillRR(40,180,LW-80,200,16,'rgba(0,0,0,0.5)');
txt('Distância: '+Math.floor(app.G.dist)+' m',LW/2,212,'bold 18px Arial','#ffffff','center');
txt((app.temporada?'Milho: ':'Moedas: ')+app.G.coins+'  (+'+(app.G.coins*10)+' pts)  Combo +'+app.G.bonus,LW/2,242,'bold 18px Arial','#ffe082','center');
txt('Pontos: '+app.G.score,LW/2,284,'bold 28px Arial','#ffffff','center');
txt(app.G.newBest?'🎉 NOVO RECORDE!':'🏆 Recorde: '+recorde()+' pts',LW/2,324,'bold 17px Arial',app.G.newBest?'#ffeb3b':'#cfd8dc','center');
txt(app.temporada?'Seu milho: 🌽 '+dadosTemporada(app.temporada.id).moeda:'Carteira: 💰 '+SV.wallet,LW/2,356,'bold 15px Arial','#ffe082','center');
btn('again','JOGAR DE NOVO',LW/2,430,250,60,'#2ecc71','#1e8449',24);
btn('menu','TELA INICIAL',LW/2,500,200,46,'#3d7bd9','#27529a',18);
}
function drawShop(){
rect(0,0,LW,LH,'rgba(8,10,24,0.9)');
outlined('LOJA',LW/2,36,'bold 34px Arial','#ffd54f','#5a1a00',6);
txt('💰 '+SV.wallet,LW/2,72,'bold 20px Arial','#ffe082','center');
var t,i;
for(t=0;t<3;t++){var on=t===app.shopTab;btn('tab'+t,TABN[t],62+t*118,118,112,34,on?'#3d7bd9':'#37474f',on?'#27529a':'#263238',12);}
var list=SHOP[app.shopTab],k=KEYS[app.shopTab];
for(i=0;i<list.length;i++){
var cx=96+(i%2)*168,cy=222+Math.floor(i/2)*128,it=list[i],own=SV.own[k].indexOf(i)>=0,eq=SV.eq[k]===i;
HITS.push({id:'item'+i,x:cx-78,y:cy-60,w:156,h:118});
fillRR(cx-78,cy-60,156,118,14,eq?'rgba(46,204,113,0.3)':'rgba(255,255,255,0.1)');
ctx.strokeStyle=eq?'#2ecc71':'rgba(255,255,255,0.25)';ctx.lineWidth=2;rrect(cx-78,cy-60,156,118,14);ctx.stroke();
txt(it.n,cx,cy-46,'bold 13px Arial','#ffffff','center');
ctx.save();ctx.translate(cx,cy+22);
if(app.shopTab===0){ctx.scale(0.62,0.62);runner(SV.eq.sh,i,0,false);}
else if(app.shopTab===1){ctx.scale(0.62,0.62);runner(i,SV.eq.ch,0,false);}
else{ctx.scale(0.4,0.4);chaserSprite(i,false);}
ctx.restore();
if(own)txt(eq?'EM USO':'USAR',cx,cy+46,'bold 14px Arial',eq?'#69f0ae':'#ffffff','center');
else txt('💰 '+it.p,cx,cy+46,'bold 14px Arial',SV.wallet>=it.p?'#ffe082':'#ff8a80','center');
}
if(app.shopMsgT>0)txt(app.shopMsg,LW/2,556,'bold 15px Arial','#ff8a80','center');
btn('back','VOLTAR',LW/2,604,200,44,'#546e7a','#37474f',18);
}
function drawMissions(){
rect(0,0,LW,LH,'rgba(8,10,24,0.9)');
outlined('MISSÕES',LW/2,34,'bold 32px Arial','#ffd54f','#5a1a00',6);
var i;
for(i=0;i<SV.ms.length;i++){
var m=SV.ms[i],y=62+i*66;
fillRR(16,y,328,58,12,'rgba(255,255,255,0.1)');
txt(mtext(m),28,y+17,'bold 14px Arial','#ffffff','left');
txt('+'+m.rew+' 💰',334,y+17,'bold 13px Arial','#ffe082','right');
fillRR(28,y+34,230,12,6,'rgba(0,0,0,0.5)');
fillRR(28,y+34,Math.max(6,230*clamp(m.prog/m.goal,0,1)),12,6,'#2ecc71');
txt(Math.min(m.prog,m.goal)+' / '+m.goal,334,y+40,'bold 12px Arial','#cfd8dc','right');
}
var n=0;for(i=0;i<ACH.length;i++)if(SV.ach[i])n++;
txt('CONQUISTAS  '+n+' / '+ACH.length,LW/2,282,'bold 16px Arial','#ffd54f','center');
for(i=0;i<ACH.length;i++){
var x=16+(i%2)*168,yy=300+Math.floor(i/2)*52,done=!!SV.ach[i];
fillRR(x,yy,160,46,10,done?'rgba(255,193,7,0.28)':'rgba(255,255,255,0.07)');
txt((done?'🏅 ':'🔒 ')+ACH[i][0],x+8,yy+15,'bold 12px Arial',done?'#ffe082':'#cfd8dc','left');
txt(ACH[i][1],x+8,yy+34,'10px Arial','#b0bec5','left');
}
txt('🏆 Recorde ('+MODEP[SV.mode].n+'): '+SV.best[SV.mode]+' pts',LW/2,573,'bold 14px Arial','#ffffff','center');
btn('back','VOLTAR',LW/2,612,200,40,'#546e7a','#37474f',18);
}
/* ===== corrida lisa: base para o novo design ===== */
/* ===== corrida lisa: 4 temas de cores que se revezam ===== */
var TEMAS_COR=[
['#4c0000','#780401','#a50802','#d10b03'],
['#000043','#110968','#21128c','#321bb1'],
['#67b555','#58a748','#4a993b','#3b8b2d'],
['#977d00','#b09410','#caaa21','#e3c131']
];
var METROS_POR_TEMA=150,METROS_DE_TRANSICAO=25;
function misturar(a,b,p){
var r='#';
for(var i=1;i<7;i+=2){
var x=parseInt(a.substr(i,2),16),y=parseInt(b.substr(i,2),16);
r+=('0'+Math.round(x+(y-x)*p).toString(16)).slice(-2);
}
return r;
}
function coresAtuais(){
var d=app.G.dist,n=Math.floor(d/METROS_POR_TEMA);
var falta=(n+1)*METROS_POR_TEMA-d;
var p=falta<METROS_DE_TRANSICAO?1-falta/METROS_DE_TRANSICAO:0;
var a=TEMAS_COR[n%4],b=TEMAS_COR[(n+1)%4];
return a.map(function(c,i){return misturar(c,b[i],p);});
}
function drawLiso(){
var c=coresAtuais(),i,z;
var ceu=ctx.createLinearGradient(0,0,0,HORIZON);
ceu.addColorStop(0,c[0]);ceu.addColorStop(1,c[3]);
rect(-20,-20,LW+40,HORIZON+20,ceu);
rect(-20,HORIZON,LW+40,LH-HORIZON+20,c[2]);
var z0=ZNEAR,z1=ZFAR;
function faixa(a,b,za,zb,cor){poly([projX(a,za),projY(za),projX(b,za),projY(za),projX(b,zb),projY(zb),projX(a,zb),projY(zb)],cor);}
var fase=app.G.scroll%1.6;
/* listras no chão, para dar sensação de velocidade */
for(i=0;i<30;i++){
z=i*1.6-fase;
var za=Math.max(z0,z),zb=Math.min(z1,z+0.8);
if(zb>za)rect(-20,projY(zb),LW+40,projY(za)-projY(zb),c[1]);
}
faixa(-1.62,1.62,z0,z1,c[3]);
faixa(-1.5,1.5,z0,z1,c[0]);
for(i=0;i<30;i++){
z=i*1.6-fase;
var ia=Math.max(z0,z),ib=Math.min(z1,z+0.7);
if(ib>ia){faixa(-0.52,-0.48,ia,ib,c[3]);faixa(0.48,0.52,ia,ib,c[3]);}
}
}
fillRR(8,8,LW-16,34,10,'rgba(0,0,0,0.45)');
txt(Math.floor(app.G.dist)+' m',LW/2,26,'bold 18px Arial','#ffffff','center');
circle(LW-30,LH-30,20,'rgba(0,0,0,0.45)');rect(LW-37,LH-39,5,18,'#ffffff');rect(LW-28,LH-39,5,18,'#ffffff');
HITS.push({id:'pause',x:LW-56,y:LH-56,w:52,h:52});
}
function draw(){
ctx.setTransform(canvas.width/LW,0,0,canvas.height/LH,0,0);
ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
HITS.length=0;palStr();
if(app.state==='play'||app.state==='pause'){
drawLiso();drawPlayer();drawParticles();drawHUDLiso();
if(app.state==='pause')drawPause();
drawBanner(120);
return;
}
ctx.save();
if(app.G.shake>0)ctx.translate((Math.random()-0.5)*app.G.shake*22,(Math.random()-0.5)*app.G.shake*22);
drawSky();drawGround();
if(app.temporada)app.temporada.decorar(ctx);
else if(app.state==='events'||app.state==='event'||app.state==='evshop')temporadaPorId(app.eventoId).decorar(ctx);
drawWorld();drawParticles();drawWeather();
ctx.restore();
if(app.state==='play')drawHUD();
else if(app.state==='pause'){drawHUD();drawPause();}
else if(app.state==='menu')drawMenu();
else if(app.state==='shop')drawShop();
else if(app.state==='missions')drawMissions();
else if(app.state==='config')drawConfig();
else if(app.state==='events')drawEvents();
else if(app.state==='event')drawEvent();
else if(app.state==='evshop')drawEvShop();
else drawOver();
drawBanner(app.state==='over'?566:120);
}
export {canvas, HITS, draw};
