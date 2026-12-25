import {app} from './estado.js';
import {SV} from './salvamento.js';

/* ===== áudio (sons gerados pelo próprio jogo) ===== */
var AC=null;
var master=null;
var eng=null;
var engG=null;
var noiseBuf=null;
var musNext=0;
var musStep=0;
function audioInit(){
if(AC){if(AC.state==='suspended'&&AC.resume)AC.resume();return;}
var C=window.AudioContext||window.webkitAudioContext;
if(!C)return;
try{
AC=new C();master=AC.createGain();master.gain.value=0.55;master.connect(AC.destination);
var n=AC.sampleRate,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);
for(var i=0;i<n;i++)d[i]=Math.random()*2-1;
noiseBuf=b;
eng=AC.createOscillator();engG=AC.createGain();eng.type='sawtooth';eng.frequency.value=70;engG.gain.value=0;
eng.connect(engG);engG.connect(master);eng.start();
}catch(e){AC=null;}
}
function tone(f,t,dur,type,vol,f2){
if(!AC||!SV.sound)return;
var o=AC.createOscillator(),g=AC.createGain();
o.type=type;o.frequency.setValueAtTime(f,t);
if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+0.02);
}
function noise(t,dur,vol,fc){
if(!AC||!SV.sound||!noiseBuf)return;
var s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
s.buffer=noiseBuf;f.type='lowpass';f.frequency.value=fc;
g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+dur+0.02);
}
function arp(list,t,step,type,vol){list.forEach(function(f,i){tone(f,t+i*step,step*1.8,type,vol);});}
function sfx(n){
if(!AC||!SV.sound)return;
var t=AC.currentTime;
switch(n){
case 'coin':tone(988,t,0.08,'square',0.1);tone(1319,t+0.07,0.14,'square',0.1);break;
case 'jump':tone(300,t,0.18,'square',0.09,700);break;
case 'jump2':tone(500,t,0.15,'square',0.09,1000);break;
case 'slide':noise(t,0.3,0.18,1400);break;
case 'hit':noise(t,0.3,0.45,700);tone(130,t,0.25,'sawtooth',0.3,40);break;
case 'power':arp([523,659,784,1047],t,0.06,'triangle',0.14);break;
case 'shield':noise(t,0.25,0.3,3000);tone(900,t,0.3,'triangle',0.15,200);break;
case 'event':tone(660,t,0.12,'square',0.09);tone(880,t+0.14,0.18,'square',0.09);break;
case 'bat':noise(t,0.45,0.25,2500);tone(700,t,0.4,'sawtooth',0.08,150);break;
case 'over':arp([440,370,311,247],t,0.16,'sawtooth',0.14);break;
case 'click':tone(700,t,0.05,'square',0.07);break;
case 'buy':arp([659,784,988,1319],t,0.07,'square',0.1);break;
case 'mission':arp([523,659,784,659,1047],t,0.08,'triangle',0.15);break;
case 'no':tone(200,t,0.18,'square',0.1,120);break;
}
}
function vib(p){if(SV.vib&&navigator&&navigator.vibrate){try{navigator.vibrate(p);}catch(e){}}}
var BASS=[55,0,55,0,82.4,0,73.4,0,55,0,55,0,98,0,82.4,0];
var LEAD=[440,0,523,0,659,0,523,0,587,0,523,0,440,0,392,0];
function reiniciarMusica(){musNext=0;}
function musicTick(){
if(!AC||!SV.sound||app.state!=='play')return;
var now=AC.currentTime;
if(musNext===0||musNext<now-0.3)musNext=now+0.05;
var sd=Math.max(0.085,0.128-(app.G.speed-3)*0.006);
while(musNext<now+0.2){
var s=musStep%16;
if(BASS[s])tone(BASS[s],musNext,sd*1.6,'square',0.04);
if(LEAD[s])tone(LEAD[s],musNext,sd*1.8,'triangle',0.06);
if(s%2===0)noise(musNext,0.04,0.02,6000);
musNext+=sd;musStep++;
}
}
function engineUpdate(){
if(!AC||!engG)return;
var on=SV.sound&&app.state==='play';
engG.gain.value=on?0.012+0.05*app.G.chaseVis:0;
eng.frequency.value=55+app.G.chaseVis*55+app.G.speed*3;
}
export {audioInit, sfx, vib, reiniciarMusica, musicTick, engineUpdate};
