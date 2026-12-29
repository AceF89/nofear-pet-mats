import * as T from './three.js'

// Each strand is rooted in the bind pose. Adjacent hairs share the broad
// motion of their patch of coat but have different lengths, bends and delays.
export async function groom(mesh,count){
 const g=mesh.geometry, {position,normal,skinIndex,skinWeight}=g.attributes
 const attr={}
 for(const [key,size] of Object.entries({position:3,normal:3,color:3,uv:2,skinIndex:4,skinWeight:4,curl:2})){
   const Type=key==='skinIndex'?Uint16Array:Float32Array
   attr[key]=new Type(count*5*size)
 }
 const tris=new Uint16Array(count*9)
 let deadline=performance.now()+7
 let seed=5239
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const vert=i=>new T.Vector3().fromBufferAttribute(position,i)
 const norm=i=>new T.Vector3().fromBufferAttribute(normal,i)
 const root=new T.Vector3(),n=new T.Vector3(),axis=new T.Vector3(),p=new T.Vector3()
 for(let h=0;h<count;){
   if(h%128===0&&performance.now()>deadline){
     if(globalThis.scheduler?.yield)await globalThis.scheduler.yield()
     else await new Promise(resolve=>setTimeout(resolve,0))
     deadline=performance.now()+7
   }
   const j=3*Math.floor(rand()*g.index.count/3)
   const ids=g.index.array.subarray(j,j+3)
   const r=Math.sqrt(rand()),s=rand(),bary=[1-r,r*(1-s),r*s]
   root.set(0,0,0);n.set(0,0,0)
   const weights=new Map()
   for(let k=0;k<3;k++){
     const id=ids[k]
     root.addScaledVector(vert(id),bary[k]);n.addScaledVector(norm(id),bary[k])
     for(let m=0;m<2;m++){
       const bone=skinIndex.array[4*id+m]
       weights.set(bone,(weights.get(bone)||0)+bary[k]*skinWeight.array[4*id+m])
     }
   }
   const {x,y,z}=root
   if(y< -875||x>1344||y> -40)continue
   const tail=x<438&&y> -530, bib=x>1165&&y< -310
   const feather=tail||bib||(y< -502&&x<575)||(y< -585&&x<1040)
   const ear=y> -215
   if(!feather&&rand()<.39)continue
   n.normalize()
   const length=(feather?72:ear?29:35)*(.40+.76*rand())
   const flow=new T.Vector3((tail?-.32:bib ? .03:ear ? .12:-.67)+rand()*.34-.17,-.8,rand()*.38-.19)
   flow.addScaledVector(n,-.74*flow.dot(n)).normalize()
   axis.set(-flow.y,flow.x,.22).normalize()
   const shade=.77+rand()*.36,phase=rand()*6.28
   const bones=Array.from(weights.keys()),values=Array.from(weights.values())
   while(bones.length<4){bones.push(0);values.push(0)}
   const width=1.2+rand()*1.8
   let idx=h*5
   for(const [u,v] of [[0,-1],[0,1],[.55,-.63],[.55,.63],[1,0]]){
     p.copy(root).addScaledVector(flow,length*u).addScaledVector(n,length*(.51*u-.23*u*u)-1.1)
     p.addScaledVector(axis,v*width+Math.sin(u*3.14)*Math.cos(phase)*length*.12)
     p.toArray(attr.position,idx*3);n.toArray(attr.normal,idx*3)
     attr.uv[idx*2]=x/1536;attr.uv[idx*2+1]=1+y/1024
     const light=shade*(.85+.26*u)
     attr.color.fill(light,idx*3,idx*3+3)
     attr.skinIndex.set(bones,idx*4);attr.skinWeight.set(values,idx*4)
     attr.curl[idx*2]=u*u*length;attr.curl[idx*2+1]=phase;idx++
   }
   const i=h++*5
   tris.set([i,i+1,i+2,i+2,i+1,i+3,i+2,i+3,i+4],(h-1)*9)
 }
 const geometry=new T.BufferGeometry()
 for(const [name,array] of Object.entries(attr)){
   geometry.setAttribute(name,new T.BufferAttribute(array,array.length/(count*5)))
 }
 geometry.setIndex(new T.BufferAttribute(tris,1))
 const material=new T.MeshLambertMaterial({map:mesh.material.map,alphaTest:.32,vertexColors:true,side:T.DoubleSide})
 const fur=new T.SkinnedMesh(geometry,material)
 fur.bind(mesh.skeleton,mesh.bindMatrix);fur.frustumCulled=false
 mesh.add(fur)
 const gait={value:new T.Vector4()}
 // Both skin and fur expand with the same shoulder, thigh and rib fields.
 function deform(mat,strands){
   mat.customProgramCacheKey=()=>strands?'retriever-fibers':'retriever-skin'
   mat.onBeforeCompile=shader=>{
     shader.uniforms.gait=gait
     shader.vertexShader='uniform vec4 gait;\n'+(strands?'attribute vec2 curl;\n':'')+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float t=gait.x, energy=gait.y, clockSec=gait.z;
       vec2 shoulder=(position.xy-vec2(1120.,-455.))/vec2(136.,156.);
       vec2 thigh=(position.xy-vec2(525.,-483.))/vec2(142.,170.);
       vec2 chest=(position.xy-vec2(951.,-512.))/vec2(218.,175.);
       float side=position.z/sqrt(position.z*position.z+625.);
       float support=side*cos(t-1.51);
       float scapula=exp(-dot(shoulder,shoulder));
       float haunch=exp(-dot(thigh,thigh));
       float breath=sin(clockSec*2.68+.25*sin(clockSec*1.08));
       transformed+=normal*(energy*(scapula*(8.+support*14.)+haunch*(6.+side*cos(t-.25)*13.))+exp(-dot(chest,chest))*breath*6.);
       transformed.y+=energy*side*(scapula*sin(t-.36)*16.+haunch*sin(t+1.15)*9.);
       ${strands?`
       float wave=sin(t*2.-position.x*.008+curl.y*.21)+.38*sin(clockSec*7.+curl.y);
       transformed.x+=curl.x*(energy*(wave*.22-.13)+.035*sin(clockSec*3.+curl.y));
       transformed.z+=curl.x*energy*.16*cos(t-position.x*.01+curl.y*.34);
       transformed.y+=curl.x*.12*energy*sin(clockSec*5.5+position.y*.009+curl.y*.18);
       `:''}
     `)
   }
 }
 deform(mesh.material,false);deform(material,true)
 return (t,effort,seconds)=>gait.value.set(t,effort,seconds,0)
}
