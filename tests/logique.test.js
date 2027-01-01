const fs=require('fs'),assert=require('assert');const h=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
eval(h.match(/<script id="core">([\s\S]*?)<\/script>/)[1]+';Object.assign(global,{M,parseT,calc,alertOf,recat,conflicts,merge,hm})');
new Function(h.match(/<script>\n([\s\S]*?)<\/script>/)[1]);
const now=Date.UTC(2026,11,30,23,50),P=s=>parseT(s,now);
assert.equal(P('0010')-now,20*M);assert.equal(parseT('23:50',now+20*M),now);assert.equal(P('2460'),null);
let f={eobt:P('2355'),m:{}};let c=calc(f,15);assert.equal(hm(c.tsat),'23:55');assert.equal(hm(c.ttot),'00:10');
f.m.ctot=P('0030');c=calc(f,15);assert.equal(hm(c.tsat),'00:15');assert(!c.bad);
f.m.tobt=P('0025');assert(!calc(f,15).bad);f.m.tobt=P('0026');assert(calc(f,15).bad);
c={tsat:now};assert.equal(alertOf(c,{m:{}},now-6*M),'');assert.equal(alertOf(c,{m:{}},now+5*M),'near');assert.equal(alertOf(c,{m:{}},now+6*M),'late');
assert.equal(recat('A388'),'A');assert.equal(recat('ZZZZ','H'),'B?');
assert.equal(conflicts([{rwy:'1',cat:'A',t:0},{rwy:'1',cat:'D',t:2*M}],60).length,1);
assert.equal(conflicts([{rwy:'1',cat:'D',t:0},{rwy:'1',cat:'D',t:M},{rwy:'2',cat:'D',t:0}],60).length,0);
const p={id:1,callsign:'AFR1',flightPlan:{departureId:'LFPG',departureTime:600,aircraft:{icaoCode:'A320'}},lastTrack:{onGround:true,latitude:49.01,longitude:2.55,transponder:1000}};
const fl=merge([],{clients:{pilots:[p,{...p,id:2,callsign:'X',lastTrack:{onGround:false}}]}},now);
assert.equal(fl.length,1);assert.equal(hm(fl[0].eobt),'00:10');fl[0].m.tobt=1;merge(fl,{clients:{pilots:[p]}},now);assert.equal(fl[0].m.tobt,1);
merge(fl,{clients:{pilots:[]}},now);assert(fl[0].gone);assert.throws(()=>merge([],{},now));console.log('OK logique')
eval(h.match(/<script id="core">([\s\S]*?)<\/script>/)[1]+';Object.assign(global,{parseWx,detect})');
assert.equal(parseWx('27010KT Q1009').config,'O');assert.equal(parseWx('08012KT QNH 1020').config,'E');assert.equal(parseWx('08003KT').config,'O');
const d={m:{}},g={onGround:true,groundSpeed:0,latitude:49,longitude:2.55};detect(d,g,1);detect(d,{...g,groundSpeed:3,latitude:49.001},2);detect(d,{onGround:false},3);
assert.deepEqual(d.prop,{aobt:2,atot:3});console.log('OK ATIS et détection')
