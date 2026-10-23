// A deliberately restricted expression language: no eval, assignments or property access.
const funcs = {sqrt:Math.sqrt,abs:Math.abs,exp:Math.exp,ln:Math.log,log:Math.log,sin:Math.sin,cos:Math.cos};
export function parse(source) {
  if(source.length>400) throw Error('La formula è troppo lunga.');
  let s=source.replaceAll('−','-').replaceAll('×','*').replaceAll('·','*').replaceAll('÷','/').replaceAll('π','pi').replaceAll('√','sqrt').replaceAll('²','^2').replaceAll('³','^3').replaceAll(',','.').toLowerCase();
  let bars=0; s=s.replace(/\|/g,()=>bars++%2===0?'abs(':')');
  if(bars%2) throw Error('Chiudi il valore assoluto con |.');
  const ts=[];let i=0;
  while(i<s.length){if(/\s/.test(s[i])){i++;continue;}const m=s.slice(i).match(/^(?:(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|[a-z]+|[+\-*/^()])/);if(!m)throw Error('Simbolo non riconosciuto: '+s[i]);ts.push(m[0]);i+=m[0].length;}
  let p=0,depth=0;
  function atom(){if(++depth>70)throw Error('Formula troppo annidata.');let t=ts[p++],n;if(t==='+'||t==='-')n={op:'u'+t,a:expr(25)};else if(t==='('){n=expr(0);if(ts[p++]!==')')throw Error('Manca una parentesi chiusa.');}else if(t==='x')n={op:'x'};else if(t==='pi'||t==='e')n={op:'n',v:t==='pi'?Math.PI:Math.E,constant:t};else if(Object.hasOwn(funcs,t)){if(ts[p++]!=='(')throw Error('Scrivi '+t+'(…).');n={op:t,a:expr(0)};if(ts[p++]!==')')throw Error('Manca una parentesi chiusa.');}else if(t&&/^\d|^\./.test(t))n={op:'n',v:Number(t)};else throw Error(t?'Usa x, numeri e le funzioni della tastiera.':'Completa la formula.');depth--;return n;}
  function expr(min){let a=atom();while(p<ts.length){let t=ts[p];if(t===')')break;let implicit=!['+','-','*','/','^'].includes(t),op=implicit?'*':t,bp=op==='^'?30:op==='*'||op==='/'?20:10;if(bp<min)break;if(!implicit)p++;let b=expr(bp+(op==='^'?0:1));a={op,a,b};}return a;}
  if(!ts.length)throw Error('Scrivi una funzione.');const ast=expr(0);if(p!==ts.length)throw Error('Controlla le parentesi.');
  return {ast,source:s,fn:x=>evaluate(ast,x),tex:tex(ast)};
}
export function evaluate(n,x){if(n.op==='x')return x;if(n.op==='n')return n.v;const a=evaluate(n.a,x);if(n.op==='u-')return -a;if(n.op==='u+')return a;if(Object.hasOwn(funcs,n.op))return funcs[n.op](a);const b=evaluate(n.b,x);switch(n.op){case '+':return a+b;case '-':return a-b;case '*':return a*b;case '/':return a/b;case '^':return Math.pow(a,b);}}
function tex(n){if(n.op==='x')return 'x';if(n.op==='n')return n.constant==='pi'?'\\pi':n.constant||String(n.v);const a=tex(n.a);if(n.op==='u-')return '-'+a;if(n.op==='u+')return a;if(n.op==='abs')return '\\left|'+a+'\\right|';if(n.op==='sqrt')return '\\sqrt{'+a+'}';if(n.op==='exp')return 'e^{'+a+'}';if(Object.hasOwn(funcs,n.op))return '\\'+(n.op==='log'?'ln':n.op)+'\\left('+a+'\\right)';const b=tex(n.b);if(n.op==='/')return '\\frac{'+a+'}{'+b+'}';if(n.op==='^')return '{\\left('+a+'\\right)}^{'+b+'}';return '\\left('+a+(n.op==='*'?'\\,':n.op)+b+'\\right)';}
export const presets=[
 {id:'square',title:'Il primo δ',expr:'x^2',a:1,L:1,mode:'finite',side:'both',target:'finite',epsilon:.7,view:[-.8,2.8,-.4,3.5],tag:'Continuità'},
 {id:'hole',title:'Un buco non conta',expr:'(x^2-1)/(x-1)',a:1,L:2,mode:'finite',side:'both',target:'finite',epsilon:.6,view:[-1.5,3.5,-.5,5],tag:'Punto escluso'},
 {id:'abs',title:'Anche con uno spigolo',expr:'abs(x)',a:0,L:0,mode:'finite',side:'both',target:'finite',epsilon:.7,view:[-3,3,-1,4],tag:'Valore assoluto'},
 {id:'tail',title:'Sempre più lontano',expr:'1/x',a:0,L:0,mode:'plus',side:'both',target:'finite',epsilon:.25,view:[-1,10,-.6,2],tag:'x → +∞'},
 {id:'exp',title:'Verso meno infinito',expr:'exp(x)',a:0,L:0,mode:'minus',side:'both',target:'finite',epsilon:.3,view:[-9,2,-.5,3],tag:'x → −∞'},
 {id:'pole',title:'Senza un tetto',expr:'1/x',a:0,L:0,mode:'finite',side:'right',target:'plus',epsilon:.5,M:3,view:[-2,3,-2,7],tag:'Limite infinito'},
 {id:'log',title:'La discesa del logaritmo',expr:'ln(x)',a:0,L:0,mode:'finite',side:'right',target:'minus',epsilon:.5,M:2,view:[-1,4,-5,2],tag:'x → 0⁺'},
 {id:'wrong',title:'E se L fosse sbagliato?',expr:'x^2',a:1,L:2,mode:'finite',side:'both',target:'finite',epsilon:.35,view:[-1,3,-.5,5],tag:'L errato',counter:true},
 {id:'jump',title:'Due lati, due risposte',expr:'abs(x)/x',a:0,L:1,mode:'finite',side:'both',target:'finite',epsilon:.5,view:[-3,3,-2.3,2.5],tag:'Salto',counter:true},
 {id:'osc',title:'Non smette di oscillare',expr:'sin(1/x)',a:0,L:0,mode:'finite',side:'both',target:'finite',epsilon:.5,view:[-1.5,1.5,-1.8,1.8],tag:'Oscillazione',counter:true}
];
const close=(a,b)=>a===b;
function signature(s){return s.replace(/\s/g,'');}
// These certificates are analytic, and are only used when their hypotheses match.
export function certificate(c){const {fn,source}=c.parsed;const s=signature(source),e=c.epsilon,L=c.L,a=c.a;let actual,rad;
 if(c.target==='finite'){
  if(c.mode==='finite'){
   if(s==='x^2'){actual=a*a;rad=m=>Math.min(1,m/(2*Math.abs(a)+1));}
   if(s==='abs(x)'){actual=Math.abs(a);rad=m=>m;}
   if(s==='(x^2-1)/(x-1)'&&close(a,1)){actual=2;rad=m=>m;}
   if(s==='abs(x)/x'&&close(a,0)){
    const values=c.side==='right'?[1]:c.side==='left'?[-1]:[-1,1];
    if(values.some(v=>Math.abs(v-L)>=e))return {kind:'impossible',reason:'Un lato resta fuori dalla fascia.',proof:'\\forall\\delta>0\\;\\exists x:\\;0<|x-x_0|<\\delta,\\quad |f(x)-L|\\geq\\varepsilon'};
    return {kind:'certified',delta:1,proof:'|f(x)-L|<\\varepsilon\\quad(0<|x|<\\delta)'};
   }
   if(s==='sin(1/x)'&&close(a,0)&&e<=1+Math.abs(L))return {kind:'impossible',reason:'Le oscillazioni escono da ogni intorno.',proof:'x_n=\\frac{1}{2\\pi n\\pm\\pi/2}\\to0,\\qquad f(x_n)=\\pm1'};
  }else{
   if(s==='1/x'){actual=0;rad=m=>1/m;}
   if((s==='exp(x)'||s==='e^x')&&c.mode==='minus'){actual=0;rad=m=>Math.max(0,-Math.log(m));}
  }
  if(actual!==undefined){const gap=Math.abs(actual-L),margin=e-gap;if(gap>e)return {kind:'impossible',actual,reason:'La fascia non contiene il vero limite.',proof:'\\left|'+fmt(actual)+'-L\\right|>\\varepsilon'};if(margin>0)return {kind:'certified',delta:rad(margin)*(c.mode==='finite'?.98:1.02),actual,proof:c.mode==='finite'?'0<|x-x_0|<\\delta\\;\\Longrightarrow\\;|f(x)-L|<\\varepsilon':(c.mode==='plus'?'x>A':'x<-A')+'\\;\\Longrightarrow\\;|f(x)-L|<\\varepsilon'};}
 }else{
  const M=c.M;
  if(s==='1/x'&&c.mode==='finite'&&close(a,0)&&((c.side==='right'&&c.target==='plus')||(c.side==='left'&&c.target==='minus')))return {kind:'certified',delta:.98/M,proof:c.target==='plus'?'0<x<\\delta\\;\\Longrightarrow\\;f(x)>M':'-\\delta<x<0\\;\\Longrightarrow\\;f(x)<-M'};
  if((s==='ln(x)'||s==='log(x)')&&c.mode==='finite'&&close(a,0)&&c.target==='minus'&&c.side!=='left')return {kind:'certified',delta:Math.exp(-M)*.98,proof:'0<x<\\delta\\;\\Longrightarrow\\;\\ln x<-M'};
 }
 return null;
}
export const fmt=n=>Number.isFinite(n)?(Math.abs(n)<.0001&&n!==0?n.toExponential(2):Number(n.toPrecision(4)).toString()):'—';
export function inside(c,y){return Number.isFinite(y)&&(c.target==='finite'?Math.abs(y-c.L)<c.epsilon:c.target==='plus'?y>c.M:y<-c.M);}
export function sample(c,d){let valid=0,witness=null;const points=[];if(c.mode==='finite'){for(let i=0;i<420;i++){let r=i<220?(i+1)/221:Math.pow(10,-1-(i-220)/24);for(const sign of c.side==='left'?[-1]:c.side==='right'?[1]:[-1,1])points.push(c.a+sign*d*r);}}else {for(let i=0;i<550;i++){const t=d+Math.max(1,d)*((i/549)**2*100);points.push(c.mode==='plus'?t:-t);}}for(const x of points){if(x===c.a&&c.mode==='finite')continue;const y=c.parsed.fn(x);if(!Number.isFinite(y))continue;valid++;if(!inside(c,y)&&!witness)witness={x,y};}return {valid,witness,ok:valid>5&&!witness};}
export function solve(c){const cert=certificate(c);if(cert)return cert;let d=c.mode==='finite'?2:.1;for(let i=0;i<40;i++){const r=sample(c,d);if(r.ok)return {kind:'numerical',delta:d};d=c.mode==='finite'?d*.6:d*1.65;}return {kind:'unresolved',reason:'Nessun intorno trovato nella ricerca numerica.'};}
export function witness(c,d){if(signature(c.parsed.source)==='sin(1/x)'&&c.mode==='finite'&&close(c.a,0)){const n=Math.ceil(1/(2*Math.PI*d))+2;for(const sign of c.side==='left'?[-1]:c.side==='right'?[1]:[-1,1])for(const phase of [Math.PI/2,3*Math.PI/2]){const x=sign/(2*Math.PI*n+phase),y=c.parsed.fn(x);if(!inside(c,y))return {x,y};}}return sample(c,d).witness;}
