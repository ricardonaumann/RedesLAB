const assert=require('node:assert/strict')
const {frame,mac,crc32,detection,switching,tree,edges,seq,collision,vlanTest}=require('../dist-api/ethernet')
assert.equal(crc32([...Buffer.from("123456789")]),0xcbf43926)
const sample={src:mac(0),dst:mac(1),type:'0800',payload:'á'}
assert.equal(frame(sample).pad,44)
assert.equal(frame(sample).length,64)
assert.equal(frame({...sample,payload:'a'.repeat(47)}).length,65)
assert.deepEqual(detection('0000000000000001'),[1,254,7])
const {log}=switching([[0,1],[1,0],[8,0],[2,9]])
assert.deepEqual(log.map(e=>e.outputs),[[2,3,4,5,6,7,8],[1],[],[1,2,4,5,6,7,8]])
const lan={access:[2,2,2,3],allowed:[],trunks:[false,false]}
assert.equal(vlanTest(lan,0,1),'Entregue')
assert.notEqual(vlanTest(lan,0,2),'Entregue')
lan.trunks=[true,true]
assert.notEqual(vlanTest(lan,0,2),'Entregue')
lan.allowed=[2]
assert.equal(vlanTest(lan,0,2),'Entregue')
assert.notEqual(vlanTest(lan,0,3),'Entregue')
for(let mask=0;mask<64;mask++){
 const down=seq(6).filter(i=>mask&(1<<i))
 for(const cost of [[1,1,1,1,1,1],[2,9,8,3,17,5]]){
 const priority=[8,4,4,12],s=tree(priority,cost,down)
 const components=seq(4)
 const connect=i=>{const [a,b]=edges[i],old=components[b],next=components[a];assert.notEqual(old,next);for(const j of seq(4))if(components[j]===old)components[j]=next}
 s.forward.forEach(connect)
 for(const i of seq(6).filter(i=>!down.includes(i))){
 const [a,b]=edges[i]
 assert.equal(components[a],components[b])
 assert.equal(s.roles[i].filter(p=>p==='Designada').length,1)
 }
 for(const i of seq(4)){
 const group=seq(4).filter(v=>components[v]===components[i])
 const root=group.sort((a,b)=>priority[a]-priority[b]||a-b)[0]
 assert.ok(s.elected.includes(root))
 assert.equal(s.roles.filter((pair,k)=>pair[edges[k].indexOf(i)]==='Raiz').length,i===root?0:1)
 }
 }
}
assert.equal(collision(3,4,false).collision,true)
assert.equal(collision(4,4,false).wait,20)
assert.equal(collision(0,4,true).collision,false)
console.log('Ethernet OK · CRC, padding, switching, VLAN, 128 STP cases, collisions')
