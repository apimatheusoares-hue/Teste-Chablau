import {app} from './estado.js';
import {newGame, update} from './jogo.js';
import {draw} from './desenho.js';
import './entrada.js';

/* ===== laço principal ===== */
newGame();
var last=0;
function frame(t){
if(!last)last=t;
var dt=Math.min(0.05,Math.max(0,(t-last)/1000));
last=t;
if(app.state!=='pause')update(dt);
draw();
requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
