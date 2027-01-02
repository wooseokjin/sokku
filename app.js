const tricks={
 rock:['반려돌에게 말 걸기','반려돌에게 고민 상담을 요청함.','반려돌 무응답으로 귀가.'],
 get dog(){const pet=(placement.pet?'':'동네 ')+petNames[layout[2]];return [pet+' 쓰다듬기',pet+' 쓰담쓰담!','주인보다 방문객을 더 반김.']},
 get snack(){return placement.fridge?['냉장고 털기','냉장고 개방.','내일 아침에 먹으려던 푸딩 소실.']:['푸딩 먹기','푸딩을 꺼냈다.','푸딩을 한입에 꿀꺽!']},
 gift:['선물 놓고 가기','집들이 선물을 슬쩍 놓고 감.','휴지 30롤. 복층이 됐다.'],
 poop:['똥 싸고 가기','화장실 위치를 물어봄.','대답을 기다리지 못함.'],
 clean:['몰래 청소하기','바닥 청소를 시작함.','반려돌까지 닦고 감.'],
 note:['방명록 쓰기','벽 앞에서 한참 고민함.','포스트잇 붙이고 도망.']
}
const key='banggeut.preview.1'
let data={visits:{}},preview=false
try{data=JSON.parse(localStorage.getItem(key))||data}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{preview=true}}
const demo={id:'demo',name:'우군',look:[1,2,9,21,21,1],region:'sea'}
const samples=['snack','poop','clean','rock'].map((a,i)=>({a,n:['야식요정','옆집친구','청소왕','돌돌이'][i],time:'23:'+['12','14','15','18'][i]}))
let owner,guest,room,records,items={},acting=null,start=0,queue=[],mode='',reply='',restore,stage=0
const dialog=$('dialog'),form=$('dialog form')
const nameOK=n=>typeof n==='string'&&n.trim()&&n.length<=10
const button=(a,label,c='')=>'<button type="button" class="'+c+'" data-do="'+a+'">'+label+'</button>'
const say=s=>$('#say').textContent=s
// 지금 보여 줄 동네와 시간. 해·달 버튼으로 고른 시간대는 이번 방문에만 남는다.
// offer: 방금 친 장난. 한마디를 남길지 도망갈지 고르는 동안만 있다.
let offer='',fled=false,fleeing=0
let peek='',ready=false,first=true
const nowTod=()=>todAt(new Date().getHours())
const refresh=()=>setView(editing?draftRegion:regions[room?.region]?room.region:'sea',peek||nowTod(),editing?draftDecor:decorOf(room?.decor),editing?draftLayout:layoutOf(room?.layout),editing?draftPlacement:placementOf(room))
const homes={sea:'바다마을',city:'도시 한복판',country:'시골마을',snow:'눈 내리는 산골'}
// 청소하면 똥이 사라지고 냉장고가 닫힌다. 어지르면 반짝임이 사라진다. 선물은 남는다.
function apply(set,a){if(a==='clean'){delete set.poop;delete set.snack}if(a==='poop'||a==='snack')delete set.clean;set[a]=true}
const marks=list=>{const set={};for(const v of list)apply(set,v.a);return set}
function idle(){
 acting=null;queue=[];items=marks(records);offer='';fled=false;fleeing=0
 $('#rec').hidden=true;$('#log').hidden=true
}
const online=location.protocol!=='file:'
let accountId=null,resumeGuest=false,returnHome=false
let busy=false,epoch=0,hasMine=false,seen=0,login=null,last=null,kind=''
// 방문 별명은 이 기기에만 기억한다. 내 방이 있으면 내 별명을 먼저 써 둔다.
const nickKey='banggeut.nick.1'
let nick='',myNick='',myLook=null
try{nick=localStorage.getItem(nickKey)||''}catch{}
function remember(n){nick=n;try{n?localStorage.setItem(nickKey,n):localStorage.removeItem(nickKey)}catch{}}
const fresh=()=>online?records.filter(v=>v.seq>seen):[]
const problems={taken:'누가 먼저 쓰는 아이디야. 다른 걸로!',user:'아이디는 영문 소문자랑 숫자 4~16자야.',pass:'비밀번호는 6자 이상, 아이디랑 다르게!',login:'아이디나 비밀번호가 달라.',unsafe:'게스트 방을 확인하려면 새로고침해 줘.',changed:'방이나 로그인 상태가 바뀌었어. 새로고침해 줘.',password:'현재 비밀번호가 달라.',confirm:'확인 문구를 그대로 입력해 줘.'}
async function api(op,args={}){
 // 다른 탭에서 계정을 전환한 뒤 이전 화면의 변경이 새 방에 저장되지 않게 한다.
 if(['wear','seen','answer'].includes(op))args.account=accountId
 const res=await fetch('api.php',{method:'POST',headers:{'X-Banggeut':'1','Content-Type':'application/json'},body:JSON.stringify({op,...args}),signal:AbortSignal.timeout(10000)})
 if(!res.ok){
  const {code=''}=await res.json().catch(()=>({}))
  throw Error(problems[code]||(/^[FS]\d$/.test(code)?'서버 준비가 덜 됐어. ('+code+')':res.status===429?'잠깐 쉬고 다시 와 줘!':res.status===404?'찾을 수 없는 방이에요.':'서버 연결 실패. 다시 시도해 줘!'))
 }
 return res.json()
}
// 계정이 없는 방(null)과 서버가 계정 정보를 보내지 않은 경우를 구분한다.
function showRoom(result,startMove=false){
 const mine=result.mine||null
 if((mine||result.login!=null)&&result.login!==null&&!/^[a-z0-9]{4,16}$/.test(typeof result.login==='string'?result.login:''))throw Error('계정 정보를 확인하지 못했어. 다시 시도해 줘!')
 ready=true
 data.mine=mine
 hasMine=!!result.hasMine||!!mine
 login=result.login??null
 accountId=mine?.id??result.account??null
 resumeGuest=!!result.resume
 returnHome=!!result.home
 if(mine){data.visits['v'+mine.id]=result.records;seen=result.seen}
 if(result.room){data.visits['v'+result.room.id]=result.marks.map(a=>({a}));myNick=result.nick;myLook=result.look}
 notes=result.notes||[];seenNote=result.seenNote||0
 render(result.room)
 if(startMove&&login&&!owner&&!guest)create()
}
async function home(replay=false){
 const ticket=++epoch
 const r=new URLSearchParams(location.hash.slice(1)).get('r')
 if(online&&r!=='demo'){
  acting=null
  $('nav').innerHTML='';$('#more').innerHTML=''
  try{
   const result=await api(r?'view':'mine',r?{id:r}:{})
   if(ticket!==epoch)return
   showRoom(result,first)
   if(replay===true&&owner){
    // 새로 온 것만 튼다. 많으면 마지막 여덟 장면만 재연하고 나머지는 글로 적는다. 새것이 없으면 최근 네 장면.
    const now=fresh(),list=now.length?now:records.slice(-4)
    if(now.length){const top=now[now.length-1].seq;api('seen',{seq:top}).then(()=>seen=Math.max(seen,top)).catch(()=>{})}
    play(list.length?list:samples,list.length?'replay':'sample')
   }
  }catch(e){
   ready=true;say(e.message);$('nav').innerHTML=button('stop','다시 시도')+button('mine','홈으로')
  }
  return
 }
 render()
}
function render(remote){
 if(dialog.open)dialog.close()
 leaveMaker();ready=true
 const q=new URLSearchParams(location.hash.slice(1))
 const id=q.get('r'),name=q.get('n'),l=q.get('l')||'',look=/^\d$/.test(l)?looks[l]:l.split('.').map(Number)
 const valid=/^[a-z0-9]{8,24}$/.test(id)&&nameOK(name)&&looksOK(look)
 guest=!!remote||!!valid||id==='demo'
 room=remote||(valid?{id,name,look,decor:decorOf(q.get('d')),layout:layoutOf(q.get('f')),props:propsOf(q.get('p')),placement:readPlacement(q.get('b')),region:regions[q.get('g')]?q.get('g'):'sea'}:guest?demo:data.mine||demo)
 owner=!guest&&!!data.mine
 if(!live())notes=room.id==='demo'?(guest?demoNotes:[]):(data.notes||{})[room.id]||[]
 records=data.visits['v'+room.id]||[]
 idle()
 $('h1').textContent=guest||owner?room.name+'의 방':login?'첫 입주 전':'소꾸'
 $('h1').classList.toggle('welcome',!guest&&!owner)
 $('p').textContent=guest?'살짝 놀다 가요. 주인은 아직 몰라요.':owner?homes[regions[room.region]?room.region:'sea']+'에 사는 중'+(online?(login?' · 로그인 중':' · 게스트'):''):login?'로그인 중 · 이사하기를 누르면 방이 저장돼':'나만의 작은 픽셀 세상'
 say(owner?(freshNotes()?'벽에 뭐가 붙었어!':fresh().length?'누가 다녀갔나 봐!':online&&records.length?'지금은 조용하네.':records.length?'누가 다녀갔나 봐!':'친구한테 놀러 오라고 할까?'):guest?(newReplies()?'주인이 답글 달았어!':'주인 몰래 왔다!'):login?'여긴 예시 방이야!':'놀러 올래?')
 buttons();refresh();if(first){fade=null;first=false} // 처음 열 때는 바로 그 동네가 보인다
 const account=login?button('key','계정 관리','link')+button('logout','로그아웃','link'):button('key','게스트 관리','link')+button('login','로그인','link')
 const more=$('#more')
 if(guest)more.innerHTML=backButton()
 else if(owner)more.innerHTML=button('visit','친구 시점','link')+button('wear','꾸미기','link')+(online?account:'')
 else more.innerHTML=login?account:button('demo','우군이네 놀러 가기 ›','link')
 if(online)return
 if(owner&&q.get('to')===room.id){
  const a=q.get('a'),n=q.get('from'),uid=q.get('v')
  if(Object.hasOwn(tricks,a)&&nameOK(n)&&/^[a-z0-9]{8,24}$/.test(uid)){
   if(!records.some(v=>v.uid===uid))add({a,n,uid,time:/^([01]\d|2[0-3]):[0-5]\d$/.test(q.get('t'))?q.get('t'):time()})
   say(n+' 님이 다녀갔어요! CCTV 확인!')
  }
 }else if(q.has('to'))say('방을 만든 브라우저에서 열어 줘!')
 if(preview)say('저장 차단 · 이 탭에서만 놀 수 있어요.')
}
const badge=n=>n?' <b class="new">'+n+'</b>':''
const backButton=()=>button('mine',(hasMine||data.mine)?'내 방으로':returnHome?'홈으로':'나도 내 방 만들기','link')
function buttons(){
 if(online&&!owner&&!guest&&!login){
  $('nav').innerHTML=button('login',keyIcon+'로그인','gold')+button('signup','회원가입')+(resumeGuest?button('resume','게스트 방으로 돌아가기'):button('create','게스트로 시작'))
  return
 }
 if(acting||mode==='replay'&&!$('#log').hidden)return
 $('nav').innerHTML=guest?button('trick','장난치기','gold')+button('book','방명록'+badge(newReplies())):owner?button('invite','친구 초대','gold')+button('book','방명록'+badge(freshNotes()))+button('cctv','CCTV'+badge(fresh().length)):button('create',login?'첫 입주 시작하기':keyIcon+'내 방 만들기','gold')
}
function jump(hash=''){
 history.replaceState(null,'',location.pathname+location.search+(hash?'#'+hash:''))
 return home()
}
const time=()=>new Date().toTimeString().slice(0,5)
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9)
function add(v){records.push(v);data.visits['v'+room.id]=records=records.slice(-40);save()}
dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault()})
dialog.addEventListener('close',()=>{if(!dialog.open)form.querySelectorAll('input[type=password]').forEach(input=>input.value='')})
function pop(title,html,name='',bye='닫기'){
 kind=name
 form.innerHTML='<h2>'+title+'</h2>'+html+button('close',bye,'link')
 if(!dialog.open)dialog.showModal()
}
function create(){
 maker('create',guestLook,'sea',nick)
}
const secret=(auto,hint,name='pass')=>'<input name="'+name+'" type="password" autocomplete="'+auto+'" minlength="6" maxlength="72" placeholder="'+hint+'" aria-label="'+hint+'" required>'
const user='<input name="user" autocomplete="username" autocapitalize="none" spellcheck="false" minlength="4" maxlength="16" pattern="[A-Za-z0-9]+" title="영문과 숫자 4~16자" placeholder="아이디 (영문·숫자 4~16자)" aria-label="아이디" required>'
const notice='<small id="notice" role="alert"></small>'
const roomLabel=()=>'<b>'+html(room.name)+'의 방</b> · '+homes[room.region]
function manage(){
 const remove=button('remove',login?'회원 탈퇴':'방 삭제','link danger')
 if(!login)return pop('게스트 관리','<small>'+roomLabel()+'<br>이 브라우저의 쿠키를 지우면 방을 잃게 돼. 회원가입하면 이 방 그대로 다른 기기에서도 쓸 수 있어.</small>'+button('signup','회원가입','gold')+remove)
 pop('계정 관리','<small>로그인 중인 아이디 <b>'+login+'</b><br>비밀번호를 변경하면 다른 기기에서는 로그아웃돼.</small><input name="user" type="hidden" value="'+login+'">'+secret('current-password','현재 비밀번호','current')+secret('new-password','새 비밀번호 (6자 이상)')+'<button class="gold">비밀번호 변경</button>'+notice+remove,'protect')
}
function signup(){
 const info=owner?roomLabel()+'<br>이 게스트 방을 새 계정에 연결할게.':'가입하면 바로 내 방을 꾸밀 수 있어. 이사하기를 누르면 방이 저장돼.'
 pop('회원가입','<small>'+info+'</small>'+user+secret('new-password','비밀번호 (6자 이상)')+secret('new-password','비밀번호 확인','repeat')+'<small>이메일로 비밀번호를 찾을 수 없어. 다른 곳에서 쓰지 않는 비밀번호로 정해 줘.</small><button class="gold">회원가입</button>'+notice,owner?'protect':'signup','취소')
}
function signin(){
 const info=owner?'게스트 방은 이 브라우저에 따로 보관돼.<br>로그아웃 후 ‘게스트 방으로 돌아가기’를 누르면 다시 열 수 있어.':'이미 등록한 아이디와 비밀번호를 입력해 줘.'
 pop('로그인','<small>'+info+'</small>'+user+secret('current-password','비밀번호')+'<button class="gold">로그인</button>'+notice,'login','취소')
}
function confirmRemoval(){
 const title=login?'회원 탈퇴':'방 삭제'
 const target=(login?'아이디 <b>'+login+'</b><br>':'')+(owner?roomLabel():'')
 const info=login?'아이디'+(owner?'와 이 방이':'가')+' 영구 삭제되고 모든 기기에서 로그아웃돼.':'이 게스트 방만 영구 삭제돼.'
 const contents=owner?' 방명록과 CCTV 기록도 지워지고 초대 링크가 만료돼.':''
 pop(title,'<small>'+target+'</small><small>'+info+contents+' 복구할 수 없어.</small><small>다른 방에 남긴 글은 유지돼.</small>'+(login?secret('current-password','현재 비밀번호'):'')+'<label>확인 문구 <b>'+title+'</b> 입력<input name="confirm" autocomplete="off" required></label><button class="gold danger">'+(login?'회원 탈퇴 확정':'방 영구 삭제')+'</button>'+notice,login?'withdraw':'deleteRoom','취소')
}
function trick(){
 pop('뭐 하고 갈까?',who()+'<small>별명과 장난이 방 주인 CCTV에 남아요.</small><div class="grid">'+Object.entries(tricks).filter(([k])=>k!=='note').map(([k,v])=>button('act:'+k,v[0])).join('')+'</div>')
}
function readPlacement(text){
 try{return JSON.parse(text)}catch{return null}
}
const visitHash=()=>online?'r='+room.id:room.id==='demo'?'r=demo':new URLSearchParams({r:room.id,n:room.name,l:lookOf(room.look).join('.'),g:room.region||'sea',d:decorOf(room.decor),f:layoutOf(room.layout).join(','),p:propsOf(room.props).join(','),b:JSON.stringify(placementOf(room))}).toString()
function share(hash,title,help){
 pop(title,'<small>'+help+'</small><input readonly aria-label="링크">'+button('copy','링크 복사','gold')+'<small id="notice"></small>')
 form.querySelector('input').value=location.href.split('#')[0]+'#'+hash
 $('#notice').textContent=location.protocol==='file:'?'로컬 체험 중 · 다른 기기와 공유하려면 먼저 HTML을 웹에 올려 주세요.':'링크를 가진 누구나 방문할 수 있어요.'
}
function play(list,kind){
 $('#log').replaceChildren()
 // 앞서 남은 흔적 위에 이어서 일어난다. 재연할 때는 그 장면이 있기 전 모습에서 시작한다.
 const before=kind==='live'?items:kind==='replay'?marks(records.slice(0,Math.max(0,records.indexOf(list[0])))):{}
 last=list
 idle();mode=kind;queue=list.slice(-8);items=before;stage=0
 for(const v of list.slice(0,-8)){apply(items,v.a);jot(v)}
 $('#rec').hidden=false
 $('nav').innerHTML=button('stop','그만 보기')
 $('#more').innerHTML=''
 next()
}
function jot(v){
 const line=document.createElement('div')
 line.textContent=v.time+' '+v.n+' · '+tricks[v.a][2]
 $('#log').append(line)
}
function next(){
 if(!queue.length){
  acting=null;$('#rec').hidden=true
  if(mode==='live'){
   const did=last?.[0]?.a
   offer=deeds[did]?did:'';fled=false
   if(offer)$('nav').innerHTML=(online||room.id==='demo'?'':button('reply','주인에게 답장 링크 보내기','gold'))+button('word','한마디 남기기',online||room.id==='demo'?'gold':'')+button('flee','도망가기')
   else buttons()
   $('#more').innerHTML=(offer?button('trick','또 장난치기','link'):'')+backButton()
  }else{
   $('#log').hidden=false
   if(mode==='sample')$('#log').prepend('예시 방문 기록')
   $('nav').innerHTML=button(online?'again':'cctv','다시 보기','gold')+button('stop','내 방으로')
  }
  return
 }
 acting=queue.shift();start=performance.now();stage=0
 $('#rec').textContent='● '+(mode==='sample'?'예시 CCTV':mode==='live'?'REC':'CCTV')+'  '+acting.time
 say(acting.n+' 님 방문')
}
function tick(t){
 let phase=0
 if(acting){
  phase=(t-start)/(mode==='live'?3200:2900)
  if(phase>.22&&stage===0){stage=1;say(tricks[acting.a][1]);apply(items,acting.a)}
  if(phase>.56&&stage===1){
   stage=2;say(tricks[acting.a][2]);jot(acting)
  }
  if(phase>=1){next();phase=0}
 }
 if(t-checked>5000){checked=t;refresh()} // 켜 둔 채로 시간대가 바뀌면 따라간다
 if(fleeing&&t-fleeing>800){fleeing=0;fled=true;say('아무도 못 봤겠지?');buttons()}
 paint(t/1000,view=scene(phase))
 $('main').classList.toggle('pair',!!(view.action||view.here))
 // 숨긴 탭에서는 requestAnimationFrame이 멈춘다. 움직임을 줄인 기기는 천천히 다시 그린다.
 setTimeout(()=>requestAnimationFrame(tick),still()&&!acting?400:64)
}
let checked=0,view={}
const mask=()=>hasMine&&myLook||guestLook
function scene(phase){
 if(editing)return {look:draft,guest:null,here:false,items:{},stuck:0}
 const who=acting?(looksOK(acting.look)?acting.look:looks[1+acting.n.length%4]):mask()
 return {look:!ready?null:owner||guest?lookOf(room.look):sets[0][1],guest:who,run:fleeing?Math.max(0,(performance.now()-fleeing)/800):-1,here:ready&&guest&&!fled&&room.id!==data.mine?.id,action:acting?.a,phase:Math.max(0,phase),items,stuck:owner||guest?notes.length:0}
}
const lines={
 dog:['산책? 산책이라고 했어?','왕! (간식 있는 거 다 알아)'],cat:['여기부터 고양이 땅.','쓰다듬는 건 세 번까지.'],bunny:['토끼는 낮잠 중이야.'],rock:['반려돌은 말이 없다.','…'],
 owner:['오늘부터 우리 이웃이야.','놀러 올래?','여기 꽤 살기 좋아.'],fridge:['내일 먹을 푸딩이 있다.'],
 window:{sea:['전철 지나간다!','바다 냄새 난다.'],city:['전철 지나간다!','저 불빛이 다 야근이래.'],country:['풍차가 돈다~','공기 좋다!'],snow:['눈 온다!','저 집 굴뚝에 연기 난다.']}
}
let chat=0
$('#tap').onclick=e=>{
 if(acting||editing||fleeing||!ready)return
 const what=touched(e.offsetX/e.target.clientWidth*200,e.offsetY/e.target.clientHeight*304,view)
 if(what==='notes'){tag='';return book()}
 const list=what==='window'?lines.window[region]:lines[what]
 if(list)say(list[chat++%list.length])
}
const hello={morning:'아침 햇살 좋다!',day:'대낮이다!',sunset:'노을 진다…',night:'별 떴다!'}
form.onsubmit=async e=>{
 e.preventDefault()
 if(['signup','protect','login','deleteRoom','withdraw'].includes(kind)){
  if(busy)return
  busy=true
  try{
   const fields=form.elements
   if(kind==='deleteRoom'||kind==='withdraw'){
    const member=kind==='withdraw'
    if(fields.confirm.value!==(member?'회원 탈퇴':'방 삭제'))throw Error(problems.confirm)
    await api(kind,{id:accountId,name:owner?room.name:null,confirm:fields.confirm.value,pass:fields.pass?.value})
    dialog.close();await jump();if(!owner&&!login)say(member?'회원 탈퇴가 완료됐어.':'방을 삭제했어.');return
   }
   const user=fields.user.value.trim().toLowerCase(),pass=fields.pass.value
   if(fields.repeat&&fields.repeat.value!==pass)throw Error('비밀번호가 서로 달라.')
   const auth=await api(kind,{user,pass,current:fields.current?.value,id:accountId,guest:kind==='login'&&owner?room.id:null})
   const r=await api('mine')
   if(!r.mine&&!r.account)throw Error('쿠키를 허용해 줘!')
   if(r.login!==user||!r.login||(r.mine?.id??r.account)!==auth.id)throw Error('로그인한 계정과 방을 확인하지 못했어. 새로고침 후 다시 시도해 줘!')
   const text=kind==='login'?'로그인했어!':login?'비밀번호 바꿨어!':'회원가입 완료!'
   ++epoch
   history.replaceState(null,'',location.pathname+location.search)
   showRoom(r,kind==='signup'||kind==='login')
   if(!editing)say(text)
  }catch(e){$('#notice').textContent=e.message}finally{busy=false}
  return
 }
 if(kind==='note'||kind==='answer'){
  if(busy)return
  busy=true
  try{await (kind==='note'?post():sendAnswer())}catch(e){$('#notice').textContent=e.message}finally{busy=false}
  return
 }
}
editor.onsubmit=async e=>{
 e.preventDefault()
 const n=editor.elements.nick.value.trim()
 if(editing==='mask'){keepLook(draft);remember(n);leaveMaker();return goBack()}
 if(!n)return editor.elements.nick.focus()
 if(editing==='wear'){
  if(busy)return
  busy=true
  try{
   if(online)await api('wear',{n,look:draft,region:draftRegion,decor:draftDecor,layout:draftLayout,placement:draftPlacement})
   else{Object.assign(data.mine,{name:n,look:draft,region:draftRegion,decor:draftDecor,layout:draftLayout,placement:draftPlacement});save()}
   await home();say('어때, 나 좀 귀엽지?')
  }catch(e){$('#oops').textContent=e.message}finally{busy=false}
  return
 }
 if(online){
  if(busy)return
  busy=true
  try{
   const created=await api('create',{account:accountId,n,look:draft,region:draftRegion,decor:draftDecor,layout:draftLayout,placement:draftPlacement})
   const r=await api('mine')
   if(!r.mine)throw Error('쿠키를 허용해 줘!')
   if(r.mine.id!==created.id)throw Error(problems.changed)
   ++epoch
   history.replaceState(null,'',location.pathname+location.search)
   showRoom(r);if(!login)say('게스트 관리에서 회원가입할 수 있어!')
  }catch(e){$('#oops').textContent=e.message}finally{busy=false}
  return
 }
 data.mine={id:uid(),name:n,look:draft,region:draftRegion,decor:draftDecor,layout:draftLayout,placement:draftPlacement};save();jump()
}
// 모습을 바꾸러 가기 전에 하던 창으로 돌아간다.
let goBack=()=>{}
document.addEventListener('click',async e=>{
 const hit=e.target.closest('[data-do]'),k=hit?.dataset.do
 if(!k||busy)return
 if(k==='book'){tag='';book()}
 if(k==='word'){tag=offer;book()}
 if(k==='flee'){offer='';words='';say('후다닥!');$('nav').innerHTML='';$('#more').innerHTML=backButton();fleeing=performance.now()}
 if(k==='wear'){maker('wear',room.look,regions[room.region]?room.region:'sea',room.name)}
 if(k==='mask'){
  const typed=form.elements.nick.value.trim();goBack=kind==='note'?book:trick
  if(kind==='note')words=form.elements.text.value
  maker('mask',guestLook,regions[room.region]?room.region:'sea',typed)
 }
 if(k==='undo'){const back=editing==='mask';leaveMaker();if(back)goBack()}
 if(k==='light'){
  const next=tods[(tods.indexOf(tod)+1)%4]
  peek=next===nowTod()?'':next;refresh();if(!acting&&!editing)say(hello[tod])
 }
 if(k.startsWith('region:')){draftRegion=k.slice(7);pickRegion()}
 if(k==='character')switchShelf(false)
 if(k==='interior')switchShelf(true)
 if(k==='layout')switchShelf(false,true)
 if(k.startsWith('layoutTab:'))showLayout(+k.slice(10))
 if(k.startsWith('model:'))pickModel(+k.slice(6))
 if(k.startsWith('prop:'))pickItem(+k.slice(5))
 if(k==='rotate')rotateItem()
 if(k==='store')storeItem()
 if(k==='swap')swapFurniture()
 if(k.startsWith('accent:'))toggleAccent(k.slice(7))
 if(k.startsWith('decorTab:')){decorTab=+k.slice(9);showFinishes()}
 if(k.startsWith('finish:'))pickFinish(+k.slice(7))
 if(k==='dice'){
  if(decorTab>=0)chooseDecor(finishes.slice(0,5).map(()=>Math.floor(Math.random()*4)).join(''))
  else{draft=dice();dress(true)}
 }
 if(k.startsWith('tab:')){tab=+k.slice(4);dress()}
 if(k.startsWith('part:')){if(tab<0)draft=sets[+k.slice(5)][1].slice();else draft[tab]=+k.slice(5);dress(true)}
 if(k.startsWith('answer:'))return answer(+k.slice(7))
 if(k.startsWith('peel:')){busy=!!hit.dataset.sure;try{await peel(+k.slice(5),hit)}catch(e){$('#notice').textContent=e.message}finally{busy=false}return}
 if(k==='close')dialog.close()
 if(k==='key')manage()
 if(k==='signup')signup()
 if(k==='remove')confirmRemoval()
 if(k==='resume'){
  busy=true
  try{await api('resume');jump()}catch(e){say(e.message)}finally{busy=false}
 }
 if(k==='login')signin()
 if(k==='again')play(last,mode)
 if(k==='logout')pop('로그아웃','<small>이 브라우저에서 로그아웃할까?<br>다시 로그인하려면 아이디와 비밀번호가 필요해.</small>'+button('leave','로그아웃','gold')+'<small id="notice" role="alert"></small>','','취소')
 if(k==='leave'){
  busy=true
  try{await api('leave',{id:accountId});dialog.close();await jump();if(!owner&&!login)say('로그아웃했어.')}catch(e){$('#notice').textContent=e.message}finally{busy=false}
 }
 if(k==='create')create()
 if(k==='demo')jump('r=demo')
 if(k==='mine')online?(hasMine||returnHome||!guest?jump():create()):data.mine?jump():create()
 if(k==='visit')jump(visitHash())
 if(k==='invite'&&online)return share(visitHash(),'친구 초대','친구에게 이 주소만 보내 줘. 다녀간 흔적은 내 CCTV에 남아!')
 if(k==='invite')share(visitHash(),'친구 초대','친구에게 링크를 보내고 장난 답장을 받아 봐요. 답장은 방을 만든 브라우저에서 열어 주세요.')
 if(k==='reply')share(reply,'장난 배달','이 링크를 복사해 방 주인에게 보내면 CCTV에 남아요. 자동 전송은 되지 않아요.')
 if(k==='copy'){
  form.querySelector('input').select()
  try{await navigator.clipboard.writeText(form.querySelector('input').value);$('#notice').textContent='복사 완료! 친구에게 붙여넣어 주세요.'}
  catch{$('#notice').textContent='선택한 링크를 직접 복사해 주세요.'}
 }
 if(k==='trick')trick()
 if(k.startsWith('act:')){
  const typed=form.elements.nick.value.trim(),n=typed||'몰래 온 친구',a=k.slice(4)
  remember(typed)
  if(online&&room.id!=='demo'){
   busy=true
   try{await api('visit',{id:room.id,n,a,look:guestLook})}
   catch(e){$('h2').textContent=e.message;return}
   finally{busy=false}
   dialog.close();const v={a,n,look:mask(),time:time()};play([v],'live');records.push(v);return
  }
  const v={a,n,look:guestLook,uid:uid(),time:time()}
  reply=new URLSearchParams({to:room.id,a,from:n,v:v.uid,t:v.time}).toString()
  dialog.close();add(v);play([v],'live')
 }
 if(k==='cctv'&&online)return home(true)
 if(k==='cctv')play(records.length?records.slice(-4):samples,records.length?'replay':'sample')
 if(k==='stop')home()
})
addEventListener('hashchange',home)
room=demo
refresh();requestAnimationFrame(tick);home()
document.addEventListener('visibilitychange',()=>{
 if(online&&!document.hidden&&owner&&!acting&&!dialog.open&&!editing&&!busy)home()
})
