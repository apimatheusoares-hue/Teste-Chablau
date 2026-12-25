var LW=360;
var LH=640;
var HORIZON=190;
var PLAYER_Y=470;
var PO=PLAYER_Y-HORIZON;
var CX=180;
var LANE_W=62;
var ZFAR=14;
var ZNEAR=0.45;
/* ===== dados do jogo ===== */
var MODES=['facil','normal','dificil','noite'];
var MODEP={
facil:{n:'Fácil',s0:2.8,smax:6.2,acc:0.04,hit:0.18,gap:1.0,ev:1.3},
normal:{n:'Normal',s0:3.2,smax:7.6,acc:0.055,hit:0.22,gap:0,ev:1},
dificil:{n:'Difícil',s0:3.8,smax:8.6,acc:0.07,hit:0.27,gap:-0.7,ev:0.75},
noite:{n:'Noite eterna',s0:3.2,smax:7.6,acc:0.055,hit:0.22,gap:0,ev:1,night:true}
};
var HOUSE_COLORS=['#ffe0b2','#c5e1a5','#b3e5fc','#f8bbd0','#fff59d','#d7ccc8'];
var SIGN_COLORS=['#e53935','#1e88e5','#43a047','#8e24aa','#fb8c00'];
var SIGN_TEXTS=['BAR DO ZÉ','PASTEL','CHABLAU','PIZZA','FIADO NÃO','LANCHES'];
var CAR_COLORS=['#e53935','#1e88e5','#fdd835','#8e24aa','#43a047','#fb8c00','#eceff1'];
var LOW_KINDS=['caixote','cone','barril','poca','buraco'];
var OBS={caixote:[0.42,'low'],cone:[0.42,'low'],barril:[0.42,'low'],poca:[0.42,'low'],buraco:[0.42,'low'],barreira:[0.92,'low'],
carro:[0.42,'tall'],van:[0.92,'tall'],onibus:[0.92,'tall'],cachorro:[0.4,'low'],bastao:[0.4,'low'],passarela:[1.6,'high'],faixa:[0.92,'high']};
var SCEN_MIN={tree:2.1,pine:2.1,bush:1.95,house:2.75,poste:1.95,placa:2.5,barraca:2.55,palm:2.0,umbrella:2.3,rock:1.95,cactus:2.0,dead:2.1,snowman:2.1,snowpine:2.1};
/* características de cada bioma e a ordem em que aparecem na corrida */
var BIOMES=[
{id:'cidade',neve:false,predios:true,montanhas:false,chuva:true,n:'Cidade',em:'🏙️',sc:['tree','tree','pine','bush','house','poste','poste','placa','barraca'],pal:{sky0:'#4aa8ff',sky1:'#cdeeff',gA:'#5cb85c',gB:'#54ad54',rA:'#4b4b55',rB:'#44444d',walk:'#d6d0c4',h1:'#78b88a',h2:'#5fa374'}},
{id:'praia',neve:false,predios:false,montanhas:false,chuva:true,n:'Praia',em:'🏖️',sc:['palm','palm','palm','umbrella','bush','barraca','poste','placa','rock'],pal:{sky0:'#29b6f6',sky1:'#e1f5fe',gA:'#f2d9a0',gB:'#ecd08f',rA:'#5a5560',rB:'#524d58',walk:'#f5e6c4',h1:'#4fc3d9',h2:'#29a8c4'}},
{id:'terra',neve:false,predios:false,montanhas:false,chuva:true,n:'Estrada de terra',em:'🌵',sc:['dead','dead','cactus','cactus','rock','rock','poste','placa','bush'],pal:{sky0:'#f0a24c',sky1:'#ffe2b0',gA:'#c9a063',gB:'#be9558',rA:'#9c7a54',rB:'#92704c',walk:'#b8905f',h1:'#b5835a',h2:'#9c6b45'}},
{id:'neve',neve:true,predios:false,montanhas:true,chuva:false,n:'Montanha nevada',em:'❄️',sc:['snowpine','snowpine','snowpine','snowman','rock','poste','placa'],pal:{sky0:'#90a4ae',sky1:'#eceff1',gA:'#f5f9ff',gB:'#e6eef8',rA:'#5f666f',rB:'#585f68',walk:'#cfd8e0',h1:'#cfd8dc',h2:'#b0bec5'}}
];
var SEQUENCIA_BIOMAS=['cidade','praia','terra','neve'],METROS_POR_BIOMA=450;
function indiceBioma(dist){
var id=SEQUENCIA_BIOMAS[Math.floor(dist/METROS_POR_BIOMA)%SEQUENCIA_BIOMAS.length];
for(var i=0;i<BIOMES.length;i++)if(BIOMES[i].id===id)return i;
return 0;
}
var CHARS=[
{n:'Garoto',hair:'#2b1b10',skin:'#f1c27d',st:0,p:0},{n:'Garota',hair:'#6d3b1a',skin:'#e0ac69',st:1,p:80},
{n:'Loiro',hair:'#e6c24a',skin:'#ffdbac',st:0,p:120},{n:'Moreno',hair:'#111111',skin:'#8d5524',st:0,p:150},
{n:'Ruiva',hair:'#c0392b',skin:'#ffdbac',st:1,p:200},{n:'Robô',hair:'#90a4ae',skin:'#cfd8dc',st:2,p:350}];
var SHIRTS=[
{n:'Azul 10',c:'#2d7dff',num:'10',p:0},{n:'Vermelha 7',c:'#e53935',num:'7',p:80},{n:'Verde 9',c:'#43a047',num:'9',p:120},
{n:'Roxa 11',c:'#8e24aa',num:'11',p:160},{n:'Preta 1',c:'#2b2b2b',num:'1',p:220},{n:'Dourada 99',c:'#f9a825',num:'99',p:400}];
var BIKES=[
{n:'XJ Azul',c:'#1f4fb5',jk:'#d9531e',hm:'#c62828',p:0},{n:'XJ Vermelha',c:'#c62828',jk:'#37474f',hm:'#fafafa',p:100},
{n:'XJ Preta',c:'#212121',jk:'#5e35b1',hm:'#424242',p:160},{n:'XJ Verde',c:'#2e7d32',jk:'#fdd835',hm:'#2e7d32',p:220},
{n:'XJ Rosa',c:'#d81b60',jk:'#00acc1',hm:'#f8bbd0',p:300},{n:'XJ Ouro',c:'#f9a825',jk:'#212121',hm:'#f9a825',p:500}];
var SHOP=[CHARS,SHIRTS,BIKES];
var KEYS=['ch','sh','bk'];
var TABN=['PERSONAGEM','CAMISA','MOTO'];
var POWS=['ima','escudo','turbo','pulo2'];
var PMAX={ima:9,escudo:15,turbo:5,pulo2:15};
var PNAME={ima:'🧲 Ímã de moedas!',escudo:'🛡️ Escudo!',turbo:'🚀 Turbo! Nada te para',pulo2:'🦘 Pulo duplo!'};
export {indiceBioma, LW, LH, HORIZON, PLAYER_Y, PO, CX, LANE_W, ZFAR, ZNEAR, MODES, MODEP, HOUSE_COLORS, SIGN_COLORS, SIGN_TEXTS, CAR_COLORS, LOW_KINDS, OBS, SCEN_MIN, BIOMES, CHARS, SHIRTS, BIKES, SHOP, KEYS, TABN, POWS, PMAX, PNAME};
