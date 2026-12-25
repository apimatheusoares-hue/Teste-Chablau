import {pick, irand} from './util.js';
import {app} from './estado.js';
import {SV, save, dadosTemporada} from './salvamento.js';
import {banner} from './efeitos.js';
import {sfx} from './audio.js';

var MT={
coins:['Pegue %n moedas',[40,80,150],[50,90,150]],dist:['Corra %n metros',[500,1000,2000],[60,110,200]],
jumps:['Pule %n vezes',[25,60,120],[50,90,160]],slides:['Escorregue %n vezes',[10,25,50],[60,100,170]],
pow:['Pegue %n power-ups',[5,12,25],[60,110,180]],energ:['Pegue %n energéticos',[3,8,15],[60,110,180]]};
var MKEYS=Object.keys(MT);
function newMission(){
var used=SV.ms.map(function(m){return m.t;}),opts=MKEYS.filter(function(k){return used.indexOf(k)<0;});
var t=pick(opts.length?opts:MKEYS),i=irand(3);
return {t:t,goal:MT[t][1][i],rew:MT[t][2][i],prog:0};
}
function ensureMissions(){
SV.ms=SV.ms.filter(function(m){return m&&MT[m.t]&&m.goal>0&&typeof m.prog==='number';}).slice(0,3);
while(SV.ms.length<3)SV.ms.push(newMission());
}
ensureMissions();
function mtext(m){return MT[m.t][0].replace('%n',m.goal);}
function prog(t,n){
for(var i=0;i<SV.ms.length;i++){
var m=SV.ms[i];
if(m.t!==t)continue;
m.prog+=n;
if(m.prog>=m.goal){
SV.wallet+=m.rew;SV.st.msDone++;
banner('✅ Missão: '+mtext(m)+'  +'+m.rew+' 💰',3);sfx('mission');
SV.ms.splice(i,1);SV.ms.push(newMission());save();
break;
}
}
}
/* moedas ganhas na corrida (recompensas de missão e conquista vão só para a carteira) */
function ganharMoedas(n){
var t=app.temporada;
if(t){n*=t.multiplicador;app.G.coins+=n;dadosTemporada(t.id).moeda+=n;return;}
app.G.coins+=n;SV.wallet+=n;SV.st.coins+=n;prog('coins',n);}
var ACH=[
['Primeira corrida','Termine 1 corrida',function(){return SV.st.runs>=1;}],
['Maratonista','Corra 1000 m numa corrida',function(){return SV.st.maxDist>=1000;}],
['Lenda da estrada','Corra 3000 m numa corrida',function(){return SV.st.maxDist>=3000;}],
['Colecionador','Pegue 200 moedas',function(){return SV.st.coins>=200;}],
['Rico','Pegue 1000 moedas',function(){return SV.st.coins>=1000;}],
['Pulador','Pule 100 vezes',function(){return SV.st.jumps>=100;}],
['Escorregadio','Escorregue 50 vezes',function(){return SV.st.slides>=50;}],
['Turbinado','Pegue 30 power-ups',function(){return SV.st.pow>=30;}],
['Fashion','Compre 3 itens na loja',function(){return SV.st.bought>=3;}],
['Cumpridor','Complete 5 missões',function(){return SV.st.msDone>=5;}]];
function checkAch(){
ACH.forEach(function(a,i){
if(!SV.ach[i]&&a[2]()){SV.ach[i]=1;SV.wallet+=30;banner('🏅 Conquista: '+a[0]+'  +30 💰',3);sfx('mission');save();}
});
}
export {ganharMoedas, mtext, prog, ACH, checkAch};
