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
const editor=$('#editor')
function maker(use,look,where,name){
 if(dialog.open)dialog.close()
 editing=use;draft=lookOf(look).slice();draftRegion=where;tab=-1
 $('#pill').textContent='‹ '+{create:'소꾸 · 첫 이사',wear:'내 방 꾸미기',mask:'놀러 온 나'}[use]
 $('#places').hidden=use==='mask'
 editor.elements.nick.value=name
 editor.elements.nick.required=use!=='mask'
 editor.elements.nick.placeholder=use==='mask'?'별명 (생략 가능)':'내 별명'
 $('#move').textContent=use==='create'?'이사하기 ▶':'이걸로 할래'
 $('#oops').textContent='';$('#have').hidden=use!=='create'||!online
 $('main').classList.add('edit')
 pickRegion();dress();scrollTo(0,0)
}
function leaveMaker(){
 if(!editing)return
 editing='';$('main').classList.remove('edit');refresh()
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
$('#tabs').innerHTML=['추천',...parts.map(p=>p[0])].map((n,i)=>'<button type="button" role="tab" data-do="tab:'+(i-1)+'">'+n+'</button>').join('')
$('#places').innerHTML=Object.entries(regions).map(([k,n])=>'<button type="button" data-do="region:'+k+'"><canvas width="16" height="16"></canvas>'+n+'</button>').join('')
document.querySelectorAll('#places canvas').forEach((cv,i)=>{
 g=cv.getContext('2d')
 if(i===0){box(1,10,14,5,'#5ec4f0');tile(4,1,'...k.../...kr../..wkrr./.wwkrrr/wwwk.../kkkkkkk/.ktttk./..kkk..')}
 if(i===1){for(let x of [0,5,10]){let y=x===5?1:6;box(x,y,6,15-y,'#8075ac');for(;y<13;y+=3)r(x+2,y+1,2,1,Y)}}
 if(i===2){box(2,7,12,8,F);for(let j=0;j<7;j++){r(7-j,1+j,j*2+2,1,K);if(j>0)r(8-j,1+j,j*2,1,R)}r(7,10,3,5,M);r(4,10,2,2,Q)}
 if(i===3)for(let j=0;j<13;j++){let w=Math.floor(j*.6);r(8-w,j+2,w*2+1,1,K);if(w)r(9-w,j+2,w*2-1,1,j<6?W:'#88c5e0')}
 g=screen2
})
