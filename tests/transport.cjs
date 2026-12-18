const assert = require('node:assert/strict')
const { handshake, reliable, flow, reno, compare, program, portKind, socketKey } = require('../dist-api/transport')
const {transportGrade}=require('../dist-api/transportGrade')
const events=handshake(1000,5000,400,false)
assert.equal(events[4].ack,1401)
assert.equal(events[8].seq,1402)
assert.equal(events[8].ack,5002)
assert.equal(handshake(0,0,100,true).at(-1).flags,'RST')
for(let i=1;i<=8;i++){
 for(let mode=0;mode<=3;mode++){
 const log=reliable(100,mode,i)
 assert.equal(log.at(-1).ack,801)
 assert.equal(log.length,mode?9:8)
 assert.ok(log.every((e,j)=>!j||e.ack>=log[j-1].ack))
 }
 const full=Array(i).fill(0)
 assert.equal(flow(i,8,[...full,0]),null)
 assert.equal(flow(i,8,[...full,1,2]).available,0)
 assert.equal(flow(i,8,[...full,1,2,1]).available,1)
}
assert.equal(reno(8,8,1)[8].cwnd,1)
assert.deepEqual(reno(8,8,2).slice(8,10).map(s=>s.cwnd),[9,6])
for(let loss=0;loss<=10;loss++){
 const {rows,firstPass,repair}=compare(80,10,loss)
 assert.deepEqual(rows.map(r=>r.delivered.filter(t=>t<=firstPass).length),loss?[loss-1,9,5+Math.floor((loss-1)/2)]:[10,10,10])
 assert.deepEqual(rows.map(r=>r.delivered.filter(t=>t<=repair).length),[10,loss?9:10,10])
}
assert.equal(program([0,1,2,4]),null)
assert.equal(program([3,0,1,2,4,6,5,7,8,9,10,11]).finished,true)
assert.notEqual(socketKey([0,50001]),socketKey([2,50001]))
assert.notEqual(portKind(49151),portKind(49152))
assert.equal(transportGrade(5,{service:2,port:50001,connections:[[0,50001],[0,50001],[2,50001]],reply:2},2),false)
assert.equal(transportGrade(6,{client:8002,server:8002,message:'Rede2',history:Array(12).fill(0)},2),false)
console.log('Transport models OK')
