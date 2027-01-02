// 방 꾸미기 미리보기, 저장, 재방문, 친구 초대와 화면 크기를 검사한다.
// Chrome 여러 환경 + PHP CGI + 임시 SQLite. 실제 인터넷 통신 검사는 아니다. 로컬 DB(banggeut-private)는 건드리지 않는다.
import {spawnSync} from 'node:child_process'
import {mkdtempSync,mkdirSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from '../shine-office/node_modules/playwright-core/index.mjs'
const win=process.platform==='win32',cgi=process.env.SOKKU_CGI||(win?'C:/php/php-cgi.exe':'php-cgi')
const url='http://127.0.0.1:18352/sokku/',tmp=mkdtempSync(join(tmpdir(),'sokku-')),docs=join(tmp,'public');mkdirSync(docs)
const shots=process.env.SOKKU_SHOTS
let ip='127.0.0.1'
const php=(input,cookie='',header='1')=>{
 const {stdout,stderr}=spawnSync(cgi,win?['-d','extension=pdo_sqlite']:[],{input,encoding:'utf8',windowsHide:true,env:{...process.env,REDIRECT_STATUS:'200',SCRIPT_FILENAME:resolve('public/api.php'),SCRIPT_NAME:'/sokku/api.php',DOCUMENT_ROOT:docs,REMOTE_ADDR:ip,REQUEST_METHOD:'POST',HTTP_COOKIE:cookie,HTTP_X_BANGGEUT:header,CONTENT_TYPE:'application/json',CONTENT_LENGTH:String(Buffer.byteLength(input))}})
 const [head,body]=stdout.replaceAll('\r','').split('\n\n')
 assert(body,stderr||head)
 return {status:Number(head.match(/Status: (\d+)/)?.[1]||200),cookie:head.match(/Set-Cookie: (.*)/i)?.[1],body}
}
const raw=(op,args={},cookie)=>{const r=php(JSON.stringify({op,...args}),cookie);return [r.status,JSON.parse(r.body),r.cookie?.split(';')[0]]}
const b=await chromium.launch({channel:'chrome'})
const errors=[]
async function phone(w=390,h=844){
 const c=await b.newContext({viewport:{width:w,height:h}}),t=await c.newPage()
 t.setDefaultTimeout(5000);t.on('pageerror',e=>errors.push(e.message))
 await t.route(url+'**',async route=>{
  const q=route.request()
  if(!q.url().endsWith('/api.php'))return route.fulfill({path:'public/index.html',contentType:'text/html; charset=utf-8'})
  const r=php(q.postData(),(await q.allHeaders()).cookie||'',q.headers()['x-banggeut'])
  await route.fulfill({status:r.status,headers:r.cookie?{'set-cookie':r.cookie}:{},contentType:'application/json',body:r.body})
 })
 return t
}
const click=(t,k)=>t.click('[data-do="'+k+'"]')
const said=(t,re)=>t.waitForFunction(s=>new RegExp(s).test(document.querySelector('#say').textContent),re.source,{timeout:9000})
const put=(t,n,v)=>t.fill('dialog [name='+n+']',v)
const move=async(t,n)=>{if(n!==undefined)await t.fill('#editor [name=nick]',n);await t.click('#move')}
const items=t=>t.evaluate(()=>Object.keys(marks(records)).sort())
const snap=async(t,n)=>{if(shots){await t.waitForTimeout(250);await t.screenshot({path:join(shots,n+'.png')})}}
const fits=async t=>assert(await t.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('dialog[open]')].every(d=>d.scrollWidth<=d.clientWidth+1)))
const prank=async(t,a,n)=>{await click(t,'trick');if(n!==undefined)await put(t,'nick',n);await click(t,'act:'+a);await t.click('nav [data-do=flee]',{timeout:9000});await t.waitForSelector('nav [data-do=trick]')}
try{
 const p=await phone();await p.goto(url);await click(p,'create');await click(p,'region:city')
 assert.deepEqual(await p.evaluate(()=>placement),{})
 assert.equal(await p.evaluate(()=>touched(19,205,view)),'')
 await click(p,'interior')
 const choose=async (i,x)=>{await click(p,'decorTab:'+i);await click(p,'finish:'+x)}
 for(let i=0;i<5;i++)await choose(i,[2,1,2,3,2][i])
 await snap(p,'room');await fits(p);await click(p,'character');await click(p,'part:1');await snap(p,'character')
 await click(p,'layout')
 for(const [n,text] of [[1,/고양이|쓰다듬/],[2,/낮잠/],[0,/산책|왕/]]){
  await click(p,'layoutTab:2');await click(p,'model:'+n)
  await p.waitForTimeout(250)
  assert.equal(await p.evaluate(()=>touched(158,175,view)),'')
  assert.match(await p.evaluate(()=>lines[touched(...spot.pet,view)][0]),text)
 }
 await click(p,'layoutTab:0');await click(p,'model:2');await snap(p,'bed')
 // 화면의 가구를 직접 끌어 배치한다. 기존 아홉 자리에 없는 좌표도 그대로 저장한다.
 const stage=await p.locator('#stage').boundingBox()
 const point=(x,y)=>p.mouse.move(stage.x+stage.width*x/200,stage.y+stage.height*y/304)
 const dragTo=async(x,y,u,v)=>{await point(x,y);await p.mouse.down();await point(u,v);await p.mouse.up()}
 await dragTo(143,188,132,182)
 assert.deepEqual(await p.evaluate(()=>placement.bed),[132,201,0])
 await click(p,'layoutTab:1');await click(p,'model:1');await snap(p,'desk')
 await dragTo(55,194,132,188)
 assert.deepEqual(await p.evaluate(()=>placement.desk),[55,207,0],'가구 겹침 방지')
 await click(p,'layoutTab:2');await click(p,'model:2');await snap(p,'pet')
 const plan=await p.evaluate(()=>layout)
 assert.deepEqual(plan,[2,1,2,169,233,31,233])
 await click(p,'layoutTab:3');await click(p,'prop:3');await click(p,'prop:0')
 await click(p,'store');assert(!await p.evaluate(()=>placement.chair))
 await click(p,'prop:0');await click(p,'rotate')
 await dragTo(138,226,100,248)
 const things={curtain:true,rug:true,pet:true,bed:[132,201,0],desk:[55,207,0],plant:[95,181,0],chair:[100,258,1]}
 assert.deepEqual(await p.evaluate(()=>placement),things)
 await move(p,'소꾸');await p.waitForSelector('[data-do=invite]');assert(!await p.isVisible('dialog'));await p.reload();await p.waitForSelector('[data-do=invite]')
 assert.equal(await p.evaluate(()=>decor),'21232')
 assert.deepEqual(await p.evaluate(()=>layout),plan)
 assert.deepEqual(await p.evaluate(()=>placement),things)
 await click(p,'invite');const link=await p.inputValue('dialog input');await click(p,'close')
 const q=await phone(320,568);await q.goto(link);await q.waitForSelector('[data-do=trick]')
 assert.equal(await q.evaluate(()=>decor),'21232');await snap(q,'friend')
 assert.deepEqual(await q.evaluate(()=>layout),plan)
 assert.deepEqual(await q.evaluate(()=>placement),things)
 await click(q,'trick');assert.match(await q.innerText('[data-do="act:dog"]'),/토끼/);await click(q,'close')
 await click(p,'wear');await click(p,'layout');await click(p,'swap');await click(p,'layoutTab:3');await click(p,'store');await click(p,'undo')
 assert.deepEqual(await p.evaluate(()=>placement),things)
 assert.deepEqual(await p.evaluate(()=>layout),plan)
 await click(p,'wear');await click(p,'interior');await choose(0,3);await click(p,'undo')
 assert.equal(await p.evaluate(()=>decor),'21232')
 assert.deepEqual(await p.evaluate(()=>layout),plan)
 await click(p,'wear');await click(p,'interior');await choose(0,1);await choose(2,1);await choose(3,1);await choose(4,1)
 await snap(p,'pink');await click(p,'layout');await click(p,'swap')
 await click(p,'layoutTab:2');await click(p,'model:1');await move(p);await p.waitForSelector('[data-do=invite]')
 await q.reload();await q.waitForSelector('[data-do=trick]');assert.equal(await q.evaluate(()=>decor),'11111')
 assert.deepEqual(await q.evaluate(()=>layout),[2,1,1,169,233,31,233])
 assert.deepEqual(await q.evaluate(()=>placement),{...things,bed:[55,207,1],desk:[132,201,1]})
 await click(q,'book');await click(q,'mask');assert(!await q.isVisible('[data-do=interior]'));assert(!await q.isVisible('[data-do=layout]'));await click(q,'undo');await click(q,'close')
 await prank(q,'dog','친구');await p.reload();await p.waitForSelector('.new');await click(p,'cctv');await p.waitForSelector('[data-do=again]',{timeout:12000})
 assert.equal(await p.evaluate(()=>decor),'11111')
 const base={n:'맥북',look:[1,2,9,21,21,1]}
 for(const decor of ['80000','0','00000x',[0,0,0,0,0]])assert.equal(raw('create',{...base,decor})[0],400)
 for(const layout of [[0,0,3,169,233,31,233],[0,1,1,169,233,169,233],[1,1,0,9,233,31,233],[],false])assert.equal(raw('create',{...base,layout})[0],400)
 for(const props of ['x',[],[1,11,0,0,0],[20,0,0,0,0],[10,0,0,0,0]])assert.equal(raw('create',{...base,props})[0],400)
 for(const placement of [false,'x',{bad:true},{bed:[2,219,0]},{chair:[100,164,0]},{rock:[80,258,9]},{pet:2}])assert.equal(raw('create',{...base,placement})[0],400)
 // 기존 방에는 자유 배치 정보가 없다. 첫 편집 후에도 나머지 위치와 방향을 보존한다.
 const [,legacy,cookie]=raw('create',{...base,layout:[2,1,2,143,269,31,233],props:[13,1,0,2,9]})
 const saved=raw('mine',{},cookie)[1].mine
 assert.equal(saved.placement,null)
 const prev=await p.evaluate(r=>placementOf(r),saved)
 assert.deepEqual(prev,{bed:[126,234,0],desk:[58,214,0],fridge:[19,224,0],chest:[173,212,0],rock:[80,258,0],chair:[100,263,1],shelf:[148,238,0],plant:[46,234,0],guitar:[152,211,0],pet:true,curtain:true,rug:true,pictures:true,lights:true,wallGuitar:true})
 prev.chair=[105,265,1]
 assert.equal(raw('wear',{...base,placement:prev},cookie)[0],400,'의자 한 칸이 마루를 벗어나면 거절')
 prev.chair=[105,264,1]
 assert.equal(raw('wear',{...base,placement:prev},cookie)[0],200)
 const revised=raw('view',{id:legacy.id})[1].room
 assert.deepEqual(await p.evaluate(r=>placementOf(r),revised),prev)
 assert.deepEqual(revised.props,saved.props);assert.deepEqual(revised.layout,saved.layout)
 const [,old,token]=raw('create',base)
 assert.deepEqual(raw('view',{id:old.id})[1].room.placement,{})
 assert.equal(raw('view',{id:old.id})[1].room.decor,'00000')
 assert.deepEqual(raw('view',{id:old.id})[1].room.props,[1,0,0,0,0])
 assert.equal(raw('wear',{...base,props:[13,0,0,2,0],placement:things},token)[0],200)
 assert.equal(raw('wear',{...base,decor:'22222'})[0],400)
 assert.equal(raw('wear',{...base,decor:'03030'},token)[0],200)
 assert.equal(raw('wear',base,token)[0],200);assert.equal(raw('view',{id:old.id})[1].room.decor,'03030')
 assert.deepEqual(raw('view',{id:old.id})[1].room.props,[13,0,0,2,0])
 assert.deepEqual(raw('view',{id:old.id})[1].room.placement,things)
 for(const [w,h] of [[320,568],[360,640],[1280,900]]){
  const t=await phone(w,h);await t.goto(url);await click(t,'create');await click(t,'interior')
  for(let i=0;i<5;i++){
   await click(t,'decorTab:'+i)
   if(i===0)await snap(t,'curtain'+w)
   const renders=new Set()
   for(let j=0;j<4;j++){
    await click(t,'finish:'+j)
    renders.add(await t.evaluate(()=>bake(()=>{g.drawImage(front,0,0);placeFurniture()}).toDataURL()))
   }
   assert.equal(renders.size,4,'마감재 '+i)
  }
  await click(t,'layout');await click(t,'layoutTab:1');await click(t,'model:1')
  await snap(t,'layout'+w);await fits(t)
  if(w===320){
   const cd=await t.context().newCDPSession(t),d=await t.locator('#handles button').nth(1).boundingBox()
   const shift=12*(await t.locator('#stage').boundingBox()).width/200
   for(const [type,dy] of [['touchStart',0],['touchMove',shift],['touchEnd',shift]]){
    await cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:d.x+d.width/2,y:d.y+d.height/2+dy}]})
   }
   assert.deepEqual(await t.evaluate(()=>placement.desk),[55,219,0])
  }
  await click(t,'interior');await click(t,'decorTab:3');await snap(t,'room'+w);await fits(t)
  assert(await t.evaluate(()=>document.documentElement.scrollHeight<=innerHeight&&document.querySelector('#move').getBoundingClientRect().bottom<=innerHeight),w+' 높이')
 }
 // 비어 있는 상태 자체를 저장해도 기존 기본 가구가 돌아오지 않는다.
 const empty=await phone();await empty.goto(url);await click(empty,'create')
 await move(empty,'빈방');await empty.waitForSelector('nav [data-do=invite]')
 await empty.reload();await empty.waitForSelector('nav [data-do=invite]')
 assert.deepEqual(await empty.evaluate(()=>placement),{})
 await click(empty,'wear');await click(empty,'layout')
 await click(empty,'model:0');await click(empty,'store')
 await click(empty,'layoutTab:2');await click(empty,'model:1');await click(empty,'store')
 await click(empty,'layoutTab:4');await click(empty,'prop:0')
 assert.equal(await empty.evaluate(()=>touched(22,205,view)),'fridge')
 await click(empty,'store')
 await click(empty,'interior');await click(empty,'finish:1');await click(empty,'finish:4')
 await click(empty,'decorTab:5');await click(empty,'accent:lights');await click(empty,'accent:lights')
 await move(empty);await empty.waitForSelector('nav [data-do=invite]')
 assert.deepEqual(await empty.evaluate(()=>placement),{})
 assert.deepEqual(errors,[]);console.log('PASS 빈방·기존 방 보존·방 꾸미기·소품 이동과 방향·보관·저장·취소·재방문·친구·장난·CCTV·권한·화면 폭')
}finally{await b.close();rmSync(tmp,{recursive:true,force:true})}
