const assert=require('node:assert/strict')
const {isIP}=require('node:net')
const {parse4,subnet,kind4,plan,parse6,ipv6,compact,fragments,checksum,header,neighbor,configSteps}=require('../dist-api/ip')
const {networkGrade}=require('../dist-api/network')
for(const invalid of ['01.2.3.4','1.2.3','1.2.3.256','1.2.3.4.5','a.b.c.d','-1.2.3.4'])assert.equal(parse4(invalid),null)
for(const ip of ['0.0.0.0','10.0.0.1','127.0.0.1','172.31.255.255','192.168.10.74','255.255.255.255']){
 for(let p=0;p<=32;p++){
 const v=subnet(ip,p)
 const n=BigInt(parse4(ip)),mask=BigInt.asUintN(32,-1n<<BigInt(32-p))
 assert.equal(BigInt(v.start),n&mask)
 assert.equal(BigInt(parse4(v.mask)),mask)
 assert.equal(parse4(v.last)-parse4(v.first)+1,v.hosts)
 assert.equal(v.end-v.start+1,2**(32-p))
 }
}
assert.equal(subnet('192.168.10.74',31).hosts,2)
assert.equal(subnet('192.168.10.74',32).hosts,1)
assert.equal(kind4(parse4('172.32.0.1')).startsWith('Privado'),false)
assert.equal(plan([[30,0,27],[30,16,27]])[1].errors.length,2)
assert.ok(plan([[30,240,27]])[0].errors.includes('Fora do /24'))
const rows=[[42,128,26],[21,0,27],[11,32,28],[5,48,29]]
assert.equal(networkGrade(1,{rows},5),true)
assert.equal(networkGrade(1,{rows:rows.map(([n,s,p])=>[n,0,p])},5),false)
for(const s of ['::','::1','fe80::9','ff02::1','2001:db8:beef:fd02:affe:4001:a700:b6a1','::ffff:192.0.2.100','2001:0:0:1:0:0:2:3']){
 const a=parse6(s)
 assert.deepEqual(parse6(compact(a)),a)
 assert.equal(isIP(compact(a)),6)
 for(let p=0;p<=128;p++){
 const bits=words=>words.map(n=>n.toString(2).padStart(16,'0')).join('')
 const network=ipv6(s,p).network
 assert.equal(bits(parse6(network)),bits(a).slice(0,p).padEnd(128,'0'))
 }
}
for(const bad of ['','2::3::1','::ffff:01.2.3.4','::::','::2:3:4:5:6:7:8:9','2001:db8:0:2','12345::','::zzzz','::1/64'])assert.equal(parse6(bad),null)
assert.equal(compact(parse6('2001:0:0:1:0:0:2:3')),'2001::1:0:0:2:3')
assert.equal(compact(parse6('2001:db8:1:2:0:4:5:6')),'2001:db8:1:2:0:4:5:6')
assert.equal(ipv6('fe80::1',10).kind,'Link-local')
assert.equal(ipv6('fd00::1',7).kind,'Unique local')
for(const mtu of [1280,1281,1499,1500,9000])for(const bytes of [1,1240,1261,1460,1480,1481,4000,65000])for(const v of [4,6]){
 const a=fragments(bytes,mtu,v,false,true)
 let total=0
 for(const f of a){
 assert.equal(f.offset*8,total)
 if(f.more)assert.equal(f.data%8,0)
 assert.ok(f.total<=mtu)
 total+=f.data
 }
 assert.equal(total,bytes)
 assert.equal(a.at(-1).more,false)
}
assert.deepEqual(fragments(1481,1500,4,true,false),[])
assert.deepEqual(fragments(1461,1500,6,false,false),[])
assert.equal(header(6,900,64,17,0,0).length,40)
assert.equal(checksum(header(4,900,64,17,0,0)),0)
assert.equal(neighbor(6,16).group,'ff02::1:ff00:10')
assert.deepEqual([0,1,2].map(m=>configSteps(m,5).length),[4,7,4])
console.log('IPv4 /0–32, IPv6 /0–128, VLSM, headers, fragmentation, NDP and configuration OK')
