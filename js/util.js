function rand(a,b){return a+Math.random()*(b-a);}
function irand(n){return Math.floor(Math.random()*n);}
function pick(a){return a[irand(a.length)];}
function clamp(v,a,b){return v<a?a:(v>b?b:v);}
function hex(c){return [parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];}
function rgba(r,g,b,a){return 'rgba('+r+','+g+','+b+','+clamp(a,0,1).toFixed(3)+')';}
export {rand, irand, pick, clamp, hex, rgba};
