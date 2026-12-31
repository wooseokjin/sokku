import {spawnSync} from 'node:child_process'
import {resolve} from 'node:path'
import {chromium} from '../shine-office/node_modules/playwright-core/index.mjs'
import assert from 'node:assert/strict'
const url='http://127.0.0.1:18352/'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage(),q=await b.newPage({viewport:{width:320,height:660}})
 for(const t of [p,q]){
 await t.route(url+'**',async route=>{
 const req=route.request()
 if(!req.url().endsWith('/api.php'))return route.fulfill({path:'public/index.html',contentType:'text/html; charset=utf-8'})
 const input=req.postData()
 const {stdout}=spawnSync('C:/php/php-cgi.exe',['-d','extension=pdo_sqlite'],{input,encoding:'utf8',windowsHide:true,env:{...process.env,REDIRECT_STATUS:'200',SCRIPT_FILENAME:resolve('public/api.php'),SCRIPT_NAME:'/api.php',DOCUMENT_ROOT:resolve('public'),REMOTE_ADDR:'127.0.0.1',REQUEST_METHOD:'POST',HTTP_COOKIE:(await req.allHeaders()).cookie||'',HTTP_X_BANGGEUT:req.headers()['x-banggeut'],CONTENT_TYPE:'application/json',CONTENT_LENGTH:String(Buffer.byteLength(input))}})
 const [head,body]=stdout.replaceAll('\r','').split('\n\n')
 const cookie=head.match(/Set-Cookie: (.*)/i)?.[1]
 if(!body||body.includes('error'))console.log(head,body)
 await route.fulfill({status:Number(head.match(/Status: (\d+)/)?.[1]||200),headers:cookie?{'set-cookie':cookie}:{},contentType:'application/json',body})
 })
 t.setDefaultTimeout(4000)
 t.on('pageerror',console.error)
 }
 const click=(t,k)=>t.click('[data-do="'+k+'"]')
 await p.goto(url)
 await click(p,'create')
 await p.fill('input','우군')
 await p.click('form .gold')
 await click(p,'invite')
 const link=await p.inputValue('input')
 await p.goto('about:blank')
 await q.goto(link)
 await click(q,'trick')
 await q.fill('input','초이')
 await click(q,'act:rock')
 await q.waitForSelector('[data-do=stop]')
 const mine=t=>t.evaluate(async()=>await (await fetch('api.php',{method:'POST',headers:{'X-Banggeut':1},body:JSON.stringify({op:'mine'})})).json())
 assert.deepEqual((await mine(q)).records,[])
 await q.close()
 await p.goto(url)
 await click(p,'cctv')
 await p.waitForTimeout(2050)
 assert.match(await p.innerText('#say'),/무응답/)
 assert.equal((await mine(p)).records[0].n,'초이')
 console.log('PASS')
}finally{await b.close()}
