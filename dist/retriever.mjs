// Model coordinates follow the side-view coat atlas. World Y points up.
// The mesh is built once. Each vertex is carried by at most two joints.
import * as T from './three.js'
const pi=Math.PI,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b))
const smooth=t=>t*t*(3-2*t)
export function retriever(texture){
 const bones=[],verts=[],uv=[],faces=[],indices=[],weights=[],colors=[]
 function joint(name,parent,x,y,z=0){
   const b=new T.Bone()
   b.name=name;b.userData={x,y,z,id:bones.length}
   const p=parent?.userData||{x:0,y:0,z:0}
   b.position.set(x-p.x,p.y-y,z-p.z)
   bones.push(b);parent?.add(b)
   return b
 }
 const pelvis=joint('Pelvis',null,535,455)
 const back=joint('Spine',pelvis,675,426)
 const rib=joint('Ribcage',back,960,417)
 const neck=joint('Neck',rib,1165,366)
 const head=joint('Skull',neck,1260,188)
 const jaw=joint('Jaw',head,1342,186)
 const tongue=joint('Tongue',jaw,1430,191)
 const tail=[joint('Tail.base',pelvis,526,365)]
 for(const x of [390,235,99])tail.push(joint('Tail.'+x,tail.at(-1),x,364))
 const ears=[],legs=[]
 // Sweep elliptical sections through the torso and limbs. Entries give
 // axial coordinate, two contour edges, depth radius and optional offset.
 function surface(rows,chain,vertical=false,z=0,tint=1,atlas=(x,y)=>[x,y]){
   const n=24,first=verts.length/3
   const curve=new T.CatmullRomCurve3(rows.map(([a,b,c])=>new T.Vector3(a,b,c)))
   const depth=new T.CatmullRomCurve3(rows.map((r,i)=>new T.Vector3(i,r[3],r[4]||0)))
   const count=(rows.length-1)*3
   for(let i=0;i<=count;i++){
     const {x:a,y:lo,z:hi}=curve.getPoint(i/count)
     const d=depth.getPoint(i/count)
     let j=0
     while(j<chain.length-2&&a>chain[j+1][0])j++
     const [start,b]=chain[j],[end,b2]=chain[j+1]||chain[j]
     const w=start===end?0:smooth(clamp((a-start)/(end-start)))
     for(let k=0;k<n;k++){
       const t=2*pi*k/n,h=(lo+hi)/2+(hi-lo)*.5*Math.cos(t)
       const x=vertical?h:a,y=vertical?a:h
       const [u,v]=atlas(x,y)
       verts.push(x,-y,z+d.z+Math.sin(t)*d.y)
       uv.push(u/1536,1-v/1024)
       colors.push(tint,tint,tint)
       indices.push(b.userData.id,b2.userData.id,0,0);weights.push(1-w,w,0,0)
       if(i){
         const p=first+(i-1)*n+k,q=first+(i-1)*n+(k+1)%n
         if(!vertical)faces.push(p,p+n,q,q,p+n,q+n)
         else faces.push(p,q,p+n,q,q+n,p+n)
       }
     }
   }
 }
 surface([[395,476,480,1],[426,406,570,84],[498,341,619,153],[592,311,626,160],[720,305,636,151],[880,306,678,170],[1020,281,694,181],[1128,245,706,183],[1220,254,695,159],[1300,313,640,115],[1356,394,528,63],[1366,458,461,1]],[[540,pelvis],[770,back],[1060,rib]])
 surface([[70,1230,1250,2],[125,1174,1325,76],[215,1117,1341,111],[305,1060,1360,142],[409,1050,1370,151],[495,1100,1350,117],[580,1170,1290,62],[615,1230,1231,1]],[[126,head],[260,neck],[436,rib]],true)
 surface([[1140,145,148,1],[1167,91,210,58],[1235,38,241,101],[1305,15,238,116],[1360,18,190,100],[1418,75,179,65],[1486,95,163,46],[1517,106,133,20],[1520,114,116,1]],[[0,head]])
 surface([[1300,204,208,1],[1342,168,241,68],[1410,175,244,52],[1468,190,239,39],[1482,213,218,1]],[[0,jaw]])
 surface([[1400,185,190,2],[1444,184,205,37],[1478,191,215,26],[1501,226,238,15],[1505,234,235,1]],[[0,tongue]])
 surface([[15,262,265,1],[29,225,343,49],[64,216,393,68],[95,281,422,64],[176,295,475,88],[291,315,505,103],[390,320,451,74],[510,333,425,61],[562,358,387,12]],[[76,tail[3]],[236,tail[2]],[388,tail[1]],[480,tail[0]]])
 for(const side of [-1,1]){
   const suffix=side===1?'.L':'.R'
   const ear=joint('Ear'+suffix,head,1240,78,side*91)
   ears.push(ear)
   surface([[48,1242,1244,1],[69,1205,1285,23],[136,1174,1302,38],[181,1200,1305,34],[218,1252,1290,18],[222,1261,1263,1]],[[0,ear]],true,side*101)
   for(const front of [true,false]){
     const tag=(front?'Fore':'Hind')+suffix,z=side*107
     const base=joint(tag+(front?'.scapula':'.hip'),front?rib:pelvis,front?1120:536,front?375:414,z)
     const upper=joint(tag+'.upper',base,front?1170:531,front?448:454,z)
     const middle=joint(tag+(front?'.elbow':'.knee'),upper,front?1086:568,front?641:624,z)
     const lower=joint(tag+(front?'.wrist':'.hock'),middle,front?1121:343,front?852:790,z)
     const paw=joint(tag+'.paw',lower,front?1151:291,960,z)
     const toes=joint(tag+'.toes',paw,front?1190:330,980,z)
     const chain=[[390,base],[485,upper],[front?595:560,upper],[front?690:675,middle],[front?812:741,middle],[front?885:843,lower],[923,lower],[958,paw],[978,paw],[997,toes]]
     const profile=front?
       [[318,1133,1135,1],[377,1050,1222,55],[489,1028,1235,87],[581,1016,1190,85],[649,1013,1168,70],[733,1045,1157,53],[844,1078,1157,44],[918,1097,1175,39],[947,1109,1210,47],[975,1120,1234,55],[994,1139,1224,39],[998,1170,1172,2]]:
       [[348,535,537,1],[402,452,611,67],[486,409,650,90],[570,384,623,96],[643,355,595,91],[711,340,487,68],[776,295,389,49],[842,273,351,42],[920,252,316,37],[949,253,346,48],[979,259,364,52],[994,284,348,28],[998,305,307,1]]
     surface(profile,chain,true,z,side===1?1:.64)
     const vector=(a,b)=>[b.userData.x-a.userData.x,b.userData.y-a.userData.y]
     const rest=[vector(upper,middle),vector(middle,lower),vector(lower,paw)]
     legs.push({side,front,base,upper,middle,lower,paw,toes,rest,home:base.position.clone()})
   }
 }
 const geometry=new T.BufferGeometry()
 for(const [name,data,size] of [['position',verts,3],['uv',uv,2],['color',colors,3],['skinWeight',weights,4]])geometry.setAttribute(name,new T.Float32BufferAttribute(data,size))
 geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
 geometry.setIndex(faces);geometry.computeVertexNormals()
 const material=new T.MeshStandardMaterial({map:texture,roughness:.89,metalness:0,vertexColors:true,side:T.DoubleSide,alphaTest:.14})
 const mesh=new T.SkinnedMesh(geometry,material)
 mesh.add(pelvis);mesh.bind(new T.Skeleton(bones));mesh.frustumCulled=false
 const root=new T.Group()
 mesh.position.set(-810,1000,0);root.add(mesh)
 const angle=([x,y])=>Math.atan2(y,x)
 const size=([x,y])=>Math.hypot(x,y)
 // Four-beat walk. During stance the paw travels backwards at ground speed.
 // During swing solve the elbow/knee triangle against a lifted wrist target.
 function pose(cycle,effort,seconds=cycle,motion=null){
   const t=cycle*2*pi,beat=2*t
   const inhale=Math.sin(2.68*seconds+.25*Math.sin(seconds*1.08))
   const turn=motion?.pivot||0
   // The sternum and pelvis crest at different points in the support phase.
   pelvis.position.y=-455+effort*(14*Math.sin(beat-.45)+3*Math.sin(t+.28))
   pelvis.position.z=effort*21*Math.cos(t-.42)
   back.rotation.y=effort*.052*Math.sin(t-.2)
   rib.rotation.y=-back.rotation.y*1.38
   rib.rotation.z=effort*(.041*Math.sin(beat+2.6)+.008*Math.sin(t))+.004*inhale
   neck.rotation.z=.065*effort*Math.sin(beat-.76)+.013*inhale
   neck.rotation.y=-turn*.26
   head.rotation.z=-neck.rotation.z*.66+.025*effort*Math.sin(beat-1.24)+.016*Math.sin(1.7*seconds)
   head.rotation.y=.052*Math.sin(seconds*1.83)-turn*.22
   jaw.rotation.z=-.032*(1+Math.cos(seconds*6.27+.34*Math.sin(seconds*2.55)))-.018*effort
   tongue.rotation.z=.068*Math.sin(seconds*6.27-.8)+.053*effort*Math.cos(beat-.9)
   ears.forEach((e,i)=>{
     e.rotation.z=effort*(.136*Math.cos(beat-.63+i*.21)+.034*Math.sin(beat*2-.91))+.014*inhale
     e.rotation.x=(i?1:-1)*effort*.087*Math.sin(beat-1.12)
   })
   tail.forEach((b,i)=>{
     const lag=i*.46
     b.rotation.y=(.23-i*.023)*Math.sin(seconds*5.53+.41*Math.sin(t*.54)-lag)*(.4+.6*effort)+turn*.15
     b.rotation.z=.097*effort*Math.cos(t-lag)+.049*Math.sin(seconds*3.72-lag)
   })
   root.updateMatrixWorld(true)
   for(const l of legs){
     const {side,front,base,upper,middle,lower,paw,toes,rest,home}=l
     const phase=(cycle+(front?0:.21)+(side<0 ? .5:0))%1
     const swing=clamp((phase-.6)/.4)
     const arc=Math.sin(pi*swing)
     const lift=arc*arc*(1+.16*Math.sin(2*pi*swing))
     const travel=phase<.6 ? .3-phase:-.3-.4*swing+smooth(swing)
     let dx=travel*680*effort
     // Lock each planted paw to the ground during acceleration. At toe-off
     // blend any residual offset out over the airborne part of the step.
     if(motion){
       const strideIndex=Math.floor(cycle+(front?0:.21)+(side<0 ? .5:0))
       if(l.stride!==strideIndex||motion.reset||Math.abs(turn)>.08){
         l.stride=strideIndex;l.anchor=motion.distance+dx
       }
       if(phase<.6){
         dx=clamp(l.anchor-motion.distance,-238,238)
         l.release=dx-travel*680*effort
       }else dx+=(l.release||0)*(1-smooth(swing))
     }
     base.position.copy(home);base.position.x+=dx*(front ? .38:.23)
     base.position.y+=effort*(lift*26-8*Math.sin(phase*2*pi))
     upper.updateWorldMatrix(true,false)
     const origin=upper.getWorldPosition(new T.Vector3())
     root.worldToLocal(origin)
     const [a,b,c]=rest,L=size(a),M=size(b)
     const roll=effort*arc*(front ? .55:.32)*Math.cos(swing*pi)
     const distal=angle(c)+roll-dx*.0018
     const goalX=(front?1138:361)+side*38+dx
     const goalY=40+effort*lift*(front?145:121)
     const x=goalX-810-origin.x-size(c)*Math.cos(distal)
     const y=origin.y-goalY-size(c)*Math.sin(distal)
     const r=clamp(Math.hypot(x,y),Math.abs(L-M)+.01,(L+M)*(front ? .982:.988))
     if(Math.hypot(x,y)>r){
       const scale=1-r/Math.hypot(x,y)
       base.position.x+=x*scale;base.position.y-=y*scale
     }
     const bend=Math.acos(clamp((r*r-L*L-M*M)/(2*L*M),-1,1))*(front?-1:1)
     const u=Math.atan2(y,x)-Math.atan2(M*Math.sin(bend),L+M*Math.cos(bend))
     upper.rotation.z=angle(a)-u-(front?rib.rotation.z:0)
     middle.rotation.z=angle(b)-angle(a)-bend
     lower.rotation.z=angle(c)-angle(b)+u+bend-distal
     paw.rotation.z=distal-angle(c)-.68*effort*arc*Math.cos(swing*pi-.36)
     toes.rotation.z=-.31*effort*arc*Math.cos(swing*pi-.8)
   }
   root.updateMatrixWorld(true)
 }
 return {root,pose,legs,mesh}
}
