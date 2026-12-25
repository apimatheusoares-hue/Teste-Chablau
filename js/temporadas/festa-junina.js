import {OBS, LW, HORIZON} from '../dados.js';
import {app} from '../estado.js';
import {burst} from '../efeitos.js';
import {sfx} from '../audio.js';
import {ganharMoedas} from '../progresso.js';

/* ===== Festa Junina: tudo desta temporada fica aqui ===== */
OBS.fogueira=[0.42,'low'];

function forma(ctx,cor,pontos){
ctx.fillStyle=cor;ctx.beginPath();ctx.moveTo(pontos[0],pontos[1]);
for(var i=2;i<pontos.length;i+=2)ctx.lineTo(pontos[i],pontos[i+1]);
ctx.closePath();ctx.fill();
}
function disco(ctx,x,y,r,cor){ctx.fillStyle=cor;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}

/* obstáculo: pule por cima, como um cone */
function fogueira(ctx,o){
var f=Math.sin(app.T*12+o.ph)*4;
disco(ctx,0,-18,30,'rgba(255,160,0,0.22)');
forma(ctx,'#e64a19',[-22,-8,-18,-30,-9,-24,0,-50-f,9,-26,18,-34,22,-8]);
forma(ctx,'#ff9800',[-15,-8,-9,-26,-3,-20,2,-40+f,9,-20,15,-8]);
forma(ctx,'#ffeb3b',[-8,-8,-1,-27-f,8,-8]);
forma(ctx,'#6d4c41',[-26,-10,-20,-16,26,-4,22,2]);
forma(ctx,'#8d5a3b',[26,-10,20,-16,-26,-4,-22,2]);
}

/* item: balão que vale 5 moedas */
function desenharBalao(ctx,p){
var y=-46+Math.sin(app.T*3+p.ph)*5;
disco(ctx,0,0,9,'rgba(0,0,0,0.18)');
forma(ctx,'#e53935',[0,y-24,18,y,0,y+18,-18,y]);
forma(ctx,'#ffeb3b',[0,y-24,6,y,0,y+18,-6,y]);
forma(ctx,'#1e88e5',[-18,y,18,y,0,y+6]);
forma(ctx,'#6d4c41',[-5,y+18,5,y+18,3,y+24,-3,y+24]);
}
function pegarBalao(x,y){ganharMoedas(5);burst(x,y,14,'#ffca28',160);sfx('coin');}

/* na festa, as moedas viram milho */
function desenharMilho(ctx,p){
var y=-28+Math.sin(app.T*4+p.ph)*3;
disco(ctx,0,0,7,'rgba(0,0,0,0.18)');
ctx.fillStyle='#ffca28';ctx.beginPath();ctx.ellipse(0,y-2,7,13,0,0,Math.PI*2);ctx.fill();
for(var i=-1;i<=1;i++)for(var j=-2;j<=2;j++)disco(ctx,i*4,y-2+j*4.4,1.3,'#f57f17');
forma(ctx,'#43a047',[-10,y-4,0,y+15,-2,y+2]);
forma(ctx,'#2e7d32',[10,y-4,0,y+15,2,y+2]);
}
function pegarMilho(x,y){ganharMoedas(1);burst(x,y,6,'#ffe082',110);sfx('coin');}

/* itens da loja da festa */
function camisaCaipira(ctx){
ctx.fillStyle='rgba(255,255,255,0.55)';
for(var x=-10;x<12;x+=8)ctx.fillRect(x,-57,2,32);
for(var y=-52;y<-28;y+=8)ctx.fillRect(-13,y,26,2);
ctx.fillStyle='#ffeb3b';ctx.fillRect(2,-44,8,8);
}
function chapeuPalha(ctx){
ctx.fillStyle='#e6c15a';ctx.beginPath();ctx.ellipse(0,-128,26,8,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle='#f2d272';ctx.beginPath();ctx.ellipse(0,-134,13,11,0,Math.PI,0);ctx.fill();
ctx.fillRect(-13,-135,26,7);ctx.fillStyle='#c62828';ctx.fillRect(-13,-133,26,4);
}
function enfeiteMoto(ctx){
for(var i=0;i<6;i++)forma(ctx,CORES[i%CORES.length],[-24+i*8,-24,-16+i*8,-24,-20+i*8,-14]);
}

/* bandeirinhas no céu */
var CORES=['#e53935','#ffeb3b','#43a047','#1e88e5','#ec407a'];
function decorar(ctx){
for(var fio=0;fio<2;fio++){
var topo=HORIZON-118+fio*34,n=14,passo=(LW+40)/n;
for(var i=0;i<n;i++){
var x=-20+i*passo,y=topo+Math.sin((i+0.5)/n*Math.PI)*20,v=Math.sin(app.T*3+i+fio)*1.5;
forma(ctx,CORES[(i+fio*2)%CORES.length],[x+3,y,x+passo-3,y,x+passo/2+v,y+17]);
}
}
}

export var festaJunina={
id:'junina',nome:'Festa Junina',moeda:'milho',icone:'🌽',inicio:601,fim:731,multiplicador:1, /* época: 1º de junho a 31 de julho */
aviso:'🎪 Arraiá do Chablau! Junte milho',
trocarObstaculo:function(kind){return (kind==='cone'||kind==='caixote'||kind==='barril')&&Math.random()<0.6?'fogueira':kind;},
obstaculos:{fogueira:fogueira},
item:'balao',chanceItem:0.22,
itens:{moeda:{desenhar:desenharMilho,pegar:pegarMilho},balao:{desenhar:desenharBalao,pegar:pegarBalao}},
decorar:decorar,
loja:[
{id:'camisa',tipo:'camisa',n:'Camisa caipira',p:60,cor:'#c62828',desenhar:camisaCaipira},
{id:'chapeu',tipo:'chapeu',n:'Chapéu de palha (gordão)',p:90,desenhar:chapeuPalha},
{id:'moto',tipo:'moto',n:'XJ enfeitada',p:150,cor:'#43a047',desenhar:enfeiteMoto}
]
};
