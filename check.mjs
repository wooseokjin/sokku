// 빌드 후 파일로 연 오프라인 화면을 검사하고 checks/에 캡처를 남긴다. 시간대는 가짜 시계로 맞춘다.
import './build.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from '../shine-office/node_modules/playwright-core/index.mjs'
fs.mkdirSync('checks',{recursive:true})
const b=await chromium.launch({channel:'chrome'}),errors=[],url=new URL('sokku.html',import.meta.url).href
const at=h=>new Date(2027,0,2,h,10)
const page=async(width,height,hour,more={})=>{
 const c=await b.newContext({viewport:{width,height},...more}),p=await c.newPage()
 p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message))
 await p.clock.setFixedTime(at(hour));await p.goto(url);await p.evaluate(()=>document.fonts.ready)
 return p
}
const click=(p,k)=>p.click('[data-do="'+k+'"]')
const shot=async(p,n)=>{await p.waitForTimeout(1100);await p.screenshot({path:'checks/'+n+'.png'})}
const fits=async(p,n)=>{
 const v=await p.evaluate(()=>({w:document.documentElement.scrollWidth-innerWidth,h:document.documentElement.scrollHeight-innerHeight,out:[...document.querySelectorAll('button,input,#say,h1')].filter(e=>e.offsetParent&&!e.closest('#shelf')&&(e.getBoundingClientRect().left<-1||e.getBoundingClientRect().right>innerWidth+1)).map(e=>e.textContent||e.name)}))
 assert(v.w<=0&&!v.out.length,n+' 옆으로 넘침 '+JSON.stringify(v));return v.h
}
try{
 // 시간대: 경계와 자동 전환, 구경은 이번 방문에만
 const p=await page(390,844,7);await shot(p,'1-morning')
 for(const [h,t] of [[5,'night'],[6,'morning'],[8,'morning'],[9,'day'],[16,'day'],[17,'sunset'],[18,'sunset'],[19,'night'],[0,'night']])assert.equal(await p.evaluate(h=>todAt(h),h),t,h+'시')
 for(const [h,n] of [[13,'2-day'],[18,'3-sunset'],[22,'4-night']]){await p.clock.setFixedTime(at(h));await p.waitForFunction(t=>tod===t,n.slice(2),{timeout:9000});await shot(p,n)}
 await click(p,'light');assert.equal(await p.evaluate(()=>tod),'morning');await p.waitForTimeout(5600);assert.equal(await p.evaluate(()=>tod),'morning','구경 중에는 그대로')
 await p.reload();assert.equal(await p.evaluate(()=>tod),'night','다시 오면 실제 시간')

 // 첫 이사 → 내 방 → 친구 → CCTV
 await p.clock.setFixedTime(at(13));await p.reload();await click(p,'create');await shot(p,'5-maker')
 for(const r of ['city','country','snow']){await click(p,'region:'+r);await shot(p,'6-'+r)}
 await click(p,'region:sea');await click(p,'tab:-1');await click(p,'part:1');await p.fill('#editor input','우군');await p.click('#move');await shot(p,'7-mine')
 assert.deepEqual(await p.evaluate(()=>[data.mine.look,data.mine.region]),[[1,2,9,21,21,1],'sea'])
 await click(p,'invite');const link=await p.inputValue('dialog input');await click(p,'close')
 const q=await page(390,844,13);await q.goto(link);await q.reload();await shot(q,'8-friend')
 await click(q,'trick');await shot(q,'9-tricks');await q.fill('dialog input','초이');await click(q,'act:rock');await q.waitForSelector('nav [data-do=reply]')
 await click(q,'reply');await p.goto(await q.inputValue('dialog input'));await p.waitForTimeout(300)
 await click(p,'cctv');await p.waitForTimeout(1900);await p.screenshot({path:'checks/10-cctv.png'});assert.match(await p.innerText('#say'),/무응답/);await click(p,'stop')
 await click(q,'close');await click(q,'mine');await click(q,'undo')
 await q.goto(url+'#r=demo');await q.reload();await click(q,'book');await shot(q,'11-book');await click(q,'close')
 await click(q,'trick');await click(q,'act:snack');await q.waitForTimeout(1300);await q.screenshot({path:'checks/16-snack.png'});await q.waitForSelector('nav [data-do=word]');await shot(q,'17-after');await click(q,'word');await shot(q,'14-word');await click(q,'close')
 await click(q,'flee');await q.waitForTimeout(450);await q.screenshot({path:'checks/18-flee.png'});await q.waitForSelector('nav [data-do=trick]');await q.goto(url);await q.goto(url+'#r=demo');await q.reload()
 // 둘이 설 때 냉장고 문과 손잡이(x 8~30)가 모자나 말풍선에 가려지지 않는다. 가장 넓은 모자로 잰다.
 await q.waitForSelector('main.pair')
 const hidden=await q.evaluate(()=>{const say=document.querySelector('#say').getBoundingClientRect(),v=document.querySelector('#view').getBoundingClientRect(),left=(say.left-v.left)/v.width*200
  const wide=Math.max(...sets.map(s=>{const c=dressed(s[1]),d=c.getContext('2d').getImageData(0,0,32,40).data;let m=32;for(let i=3;i<d.length;i+=4)if(d[i])m=Math.min(m,(i>>2)%32);return 32-m*2}));return {say:left,hat:spot.owner-wide*40/64}})
 assert(hidden.say>=32&&hidden.hat>=32,'냉장고 가림 '+JSON.stringify(hidden));await q.waitForTimeout(1500)
 // 그림 누르기
 const tap=(x,y)=>q.evaluate(([x,y])=>{const e=document.querySelector('#tap'),r=e.getBoundingClientRect();e.dispatchEvent(new MouseEvent('click',{clientX:r.left+x/200*r.width,clientY:r.top+y/304*r.height,bubbles:true}));return document.querySelector('#say').textContent},[x,y])
 await q.waitForTimeout(900)
 assert.deepEqual(await q.evaluate(()=>[touched(158,175,view),touched(66,280,view)]),['',''],'코기만 보인다');assert.match(await tap(19,205),/푸딩/);assert.match(await tap(60,231),/산책|왕/);assert.match(await tap(53,110),/전철|바다/);assert.match(await tap(80,252),/말이 없다|…/)
 await tap(112,120);assert(await q.isVisible('#notes'),'포스트잇을 누르면 방명록')

 // 폭과 높이. 카카오톡 안처럼 낮은 화면도 스크롤 없이 들어오는지 잰다.
 const tall=[]
 for(const [w,h] of [[320,568],[320,640],[360,600],[360,740],[390,664],[430,932],[1280,900]]){
  const s=await page(w,h,13)
  const home=await fits(s,w+' 첫 화면');await click(s,'create');const make=await fits(s,w+' 꾸미기');assert(await s.evaluate(()=>{const v=document.querySelector('#view').getBoundingClientRect(),f=document.querySelector('figure').getBoundingClientRect();return (f.bottom-v.top)/v.height*304})>=268,w+' 코기 발끝까지 보인다');if(w===320&&h===568||w===1280||h===600)await shot(s,'w'+w+'-maker')
  await s.fill('#editor input','가나다라마바사아자차');await s.click('#move');const mine=await fits(s,w+' 내 방');if(w===320&&h===568||w===1280||h===600)await shot(s,'w'+w+'-mine')
  await click(s,'visit');await click(s,'trick');await fits(s,w+' 장난 창');tall.push([w+'x'+h,home,make,mine].join(' '))
 }
 console.log('세로로 넘친 px(첫 화면, 꾸미기, 내 방):',tall.join(' · '))
 // 움직임 줄이기: 장면은 끝까지 나오고 배경은 멈춘다
 const m=await page(390,844,13,{reducedMotion:'reduce'});await m.goto(url+'#r=demo');await m.reload();await click(m,'trick');await click(m,'act:dog');await m.click('nav [data-do=flee]',{timeout:9000});await m.waitForSelector('nav [data-do=trick]')
 // 한 장 그리는 데 걸리는 시간
 console.log('그리기 평균 ms',await q.evaluate(()=>{const a=performance.now();for(let i=0;i<200;i++)paint(i/10,view);screen2.getImageData(0,0,1,1);return ((performance.now()-a)/200).toFixed(2)}))
 assert.deepEqual(errors,[]);console.log('PASS · 시간대 자동·구경, 첫 이사, 동네 4곳, 친구, CCTV, 방명록, 그림 누르기, 화면 폭')
}finally{await b.close()}
