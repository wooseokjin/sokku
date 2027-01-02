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
 return {status:Number(head.match(/Status: (\d+)/)?.[1]||200),cookie:[...head.matchAll(/Set-Cookie: (.*)/ig)].map(m=>m[1]).join('\n'),body}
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
 // 게스트는 가입 창 없이 시작하고 원할 때 이 방에서 회원가입한다.
 const p=await phone();await p.goto(url);await p.waitForSelector('nav [data-do=create]');await snap(p,'1-first');await fits(p)
 await click(p,'create');await snap(p,'1b-maker');await fits(p)
 assert.deepEqual(await p.evaluate(()=>parts.map(v=>v[1].length)),JSON.parse(readFileSync('public/api.php','utf8').match(/PARTS=(\[[^;]+\])/)[1]),'부품 수는 서버와 같다')
 for(const [tab,part] of [[0,12],[1,13],[2,1],[3,14],[4,9],[5,0]]){await click(p,'tab:'+tab);await click(p,'part:'+part)}
 await click(p,'tab:4');await snap(p,'1c-parts');assert.deepEqual(await p.evaluate(()=>Object.keys(regions)),JSON.parse(readFileSync('public/api.php','utf8').match(/REGIONS=(\[[^;]+\])/)[1].replaceAll("'",'"')),'동네 이름은 서버와 같다');assert.deepEqual(await p.evaluate(()=>draft),[12,13,1,14,9,0]);await click(p,'region:country');await move(p,'우군')
 await p.waitForSelector('nav [data-do=invite]');assert(!await p.isVisible('dialog'));await click(p,'key');await click(p,'signup')
 assert.equal(await p.innerText('dialog h2'),'회원가입');await snap(p,'2-protect');await fits(p)
 await click(p,'close');assert.equal(await p.innerText('h1'),'우군의 방')
 await click(p,'invite');const link=await p.inputValue('dialog input');await click(p,'close');await p.goto('about:blank')

 // 친구 둘: 앞 사람 흔적이 보이고, 이름과 시각은 새지 않는다. 별명을 기억한다.
 const q=await phone(320,568);await q.goto(link);await q.waitForSelector('nav [data-do=trick]')
 await prank(q,'poop','오태');await click(q,'trick');assert.equal(await q.inputValue('dialog [name=nick]'),'오태');await click(q,'act:snack');await q.click('nav [data-do=flee]',{timeout:9000});await q.waitForSelector('nav [data-do=trick]')
 const s=await phone();await s.goto(link);await s.waitForSelector('nav [data-do=trick]')
 assert.deepEqual(await items(s),['poop','snack']);await snap(s,'3-friend-sees')
 const id=link.split('r=')[1],look=raw('view',{id})[1]
 assert.deepEqual(look.marks,['poop','snack']);assert(!JSON.stringify(look).includes('오태'));assert.equal(raw('mine')[1].mine,null)
 await prank(s,'clean','수연');assert.deepEqual(await items(s),['clean'])
 await q.reload();await q.waitForSelector('nav [data-do=trick]');assert.deepEqual(await items(q),['clean'])
 await click(q,'trick');assert.equal(await q.inputValue('dialog [name=nick]'),'오태','nick after reload');await fits(q);await click(q,'close')

 // CCTV는 새로 온 것만. 다시 보기는 같은 장면, 본 다음에는 조용하다.
 await p.goto(url);await said(p,/누가 다녀갔나/);assert.equal(await p.innerText('.new'),'3');await snap(p,'4-new')
 await click(p,'cctv');await p.waitForSelector('[data-do=again]',{timeout:12000});assert.equal(await p.locator('#log div').count(),3);await snap(p,'5-log')
 await click(p,'again');await p.waitForSelector('[data-do=again]',{timeout:12000});assert.equal(await p.locator('#log div').count(),3)
 await click(p,'stop');await said(p,/조용/);assert.equal(await p.locator('.new').count(),0)
 await prank(s,'gift');await p.reload();assert.equal(await p.innerText('.new'),'1')
 await click(p,'cctv');await p.waitForSelector('[data-do=again]',{timeout:9000});assert.equal(await p.locator('#log div').count(),1);await click(p,'stop')
 for(let i=0;i<11;i++)raw('visit',{id,n:'친구'+i,a:'rock'})
 await p.reload();assert.equal(await p.innerText('.new'),'11');await click(p,'cctv')
 await p.waitForFunction(()=>document.querySelectorAll('#log div').length===3) // 앞의 셋은 글로만, 마지막 여덟은 재연
 await click(p,'stop')

 // 계정 등록 → 새 폰에서 로그인. 두 기기 모두 주인이다.
 assert.equal(await p.innerText('[data-do=key]'),'게스트 관리')
 assert.match(await p.innerText('header p'),/게스트/);assert.equal(await p.locator('[data-do=logout]').count(),0)
 await click(p,'key');await click(p,'signup');await put(p,'user','WooGun');await put(p,'repeat','secret77');await put(p,'pass','secret77');await p.click('dialog .gold');await said(p,/회원가입 완료/)
 assert.equal(await p.innerText('[data-do=key]'),'계정 관리')
 assert(!JSON.stringify(raw('view',{id})[1]).includes('woogun'))
 const n=await phone(320,568);await n.goto(url);assert.equal(await n.innerText('nav [data-do=login]'),'로그인')
 await click(n,'login');assert.equal(await n.innerText('dialog h2'),'로그인');assert.equal(await n.innerText('dialog .gold'),'로그인');await snap(n,'6-login');await fits(n)
 await put(n,'user','woogun');await put(n,'pass','wrong-pass');await n.click('dialog .gold');await n.waitForFunction(()=>/달라/.test(document.querySelector('#notice').textContent))
 await put(n,'pass','secret77');await n.click('dialog .gold');await said(n,/로그인했어/);assert.equal(await n.innerText('h1'),'우군의 방');await fits(n)
 assert.equal(await n.innerText('[data-do=key]'),'계정 관리')
 await n.reload();await n.waitForSelector('[data-do=key]')
 assert.equal(await n.innerText('[data-do=key]'),'계정 관리')
 assert.match(await n.innerText('header p'),/로그인 중/);assert.equal(await n.innerText('[data-do=logout]'),'로그아웃');await snap(n,'6b-signed-in')
 await click(n,'key');assert.equal(await n.innerText('dialog h2'),'계정 관리');assert.equal(await n.innerText('dialog b'),'woogun');await click(n,'close')
 assert.equal(await n.locator('.new').count(),0,'seen follows the room, not the phone')
 await p.reload();await p.waitForSelector('nav [data-do=invite]')
 // 친구 링크를 타고 온 내 새 폰에서도 들어갈 수 있다.
 await n.goto(link);await n.waitForSelector('nav [data-do=trick]');await click(n,'trick');assert.equal(await n.inputValue('dialog [name=nick]'),'우군');await click(n,'close')
 await click(n,'mine');await n.waitForSelector('nav [data-do=invite]')
 // 비밀번호를 바꾸면 다른 기기는 나가진다.
 await click(p,'key');await snap(p,'7-key');await put(p,'current','wrong-pass');await put(p,'pass','changed88');await p.click('dialog .gold')
 await p.waitForFunction(()=>/현재 비밀번호/.test(document.querySelector('#notice').textContent))
 await put(p,'current','secret77');await put(p,'pass','changed88');await p.click('dialog .gold');await said(p,/바꿨어/)
 await n.reload();await n.waitForSelector('nav [data-do=create]')
 await click(n,'login');await put(n,'user','woogun');await put(n,'pass','secret77');await n.click('dialog .gold');await n.waitForFunction(()=>/달라/.test(document.querySelector('#notice').textContent))
 await put(n,'pass','changed88');await n.click('dialog .gold');await said(n,/로그인했어/)
 await click(n,'logout');assert.equal(await n.innerText('[data-do=leave]'),'로그아웃');await fits(n);await click(n,'close')
 assert.equal(await n.innerText('h1'),'우군의 방');await click(n,'logout');await click(n,'leave');await n.waitForSelector('nav [data-do=create]')
 assert.equal(await n.innerText('nav [data-do=login]'),'로그인');await p.reload();await p.waitForSelector('nav [data-do=invite]')

 // 놀러 온 친구가 자기 방을 만든다. 같은 아이디는 못 쓴다.
 await click(s,'mine');await move(s,'수연');await click(s,'key');await click(s,'signup');await put(s,'repeat','another1')
 await put(s,'user','woogun');await put(s,'pass','another1');await s.click('dialog .gold');await s.waitForFunction(()=>/먼저 쓰는/.test(document.querySelector('#notice').textContent))
 await put(s,'user','suyeon');await s.click('dialog .gold');await said(s,/회원가입 완료/);assert.equal(await s.innerText('h1'),'수연의 방');assert(!s.url().includes('#'))
 // 꾸미기: 별명과 모습을 바꾸면 친구에게도 바뀐다.
 assert.equal(raw('view',{id})[1].room.region,'country');await click(p,'wear');assert.deepEqual(await p.evaluate(()=>draft),[12,13,1,14,9,0]);await click(p,'tab:0');await click(p,'part:7');await click(p,'tab:3');await click(p,'part:23');await click(p,'region:snow');await snap(p,'7b-wear');await move(p,'우군');await said(p,/귀엽지/)
 assert.deepEqual(raw('view',{id})[1].room.look,[7,13,1,23,9,0]);assert.equal(raw('view',{id})[1].room.region,'snow');assert.equal(await p.evaluate(()=>region),'snow')

 // 방명록: 방 없는 친구가 모습을 고르고 한 줄 붙인다. 태그는 글자로만 보인다.
 const g=await phone(320,568);await g.goto(link);await g.waitForSelector('nav [data-do=book]');await click(g,'book');await snap(g,'8-book-empty');await fits(g)
 await g.fill('textarea','<img src=x> 쓰던 글');await click(g,'mask');await snap(g,'8b-mask');await fits(g);await click(g,'tab:4');await click(g,'part:10');assert.equal(await g.evaluate(()=>region),'snow','친구에게도 주인 동네가 보인다');await move(g,'토끼손님')
 assert.equal(await g.inputValue('textarea'),'<img src=x> 쓰던 글','모습 바꿔도 쓰던 글이 남는다');assert.equal(await g.inputValue('dialog [name=nick]'),'토끼손님')
 await g.click('dialog .gold');await g.waitForSelector('nav [data-do=trick]',{timeout:9000});await click(g,'book')
 assert.equal(await g.locator('#notes li').count(),1);assert.equal(await g.locator('#notes p img').count(),0);assert.match(await g.innerText('#notes li p'),/<img src=x>/);await fits(g);await click(g,'close')
 // 다른 사람은 읽지만 뗄 수 없다. 열쇠는 새지 않는다. 자기 방이 있으면 내 미니미로 붙는다.
 await s.goto(link);await s.waitForSelector('nav [data-do=book]');await click(s,'book');assert.equal(await s.locator('[data-do^=peel]').count(),0)
 await s.fill('textarea','반려돌 귀여워!');await s.click('dialog .gold');await s.waitForSelector('nav [data-do=trick]',{timeout:9000});await snap(s,'9-wall')
 const wall=raw('view',{id})[1].notes,first=wall[0].seq
 assert.deepEqual(wall[1].look,await s.evaluate(()=>myLook));assert.equal(wall[0].look[4],10);assert(!('pin' in wall[0]))
 assert.deepEqual([raw('peel',{id,seq:first,pin:'x'})[0],raw('answer',{seq:first,t:'해킹'})[0]],[403,400])
 // 주인은 새 글 숫자를 보고, 답글을 달고, 뗀다. CCTV에는 붙이는 장면이 그 모습으로 남는다.
 await p.reload();await said(p,/벽에 뭐가/);assert.equal(await p.innerText('nav [data-do=book] .new'),'2');await snap(p,'10-owner')
 assert(await p.evaluate(()=>records.some(v=>v.a==='note'&&v.look[4]===10)))
 await click(p,'book');await snap(p,'11-owner-book');await click(p,'answer:'+first);await p.fill('textarea','또 와!');await p.click('dialog .gold');await p.waitForSelector('#notes .re')
 await click(p,'peel:'+wall[1].seq);await click(p,'peel:'+wall[1].seq);await p.waitForFunction(()=>document.querySelectorAll('#notes li').length===1);await snap(p,'12-replied');await click(p,'close');assert.equal(await p.locator('nav [data-do=book] .new').count(),0)
 // 쓴 사람은 다시 와서 답글을 보고, 자기 글을 뗄 수 있다.
 await g.reload();await said(g,/답글/);assert.equal(await g.innerText('nav .new'),'1');await click(g,'book');assert.match(await g.innerText('#notes .re'),/또 와/);await snap(g,'13-reply')
 await click(g,'peel:'+first);await click(g,'peel:'+first);await g.waitForSelector('.none');assert.equal(raw('view',{id})[1].notes.length,0)
 await click(g,'close')

 // 장난 뒤 한마디. 도망가면 공개되는 것은 없고, 쓰면 그 장난만 꼬리표로 붙는다.
 const open=()=>raw('view',{id})[1]
 await prank(g,'poop','몰래손님');assert.equal(open().notes.length,0);assert(!JSON.stringify(open()).includes('몰래손님'),'도망간 사람은 공개되지 않는다')
 await click(g,'trick');await click(g,'act:snack');await g.click('nav [data-do=word]',{timeout:9000});await g.waitForSelector('.did');await snap(g,'14-word');await fits(g)
 await click(g,'close');assert.equal(open().notes.length,0,'창만 열고 닫으면 아무것도 안 남는다');await click(g,'word')
 await g.fill('textarea','푸딩 잘 먹음');await click(g,'mask');await click(g,'undo');assert.equal(await g.inputValue('textarea'),'푸딩 잘 먹음');assert(await g.isVisible('.did'),'꾸미고 와도 장난이 이어진다')
 await g.click('dialog .gold');await g.waitForSelector('nav [data-do=trick]',{timeout:9000});assert.equal(await g.locator('[data-do=word]').count(),0)
 await click(g,'book');assert(!await g.isVisible('.did'));await g.fill('textarea','그냥 글');await g.click('dialog .gold');await g.waitForSelector('nav [data-do=trick]',{timeout:9000})
 assert.deepEqual(open().notes.map(v=>[v.t,v.a]),[['푸딩 잘 먹음','snack'],['그냥 글',null]]);assert.deepEqual(Object.keys(open().notes[0]).sort(),['a','day','look','n','reply','seq','t'])
 assert.equal(raw('note',{id,n:'손님',t:'이상',a:'hack',look:[0,0,0,0,0,0]})[0],400)
 // 주인: 꼬리표를 보고 답글을 달고 고친다. 새로 열어도 서버에 남아 있다.
 await p.reload();await said(p,/벽에 뭐가/);await click(p,'book');assert.match(await p.innerText('#notes .tag'),/냉장고 털이/);assert.equal(await p.locator('#notes .tag').count(),1)
 const pud=open().notes[0].seq;await click(p,'answer:'+pud);await p.fill('textarea','물어내');await p.click('dialog .gold');await p.waitForSelector('#notes .re')
 await click(p,'answer:'+pud);assert.equal(await p.inputValue('textarea'),'물어내');await p.fill('textarea','두 개 물어내');await p.click('dialog .gold');await p.waitForFunction(()=>/두 개/.test(document.querySelector('#notes .re')?.textContent));await snap(p,'15-tags')
 await p.reload();await p.waitForSelector('nav [data-do=book]');assert.equal(await p.locator('nav [data-do=book] .new').count(),0);await click(p,'book');assert.match(await p.innerText('#notes .re'),/두 개 물어내/);await click(p,'close')
 await g.reload();await said(g,/답글/);await click(g,'book');assert.match(await g.innerText('#notes .re'),/두 개 물어내/);await click(g,'close');await g.reload();await g.waitForSelector('nav [data-do=book]');assert.equal(await g.locator('nav .new').count(),0,'읽은 답글은 다시 새 글이 아니다')
 // CCTV에는 도망간 사람도 남고, 주인만 본다.
 assert(await p.evaluate(()=>records.some(v=>v.n==='몰래손님'&&v.a==='poop')))
 assert.deepEqual(errors,[])

 ip='10.0.0.9'
 for(const t of ['','   ','가'.repeat(61),'줄\n바꿈'])assert.equal(raw('note',{id,n:'손님',t,look:[0,0,0,0,0,0]})[0],400,t)
 assert.equal(raw('create',{n:'이상',look:[99,0,0,0,0,0]})[0],400);assert.equal(raw('create',{n:'이상',look:1})[0],400);assert.equal(raw('create',{n:'이상',look:[0,0,0,0,0,0],region:'moon'})[0],400)
 assert.equal(raw('note',{id,n:'손님',t:'가'.repeat(60)})[0],200)
 for(let i=0;i<9;i++)raw('note',{id,n:'도배',t:'도배'+i});assert.equal(raw('note',{id,n:'도배',t:'도배'})[0],429,'방명록 도배 제한')
 // 같은 별명의 회원 방과 게스트 방을 섞지 않고 전환하거나 삭제한다.
 ip='10.0.0.8'
 const member=await phone(320,568),visitor=await phone(320,568)
 const auth=async(t,pass,repeat=false)=>{
  await put(t,'user','member23');await put(t,'pass',pass)
  if(repeat)await put(t,'repeat',pass)
  await t.click('dialog .gold')
 }
 const roomID=async t=>{await click(t,'invite');const link=await t.inputValue('dialog input');await click(t,'close');return link.split('r=')[1]}
 const erase=async(t,pass)=>{
  if(pass)await put(t,'pass',pass)
  await put(t,'confirm',pass?'회원 탈퇴':'방 삭제');await t.click('dialog .danger')
 }
 const atHome=t=>t.waitForSelector('nav [data-do=login]')
 await member.goto(url);await click(member,'signup');await fits(member);await snap(member,'signup')
 await put(member,'user','member23');await put(member,'pass','secret23');await put(member,'repeat','another1');await member.click('dialog .gold')
 assert.match(await member.innerText('#notice'),/서로 달라/)
 // 첫 입주 전 회원은 바로 빈방을 꾸민다. 뒤로 가면 계정 관리와 로그아웃을 쓸 수 있다.
 const firstMove=async t=>{
  await t.waitForSelector('#editor')
  assert.match(await t.innerText('#pill'),/첫 입주.*로그인 중/)
  assert.match(await t.innerText('#move'),/이사하기/)
  assert(!await t.isVisible('#have'));assert(!await t.isVisible('[data-do=logout]'))
  await fits(t)
 }
 await auth(member,'secret23',true);await firstMove(member)
 await click(member,'undo');assert.equal(await member.innerText('nav [data-do=create]'),'첫 입주 시작하기')
 assert(await member.isVisible('[data-do=key]'));assert(await member.isVisible('[data-do=logout]'));await fits(member)
 await click(member,'create');await firstMove(member)
 await member.reload();await firstMove(member)
 await click(member,'undo');await click(member,'logout');await click(member,'leave');await atHome(member)
 await click(member,'login');await auth(member,'secret23');await firstMove(member)
 await move(member,'내방')
 const sea=await roomID(member);assert.equal(raw('view',{id:sea})[1].room.region,'sea')
 await visitor.goto(url);await click(visitor,'create');await click(visitor,'region:city');await move(visitor,'내방')
 const city=await roomID(visitor);assert.notEqual(city,sea);await fits(visitor);await snap(visitor,'guest')
 await click(visitor,'login');await snap(visitor,'switch');await click(visitor,'close')
 await click(visitor,'login');await auth(visitor,'wrongpass')
 await visitor.waitForFunction(()=>/달라/.test(document.querySelector('#notice').textContent))
 await visitor.reload();assert.equal(await roomID(visitor),city)
 await click(visitor,'login');await auth(visitor,'secret23');await said(visitor,/로그인했어/)
 assert(!await visitor.isVisible('#editor'));assert.equal(await roomID(visitor),sea)
 await visitor.reload();assert.equal(await roomID(visitor),sea)
 await click(visitor,'logout');await click(visitor,'leave');await visitor.waitForSelector('[data-do=resume]')
 await visitor.reload();await visitor.waitForSelector('[data-do=resume]');await fits(visitor);await snap(visitor,'resume')
 await click(visitor,'resume');assert.equal(await roomID(visitor),city)
 await click(visitor,'key');await click(visitor,'remove');await click(visitor,'close')
 assert.equal(await roomID(visitor),city)
 await click(visitor,'key');await click(visitor,'remove');await snap(visitor,'guest-delete')
 await put(visitor,'confirm','삭제');await visitor.click('dialog .danger');assert.match(await visitor.innerText('#notice'),/그대로/)
 await erase(visitor);await atHome(visitor);assert.equal(raw('view',{id:city})[0],404);assert.equal(raw('view',{id:sea})[0],200)
 await click(visitor,'login');await auth(visitor,'secret23');await said(visitor,/로그인했어/)
 assert.equal(raw('note',{id:sea,n:'친구',t:'안녕'})[0],200)
 await click(member,'key');assert.equal(await member.innerText('[data-do=remove]'),'회원 탈퇴')
 await click(member,'remove');await fits(member);await snap(member,'member-delete')
 await put(member,'pass','secret23');await put(member,'confirm','방 삭제');await member.click('dialog .danger')
 assert.match(await member.innerText('#notice'),/그대로/)
 await click(member,'close');await click(member,'key');await click(member,'remove')
 await erase(member,'wrongpass');await member.waitForFunction(()=>/현재 비밀번호/.test(document.querySelector('#notice').textContent))
 assert.equal(raw('view',{id:sea})[0],200)
 await erase(member,'secret23');await atHome(member);assert.equal(raw('view',{id:sea})[0],404)
 await visitor.reload();await atHome(visitor)
 await click(member,'login');await auth(member,'secret23')
 await member.waitForFunction(()=>/달라/.test(document.querySelector('#notice').textContent))
 await click(member,'close');await click(member,'signup');await auth(member,'secret23',true);await firstMove(member)
 await move(member,'새방');const nextRoom=await roomID(member);assert.notEqual(nextRoom,sea)
 assert.equal(raw('view',{id:sea})[0],404);assert.deepEqual(raw('view',{id:nextRoom})[1].notes,[])
 const [,other,otherCookie]=raw('create',{n:'다른방',look:[1,2,3,4,5,0]})
 const checkUser={user:'empty23',pass:'secret23'}
 const [,empty,emptyCookie]=raw('signup',checkUser)
 assert.equal(raw('deleteRoom',{id:empty.id,confirm:'방 삭제'},emptyCookie)[0],403)
 assert.equal(raw('withdraw',{id:empty.id,confirm:'방 삭제',pass:'secret23'},emptyCookie)[0],400)
 assert.equal(raw('withdraw',{id:empty.id,confirm:'회원 탈퇴',pass:'secret23'},emptyCookie)[0],200)
 assert.equal(raw('login',checkUser)[0],401)
 assert.equal(raw('withdraw',{id:other.id,name:'다른방',confirm:'회원 탈퇴',pass:'secret23'},otherCookie)[0],403)
 assert.equal(raw('deleteRoom',{id:nextRoom,name:'새방',confirm:'방 삭제'},otherCookie)[0],403)
 assert.equal(raw('deleteRoom',{id:other.id,name:'다른방',confirm:'삭제'},otherCookie)[0],400)
 assert.equal(raw('deleteRoom',{id:other.id,name:'다른방',confirm:'방 삭제'})[0],403)
 assert.equal(raw('view',{id:other.id})[0],200)
 assert.deepEqual(errors,[])
 console.log('PASS · 회원가입·로그인 후 첫 입주와 기존 방 복귀, 게스트 로그인 실패·전환·복귀, 방 삭제 취소·검증·권한, 다른 기기 로그아웃, 회원 탈퇴와 재가입 시 기존 초대 주소 만료')
 assert.equal(raw('wear',{account:nextRoom,n:'덮기',look:[0,0,0,0,0,0]},otherCookie)[0],409)
 assert.equal(raw('view',{id:other.id})[1].room.name,'다른방')
 // 서버만: 잘못된 값, 남의 방, 지키지 않은 방 보호, 찍어 보기 제한, 머리글 없는 요청
 ip='10.0.0.2'
 const [,,mine]=raw('create',{n:'새방',look:[1,2,3,4,5,0]})
 for(const [user,pass] of [['ab','secret77'],['한글아이디','secret77'],['okay1','short'],['samesame','samesame'],["a' or 1=1",'secret77']])assert.equal(raw('protect',{user,pass},mine)[0],400,user)
 assert.deepEqual([raw('protect',{user:'okay1',pass:'secret77'})[0],raw('leave',{},mine)[0],raw('login',{user:'woogun',pass:'changed88'},mine)[0],raw('seen',{seq:9e9})[0]],[403,409,409,400])
 raw('seen',{seq:999999},mine);const myId=raw('mine',{},mine)[1].mine.id;raw('visit',{id:myId,n:'늦은손님',a:'dog'})
 const later=raw('mine',{},mine)[1];assert(later.records[0].seq>later.seen,'cannot skip future visits')
 for(let i=0;i<8;i++)assert.equal(raw('login',{user:'woogun',pass:'guess'+i+'xx'})[0],401)
 assert.equal(raw('login',{user:'woogun',pass:'changed88'})[0],429,'guessing stops');ip='10.0.0.3';assert.equal(raw('login',{user:'woogun',pass:'changed88'})[0],200,'owner elsewhere is fine')
 const took=u=>{const t=performance.now();raw('login',{user:u,pass:'whatever1'});return performance.now()-t}
 const known=Math.min(took('suyeon'),took('suyeon')),none=Math.min(took('nobody1'),took('nobody2'));assert(Math.abs(known-none)<known*.6,'same time for unknown id '+[known,none])
 assert.equal(php('{"op":"mine"}','','').status,403)
 console.log('PASS · 가입 없이 방 만들기, 캐릭터 만들기·꾸미기, 동네 고르기, 방명록 쓰기·답글·떼기, 장난 뒤 한마디·도망가기, 흔적 공유·이름 비공개, 별명 기억, 새 CCTV만, 게스트 회원가입, 새 폰 로그인, 비밀번호 변경, 로그아웃, 제한')
}finally{await b.close();rmSync(tmp,{recursive:true,force:true})}
