import {MODES, KEYS, SHOP} from './dados.js';

/* ===== salvamento, missões e conquistas ===== */
var SAVE_KEY='chablau_save_v3';
function defSave(){return {best:{facil:0,normal:0,dificil:0,noite:0},wallet:0,own:{ch:[0],sh:[0],bk:[0]},eq:{ch:0,sh:0,bk:0},sound:true,vib:true,mode:'normal',
st:{coins:0,dist:0,jumps:0,slides:0,pow:0,energ:0,runs:0,events:0,maxDist:0,bought:0,msDone:0},ach:{},ms:[],temporadas:{}};}
function loadSave(){
var d=defSave(),o=null,r=null;
try{
r=localStorage.getItem(SAVE_KEY);
if(r)o=JSON.parse(r);
else{var old=parseInt(localStorage.getItem('chablau_best_v2')||'0',10);if(old>0)d.best.normal=old;}
}catch(e){o=null;}
/* save ilegível: guarda uma cópia antes que um novo save o substitua */
if(r&&(!o||typeof o!=='object')){try{localStorage.setItem(SAVE_KEY+'_backup',r);}catch(e){}}
if(o&&typeof o==='object'){
/* mantém campos que esta versão não conhece */
for(var c in o){if(!(c in d))d[c]=o[c];}
['best','own','eq','st','ach'].forEach(function(k){if(o[k]&&typeof o[k]==='object'){for(var j in o[k])d[k][j]=o[k][j];}});
if(typeof o.wallet==='number'&&o.wallet>=0)d.wallet=o.wallet;
if(typeof o.sound==='boolean')d.sound=o.sound;
if(typeof o.vib==='boolean')d.vib=o.vib;
if(MODES.indexOf(o.mode)>=0)d.mode=o.mode;
if(Array.isArray(o.ms))d.ms=o.ms;
if(o.temporadas&&typeof o.temporadas==='object')d.temporadas=o.temporadas;
}
KEYS.forEach(function(k,i){
if(!Array.isArray(d.own[k])||d.own[k].indexOf(0)<0)d.own[k]=[0];
d.own[k]=d.own[k].filter(function(x){return typeof x==='number'&&x>=0&&x<SHOP[i].length;});
if(d.own[k].indexOf(d.eq[k])<0)d.eq[k]=0;
});
MODES.forEach(function(m){if(typeof d.best[m]!=='number')d.best[m]=0;});
return d;
}
var SV=loadSave();
/* progresso de cada temporada: moeda própria, recorde e itens */
function dadosTemporada(id){
var t=SV.temporadas[id]||(SV.temporadas[id]={});
if(typeof t.moeda!=='number'||!(t.moeda>=0))t.moeda=0;
if(typeof t.best!=='number')t.best=0;
if(!Array.isArray(t.own))t.own=[];
if(!t.eq||typeof t.eq!=='object')t.eq={};
return t;
}
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(SV));}catch(e){}}
export {SV, save, dadosTemporada};
