import {chromium} from '../../shine-office/node_modules/playwright-core/index.mjs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:390,height:844}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
for(let i=1;i<=4;i++){
 await p.goto(new URL('index.html#'+i,import.meta.url).href)
 await p.waitForTimeout(400)
 await p.evaluate(()=>document.fonts.ready)
 await p.screenshot({path:i+'.png'})
 await p.click('.big')
 await p.click('canvas',{position:{x:60,y:150}})
 await p.click('.big')
 await p.click('.big')
 assert.equal(await p.innerText('h1'),'우군이네')
 await p.setViewportSize({width:320,height:690})
 assert(await p.evaluate(()=>document.body.scrollWidth===320))
 await p.setViewportSize({width:390,height:844})
}
await p.setViewportSize({width:1560,height:960})
await p.goto(new URL('index.html?compare',import.meta.url).href)
await p.waitForTimeout(400)
for(let i=0;i<3;i++){
 await p.evaluate(i=>document.querySelectorAll('nav').forEach(n=>n.children[i].click()),i)
 await p.waitForTimeout(200)
 await p.screenshot({path:['all','rooms','cast'][i]+'.png',fullPage:true})
}
assert.deepEqual(errors,[])
console.log('PASS')
}finally{await b.close()}
