import './build.mjs'
import {chromium} from '../../../shine-office/node_modules/playwright-core/index.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:390,height:844}})
p.setDefaultTimeout(3500)
const err=[]
p.on('pageerror',e=>{console.log(e.message);err.push(e.message)})
await p.goto(new URL('index.html',import.meta.url).href)
await p.evaluate(()=>document.fonts.ready)
for(let i=0;i<4;i++){
 await p.locator('#places button').nth(i).click()
 await p.locator('#shelf button').nth(i).click()
 if(i===1||i===2)await p.click('#light')
 await p.waitForTimeout(250)
 await p.screenshot({path:['sea','city','country','snow'][i]+'.png',fullPage:true})
}
await p.evaluate(()=>{for(const b of document.querySelectorAll('nav button')){b.click();for(let i=0;i<document.querySelectorAll('#shelf button').length;i++)document.querySelectorAll('#shelf button')[i].click()}})
await p.click('#dice')
await p.setViewportSize({width:320,height:680})
assert.equal(await p.evaluate(()=>document.body.scrollWidth),320)
await p.fill('input','우군')
await p.click('.go')
assert.equal(await p.innerText('strong'),'우군의 방')
await p.click('#end button')
assert.deepEqual(err,[])
const sheet=await b.newPage({viewport:{width:1620,height:868}})
await sheet.setContent('<style>body{display:flex;gap:12px;margin:12px;background:#412e40}img{width:390px;border-radius:16px}</style>'+['sea','city','country','snow'].map(n=>'<img src="data:image/png;base64,'+fs.readFileSync(n+'.png').toString('base64')+'">').join(''))
await sheet.screenshot({path:'compare.png',fullPage:true})
console.log('PASS')
}finally{await b.close()}
