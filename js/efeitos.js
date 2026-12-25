import {BIOMES, LW, HORIZON, LH} from './dados.js';
import {hex, rand} from './util.js';
import {app} from './estado.js';

var PKEYS=['sky0','sky1','gA','gB','rA','rB','walk','h1','h2'];
var PCUR={};
var PC={};
BIOMES.forEach(function(b){b.rgb={};PKEYS.forEach(function(k){b.rgb[k]=hex(b.pal[k]);});});
function palSet(i){PKEYS.forEach(function(k){PCUR[k]=BIOMES[i].rgb[k].slice();});}
function palStep(dt,i){var r=Math.min(1,dt*1.3);PKEYS.forEach(function(k){for(var c=0;c<3;c++)PCUR[k][c]+=(BIOMES[i].rgb[k][c]-PCUR[k][c])*r;});}
function palStr(){PKEYS.forEach(function(k){var a=PCUR[k];PC[k]='rgb('+Math.round(a[0])+','+Math.round(a[1])+','+Math.round(a[2])+')';});}
palSet(0);
palStr();
var particles=[];
var lamps=[];
var buildings=[];
var hills1=[];
var hills2=[];
var stars=[];
var rain=[];
var snow=[];
var clouds=[{x:40,y:60,s:1},{x:200,y:95,s:0.7},{x:300,y:45,s:0.9},{x:120,y:132,s:0.6}];
(function(){
var x=-5,i;
while(x<LW){var w=rand(14,26);buildings.push({x:x,w:w,h:rand(16,48)});x+=w+rand(0,4);}
for(i=0;i<=12;i++){hills1.push(HORIZON-16-Math.abs(Math.sin(i*1.1))*16);hills2.push(HORIZON-8-Math.abs(Math.sin(i*2.3+1))*9);}
for(i=0;i<28;i++)stars.push({x:rand(0,LW),y:rand(0,HORIZON-30),p:rand(0,6)});
for(i=0;i<70;i++)rain.push({x:rand(0,LW),y:rand(0,LH),l:rand(10,20),s:rand(600,900)});
for(i=0;i<70;i++)snow.push({x:rand(0,LW),y:rand(0,LH),s:rand(35,70),p:rand(0,6)});
})();
function banner(msg,dur){
if(!app.G)return;
dur=dur||2.8;
if(app.G.bannerT>0)app.G.bq.push([msg,dur]);
else{app.G.banner=msg;app.G.bannerT=dur;app.G.bannerD=dur;}
}
/* ===== partículas ===== */
function burst(x,y,n,c,sp){
for(var i=0;i<n&&particles.length<150;i++){
var a=rand(0,Math.PI*2),s=rand(sp*0.4,sp);
particles.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,life:0.5,max:0.5,size:rand(2,4),color:c,g:400,smoke:false});
}
}
function smoke(x,y){
if(particles.length>=150)return;
particles.push({x:x,y:y,vx:rand(-12,12),vy:rand(-30,-10),life:0.7,max:0.7,size:rand(4,7),color:'',g:0,smoke:true});
}
export {PC, palSet, palStep, palStr, particles, lamps, buildings, hills1, hills2, stars, rain, snow, clouds, banner, burst, smoke};
