import assert from 'node:assert/strict'
import * as T from './dist/three.js'
import {retriever} from './dist/retriever.mjs'
const {mesh,pose,legs,root}=retriever(null)
const {skinWeight,position}=mesh.geometry.attributes
for(let i=0;i<position.count;i++){
 const w=new T.Vector4().fromBufferAttribute(skinWeight,i)
 assert.ok(Math.abs(w.x+w.y+w.z+w.w-1)<.00001)
}
let maxError=0,maxSlip=0,peak=0
for(const direction of [-1,1]){
 root.rotation.y=direction<0?-Math.PI:0
 for(let i=0;i<120;i++){
   const cycle=i/120
   pose(cycle,1);mesh.skeleton.update()
   for(const l of legs){
     const point=l.paw.getWorldPosition(new T.Vector3())
     const phase=(cycle+(l.front?0:.21)+(l.side<0?.5:0))%1
     if(phase<.6){
       maxError=Math.max(maxError,Math.abs(point.y-40))
       const plant=(l.front?1138:361)+l.side*38-810+(.3-phase)*680
       maxSlip=Math.max(maxSlip,Math.abs(point.x-direction*plant))
     }else peak=Math.max(peak,point.y-40)
   }
   for(let j=0;j<position.count;j+=31){
     const v=mesh.applyBoneTransform(j,new T.Vector3().fromBufferAttribute(position,j))
     assert.ok(Number.isFinite(v.length()))
   }
 }
}
console.log({maxError,maxSlip,peak})
assert.ok(maxError<5 && maxSlip<5 && peak>135)

// Include changes in pace and the production contact-lock branch.
let distance=0,worst=0,observations=0
const previous=new Map()
for(let i=0;i<480;i++){
 const phase=i/60
 const effort=.6+.33*Math.cos(phase*1.62)
 distance+=effort*680/60
 pose(phase,effort,i/80,{pivot:0,distance,reset:i===0})
 for(const l of legs){
   const point=l.paw.getWorldPosition(new T.Vector3())
   const beat=(phase+(l.front?0:.21)+(l.side<0?.5:0))%1
   if(beat<.6){
     const planted=point.x+distance
     if(previous.has(l)){
       observations++
       worst=Math.max(worst,Math.abs(planted-previous.get(l)))
     }
     previous.set(l,planted)
   }else previous.delete(l)
 }
}
console.log({observations,worst})
assert.ok(worst<3)
const {groom}=await import('./dist/coat.mjs')
for(const count of [3400,8800]){
 const dog=retriever(null)
 const update=await groom(dog.mesh,count)
 update(1,.5,1)
 const fibers=dog.mesh.children.at(-1)
 assert.equal(fibers.geometry.attributes.position.count,count*5)
 assert.equal(fibers.geometry.index.count,count*9)
 for(const a of Object.values(fibers.geometry.attributes))assert.ok(a.array.every(Number.isFinite))
 console.log(count,'strands passed')
}
