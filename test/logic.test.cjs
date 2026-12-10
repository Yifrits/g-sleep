const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),path=require('path');
const ctx={};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/logic.js'),'utf8')+';this.api={H,nightKey,clock,cycle,invalid,clean,dur}',ctx);
const{H,nightKey,clock,cycle,invalid,clean,dur}=ctx.api;
const at=(d,h,m=0)=>new Date(2026,0,d,h,m).getTime();

test('la noche va de mediodía a mediodía',()=>{
 assert.equal(nightKey(at(5,1,57)),'2026-01-04');
 assert.equal(nightKey(at(5,12)),'2026-01-05');
});
test('el promedio de horas cruza la medianoche',()=>{
 assert.equal(clock([at(1,23,50),at(3,0,10)]).avg,0);
});
test('el ciclo avanza: cerrar día, dormir, despertar',()=>{
 const n={id:'n1',d:at(1,23),s:null,w:null};
 assert.equal(cycle([],at(1,22)).next,'d');
 assert.equal(cycle([n],at(1,23,30)).next,'s');
 assert.equal(cycle([{...n,s:at(2,0)}],at(2,7)).next,'w');
 assert.equal(cycle([{...n,s:at(2,0),w:at(2,8)}],at(2,9)).closed,true);
});
test('rechaza horas desordenadas o futuras',()=>{
 assert.match(invalid({d:at(2,1),s:at(1,1),w:null},at(3,0)),/orden/);
 assert.match(invalid({d:at(4,1),s:null,w:null},at(3,0)),/futuro/);
 assert.equal(invalid({d:at(1,23),s:at(2,0),w:at(2,8)},at(3,0)),null);
});
test('limpia registros importados',()=>{
 assert.equal(clean({id:'malo',d:1}),null);
 assert.equal(clean({id:'n5',d:'x'}),null);
 assert.equal(dur(8*H),'8 h 00 min');
});
