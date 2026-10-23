import test from 'node:test';
import assert from 'node:assert/strict';
import {parse,presets,solve,sample,witness,inside} from '../public/math.js';
test('parser: precedence, implicit multiplication, symbols, combinations',()=>{
 for(const [expr,x,y] of [['-x^2',3,-9],['2^3^2',0,512],['2x+3(x+1)',2,13],['√(x)+|x-4|',4,2],['exp(ln(x))',3,3],['1/(x^2+1)',2,.2],['x^-2',2,.25],['2e-3*x',5,.01]])assert.ok(Math.abs(parse(expr).fn(x)-y)<1e-10,expr);
});
test('rejects code, unknown names and incomplete expressions',()=>{for(const expr of ['constructor(1)','alert(1)','x.constructor','x=2','sqrt(','x+','|x','2**3',''])assert.throws(()=>parse(expr),expr);});
test('all analytic preset neighborhoods satisfy dense independent samples',()=>{for(const p of presets.filter(p=>!p.counter)){let c={...p,M:p.M||3,parsed:parse(p.expr)},r=solve(c);assert.equal(r.kind,'certified',p.id);for(let j=1;j<=10000;j++){let x;if(c.mode==='finite')x=c.a+(c.side==='left'?-1:c.side==='right'?1:j%2?1:-1)*r.delta*j/10001;else x=(c.mode==='plus'?1:-1)*(r.delta+j/100);assert.ok(inside(c,c.parsed.fn(x)),p.id+' at '+x);}}});
test('counterexamples provide violations within arbitrarily small trial neighborhoods',()=>{for(const p of presets.filter(p=>p.counter)){const c={...p,parsed:parse(p.expr)};assert.equal(solve(c).kind,'impossible',p.id);for(const d of [.5,.01,.00001]){const w=witness(c,d);assert.ok(w,p.id);assert.ok(Math.abs(w.x-c.a)<d);assert.ok(!inside(c,w.y));}}});
test('wrong L only fails after epsilon is small enough',()=>{const c={...presets[0],L:2,parsed:parse('x^2')};assert.equal(solve({...c,epsilon:2}).kind,'certified');assert.equal(solve({...c,epsilon:.3}).kind,'impossible');});
test('custom functions carry only a numerical claim',()=>{const c={...presets[0],parsed:parse('sqrt(x)'),epsilon:.1};assert.equal(solve(c).kind,'numerical');});
test('jump has distinct one-sided limits',()=>{const c={...presets.find(p=>p.id==='jump'),parsed:parse('abs(x)/x')};assert.equal(solve({...c,side:'right'}).kind,'certified');assert.equal(solve({...c,side:'left',L:-1}).kind,'certified');});

test('a logarithm has no left neighborhood at zero in its real domain',()=>{const p=presets.find(p=>p.id==='log');const c={...p,side:'left',parsed:parse(p.expr)};assert.equal(solve(c).kind,'unresolved');});

test('singular certificates require the exact base point',()=>{const p=presets.find(p=>p.id==='pole');assert.notEqual(solve({...p,a:1e-13,parsed:parse(p.expr)}).kind,'certified');});
