import './build.mjs'
import {chromium} from '../../../shine-office/node_modules/playwright-core/index.mjs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
const page=await browser.newPage({viewport:{width:390,height:844}})
page.setDefaultTimeout(9000)
const errors=[]
page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
await page.goto(new URL('index.html',import.meta.url).href)
await page.evaluate(()=>document.fonts.ready)
async function shot(n){await page.waitForTimeout(260);await page.screenshot({path:n+'.png',fullPage:true})}
await shot('morning')
assert.deepEqual(errors,[])
await page.click('#go')
await page.click('#heads button:nth-child(2)')
await page.fill('input','초이')
await page.click('form .primary')
assert.equal(await page.innerText('h1'),'초이의 방')
await shot('mine')
await page.click('#light')
await page.click('#go')
await page.click('#go')
await shot('night')
await page.click('#visit')
for(const [width,height] of [[320,640],[1280,900]]){
 await page.setViewportSize({width,height})
 assert.equal(await page.evaluate(()=>document.body.scrollWidth),width)
 await shot('screen'+width)
}
assert.deepEqual(errors,[])
console.log('ok')
}finally{await browser.close()}

