import {cpSync,readdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const prefix='/nofear-pet-mats'
cpSync('dist','docs',{recursive:true})
writeFileSync('docs/.nojekyll','')
let references=0
for (const path of readdirSync('docs',{recursive:true})){
 if(!/\.(html|css|mjs)$/.test(path)) continue
 const file='docs/'+path
 let s=readFileSync(file,'utf8')
 // Keep production canonical URLs and external shop links intact.
 s=s.replace(/(src="|href="|srcset="|imagesrcset="|url\(|, )\/(?!\/)/g,'$1'+prefix+'/')
 if(['app.mjs','walk.mjs','data.mjs'].includes(path)){
   s=s.replace(/'\/(?=[a-z0-9])/gi,"'"+prefix+'/').replaceAll(".src='/'",".src='"+prefix+"/'").replaceAll('localStorage.nofear','localStorage.nofearPetMats')
 }
 if(path.endsWith('.html')){
   for(const m of s.matchAll(/(?:href|src|srcset|imagesrcset)="(\/[^"]+)"|url\((\/[^)]+)\)/g)){
     for(const value of (m[1]||m[2]).split(', ')){
       const dest=value.split(/[?# ]/)[0]
       assert(dest.startsWith(prefix+'/'),dest)
       assert(existsSync('docs'+dest.slice(prefix.length)+(dest.endsWith('/')?'index.html':'')),dest)
       references++
     }
   }
 }
 writeFileSync(file,s)
}
console.log(references,'project links and assets checked')
