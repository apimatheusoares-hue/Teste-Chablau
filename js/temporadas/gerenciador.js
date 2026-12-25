import {festaJunina} from './festa-junina.js';
import {app} from '../estado.js';
import {dadosTemporada} from '../salvamento.js';

/* lista das temporadas: para criar outra, importe o arquivo e acrescente aqui */
var TEMPORADAS=[festaJunina];
function temporadaPorId(id){for(var i=0;i<TEMPORADAS.length;i++)if(TEMPORADAS[i].id===id)return TEMPORADAS[i];return null;}
/* item de temporada em uso (vale no jogo todo), por tipo: 'camisa', 'chapeu' ou 'moto' */
function emUso(tipo){
for(var i=0;i<TEMPORADAS.length;i++){
var t=TEMPORADAS[i],eq=dadosTemporada(t.id).eq;
for(var j=0;j<t.loja.length;j++){var it=t.loja[j];if(it.tipo===tipo&&eq[tipo]===it.id)return it;}
}
return null;
}
/* na época da festa, milho em dobro */
function emEpoca(t){var d=new Date(),h=(d.getMonth()+1)*100+d.getDate();return h>=t.inicio&&h<=t.fim;}
function entrarTemporada(t){app.temporada=t;if(t)t.multiplicador=emEpoca(t)?2:1;}
export {TEMPORADAS, temporadaPorId, emUso, entrarTemporada};
