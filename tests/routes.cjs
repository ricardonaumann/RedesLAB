const assert=require('node:assert/strict')
const {shortest,vectors,initialCosts,links,translations,trace,forwarding,targets,bestRoute,routeTable,bgp,multicast,interVlan}=require('../dist-api/routes')
const {routingGrade}=require('../dist-api/routing')
assert.deepEqual(targets.map(v=>bestRoute(v,routeTable)),[4,3,2,1,0])
assert.equal(forwarding(3,0).delivered,false)
assert.equal(forwarding(4,0).frames.at(-1).ttl,1)
const chain=[true,true,false]
assert.equal(trace(0,2,5,chain,[[0,3,1],[1,3,0]]).reason,'Loop em R1')
assert.equal(trace(0,2,5,chain,[[0,3,1],[1,3,0],[1,2,2]]).ok,true)
assert.equal(trace(2,0,5,chain,[[0,3,1],[1,2,2]]).ok,false)
assert.equal(trace(0,2,5,chain,[[0,3,2]]).ok,false)
const all=[true,true,true]
assert.equal(bgp([100,100,100],all,all).best,-1)
assert.equal(bgp([100,100,120],all,[false,false,true]).best,1)
assert.equal(bgp([100,100,120],all,[false,false,false]).best,2)
const flows=[[1,5000],[2,5000],[3,5000],[1,5000]]
assert.equal(translations(flows,false).length,2)
assert.deepEqual(translations(flows,true).map(r=>r.mapped),[40000,40001,40002])
assert.equal(interVlan({left:2,right:3,ga:2,gb:3,ports:[true,true],mode:1,routing:true}),'Entrega entre VLANs')
assert.equal(multicast([1,1,1,1,1,1,1,1],1).copies,14)
assert.equal(multicast([0,0,0,0,0,0,0,0],1).copies,0)
assert.equal(routingGrade(2,{cost:initialCosts,source:0,dest:5,step:4,answer:'3'},3),false)
// Oráculo independente de caminhos mínimos para todos os subconjuntos de enlaces.
const nodes=[0,1,2,3,4,5]
function floyd(cost,unit){
 const matrix=nodes.map(i=>nodes.map(j=>i===j?0:Infinity))
 links.forEach(([a,b],k)=>{if(cost[k])matrix[a][b]=matrix[b][a]=unit?1:cost[k]})
 for(const k of nodes)for(const a of nodes)for(const b of nodes)matrix[a][b]=Math.min(matrix[a][b],matrix[a][k]+matrix[k][b])
 return matrix
}
function verify(path,i,j,expected,cost,unit){
 if(!Number.isFinite(expected)){assert.deepEqual(path,[]);return}
 assert.equal(path[0],i);assert.equal(path.at(-1),j)
 assert.equal(new Set(path).size,path.length)
 let sum=0
 for(let k=1;k<path.length;k++){
 const idx=links.findIndex(pair=>pair.includes(path[k])&&pair.includes(path[k-1]))
 assert.ok(cost[idx]>0)
 sum+=unit?1:cost[idx]
 }
 assert.equal(sum,expected)
}
for(let mask=0;mask<512;mask++){
 const costs=initialCosts.map((v,i)=>mask&(1<<i)?v:0)
 const weighted=floyd(costs,false),hops=floyd(costs,true)
 const history=vectors(costs),last=history.at(-1)
 assert.equal(last.changes.length,0)
 assert.ok(history.length<=7)
 for(const i of nodes){
 const steps=shortest(costs,i),result=steps.at(-1)
 assert.deepEqual(result.dist,weighted[i])
 for(const j of nodes){
 assert.equal(last.dist[i][j],hops[i][j]===Infinity?16:hops[i][j])
 verify(result.paths[j],i,j,weighted[i][j],costs,false)
 verify(last.paths[i][j],i,j,hops[i][j],costs,true)
 }
 }
}
console.log('Routing OK · Floyd-Warshall, 512 topologies × 36 pairs × 2 models, forwarding, static routes, BGP, NAT, VLAN and multicast')
