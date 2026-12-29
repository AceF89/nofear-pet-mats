import {groom} from './coat.mjs'
import * as T from './three.js'
import {retriever} from './retriever.mjs'

const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(x,a))
const smooth=t=>t*t*(3-2*t)
const atlas='/nofear-pet-mats/retriever.webp'
async function setup(stage){
 const canvas=document.createElement('canvas')
 const options={alpha:true,antialias:true,powerPreference:'low-power'}
 const context=canvas.getContext('webgl2',options)||canvas.getContext('webgl',options)
 if(!context)throw Error('WebGL unavailable')
 const renderer=new T.WebGLRenderer({...options,canvas,context})
 const map=await new T.TextureLoader().loadAsync(atlas)
 map.colorSpace=T.SRGBColorSpace
 const scene=new T.Scene()
 const dog=retriever(map)
 const fur=await groom(dog.mesh,matchMedia("(max-width:720px)").matches?3400:8800)
 const camera=new T.OrthographicCamera(-960,960,610,-610,1,6500)
 camera.position.set(0,840,3600);camera.lookAt(0,478,0)
 const key=new T.DirectionalLight(0xfff3dd,1.67)
 key.position.set(-460,2100,1120);key.target.position.y=300
 key.castShadow=true;key.shadow.mapSize.set(512,512)
 Object.assign(key.shadow.camera,{left:-1250,right:1250,top:1250,bottom:-1250,near:20,far:4200})
 key.shadow.camera.updateProjectionMatrix()
 key.shadow.radius=6;key.shadow.bias=-.0003
 const rim=new T.DirectionalLight(0xffe6bf,1.82)
 rim.position.set(610,1030,-860)
 scene.add(dog.root,key,key.target,rim,new T.HemisphereLight(0xfffaff,0xf3e2cf,2.02))
 dog.mesh.castShadow=true
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const floor=new T.Mesh(new T.PlaneGeometry(5000,5000),new T.ShadowMaterial({opacity:.125,color:0x171d29}))
 floor.rotation.x=-Math.PI/2;scene.add(floor)
 // A broad penumbra and individual soft contact shadows follow the four paws.
 const mask=document.createElement('canvas');mask.width=mask.height=128
 const c=mask.getContext('2d'),gradient=c.createRadialGradient(64,64,0,64,64,64)
 gradient.addColorStop(0,'#231708');gradient.addColorStop(.38,'#23170898');gradient.addColorStop(1,'#23170800')
 c.fillStyle=gradient;c.fillRect(0,0,128,128)
 const shade=new T.CanvasTexture(mask)
 function contact(w,h,opacity){
   const disc=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:shade,transparent:true,opacity,depthWrite:false}))
   disc.rotation.x=-1.17;scene.add(disc);return disc
 }
 const ambient=contact(1580,300,.18)
 const pools=[contact(740,172,.21),contact(690,160,.17)]
 const cores=dog.legs.map(()=>contact(147,46,.68))
 const dots=dog.legs.map(()=>contact(236,90,.59))
 const point=new T.Vector3()
 stage.append(canvas)
 return (phase,effort,yaw,seconds,motion)=>{
   const width=Math.min(680,Math.round(stage.offsetWidth*2))
   if(width&&(canvas.width!==width||canvas.height!==Math.round(width*1220/1920)))renderer.setSize(width,Math.round(width*1220/1920),false)
   dog.root.rotation.y=-yaw
   dog.pose(phase,effort,seconds,motion)
   fur(phase*Math.PI*2,effort,seconds)
   pools.forEach((pool,i)=>{
     const x=i?-270:354
     pool.position.set(x*Math.cos(yaw)+45,1,x*Math.sin(yaw)-24)
     pool.material.opacity=(i ? .12:.17)+.032*effort*Math.sin(phase*4*Math.PI+i*3)
   })
   ambient.position.x=39*Math.cos(yaw)
   ambient.scale.x=.44+.56*Math.abs(Math.cos(yaw))
   dog.legs.forEach((l,i)=>{
     l.paw.getWorldPosition(point)
     const shadow=dots[i],lift=clamp((point.y-40)/140)
     shadow.position.set(point.x+18*Math.cos(yaw),2,point.z)
     shadow.scale.setScalar(.92+lift*.48)
     shadow.material.opacity=.43*Math.pow(1-lift,2)
     const core=cores[i]
     core.position.set(point.x+24*Math.cos(yaw),2,point.z+24*Math.sin(yaw))
     core.scale.x=.86+.14*Math.abs(Math.cos(yaw))
     core.material.opacity=.68*Math.exp(-lift*17)
   })
   renderer.render(scene,camera)
 }
}
export async function walk(startY=0){
 const stage=document.createElement('div'),toggle=document.querySelector('#motion')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 stage.id='retriever';stage.ariaHidden='true'
 document.body.append(stage)
 let draw
 try{draw=await setup(stage)}catch{
   // A static profile is available to browsers without GPU support.
   const photo=new Image();photo.src=atlas;photo.alt=''
   stage.replaceChildren(photo)
   draw=(_,__,angle)=>{photo.style.transform='scaleX('+Math.cos(angle)+')'}
 }
 let visible=true,raf=0,previous=0,cycle=0,turn=0,heading=0,effort=0
 let speed=0,seconds=0,distance=0,settle=0,reset=true
 let reversal=0,length,extent,travel,pos,extreme,last,fade,offset=0
 function rest(){
   const bounds=stage.getBoundingClientRect()
   const overlap=Array.from(document.querySelectorAll("a,button,input,summary,h1,h2,h3,p,.band span,footer,.range")).some(el=>{
     const rect=el.getBoundingClientRect()
     return rect.width&&rect.height&&rect.left<bounds.right-length*.09&&rect.right>bounds.left+length*.09&&rect.bottom>bounds.top+12&&rect.top<bounds.bottom-12
   })
   if(overlap)stage.style.opacity="0"
 }
 function measure(){
   reset=true;offset=0
   length=stage.offsetWidth
   extent=Math.max(1,document.documentElement.scrollHeight-innerHeight)
   travel=Math.max(0,document.documentElement.clientWidth-length)
   last=extreme=clamp(scrollY,0,extent)
   pos=last/extent*travel
   play()
 }
 function tick(t){
   raf=0
   clearTimeout(fade)
   if(!visible||motion.matches||document.hidden)return
   const dt=Math.min(.065,Math.max(0,(t-previous)/1000))
   seconds+=dt
   previous=t
   const next=Math.max(1,document.documentElement.scrollHeight-innerHeight)
   const shift=next-extent
   if(shift&&Math.abs(scrollY-last-shift)<4)extreme+=shift
   extent=next
   const y=last=clamp(scrollY,0,extent)
   extreme=heading?Math.min(extreme,y):Math.max(extreme,y)
   if(Math.abs(y-extreme)>10){
     heading=1-heading
     // If a swipe reverses before the dog catches up, continue from its
     // actual position rather than facing backwards until the page catches up.
     reversal=extreme/extent
     offset=pos-travel*reversal
     extreme=y
   }
   turn+=Math.sign(heading-turn)*Math.min(dt/.62,Math.abs(heading-turn))
   const yaw=Math.PI*smooth(turn)
   const progress=y/extent
   const correction=heading?progress/Math.max(.001,reversal):(1-progress)/Math.max(.001,1-reversal)
   const target=clamp(travel*progress+offset*clamp(correction),0,travel)
   const gap=target-pos
   const stride=length*680/1920
   const pivot=Math.sin(yaw)
   const forward=gap*Math.cos(yaw)>0
   const remaining=Math.abs(gap)
   // A damped chase prevents scroll-wheel impulses from changing the gait in a frame.
   const targetSpeed=forward?Math.min(stride*1.93,Math.sqrt(remaining*stride*9),remaining*8):0
   speed+=(targetSpeed-speed)*(1-Math.exp(-dt/(speed<targetSpeed ? .125:.086)))
   const step=forward?Math.sign(gap)*Math.min(remaining,speed*dt*Math.abs(Math.cos(yaw))):0
   pos+=step
   if(remaining<.35){pos=target;speed=0}
   const rate=Math.abs(step)/Math.max(.001,dt*stride)
   const cadence=clamp(.84+rate*.57+.045*Math.sin(seconds*2.31),.8,1.99)
   const activity=clamp(rate/cadence+pivot*.8)
   effort+=(activity-effort)*(1-Math.exp(-dt/(activity>effort ? .07:.145)))
   if(effort<.01)effort=0
   const amount=Math.abs(step)*1920/Math.max(1,length)
   distance+=amount
   cycle+=dt*(cadence*clamp(rate*5)+pivot*.95)
   if((remaining>.35&&forward)||turn!==heading||effort)settle=0
   else settle+=dt
   stage.style.transform='translate3d('+pos+'px,0,0)'
   stage.style.opacity=y<3&&pos<2?'0':'1'
   draw(cycle,effort,yaw,seconds,{distance,pivot:pivot*Math.sign(heading-.5),reset})
   reset=false
   if((remaining>.35&&forward)||turn!==heading||effort||settle<.56)play()
   else fade=setTimeout(rest,80)
 }
 function play(){if(!raf&&visible&&!motion.matches&&!document.hidden)raf=requestAnimationFrame(tick)}
 toggle.hidden=false
 toggle.onclick=()=>{
   visible=!visible;stage.hidden=!visible
   toggle.textContent=visible?'Hide walking dog':'Show walking dog'
   if(visible)measure()
 }
 motion.addEventListener('change',measure)
 addEventListener('resize',measure)
 addEventListener('scroll',play,{passive:true})
 document.addEventListener('visibilitychange',play)
 measure()
 pos=clamp(startY/extent)*travel
 heading=turn=startY>last+10?1:0
}
