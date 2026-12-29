import {readdirSync,readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {catalog,options} from './dist/data.mjs'
let pages=readdirSync('dist',{recursive:true}).filter(x=>x.endsWith('.html'))
let links=0;const titles=new Set,desc=new Set
for (let path of pages){
 const body=readFileSync('dist/'+path,'utf8')
 for(let pattern of [/<h1>/g,/<title>/g,/<meta name="description"/g,/<link rel="canonical"/g,/<main /g,/<meta name="viewport"/g,/<html lang=/g])assert.equal(body.match(pattern)?.length,1,path)
 titles.add(body.match(/<title>(.*?)<\/title>/)[1]);desc.add(body.match(/meta name="description" content="(.*?)"/)[1])
 let data=JSON.parse(body.split('application/ld+json">')[1].split('</script>')[0]);assert(data.url.endsWith('/'+path.slice(0,-10)))
 let ids=Array.from(body.matchAll(/ id="([^"]+)"/g),x=>x[1]);assert.equal(ids.length,new Set(ids).size)
 for(let x of body.matchAll(/<img [^>]*>/g))assert(x[0].includes('alt='))
 for(let [,u] of body.matchAll(/(?:href|src)="(\/[^"]+)"/g)){links++;let p=u.split('?')[0];assert(existsSync('dist'+p+(p.endsWith('/')?'index.html':'')),u)}
}
assert.equal(titles.size,pages.length);assert.equal(desc.size,pages.length)
for(let p of catalog){for(let a of [p.img,...p.gallery])assert(existsSync('dist/'+a+'.webp'));p.prices.forEach((v,s)=>{if(v&&p.id<4)assert(options(p.id,s).length>0)})}
console.log(pages.length,'pages passed title, description, h1, language, viewport, main, canonical, JSON-LD, duplicate IDs, alt attribute and asset/link checks;',links,'internal references checked')
