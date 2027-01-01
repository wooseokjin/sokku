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
let draftLayout,layoutTab=-1,draftProps,chosenProp=0
const arranging=()=>!!editing&&layoutTab>=0&&layoutTab<2
const editor=$('#editor')
function maker(use,look,where,name){
 if(dialog.open)dialog.close()
 editing=use;draft=lookOf(look).slice();draftRegion=where;tab=-1
 draftDecor=use==='create'?'00000':decorOf(room.decor)
 draftLayout=layoutOf(use==='create'?null:room.layout)
 draftProps=propsOf(use==='create'?null:room.props);chosenProp=0
 $('[data-do=layout]').hidden=$('[data-do=interior]').hidden=use==='mask'
 $('#pill').textContent='‹ '+{create:online&&!login?'게스트 방 만들기':'소꾸 · 첫 이사',wear:'내 방 꾸미기',mask:'놀러 온 나'}[use]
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
 ['침구','체크','딸기','별자리','파도']
]
function switchShelf(interior,placing=false){
 layoutTab=placing?0:-1
 $('#shelf').classList.remove('props')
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
 const [title,...names]=finishes[decorTab],selected=+draftDecor[decorTab]
 $('#label').textContent=title+' · '+names[selected]
 document.querySelectorAll('#tabs button').forEach((b,i)=>b.setAttribute('aria-selected',i===decorTab))
 const shelf=$('#shelf')
 shelf.innerHTML=names.map((name,i)=>'<button type="button" data-do="finish:'+i+'" aria-pressed="'+(i===selected)+'"><canvas width="80" height="64"></canvas>'+name+'</button>').join('')
 const crop=[[11,109,25,20],[126,118,30,24],[85,176,35,28],[13,221,170,73],[8,37,65,52]][decorTab]
 shelf.querySelectorAll('canvas').forEach((cv,i)=>{
  const style=String(i).repeat(5)
  if(!swatches[i])swatches[i]=bake(()=>studioFrame(style))
  const c=cv.getContext('2d');c.imageSmoothingEnabled=false
  if(decorTab===3)c.drawImage(bake(()=>drawRug(i)),...crop,0,13,80,38)
  else c.drawImage(decorTab===4?studioPiece(0,0,i):swatches[i],...crop,0,0,80,64)
 })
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

// 가구는 화면 크기와 관계없이 방 그림의 200×304 좌표로 저장한다.
const options=[['침대','원목','토끼','별빛 캐노피'],['책상','라디오','컴퓨터','식물장'],['반려동물',...petNames],['소품',...propNames]]
const handles=[...document.querySelectorAll('#handles button')]
function showLayout(tab){
 layoutTab=tab
 const [category,...names]=options[tab]
 $('#handles').hidden=!arranging()
 $('#tap').style.touchAction=tab===3?'none':'manipulation'
 for(const k of ['store','rotate'])$('[data-do='+k+']').hidden=tab!==3
 $('#hint span').textContent=arranging()?'가구를 잡고 원하는 곳으로 끌어봐!':'같이 살 친구 한 마리를 골라 줘.'
 $('[data-do=swap]').hidden=!arranging()
 document.querySelectorAll('#tabs button').forEach((b,i)=>b.setAttribute('aria-selected',i===tab))
 const shelf=$('#shelf')
 shelf.classList.toggle('props',tab===3)
 if(tab===3)return showProps()
 shelf.innerHTML=names.map((name,i)=>'<button type="button" data-do="model:'+i+'" aria-pressed="'+(draftLayout[tab]===i)+'"><canvas width="80" height="80"></canvas>'+name+'</button>').join('')
 shelf.querySelectorAll('canvas').forEach((cv,i)=>{
  const c=cv.getContext('2d');c.imageSmoothingEnabled=false
  if(tab<2)c.drawImage(studioPiece(tab,i,tab?0:+draftDecor[4]),0,12,80,84,0,0,80,80)
  if(tab===2)c.drawImage(i?pets[i-1][0]:doggie,4,4,72,72)
 })
 positionHandles()
}
function positionHandles(){
 handles.forEach((b,i)=>{
  const [x,y]=itemAnchor(draftLayout,i)
  b.style.left=x/2+'%'
  b.style.top=y/304*100+'%'
  b.setAttribute('aria-pressed',i===layoutTab)
 })
}
function movePiece(i,x,y){
 const at=3+i*2,other=i?3:5
 x=Math.max(31,Math.min(169,Math.round(x)))
 y=Math.max(200,Math.min(280,Math.round(y)))
 if(Math.abs(x-draftLayout[other])<64&&Math.abs(y-draftLayout[other+1])<64)return
 draftLayout[at]=x;draftLayout[at+1]=y
 positionHandles()
}
let drag=null
handles.forEach((b,i)=>{
 b.onpointerdown=e=>{
  if(!arranging()||busy||drag||e.button!==0)return
  showLayout(i)
  const scale=200/$('#stage').getBoundingClientRect().width
  const [u,v]=itemAnchor(draftLayout,i)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,u,v,scale}
  b.setPointerCapture(e.pointerId)
 }
 b.onpointermove=e=>{
  if(!arranging()||e.pointerId!==drag?.id||busy)return
  const x=Math.max(31,Math.min(169,100+(drag.u-100+(e.clientX-drag.x)*drag.scale)/.61))
  const side=Math.abs(x-100)/69
  movePiece(i,x,200+(drag.v-180-21*side+(e.clientY-drag.y)*drag.scale)/(.93-.54*side))
 }
 b.onlostpointercapture=()=>{drag=null}
 b.onkeydown=e=>{
  const delta={ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,-4],ArrowDown:[0,4]}[e.key]
  if(!delta||busy)return
  e.preventDefault();showLayout(i);movePiece(i,draftLayout[3+i*2]+delta[0],draftLayout[4+i*2]+delta[1])
 }
})

// 소품 카드를 누르면 빈자리에 꺼내고, 바닥의 표시를 누르거나 끌어 자리를 바꾼다.
function showProps(){
 const shelf=$('#shelf'),active=draftProps[chosenProp]
 $('#hint span').textContent=propNames[chosenProp]+(active?' · 놓을 자리 선택':' · 보관 중')
 for(const k of ['rotate','store'])$('[data-do='+k+']').disabled=!active
 shelf.innerHTML=propNames.map((name,i)=>'<button type="button" data-do="prop:'+i+'" class="'+(draftProps[i]?'':'stored')+'" aria-pressed="'+(chosenProp===i&&!!draftProps[i])+'"><canvas width="50" height="56"></canvas>'+name+'</button>').join('')
 shelf.querySelectorAll('canvas').forEach((cv,i)=>{
  g=cv.getContext('2d');inPlace(25,45,draftProps[i]>10,()=>objectArt(i));g=screen2
 })
}
function changeProp(value){
 draftProps[chosenProp]=value
 showProps()
}
function selectProp(i){
 chosenProp=i
 if(draftProps[i])return showProps()
 changeProp(1+propSpots.findIndex((_,j)=>!draftProps.some(n=>n%10===j+1)))
}
function propAt(e){
 const rect=$('#stage').getBoundingClientRect()
 const x=(e.clientX-rect.left)*200/rect.width,y=(e.clientY-rect.top)*304/rect.height
 let best=24,pos=0
 propSpots.forEach(([a,b],i)=>{
  const d=Math.hypot(a-x,b-y)
  if(d<best){best=d;pos=i+1}
 })
 return pos
}
function dropProp(pos){
 const from=draftProps[chosenProp],other=draftProps.findIndex(n=>n%10===pos)
 if(!pos||!from||other===chosenProp)return
 if(other!==-1)draftProps[other]+=from%10-pos
 changeProp(from-from%10+pos)
}
const pad=$('#tap')
pad.onpointerdown=e=>{
 if(!editing||layoutTab!==3||busy||drag||e.button!==0)return
 const rect=pad.getBoundingClientRect()
 const x=(e.clientX-rect.left)*200/rect.width,y=(e.clientY-rect.top)*304/rect.height
 // 겹치는 곳은 마지막으로 그린 앞쪽 소품을 잡는다.
 let picked=-1
 for(const j of propOrder){
  const [a,b]=propSpots[j],i=draftProps.findIndex(n=>n%10===j+1)
  if(i>=0&&Math.abs(a-x)<14&&b-y>=-3&&b-y<[30,45,26,28,39][i])picked=i
 }
 if(picked>=0){chosenProp=picked;showProps()}
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,picked}
 pad.setPointerCapture(e.pointerId)
}
pad.onpointermove=e=>{
 if(editing&&layoutTab===3&&drag?.id===e.pointerId)drag.target=propAt(e)
}
pad.onpointerup=e=>{
 if(layoutTab===3&&editing&&drag?.id===e.pointerId&&(drag.picked<0||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5))dropProp(propAt(e))
}
pad.onlostpointercapture=()=>{drag=null}
