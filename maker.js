// 캐릭터 만들기. 모습은 숫자 여섯 개다: [머리, 머리색, 표정, 옷, 소품, 피부]
// 서버에 숫자로 저장되니 이미 있는 번호의 뜻은 바꾸지 않는다. 새 부품은 각 목록 맨 끝에 붙이고 public/api.php의 PARTS도 늘린다.
const parts=[
 ['머리',['댕강 앞머리','가르마','긴 생머리','단발','올림머리','시원하게','폭탄머리','양갈래','번개 머리','포니테일','모히칸','바가지','뿌까','장발','눈 가린 앞머리','땋은 머리','포마드','구름 파마','반쪽 언더컷','상투']],
 ['염색',['먹구름','밤색','바다','금발','포도','은빛','빨강','주황','개나리 노랑','초록','파랑','남색','보라','핫핑크','민트','백발','장밋빛','연두','회갈색','무지개']],
 ['표정',['멀쩡한 척','방긋','눈 풀림','글썽','졸려','열 받음','반했어','어이없음','헉','설렘','영혼 가출','어질어질']],
 ['옷',['정장','초록','다홍','보라','개나리','차콜','셔츠','초록 후드','딸기 재킷','줄무늬 셔츠','금장 정장','밀리터리','주황 단가라','회색 교복','딸기 후드','앞치마','사장님 정장','야행성 후드','나비넥타이','작업복','딸기 멜빵','세일러','당근 주머니','눈꽃 목도리','별빛 잠옷','꿀벌 단가라']],
 ['소품',['맨얼굴','뿔테안경','선글라스','헤드셋','꽃핀','모자','마스크','빨간 머리띠','새싹','고양이 귀','토끼 귀','왕관','안전모','픽셀 안경','콧수염','별핀','커피','쪽지','스마트폰','응급 모자','딸기 핀','선장 모자','새싹 밀짚모자','곰돌이 귀마개','초승달 수면모','꿀벌 더듬이']],
 ['피부',['살구','꿀','밤','복숭아','코코아','카라멜']]
]
// 처음 버전에서 고르던 다섯 모습. 그때 만든 방은 번호 하나만 저장돼 있다.
const looks=[[1,0,0,9,1,0],[2,1,1,14,4,0],[11,3,1,7,0,1],[4,4,1,8,15,0],[6,19,1,9,2,0]]
const looksOK=a=>Array.isArray(a)&&a.length===6&&a.every((v,i)=>Number.isInteger(v)&&v>=0&&v<parts[i][1].length)
const lookOf=v=>looksOK(v)?v:looks[v]||looks[0]
const dice=()=>parts.map(([name,list],i)=>i===4&&Math.random()<.35?0:Math.floor(Math.random()*list.length))
const faces=new Map()
function portrait(a){
 a=lookOf(a);const k=a.join()
 if(faces.size>400)faces.clear()
 if(!faces.has(k))faces.set(k,dressed(a).toDataURL())
 return faces.get(k)
}
// 놀러 온 사람의 모습은 이 기기에만 기억한다. 내 방이 있으면 서버가 내 미니미를 보낸다.
const lookKey='banggeut.look.1'
let guestLook=null
try{const v=JSON.parse(localStorage.getItem(lookKey));if(looksOK(v))guestLook=v}catch{}
// 처음엔 추천 코디 가운데 하나를 입고 온다.
if(!guestLook)keepLook(sets[Math.floor(Math.random()*6)][1].slice())
function keepLook(a){guestLook=a;try{localStorage.setItem(lookKey,JSON.stringify(a))}catch{}}


// 꾸미기 화면. 방이 그대로 미리보기가 된다. use: create 첫 이사, wear 내 방 꾸미기, mask 놀러 온 내 모습
let draft=null,draftRegion='sea',tab=-1,editing=''
let draftDecor='00000',decorTab=-1
let draftLayout,layoutTab=-1,draftPlacement,chosenProp=0
const arranging=()=>!!editing&&layoutTab>=0&&layoutTab!==2
const editor=$('#editor')
function maker(use,look,where,name){
 if(dialog.open)dialog.close()
 editing=use;draft=lookOf(look).slice();draftRegion=where;tab=-1
 draftDecor=use==='create'?'00000':decorOf(room.decor)
 draftLayout=layoutOf(use==='create'?null:room.layout)
 draftPlacement=use==='create'?{}:placementOf(room);chosenProp=0
 $('[data-do=layout]').hidden=$('[data-do=interior]').hidden=use==='mask'
 $('#pill').textContent='‹ '+{create:login?'첫 입주 · 로그인 중':online?'게스트 방 만들기':'소꾸 · 첫 이사',wear:'내 방 꾸미기',mask:'놀러 온 나'}[use]
 $('#places').hidden=use==='mask'
 editor.elements.nick.value=name
 editor.elements.nick.required=use!=='mask'
 editor.elements.nick.placeholder=use==='mask'?'별명 (생략 가능)':'내 별명'
 $('#move').textContent=use==='create'?'이사하기 ▶':'저장하기'
 $('#oops').textContent='';$('#have').hidden=use!=='create'||!online||!!login
 $('main').classList.add('edit')
 pickRegion();switchShelf(false);scrollTo(0,0)
}
function leaveMaker(){
 if(!editing)return
 $('#handles').hidden=true;drag=null;pad.style.touchAction='manipulation';editing='';$('main').classList.remove('edit');refresh()
}
function pickRegion(){
 document.querySelectorAll('#places button').forEach(b=>{const on=b.dataset.do==='region:'+draftRegion;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})
 refresh()
}
function dress(stay){
 const shelf=$('#shelf'),y=stay?shelf.scrollTop:0,list=tab<0?sets.map(v=>v[0]):parts[tab][1],ids=list.map((_,i)=>i)
 // 새로 생긴 옷과 소품을 앞에 보여 준다. 번호는 그대로다.
 if(tab===3||tab===4)ids.unshift(...ids.splice(20))
 document.querySelectorAll('#tabs button').forEach((b,i)=>b.setAttribute('aria-selected',i===tab+1))
 $('#label').textContent=tab<0?sets.find(v=>v[1].join()===draft.join())?.[0]||'내 취향대로':list[draft[tab]]
 shelf.innerHTML=ids.map(i=>{
  const a=tab<0?sets[i][1]:draft.slice();if(tab>=0)a[tab]=i
  return '<button type="button" data-do="part:'+i+'" aria-pressed="'+(a.join()===draft.join())+'" aria-label="'+list[i]+'"><img alt="" src="'+portrait(a)+'"></button>'
 }).join('')
 shelf.scrollTop=y
}
const finishes=[
 ['커튼','민트꽃','하트','보랏빛 별','뭉게구름'],
 ['벽지','나무결','꽃밭','밤하늘','새싹'],
 ['바닥','꿀마루','복숭아','호두나무','민트 타일'],
 ['러그','햇살꽃','하트','은하수','구름'],
 ['침구','체크','딸기','별자리','파도'],
 ['장식','벽 선반','전구·덩굴','벽 기타']
]
function switchShelf(interior,placing=false){
 layoutTab=placing?0:-1
 $('#shelf').classList.remove('props','accents')
 pad.style.touchAction='manipulation'
 editor.classList.toggle('placing',placing)
 $('#hint').hidden=!placing
 $('#handles').hidden=!placing
 $('[data-do=layout]').setAttribute('aria-pressed',placing)
 decorTab=interior?0:-1
 editor.classList.toggle('decorating',interior)
 $('#shelf').classList.toggle('interior',interior||placing)
 $('[data-do=character]').setAttribute('aria-pressed',!interior&&!placing)
 $('[data-do=interior]').setAttribute('aria-pressed',interior)
 $('[data-do=dice]').textContent='↻ 랜덤'
 if(placing){
  $('#tabs').innerHTML=options.map(([name],i)=>'<button type="button" role="tab" data-do="layoutTab:'+i+'">'+name+'</button>').join('')
  return showLayout(0)
 }
 const labels=interior?finishes.map(v=>v[0]):['추천',...parts.map(p=>p[0])]
 $('#tabs').innerHTML=labels.map((n,i)=>'<button type="button" role="tab" data-do="'+(interior?'decorTab:'+i:'tab:'+(i-1))+'">'+n+'</button>').join('')
 if(interior)showFinishes();else dress()
}
// 네 가지 견본 방에서 해당 부분을 잘라서 선택 카드로 쓴다.
const swatches=[]
function showFinishes(){
 const [title,...names]=finishes[decorTab],optional=finishKey()
 const selected=optional&&!draftPlacement[optional]?4:+draftDecor[decorTab]
 if(optional)names.push('없음')
 $('#shelf').classList.toggle('props',!!optional)
 $('#shelf').classList.toggle('accents',decorTab===5)
 $('#label').textContent=decorTab===5?title:title+' · '+names[selected]
 document.querySelectorAll('#tabs button').forEach((b,i)=>b.setAttribute('aria-selected',i===decorTab))
 const shelf=$('#shelf')
 if(decorTab===5){
  const keys=['pictures','lights','wallGuitar']
  shelf.innerHTML=names.map((n,i)=>'<button type="button" data-do="accent:'+keys[i]+'" aria-pressed="'+!!draftPlacement[keys[i]]+'"><canvas width="80" height="64"></canvas>'+n+'</button>').join('')
  const sample=bake(()=>studioFrame(draftDecor,{pictures:true,lights:true,wallGuitar:true}))
  shelf.querySelectorAll('canvas').forEach((cv,i)=>{
   const c=cv.getContext('2d');c.imageSmoothingEnabled=false
   c.drawImage(sample,...[[103,66,38,53],[35,53,58,36],[177,124,21,43]][i],i===2?25:4,0,i===2?30:72,64)
  })
  return
 }
 shelf.innerHTML=names.map((name,i)=>'<button type="button" data-do="finish:'+i+'" aria-pressed="'+(i===selected)+'"><canvas width="80" height="64"></canvas>'+name+'</button>').join('')
 const crop=[[11,109,25,20],[126,118,30,24],[85,176,35,28],[13,221,170,73],[8,37,65,52]][decorTab]
 shelf.querySelectorAll('canvas').forEach((cv,i)=>{
  if(i===4){cv.outerHTML='<span class="remove">×</span>';return}
  const style=String(i).repeat(5)
  if(!swatches[i])swatches[i]=bake(()=>studioFrame(style,{curtain:true}))
  const c=cv.getContext('2d');c.imageSmoothingEnabled=false
  if(decorTab===3)c.drawImage(bake(()=>drawRug(i)),...crop,0,13,80,38)
  else c.drawImage(decorTab===4?studioPiece(0,0,i):swatches[i],...crop,0,0,80,64)
 })
}
const finishKey=()=>decorTab===0?'curtain':decorTab===3?'rug':''
function pickFinish(i){
 const key=finishKey()
 if(key&&i===4){delete draftPlacement[key];showFinishes();refresh();return}
 if(key)draftPlacement[key]=true
 if(decorTab===4&&!unpack('bed')){$('#oops').textContent='침대를 놓을 자리를 먼저 만들어 줘!';return}
 $('#oops').textContent=''
 chooseDecor(draftDecor.slice(0,decorTab)+i+draftDecor.slice(decorTab+1))
}
function toggleAccent(k){
 if(draftPlacement[k])delete draftPlacement[k]
 else draftPlacement[k]=true
 showFinishes();refresh()
}
function chooseDecor(style){
 draftDecor=style;showFinishes();refresh()
}
$('#places').innerHTML=Object.entries(regions).map(([k,n])=>'<button type="button" data-do="region:'+k+'"><canvas width="16" height="16"></canvas>'+n+'</button>').join('')
document.querySelectorAll('#places canvas').forEach((cv,i)=>{
 g=cv.getContext('2d')
 if(i===0){box(1,10,14,5,'#5ec4f0');tile(4,1,'...k.../...kr../..wkrr./.wwkrrr/wwwk.../kkkkkkk/.ktttk./..kkk..')}
 if(i===1){for(let x of [0,5,10]){let y=x===5?1:6;box(x,y,6,15-y,'#8075ac');for(;y<13;y+=3)r(x+2,y+1,2,1,Y)}}
 if(i===2){box(2,7,12,8,F);for(let j=0;j<7;j++){r(7-j,1+j,j*2+2,1,K);if(j>0)r(8-j,1+j,j*2,1,R)}r(7,10,3,5,M);r(4,10,2,2,Q)}
 if(i===3)for(let j=0;j<13;j++){let w=Math.floor(j*.6);r(8-w,j+2,w*2+1,1,K);if(w)r(9-w,j+2,w*2-1,1,j<6?W:'#88c5e0')}
 g=screen2
})

// 바닥 가구는 그림과 같은 좌표로 옮긴다. 종류를 바꿔도 위치와 방향은 유지한다.
const options=[['침대','원목','토끼','별빛 캐노피'],['책상','라디오','컴퓨터','식물장'],['반려동물',...petNames],['소품',...propNames],['생활','냉장고','수납장','반려돌']]
const groups=[['bed'],['desk'],['pet'],accents,living]
const heights={bed:47,desk:48,chair:31,shelf:46,lamp:27,plant:28,guitar:40,fridge:46,chest:36,rock:16}
const homesForItems={bed:[143,207],desk:[55,207],chair:[138,236],shelf:[119,185],lamp:[171,220],plant:[95,181],guitar:[40,233],fridge:[22,219],chest:[167,214],rock:[80,258]}
const pad=$('#tap')
let drag=null
const activeItem=()=>groups[layoutTab]?.[layoutTab<3?0:chosenProp]
const itemName=k=>k==='bed'?'침대':k==='desk'?'책상':k==='pet'?'반려동물':accents.includes(k)?propNames[accents.indexOf(k)]:options[4][living.indexOf(k)+1]
function hint(msg){
 const k=activeItem(),label=$('#hint span')
 label.classList.toggle('blocked',!!msg)
 label.textContent=msg||(k==='pet'?'함께 살 친구 한 마리를 골라 줘.':draftPlacement[k]?itemName(k)+' · 끌어서 이동':itemName(k)+' · 아래에서 선택')
}
function showLayout(tab,index=tab===layoutTab?chosenProp:0){
 layoutTab=tab;chosenProp=index
 const key=activeItem(),active=!!draftPlacement[key],names=options[tab].slice(1)
 $('#handles').hidden=!arranging()
 pad.style.touchAction=arranging()?'none':'manipulation'
 $('[data-do=rotate]').hidden=!active||!arranging()
 $('[data-do=store]').hidden=!active
 $('[data-do=store]').textContent=tab===2?'쉬게 하기':'보관'
 $('[data-do=swap]').hidden=tab>=2||!draftPlacement.bed||!draftPlacement.desk
 hint()
 document.querySelectorAll('#tabs button').forEach((b,i)=>b.setAttribute('aria-selected',i===tab))
 const shelf=$('#shelf')
 shelf.classList.toggle('props',tab===3)
 shelf.innerHTML=names.map((name,i)=>{
  const on=tab<3?active&&draftLayout[tab]===i:!!draftPlacement[groups[tab][i]]
  const cls=!on?'stored':tab>=3&&i===index?'selected':''
  return '<button type="button" data-do="'+(tab<3?'model:':'prop:')+i+'" class="'+cls+'" aria-pressed="'+on+'"><canvas width="80" height="80"></canvas>'+name+'</button>'
 }).join('')
 shelf.querySelectorAll('canvas').forEach((cv,i)=>{
  const c=cv.getContext('2d');c.imageSmoothingEnabled=false
  if(tab<2)c.drawImage(studioPiece(tab,i,tab?0:+draftDecor[4]),0,6,80,88,0,0,80,80)
  else if(tab===2)c.drawImage(i?pets[i-1][0]:doggie,4,4,72,72)
  else{
   const k=groups[tab][i],prev=g
   g=c;g.scale(1.5,1.5);drawItem(k,26,Math.round((52+heights[k])/2),draftPlacement[k]?.[2]);g=prev
  }
 })
 positionHandles()
}
function fitsItem(key,x,y,skip){
 if(!onFloor(key,x,y))return false
 return furniture.every(k=>{
  const p=draftPlacement[k]
  return !p||k===key||k===skip||Math.abs(x-p[0])*3+Math.abs(y-p[1])*5>=(widths[key]+widths[k])*3
 })
}
function unpack(k){
 if(draftPlacement[k])return true
 const [u,v]=homesForItems[k]
 let best=Infinity
 for(let y=162;y<=276;y++)for(let x=4;x<=196;x++){
  const d=(x-u)**2+(y-v)**2
  if(d<best&&fitsItem(k,x,y)){best=d;draftPlacement[k]=[x,y,0]}
 }
 return !!draftPlacement[k]
}
function pickModel(i){
 if(layoutTab===2)draftPlacement.pet=true
 else if(!unpack(activeItem()))return hint('다른 가구를 옮겨 자리를 만들어 줘!')
 draftLayout[layoutTab]=i;showLayout(layoutTab)
}
function pickItem(i){
 const ok=unpack(groups[layoutTab][i])
 showLayout(layoutTab,i)
 if(!ok)hint('다른 가구를 옮겨 자리를 만들어 줘!')
}
function storeItem(){
 delete draftPlacement[activeItem()]
 showLayout(layoutTab)
}
function rotateItem(){
 const p=draftPlacement[activeItem()]
 p[2]=1-p[2];showLayout(layoutTab)
}
function exchange(a,b){
 const [x,y,f]=draftPlacement[a],[u,v,h]=draftPlacement[b]
 if(!fitsItem(a,u,v,b)||!fitsItem(b,x,y,a))return false
 draftPlacement[a]=[u,v,f];draftPlacement[b]=[x,y,h]
 return true
}
function swapFurniture(){
 if(!exchange('bed','desk'))return hint('교환할 자리가 좁아!')
 for(const k of ['bed','desk'])draftPlacement[k][2]=1-draftPlacement[k][2]
 showLayout(layoutTab)
}
function moveItem(k,x,y){
 const reach=96-widths[k]
 x=Math.max(100-reach,Math.min(100+reach,Math.round(x)))
 const dy=Math.floor((reach-Math.abs(x-100))*.6)
 y=Math.max(219-dy,Math.min(219+dy,Math.round(y)))
 const blocked=!fitsItem(k,x,y)
 if(drag)drag.blocked=blocked?[x,y]:null
 hint(blocked?'다른 가구와 겹쳐!':'')
 if(blocked)return
 draftPlacement[k]=[x,y,draftPlacement[k][2]]
 positionHandles()
}
function focusItem(k){
 const tab=groups.findIndex(group=>group.includes(k))
 showLayout(tab,groups[tab].indexOf(k))
}
const handles=furniture.map(k=>{
 const b=document.createElement('button')
 b.type='button';b.setAttribute('aria-label',itemName(k)+' 이동')
 $('#handles').append(b)
 b.onpointerdown=e=>{
  if(!arranging()||busy||drag||e.button!==0)return
  focusItem(k)
  drag={key:k,id:e.pointerId,x:e.clientX,y:e.clientY,from:draftPlacement[k],scale:200/$('#stage').getBoundingClientRect().width}
  b.setPointerCapture(e.pointerId)
 }
 b.onpointermove=e=>{
  if(!arranging()||e.pointerId!==drag?.id||busy)return
  moveItem(k,drag.from[0]+(e.clientX-drag.x)*drag.scale,drag.from[1]+(e.clientY-drag.y)*drag.scale)
 }
 b.onpointerup=e=>{
  if(e.pointerId!==drag?.id||!drag.blocked)return
  const [x,y]=drag.blocked
  const other=furniture.find(t=>t!==k&&draftPlacement[t]&&Math.hypot(draftPlacement[t][0]-x,draftPlacement[t][1]-y)<9)
  if(!other||!accents.includes(k)||!accents.includes(other))return
  const last=draftPlacement[k]
  draftPlacement[k]=drag.from
  if(!exchange(k,other))draftPlacement[k]=last
  else hint()
  positionHandles()
 }
 b.onpointercancel=()=>{if(drag?.key===k){draftPlacement[k]=drag.from;positionHandles();hint()}}
 b.onlostpointercapture=()=>{drag=null}
 b.onkeydown=e=>{
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
  if(!d||busy||!arranging())return
  e.preventDefault()
  if(activeItem()!==k)focusItem(k)
  const [x,y]=draftPlacement[k]
  moveItem(k,x+d[0],y+d[1])
 }
 return b
})
function positionHandles(){
 const order=placedKeys()
 handles.forEach((b,i)=>{
  const k=furniture[i],p=draftPlacement[k]
  b.hidden=!p
  if(!p)return
  b.style.left=p[0]/2+'%';b.style.top=p[1]/304*100+'%'
  b.style.width=widths[k]+'%'
  b.style.height=(k==='bed'&&draftLayout[0]===2?69:heights[k])/304*100+'%'
  b.style.zIndex=activeItem()===k?order.length+1:order.indexOf(k)+1
  b.setAttribute('aria-pressed',activeItem()===k)
 })
}
pad.onpointerdown=e=>{
 if(!arranging()||busy||drag||e.button!==0||!draftPlacement[activeItem()])return
 const r=pad.getBoundingClientRect(),x=(e.clientX-r.left)*200/r.width,y=(e.clientY-r.top)*304/r.height
 if(y>=wallBase(x)&&y<=bottomEdge(x))moveItem(activeItem(),x,y)
}
