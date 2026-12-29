import {catalog as list,options,sizes,colors,money,card,page,icon} from './data.mjs'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], modal=$('dialog'),box=$('#inside'), prod=$('#product'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let cart=[],dispose,slide=0
try{cart=JSON.parse(localStorage.nofearPetMats||'[]').filter(x=>list[x.i]?.prices[x.s]&&Number.isInteger(x.n)&&x.n>0&&x.n<=999&&(!x.c||Object.hasOwn(colors,x.c))&&[x.i,x.s].every(Number.isInteger))}catch{}
function save(){try{localStorage.nofearPetMats=JSON.stringify(cart)}catch{}const total=cart.reduce((a,x)=>a+x.n,0);$('#count').textContent=total;$('#count').parentElement.setAttribute('aria-label','Shopping bag, '+total+(total===1?' item':' items'))}
save()
function show(title,html,model=false){
 dispose?.();dispose=null;modal.classList.toggle('model',model);$('#heading').textContent=title;box.innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0;$('#close').focus({preventScroll:true})
}
$('#close').onclick=()=>modal.close()
modal.onclose=()=>{dispose?.();dispose=null}
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()}
const btn=(k,t,cls='')=>`<button data-pop="${k}" class="btn ${cls}">${t}</button>`
const step=(n,id='item')=>`<div class="qty"><button data-step="-1" data-id="${id}" aria-label="Decrease quantity" ${n===1?'disabled':''}>−</button><span aria-live="polite">${n}</span><button data-step="1" data-id="${id}" aria-label="Increase quantity" ${n===999?'disabled':''}>+</button></div>`
const link=p=>`<a class="line" href="${p.path}"><img alt="" src="/nofear-pet-mats/thumb-${p.img}.webp"><span><strong>${p.name}</strong><br>${money(p.start)}${p.prices.filter(Boolean).length>1?' and up':''}</span></a>`
function bag(check=false){
 if(!cart.length)return show('Your bag','<p>Your shopping bag is empty.</p><a href="/nofear-pet-mats/products/" class="btn">Shop all products</a>'+btn('find','Find my mat','outline'))
 let sum=0
 let html=cart.map(({i,s,c,n},k)=>{
 const p=list[i],total=p.prices[s]*n;sum+=total
 return `<div class="line"><img src="/nofear-pet-mats/thumb-${p.img}.webp" alt=""><div><a href="${page(p,s)}"><strong>${p.name}</strong></a><p>${sizes[s]} ${c?'· '+c:''}</p><div class="row">${check?'Qty '+n:step(n,k)}<strong>${money(total)}</strong></div>${check?'':`<button class="remove" data-remove="${k}">Remove</button>`}</div></div>`}).join('')
 const message=cart.map(({i,s,c,n})=>n+' × '+list[i].name+' / '+sizes[s]+' '+c).join('\n')
 show(check?'Review your order':'Your bag',html+`<h3 class="row" style="margin:24px 0">Subtotal <span aria-live="polite">${money(sum)}</span></h3><p class="fine">Shipping, tax and current offers are confirmed by the store.</p>`+(check?`<p>This preview does not collect payments. Send your selection to NoFear for confirmation or shop on the live store. Your preview bag stays here.</p><a class="btn" href="mailto:info@nofearpetmats.com?subject=Order%20inquiry&body=${encodeURIComponent('Please confirm availability and total for:\n'+message)}">Draft order inquiry</a><a class="btn outline" href="https://nofearpetmats.com/products/">Visit live store</a>`+btn('cart','Edit bag','outline'):btn('review','Review order')+'<button data-pop="dismiss">Continue shopping</button>'))
}
const pops={
 dismiss:()=>modal.close(),cart:()=>bag(),review:()=>bag(true),
 menu:()=>show('Menu','<a href="/nofear-pet-mats/products/">Shop all products</a>'+$('nav').innerHTML+btn('find','Find my mat')),
 shop:()=>show('Shop mats','<a class="btn" href="/nofear-pet-mats/products/">Shop all products</a>'+list.slice(0,5).map(link).join('')+'<a href="/nofear-pet-mats/products/?filter=3">Grooming accessories</a>'),
 search:()=>{show('Search NoFear','<input type="search" aria-label="Search products" placeholder="Search mats, sizes and accessories"><div id="results"></div>')
 let input=$('#inside input');input.oninput=()=>{let q=input.value.toLowerCase().trim();$('#results').innerHTML=list.filter(p=>[p.name,p.desc,...p.prices.map((v,i)=>v?sizes[i]:'')].join(' ').toLowerCase().includes(q)).map(link).join('')||'<p>No matching products. Try “exam” or “cat”.</p>'+btn('find','Find my mat')};input.oninput();input.focus()},
 find:()=>show('Find my mat','<p>What are you fitting?</p>'+['Veterinary exam table','Grooming table','Walk-on scale','Cat scale'].map((x,i)=>`<button class="choice" data-use="${i}">${x}</button>`).join('')+'<a href="/nofear-pet-mats/custom-logo-mats/">I need a custom size</a>'),
 model:async()=>{show('Explore the Paw Print Mat','<div id="viewer"><img src="/nofear-pet-mats/1_8.webp" alt="Light blue paw print mats"></div><p id="hint">Preparing the interactive mat…</p><div class="actions"><button id="flip" class="btn" hidden>Flip mat</button><button id="layers3" class="btn outline" hidden>Explode mat</button><button id="reset" hidden>Reset view</button><a href="'+list[0].path+'">Shop this mat</a></div>',true)
 let v=$('#viewer')
 try{const {render}=await import('./model.mjs');if(v.isConnected&&modal.open)dispose=render(v)}catch{if(v.isConnected){$('#hint').textContent='3D needs WebGL. Use the product gallery to view this mat.';v.innerHTML='<img src="/nofear-pet-mats/1_8.webp" alt="Light blue paw print mats">'}}}
}
const query=new URLSearchParams(location.search)
let p=prod&&list[+prod.dataset.id],s=p&&(p.prices[+query.get('size')]?+query.get('size'):p.prices.findIndex(Boolean)),c=p&&options(p.id,s)[0]||'',n=1
function photo(img){$('#mainphoto').srcset='/nofear-pet-mats/mid-'+img+'.webp 640w, /nofear-pet-mats/'+img+'.webp 1024w';$('#mainphoto').src='/nofear-pet-mats/'+img+'.webp';all('[data-img]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.img===img))}
function choose(){
 const opts=options(p.id,s)
 if(!opts.includes(c))c=opts[0]||''
 $('#price').textContent=money(p.prices[s])
 $('#choose').innerHTML=`<strong>${p.id<4?'Size':'Package'}</strong>${p.prices.map((v,j)=>v?`<button class="choice" data-size="${j}" aria-pressed="${s===j}">${sizes[j]}</button>`:'').join('')}${c?`<div class="filters">${opts.map(x=>`<button data-color="${x}" aria-pressed="${c===x}"><i style="background:${colors[x]}"></i>${x}</button>`).join('')}</div>`:'<br><br>'}${p.id===5?'<a class="btn" href="/nofear-pet-mats/custom-logo-mats/">Request a quote</a>':`<div class="actions">${step(n)}<button class="btn" id="add">Add to bag · ${money(p.prices[s]*n)}</button></div>`}`
}
if(p){choose();photo(p.img)}
function filter(i){
 all('[data-filter]').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 all('.products .card').forEach((el,j)=>el.hidden=i>0&&i!==(j<4?1:j<6?2:3))
}
if($('.filters [data-filter]'))filter([1,2,3].includes(+query.get('filter'))?+query.get('filter'):0)
const slides=[
['hero','Veterinarian designed','Steady paws.','Calmer visits.','Non-slip mats for veterinary exams, grooming tables and scales. Designed for comfort. Built for daily care.','Shop all mats','/nofear-pet-mats/products/','#d4e8f9','Golden retriever resting on a blue paw print mat'],
['cat','Cats & small pets','Small paws.','A softer step.','Give cats and small pets a steady surface for weigh-ins with a mat sized for compact scales.','Shop cat mats','/nofear-pet-mats/cat-small-animal-mats/','#dfcef4','Tabby kitten on light blue mats'],
['groom','Grooming salons','Fresh coats.','Steady feet.','Give pets a secure place to stand through every trim with a wipe-clean grooming table mat.','Shop grooming','/nofear-pet-mats/grooming-table-mats/','#cae8dc','Bichon on a royal blue grooming mat']]
async function switchSlide(i){
 slide=i;let [src,k,h,e,d,t,path,bg,alt]=slides[i],pic=new Image();pic.sizes=$('#campaign').sizes;pic.srcset='/nofear-pet-mats/sm-'+src+'.webp 840w, /nofear-pet-mats/md-'+src+'.webp 1440w, /nofear-pet-mats/'+src+'.webp 1942w';pic.src='/nofear-pet-mats/'+src+'.webp';await pic.decode();if(i!==slide)return
 $('#hero').style.setProperty('--bg',bg);$('#campaign').srcset=pic.srcset;$('#campaign').src=pic.src;$('#campaign').alt=alt;$('.intro .kicker').innerHTML=icon('vet')+k;$('.intro h1').innerHTML=h+'<br><em>'+e+'</em>';$('.intro p').textContent=d;$('.intro a').textContent=t;$('.intro a').href=path;all('[data-slide]').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 if(!reduce)for(let el of [$('#campaign'),$('.intro')])el.animate([{opacity:.35},{opacity:1}],{duration:420})
}
if($('#hero')){let start;$('#hero').ontouchstart=e=>start=e.touches[0].clientX;$('#hero').ontouchend=e=>{let dx=start-e.changedTouches[0].clientX;if(Math.abs(dx)>70)switchSlide((slide+(dx>0?1:2))%3)}}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const a=b.dataset
 if(a.pop)return pops[a.pop]()
 if(a.slide)return switchSlide(+a.slide)
 if(a.filter)return filter(+a.filter)
 if(a.use){let j=[0,0,1,2][+a.use];return show('Check your fit',`<p>Measure the usable surface, excluding raised edges and clamps. Does this size fit?</p><button class="choice" data-fit="${j}">${sizes[j].split(' · ')[1]} fits</button><a href="/nofear-pet-mats/custom-logo-mats/">Request custom dimensions</a>`+btn('find','Back','outline'))}
 if(a.fit){let j=+a.fit;return show('Recommended mats',`<p>${sizes[j]}</p><div class="products">${(j===2?[list[3]]:list.slice(0,3)).map(x=>card(x,j)).join('')}</div>`+btn('find','Start again','outline'))}
 if(a.remove){cart.splice(+a.remove,1);save();bag();(all('.remove')[Math.min(+a.remove,cart.length-1)]||$('#inside a'))?.focus();return}
 if(a.step){
 let k=+a.id,inc=+a.step
 if(a.id==='item'){n=Math.max(1,Math.min(999,n+inc));choose()}
 else{cart[k].n=Math.min(999,Math.max(1,cart[k].n+inc));save();let pos=modal.scrollTop;bag();modal.scrollTop=pos}
 (document.querySelector(`[data-id="${a.id}"][data-step="${a.step}"]:not(:disabled)`)||document.querySelector(`[data-id="${a.id}"][data-step]:not(:disabled)`))?.focus({preventScroll:true});return}
 if(a.img)return photo(a.img)
 if(a.size||a.color){if(a.size)s=+a.size;else c=a.color;choose()
 const j=Object.keys(colors).indexOf(c);photo((p.id===0?['1_5','1_6','1_4','1_7']:p.id===2?['3_7','3_5','3_6']:['2_4','8_5',null,'2_5'])[j]||p.img)
 $(a.size?`[data-size="${s}"]`:`[data-color="${c}"]`).focus({preventScroll:true})}
 if(b.id==='add'){let item=cart.find(x=>x.i===p.id&&x.s===s&&x.c===c);if(item)item.n=Math.min(item.n+n,999);else cart.push({i:p.id,s,c,n});save();n=1;choose();bag()}
})
if($('#quote'))$('#quote').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target),draft='Business: '+f.get('business')+'\nQuantity: '+f.get('quantity')+'\nDetails: '+f.get('details');show('Your quote request','<p style="white-space:pre-wrap;overflow-wrap:anywhere" id="draft"></p><p>Attach your artwork in your email app and send to info@nofearpetmats.com.</p><a class="btn" href="mailto:info@nofearpetmats.com?subject=Custom%20mat%20quote&body='+encodeURIComponent(draft)+'">Open email draft</a>'+btn('dismiss','Edit details','outline'));$('#draft').textContent=draft}
if(!reduce&&'IntersectionObserver'in window){const io=new IntersectionObserver(items=>items.forEach(x=>{if(x.isIntersecting){x.target.classList.add('appear');io.unobserve(x.target)}}));all('.split>div,.uses,.space .products').forEach(x=>io.observe(x))}

if($('#inside-mat')){
 const section=$('#inside-mat'),range=$('#explode'),scene=$('.showcase'),toggle=$('#separate')
 let manual=false,frame=0,autoframe=0
 const addTexture=()=>section.style.setProperty('--texture','url(/nofear-pet-mats/1_5.webp)')
 if('IntersectionObserver'in window){
  const io=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){addTexture();io.disconnect()}},{rootMargin:'400px'})
  io.observe(section)
 }else addTexture()
 function setLayers(v){
  v=Math.max(0,Math.min(100,Math.round(v)))
  range.value=v;$('#percent').value=v+'%';toggle.textContent=v>50?'Assemble mat':'Explode mat'
  section.style.setProperty('--gap',Math.round(v*Math.min(1.42,scene.clientWidth*.0022))+'px')
  section.style.setProperty('--tilt',(52+v*.1)+'deg')
  section.style.setProperty('--twist',(-19+v*.09)+'deg')
 }
 range.oninput=()=>{manual=true;cancelAnimationFrame(frame);setLayers(+range.value)}
 toggle.onclick=()=>{manual=true;cancelAnimationFrame(frame);let start=performance.now(),from=+range.value,to=from>50?0:100
   function move(t){let a=reduce?1:Math.min(1,(t-start)/880);setLayers(from+(to-from)*(.5-.5*Math.cos(a*Math.PI)));if(a<1)frame=requestAnimationFrame(move)}
   frame=requestAnimationFrame(move)
 }
 function reveal(){if(manual||reduce||autoframe)return
  autoframe=requestAnimationFrame(()=>{autoframe=0;const r=scene.getBoundingClientRect();if(!manual&&r.top<innerHeight&&r.bottom>0)setLayers((innerHeight-r.top-r.height*.22)/Math.min(innerHeight*.46,r.height*.88)*100)})
 }
 addEventListener('scroll',reveal,{passive:true});addEventListener('resize',()=>manual?setLayers(+range.value):reveal())
}
if($('#equipment')&&!reduce){
 const startY=scrollY
 const loadGuide=()=>import('./walk.mjs').then(module=>module.walk(startY))
 if(scrollY>0)loadGuide()
 else addEventListener('scroll',loadGuide,{once:true,passive:true})
}

for(const anchor of all('header nav a')){
 if(anchor.pathname===location.pathname)anchor.setAttribute('aria-current','page')
}
if(!reduce&&matchMedia('(hover:hover)').matches){
 document.addEventListener('pointermove',event=>{
   const panel=event.target.closest('.uses a,.products .card')
   if(!panel)return
   const bounds=panel.getBoundingClientRect()
   const x=(event.clientX-bounds.left)/bounds.width
   const y=(event.clientY-bounds.top)/bounds.height
   panel.style.setProperty('--x',x*100+'%')
   panel.style.setProperty('--y',y*100+'%')
   panel.style.setProperty('--rx',(0.5-y)*8+'deg')
   panel.style.setProperty('--ry',(x-0.5)*9+'deg')
 },{passive:true})
}
