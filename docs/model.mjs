import * as T from './three.js'
export function render(node){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1.45,.01,80)
 camera.position.z=7
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 const canvas=renderer.domElement;node.replaceChildren(canvas)
 const resize=new ResizeObserver(()=>{renderer.setSize(node.clientWidth,node.clientHeight,false);draw()})
 const shape=new T.Shape();shape.moveTo(-2.2,-1.47);shape.lineTo(2.2,-1.47);shape.quadraticCurveTo(2.32,-1.47,2.32,-1.35);shape.lineTo(2.32,1.35);shape.quadraticCurveTo(2.32,1.47,2.2,1.47);shape.lineTo(-2.2,1.47);shape.quadraticCurveTo(-2.32,1.47,-2.32,1.35);shape.lineTo(-2.32,-1.35);shape.quadraticCurveTo(-2.32,-1.47,-2.2,-1.47)
 const mat=new T.Group();scene.add(mat)
 const edge=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.016,bevelThickness:.012,bevelSize:.012,bevelSegments:4}),new T.MeshStandardMaterial({color:0x24334d,roughness:.76}));edge.position.z=-.008;mat.add(edge)
 const tex=document.createElement('canvas');tex.width=1600;tex.height=1024;let pen=tex.getContext('2d');pen.fillStyle='#9ed3fa';pen.fillRect(0,0,1600,1024)
 let seed=72;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let y=0;y<8;y++)for(let x=0;x<11;x++){pen.save();pen.translate(145*x+75,128*y+64);pen.rotate(rand()*6.28);let k=1.5+rand()*1.65;pen.scale(k,k);pen.translate(-26,-24);pen.fillStyle='#0d1722';for(let [a,b,r,s] of [[19,9,5,8],[33,9,5,8],[6,20,5,7],[46,20,5,7],[26,31,12,11],[17,37,8,8],[35,37,8,8]]){pen.beginPath();pen.ellipse(a,b,r,s,(a-26)/40,0,7);pen.fill()}pen.restore()}
 pen.setLineDash([6,4]);pen.strokeStyle='#354759';pen.lineWidth=2;pen.strokeRect(5,5,1590,1014)
 const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const face=new T.ShapeGeometry(shape),uv=face.attributes.uv,pos=face.attributes.position
 for(let j=0;j<pos.count;j++)uv.setXY(j,pos.getX(j)/4.64+.5,pos.getY(j)/2.94+.5)
 const finish=new T.MeshStandardMaterial({map,roughness:.58,side:T.DoubleSide})
 for(let sign of [-1,1]){let part=new T.Mesh(face,finish);part.position.z=.021*sign;part.scale.set(.979,.967,1);if(sign<0)part.rotation.y=Math.PI;mat.add(part)}
 scene.add(new T.HemisphereLight(0xffffff,0xd9e8ff,1.55));let light=new T.DirectionalLight(0xfff8ea,2);light.position.set(-3,5,6);scene.add(light)
 let open=false,portion=0,spreadAnim;let x=-.68,y=.25,anim,prev,down=false,stop=false
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 function draw(){edge.material.color.setRGB(.016+portion*.62,.03+portion*.70,.07+portion*.76);mat.children[1].position.z=-.021-portion*.99;mat.children[2].position.z=.021+portion*.99;camera.position.z=7+portion*2.5;mat.rotation.set(x,y,-.12,'YXZ');renderer.render(scene,camera)}
 function turn(target){cancelAnimationFrame(anim);let from=x,start=performance.now();function frame(t){let a=reduced?1:Math.min(1,(t-start)/950);x=from+(target-from)*(.5-.5*Math.cos(Math.PI*a));draw();if(a<1&&!stop)anim=requestAnimationFrame(frame)}anim=requestAnimationFrame(frame)}
 const layers=document.getElementById('layers3')
 layers.hidden=false
 function spread(flag){
   open=flag;layers.textContent=open?'Assemble mat':'Explode mat';cancelAnimationFrame(spreadAnim)
   y=.20;turn(open?-1.07:-.32)
   const from=portion, start=performance.now()
   function frame(now){const a=reduced?1:Math.min(1,(now-start)/850);portion=from+(Number(open)-from)*(.5-.5*Math.cos(Math.PI*a));draw();if(a<1&&!stop)spreadAnim=requestAnimationFrame(frame)}
   spreadAnim=requestAnimationFrame(frame)
 }
 layers.onclick=()=>spread(!open)
 resize.observe(node);turn(-.32)
 node.onpointerdown=e=>{cancelAnimationFrame(anim);node.setPointerCapture(e.pointerId);prev=e;down=true}
 node.onpointermove=e=>{if(!down)return;x+=(e.clientY-prev.clientY)*.012;y+=(e.clientX-prev.clientX)*.012;prev=e;draw()}
 node.onpointerup=node.onpointercancel=()=>down=false
 document.querySelector('#hint').textContent='Drag to rotate this 3D illustration or flip to see the second surface. See product photos for the actual print.'
 for(let id of ['flip','reset']){let b=document.getElementById(id);b.hidden=false;b.onclick=()=>{if(id==='reset'){spread(false);return}turn(id==='flip'?x+Math.PI:-.32)}}
 return ()=>{stop=true;cancelAnimationFrame(spreadAnim);cancelAnimationFrame(anim);resize.disconnect();edge.geometry.dispose();edge.material.dispose();map.dispose();face.dispose();finish.dispose();renderer.dispose()}
}
