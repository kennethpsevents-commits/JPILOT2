import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
import test from 'node:test'
const code=readFileSync(new URL('Growth.html',import.meta.url),'utf8').split('<script id="engine">')[1].split('</script>')[0]
const {date,analyse,proposal,fixture}=runInNewContext(code+';({date,analyse,proposal,fixture})')
const change=fn=>{let x=fixture();fn(x.days[0],x);return analyse(x)}
const add=(d,e)=>{d.events.push(e);d.expected++}
test('winter, zomer en tijdwissel',()=>{
 for(const [t,d] of [['2026-12-01T23:30:00Z','2026-12-02'],['2026-07-01T22:01:00Z','2026-07-02'],['2026-03-29T22:00:00Z','2026-03-30'],['2026-10-25T22:30:00Z','2026-10-25']])assert.equal(date(t),d)
})
test('Claude fixture en geen voorkeur bij kleine groep',()=>{
 const days=analyse(fixture()),[a,b]=days[0].rows
 assert.equal(a.rate,.03);assert.equal(a.margin,.12);assert.equal(b.rate,.125)
 assert.match(proposal(days),/^Geen/)
})
test('herhaling en dubbele order',()=>{
 const [d]=change(d=>{add(d,d.events[1]);add(d,{...d.events[0],id:'repeat'})})
 assert.equal(d.visitors,1008);assert.equal(d.rows[0].orders,30);assert.equal(d.duplicates,1)
})
test('meerdere orders tellen als één koper',()=>{
 const r=change(d=>add(d,{...d.events[1],id:'extra'}))[0].rows[0]
 assert.equal(r.buyers,30);assert.equal(r.orders,31)
})
test('bot uitgesloten en leeg kanaal',()=>{
 const d=change((d,x)=>{x.channels.push('empty');d.events.at(-1).human=false})[0]
 assert.equal(d.visitors,1007);assert.equal(d.rows[2].rate,null)
})
for(const [name,fn] of Object.entries({
 missing:d=>d.events.pop(),incomplete:d=>d.complete=false,conflict:d=>add(d,{...d.events[1],net:1}),
 orphan:d=>d.events[1].visitor='missing',currency:d=>d.events[1].currency='USD',
 gap:(d,x)=>x.days[1].day='2026-12-13',invalid:d=>d.events[1].cost=null,
 injection:(d,x)=>x.channels.push('<img>'),wrongDay:d=>d.events[0].time=d.day+'T23:30:00Z'
}))test(name,()=>assert.throws(()=>change(fn)))
const group=(channel,buyers)=>({channel,visitors:1000,buyers,rate:buyers/1000,contribution:buyers*100})
test('signaal vereist twee dagen, positieve bijdrage, geen overlap of dubbelen',()=>{
 const d={rows:[group('A',100),group('B',30)],duplicates:0}
 assert.match(proposal([d,d]),/^Testvoorstel/)
 for(const alt of [{...d,duplicates:1},{rows:[group('A',31),group('B',30)]},{rows:[group('A',100),{...group('B',30),contribution:-400}]},{rows:[group('A',30),group('B',100)]}])assert.match(proposal([d,alt]),/^Geen/)
})
