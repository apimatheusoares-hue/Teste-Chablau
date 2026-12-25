import {KEYS, SHOP, MODES, LW, LH} from './dados.js';
import {app} from './estado.js';
import {SV, save, dadosTemporada} from './salvamento.js';
import {temporadaPorId, entrarTemporada} from './temporadas/gerenciador.js';
import {sfx, vib, audioInit, reiniciarMusica} from './audio.js';
import {checkAch} from './progresso.js';
import {HITS, canvas} from './desenho.js';
import {startGame, toMenu, pause, jump, moveLeft, moveRight, slide} from './jogo.js';

function hitTest(lx,ly){
for(var i=HITS.length-1;i>=0;i--){var h=HITS[i];if(lx>=h.x&&lx<=h.x+h.w&&ly>=h.y&&ly<=h.y+h.h)return h.id;}
return '';
}
function itemAct(tab,i){
var k=KEYS[tab],it=SHOP[tab][i];
if(SV.own[k].indexOf(i)>=0||SV.wallet>=it.p){if(tab===1)tirarDeTemporada('camisa');if(tab===2)tirarDeTemporada('moto');}
if(SV.own[k].indexOf(i)>=0){SV.eq[k]=i;sfx('click');}
else if(SV.wallet>=it.p){SV.wallet-=it.p;SV.own[k].push(i);SV.eq[k]=i;SV.st.bought++;sfx('buy');vib(30);checkAch();}
else{app.shopMsg='Faltam '+(it.p-SV.wallet)+' moedas!';app.shopMsgT=1.6;sfx('no');}
save();
}
/* compra, usa ou tira um item da loja da temporada */
function itemEvento(i){
var t=temporadaPorId(app.eventoId),d=dadosTemporada(t.id),it=t.loja[i];
if(d.own.indexOf(it.id)>=0){d.eq[it.tipo]=d.eq[it.tipo]===it.id?'':it.id;sfx('click');}
else if(d.moeda>=it.p){d.moeda-=it.p;d.own.push(it.id);d.eq[it.tipo]=it.id;sfx('buy');vib(30);}
else{app.shopMsg='Faltam '+(it.p-d.moeda)+' de '+t.moeda+'!';app.shopMsgT=1.6;sfx('no');}
save();
}
/* escolher um item da loja normal tira o da temporada do mesmo lugar */
function tirarDeTemporada(tipo){for(var k in SV.temporadas)dadosTemporada(k).eq[tipo]='';}
function act(id){
if(id==='play'){entrarTemporada(null);startGame();return;}
if(id==='again'){startGame();return;}
if(id==='evplay'){entrarTemporada(temporadaPorId(app.eventoId));startGame();return;}
sfx('click');
if(id==='mode'){SV.mode=MODES[(MODES.indexOf(SV.mode)+1)%MODES.length];save();}
else if(id==='shop'){app.state='shop';}
else if(id==='missions'){app.state='missions';}
else if(id==='back'){app.state='menu';}
else if(id==='config'){app.state='config';}
else if(id==='events'){app.state='events';}
else if(id.indexOf('ev:')===0){app.eventoId=id.slice(3);app.state='event';}
else if(id==='evshop'){app.shopMsgT=0;app.state='evshop';}
else if(id==='evback'){app.state='event';}
else if(id.indexOf('evitem')===0){itemEvento(parseInt(id.slice(6),10));}
else if(id==='snd'){SV.sound=!SV.sound;save();if(SV.sound){audioInit();sfx('click');}}
else if(id==='vib'){SV.vib=!SV.vib;save();vib(40);}
else if(id==='resume'){app.state='play';reiniciarMusica();}
else if(id==='menu'){toMenu();}
else if(id.indexOf('tab')===0){app.shopTab=parseInt(id.slice(3),10);}
else if(id.indexOf('item')===0){itemAct(app.shopTab,parseInt(id.slice(4),10));}
}
function tap(lx,ly){
audioInit();
var id=hitTest(lx,ly);
if(app.state==='play'){if(id==='pause')pause();else jump();return;}
if(app.state==='over'&&app.overT<=0.7)return;
if(id)act(id);
}
function keyAct(){
audioInit();
if(app.state==='play')jump();
else if(app.state==='menu')act('play');
else if(app.state==='pause')act('resume');
else if(app.state==='over'&&app.overT>0.7)act('again');
else if(app.state==='shop'||app.state==='missions'||app.state==='config'||app.state==='events')act('back');
else if(app.state==='event')act('evplay');
else if(app.state==='evshop')act('evback');
}
var ts=null;
function pos(e){
var r=canvas.getBoundingClientRect(),p=(e.changedTouches&&e.changedTouches[0])||e;
return {cx:p.clientX,cy:p.clientY,lx:(p.clientX-r.left)/r.width*LW,ly:(p.clientY-r.top)/r.height*LH};
}
canvas.addEventListener('touchstart',function(e){
e.preventDefault();var p=pos(e);
ts={x:p.cx,y:p.cy,lx:p.lx,ly:p.ly,done:false,btn:app.state==='play'&&hitTest(p.lx,p.ly)==='pause'};
},{passive:false});
canvas.addEventListener('touchmove',function(e){
e.preventDefault();
if(!ts||ts.done||ts.btn||app.state!=='play')return;
var p=pos(e),dx=p.cx-ts.x,dy=p.cy-ts.y;
if(Math.abs(dx)>26&&Math.abs(dx)>Math.abs(dy)){if(dx<0)moveLeft();else moveRight();ts.done=true;}
else if(dy<-26&&Math.abs(dy)>Math.abs(dx)){jump();ts.done=true;}
else if(dy>26&&Math.abs(dy)>Math.abs(dx)){slide();ts.done=true;}
},{passive:false});
canvas.addEventListener('touchend',function(e){
e.preventDefault();
if(!ts)return;
var s=ts;ts=null;
if(s.done)return;
var p=pos(e),dx=p.cx-s.x,dy=p.cy-s.y;
if(Math.abs(dx)<26&&Math.abs(dy)<26)tap(s.lx,s.ly);
else if(app.state==='play'&&!s.btn){
if(Math.abs(dx)>Math.abs(dy)){if(dx<0)moveLeft();else moveRight();}
else if(dy<0)jump();else slide();
}
},{passive:false});
canvas.addEventListener('touchcancel',function(){ts=null;});
canvas.addEventListener('mousedown',function(e){var p=pos(e);tap(p.lx,p.ly);});
window.addEventListener('keydown',function(e){
var k=e.key;
if(k==='p'||k==='P'||k==='Escape'){if(app.state==='play')pause();else if(app.state==='pause')act('resume');return;}
if(k==='ArrowLeft'||k==='a'||k==='A')moveLeft();
else if(k==='ArrowRight'||k==='d'||k==='D')moveRight();
else if(k==='ArrowDown'||k==='s'||k==='S')slide();
else if(k==='ArrowUp'||k==='w'||k==='W'||k===' '||k==='Enter')keyAct();
});
document.addEventListener('visibilitychange',function(){if(document.hidden)pause();});
