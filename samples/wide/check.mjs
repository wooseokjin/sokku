import './build.mjs'
import {chromium} from '../../../shine-office/node_modules/playwright-core/index.mjs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1440,height:900}})
const errors=[]
p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
p.setDefaultTimeout(3500)
await p.goto(new URL('index.html',import.meta.url).href)
await p.evaluate(()=>document.fonts.ready)
async function shot(name){await p.waitForTimeout(270);await p.screenshot({path:name+'.png'})}
await shot('day')
await p.click('#light')
await shot('night')
await p.click('[aria-label=금붕어]')
assert.match(await p.innerText('#speak'),/밥/)
await p.click('#go')
await p.click('#heads button:nth-child(3)')
await p.fill('input','우군')
await p.click('form .primary')
await p.click('#go')
await p.click('#go')
await shot('visit')
await p.click('#visit')
await p.click('#light')
for(let [width,height] of [[1920,1080],[1366,768],[1024,768],[390,844]]){
 await p.setViewportSize({width,height})
 assert.equal(await p.evaluate(()=>document.body.scrollWidth),width)
 const rect=await p.locator('#go').boundingBox()
 assert(rect.y+rect.height<=height)
 if(width===1366||width===390)await shot('size'+width)
}
assert.deepEqual(errors,[])
console.log('PASS')
}finally{await b.close()}
