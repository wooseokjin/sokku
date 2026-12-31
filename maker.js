// 캐릭터 만들기. 모습은 숫자 여섯 개다: [머리, 머리색, 표정, 옷, 소품, 피부]
// 서버에 숫자로 저장되니 이미 있는 번호의 뜻은 바꾸지 않는다. 새 부품은 각 목록 맨 끝에 붙이고 public/api.php의 PARTS도 늘린다.
const parts=[
 ['머리',['댕강 앞머리','가르마','긴 생머리','단발','올림머리','시원하게','폭탄머리','양갈래','번개 머리','포니테일','모히칸','바가지','뿌까','장발','눈 가린 앞머리','땋은 머리','포마드','구름 파마','반쪽 언더컷','상투']],
 ['염색',['먹구름','밤색','바다','금발','포도','은빛','빨강','주황','개나리 노랑','초록','파랑','남색','보라','핫핑크','민트','백발','장밋빛','연두','회갈색','무지개']],
 ['표정',['멀쩡한 척','방긋','눈 풀림','글썽','졸려','열 받음','반했어','어이없음','헉','설렘','영혼 가출','어질어질']],
 ['옷',['정장','초록','다홍','보라','개나리','차콜','셔츠','초록 후드','딸기 재킷','줄무늬 셔츠','금장 정장','밀리터리','주황 단가라','회색 교복','딸기 후드','앞치마','사장님 정장','야행성 후드','나비넥타이','작업복']],
 ['소품',['맨얼굴','뿔테안경','선글라스','헤드셋','꽃핀','모자','마스크','빨간 머리띠','새싹','고양이 귀','토끼 귀','왕관','안전모','픽셀 안경','콧수염','별핀','커피','쪽지','스마트폰','응급 모자']],
 ['피부',['살구','꿀','밤','복숭아','코코아','카라멜']]
]
// 처음 버전에서 고르던 다섯 모습. 그때 만든 방은 번호 하나만 저장돼 있다.
const looks=[[1,0,0,9,1,0],[2,1,1,14,4,0],[11,3,1,7,0,1],[4,4,1,8,15,0],[6,19,1,9,2,0]]
const looksOK=a=>Array.isArray(a)&&a.length===6&&a.every((v,i)=>Number.isInteger(v)&&v>=0&&v<parts[i][1].length)
const lookOf=v=>looksOK(v)?v:looks[v]||looks[0]
const dice=()=>parts.map(([name,list],i)=>i===4&&Math.random()<.35?0:Math.floor(Math.random()*list.length))
const portrait=a=>OfficePixels.face(lookOf(a))
// 놀러 온 사람의 모습은 이 기기에만 기억한다. 내 방이 있으면 서버가 내 미니미를 보낸다.
const lookKey='banggeut.look.1'
let guestLook=null
try{const v=JSON.parse(localStorage.getItem(lookKey));if(looksOK(v))guestLook=v}catch{}
// 첫인상은 웃는 얼굴로.
if(!guestLook){const v=dice();v[2]=Math.random()<.5?1:9;if(v[0]===5)v[0]=7;keepLook(v)}
function keepLook(a){guestLook=a;try{localStorage.setItem(lookKey,JSON.stringify(a))}catch{}}

let draft=null,tab=0
function maker(title,use,look,foot){
 draft=lookOf(look).slice();tab=0
 pop(title,'<div id="mirror"><img id="face" alt="지금 내 모습"><button type="button" data-do="dice">🎲 아무거나</button></div>'+
  '<div id="tabs" role="tablist">'+parts.map(([n],i)=>'<button type="button" role="tab" data-do="tab:'+i+'">'+n+'</button>').join('')+'</div><div id="shelf"></div>'+foot,use)
 dress()
}
function dress(stay){
 const shelf=$('#shelf'),y=stay?shelf.scrollTop:0
 $('#face').src=portrait(draft)
 document.querySelectorAll('#tabs button').forEach((b,i)=>b.setAttribute('aria-selected',i===tab))
 shelf.innerHTML=parts[tab][1].map((name,i)=>{
  const a=draft.slice();a[tab]=i
  return '<button type="button" data-do="part:'+i+'" aria-pressed="'+(draft[tab]===i)+'" aria-label="'+name+'"><img alt="" src="'+portrait(a)+'"></button>'
 }).join('')
 shelf.scrollTop=y
}
