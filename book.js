// 방명록. 한 줄 쓰면 벽에 포스트잇이 붙는다. 링크로 온 사람은 모두 읽는다. 떼기는 방 주인과 쓴 사람만.
const NOTE=60
let notes=[],seenNote=0,words='',answering=0
// 장난을 치고 이어서 쓴 글에만 붙는 꼬리표. 글을 쓰지 않으면 장난은 주인의 CCTV에만 남는다.
const deeds={
 rock:['반려돌 상담','상담 잘 받았어. 말이 없더라.'],dog:['코기 쓰담','코기 데려가도 돼?'],snack:['냉장고 털이','푸딩 맛있더라. 또 사 놔!'],
 gift:['선물 배달','집들이 선물이야!'],poop:['똥 싸고 튐','미안… 급했어.'],clean:['몰래 청소','청소 좀 하고 살아!']
}
let tag=''
const demoNotes=[{seq:1,n:'옆집친구',look:[7,13,1,8,4,0],t:'반려돌이 너보다 대답 잘하더라',day:'12/31',reply:'무응답이었을 텐데?'},{seq:2,n:'야식요정',look:[3,3,9,14,10,3],t:'푸딩 맛있었어. 또 사 놔!',a:'snack',day:'12/31',reply:''}]
const html=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
// 내가 붙인 쪽지의 열쇠. 이 기기에서만 뗄 수 있고, 답글이 달렸는지도 여기서 안다.
const pinKey='banggeut.pins.1'
let pins={}
try{pins=JSON.parse(localStorage.getItem(pinKey))||{}}catch{}
const savePins=()=>{try{localStorage.setItem(pinKey,JSON.stringify(Object.fromEntries(Object.entries(pins).slice(-200))))}catch{}}
const pinOf=v=>pins[room.id+'.'+v.seq]
const freshNotes=()=>owner?notes.filter(v=>v.seq>seenNote).length:0
const newReplies=()=>guest?notes.filter(v=>v.reply&&pinOf(v)&&!pinOf(v).read).length:0
const live=()=>online&&room.id!=='demo'
function book(){
 if(guest&&tag)return remark()
 const top=notes.length?notes[notes.length-1].seq:0
 const list=notes.slice().reverse().map(v=>'<li class="'+(owner&&v.seq>seenNote?'hot':'')+'"><img alt="" src="'+portrait(v.look)+'"><div><b>'+html(v.n)+'</b> <i>'+v.day+'</i>'+(deeds[v.a]?'<br><em class="tag">'+icon(v.a)+deeds[v.a][0]+'</em>':'')+'<p>'+html(v.t)+'</p>'+(v.reply?'<p class="re">'+html(room.name)+' · '+html(v.reply)+'</p>':'')+
  '<span>'+(owner?'<button type="button" class="tiny" data-do="answer:'+v.seq+'">'+(v.reply?'답글 고치기':'답글')+'</button>':'')+(owner||pinOf(v)?'<button type="button" class="tiny" data-do="peel:'+v.seq+'">떼기</button>':'')+'</span></div></li>').join('')
 pop('방명록',(guest?who()+'<textarea name="text" rows="2" maxlength="'+NOTE+'" placeholder="한 줄 남기고 가!" aria-label="방명록" required></textarea><button class="gold">벽에 붙이기</button><small id="notice" role="alert">놀러 온 사람은 다 볼 수 있어.</small>':'<small id="notice" role="alert"></small>')+
  (list?'<ul id="notes">'+list+'</ul>':'<p class="none">'+(guest?'아직 벽이 깨끗해. 첫 번째로 붙여 봐!':'아직 벽이 깨끗해. 친구를 불러 볼까?')+'</p>'),guest?'note':'')
 if(guest)form.elements.text.value=words
 if(guest){let changed=false;for(const v of notes)if(v.reply&&pinOf(v)&&!pinOf(v).read){pinOf(v).read=1;changed=true}if(changed)savePins()}
 if(owner&&top>seenNote&&live())api('seen',{note:top}).then(()=>{seenNote=Math.max(seenNote,top);buttons()}).catch(()=>{})
}
// 장난 뒤에 이어지는 한마디. 쓰는 칸만 보여 준다.
function remark(){
 const [name,hint]=deeds[tag]
 pop('한마디 남기기',who()+'<div class="did">'+icon(tag)+name+'</div><textarea name="text" rows="2" maxlength="'+NOTE+'" placeholder="'+hint+'" aria-label="한마디" required></textarea><button class="gold">벽에 붙이기</button><small id="notice" role="alert">이름이랑 장난도 같이 붙어. 놀러 온 사람은 다 볼 수 있어.</small>','note','안 쓸래')
 form.elements.text.value=words
}
// 놀러 온 사람의 이름과 모습. 장난과 방명록이 같이 쓴다.
function who(){
 return '<div class="who"><button type="button" class="face" data-do="mask"'+(hasMine?' disabled':'')+' aria-label="내 모습 바꾸기"><img alt="" src="'+portrait(mask())+'"></button><input name="nick" maxlength="10" placeholder="별명 (생략 가능)" aria-label="방문 별명" value="'+html(nick||myNick)+'"></div>'
}
async function post(){
 const typed=form.elements.nick.value.trim(),n=typed||'몰래 온 친구',t=form.elements.text.value.trim().replace(/\s+/g,' ')
 if(!t)return
 remember(typed)
 if(live()){
  const r=await api('note',{id:room.id,n,t,look:guestLook,...(tag?{a:tag}:{})})
  notes=r.notes;pins[room.id+'.'+r.seq]={pin:r.pin};savePins()
 }else{
  const seq=(notes.length?notes[notes.length-1].seq:0)+1
  notes.push({seq,n,look:guestLook,t,day:new Date().getMonth()+1+'/'+new Date().getDate(),reply:'',a:tag||null});pins[room.id+'.'+seq]={pin:''}
  if(room.id!=='demo'){(data.notes=data.notes||{})[room.id]=notes;save()}
 }
 words='';tag='';dialog.close()
 const v={a:'note',n,look:mask(),time:time()};play([v],'live');records.push(v)
}
function answer(seq){
 const v=notes.find(v=>v.seq===seq);if(!v)return
 answering=seq
 pop('답글 달기','<small><b>'+html(v.n)+'</b> · '+html(v.t)+'</small><textarea name="text" rows="2" maxlength="'+NOTE+'" aria-label="답글"></textarea><button class="gold">답글 달기</button><small id="notice" role="alert"></small>'+button('book','방명록으로','link'),'answer')
 form.elements.text.value=v.reply;form.elements.text.focus()
}
async function sendAnswer(){
 const t=form.elements.text.value.trim().replace(/\s+/g,' ')
 if(live())notes=(await api('answer',{seq:answering,t})).notes
 else{notes.find(v=>v.seq===answering).reply=t;save()}
 book()
}
async function peel(seq,b){
 if(!b.dataset.sure){b.dataset.sure=1;b.textContent='진짜 떼?';return}
 const v=notes.find(v=>v.seq===seq),pin=pinOf(v)?.pin
 if(live())notes=(await api('peel',{id:room.id,seq,pin:pin||''})).notes
 else{notes=notes.filter(v=>v.seq!==seq);if(room.id!=='demo'){data.notes[room.id]=notes;save()}}
 delete pins[room.id+'.'+seq];savePins()
 if(guest)words=form.elements.text.value
 book()
}
