export const sizes=['Exam table · 23″ × 36″','Walk-on scale · 20″ × 42″','Cat scale · 9″ × 18.5″','Three sizes','One size','10 mats']
export const colors={'Light blue':'#abd8f6','Royal blue':'#1950c8','Gray':'#93999b','White':'white','Navy blue':'#142956'}
export const catalog=[
['Standard Paw Print Mat','standard-paw-print-mat','1_8','Black or white paw prints on a reversible mat with a bound edge. Choose the exam or scale size to match your equipment.',[5995,6495],['1_5','1_6','1_4','1_7','0_5']],
['Solid Color Mat','solid-color-mat','2_6','A clean, solid surface for exam rooms, scales and grooming tables. The same wipeable finish on both sides makes it easy to turn between uses.',[5995,6495,3895],['8_4','8_5','2_5','0_6']],
['Premium Duo-tone Mat','premium-duo-tone-pet-mat','3_5','Switch between a colored surface and a contrasting reverse. Both sides feature the signature paw print and a bound edge.',[6495,6995],['3_7','3_5','3_6','0_7']],
['Cat Scale Mat','cat-scale-mat','9_3','A compact, solid-color mat for small patients. Measure the flat platform of your scale before choosing this size.',[0,0,3895],['6_6','2_4']],
['Starter Package','starter-package','8_2','Equip a treatment room with one exam mat, one walk-on scale mat and one cat scale mat. Confirm your color mix with the team.',[0,0,0,15800],['1_8','2_6']],
['Custom 10-Mat Package','custom-10-mat-package','6_9','Plan a branded order for your clinic. Request a proof and confirm pricing, artwork, setup fees and delivery with our team.',[0,0,0,0,0,117900],['4_2']],
['Pet Hair Remover Roller','pet-hair-remover-roller','6_7','Pick up loose pet hair from upholstered furniture between visits.',[0,0,0,0,1499],[]],
['Self-Cleaning Slicker Brush','self-cleaning-slicker-brush','6_10','A grooming brush with a release mechanism for removing collected fur.',[0,0,0,0,999],[]]
].map(([name,slug,img,desc,prices,gallery],id)=>({name,slug,img,desc,prices,gallery,id,path:'/nofear-pet-mats/product/'+slug+'/',start:Math.min(...prices.filter(Boolean))}))
export const money=n=>'$'+(n/100).toFixed(2)
export const options=(i,s)=>Object.keys(colors).filter((c,j)=>i===0||i===2&&j<3&&!(s===0&&j===2||s===1&&j===0)||[1,3].includes(i)&&(s===2?j!==4:j!==0))
export const page=(p,s)=>p.path+(p.prices[s]?'?size='+s:'')
export const card=(p,s=-1)=>`<a class="card" href="${page(p,s)}"><div><img loading="lazy" decoding="async" src="/nofear-pet-mats/sm-${p.img}.webp" alt=""></div><h3>${p.name}</h3><span>${s<0&&p.prices.filter(Boolean).length>1?'From ':''}${money(p.prices[s]||p.start)}</span></a>`
export const icons={
bag:'M4 7h16l1 14H3L4 7ZM8.5 9V6a3.5 3.5 0 0 1 7 0v3',
search:'M17 10.5a6.75 6.75 0 1 1-13.5 0 6.75 6.75 0 1 1 13.5 0ZM15.5 15.5l5 5',
menu:'M3 6h18M3 12h18M3 18h18',close:'M5 5l14 14M19 5 5 19',down:'M6 9l6 6 6-6',
truck:'M2 17V5h12v12H8m-6 0h2m10-9h4l4 5v4h-2m-4 0h-2M8 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
ruler:'M2 16 16 2l6 6L8 22ZM6 12l3 3m0-6 2 2m1-5 3 3',
vet:'M4 3H2v5a5 5 0 0 0 10 0V3h-2M7 13v2a6 6 0 0 0 12 0v-3m2.6-2.7a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 1 1 5.2 0Z',
shield:'M12 2q4 3 9 3 1 13-9 17Q2 18 3 5q5 0 9-3ZM8 11.5l3 3 5-6',
drop:'M10 3Q3 12 3 15a7 7 0 0 0 14 0q0-2-3-6M6.5 15q.2 3 3.5 3m8-17q0 5-4 5 4 0 4 5 0-5 4-5-4 0-4-5',
layers:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
cube:'M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5m-9 5v10',
phone:'M5 3h4l1 5-3 2q2 5 7 7l2-3 5 1v4q-2 4-9-1Q5 14 3 6Z'}
export const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[k]}"/></svg>`
