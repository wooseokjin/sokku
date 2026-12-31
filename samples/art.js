const themes=[
['딸기 우유 다락방','커다란 토끼가 먼저 이사 온 분홍 지붕집','#ffb1ae','#fff1d6','#622e40','#ffce62','#ff8190','#ffdfbd'],
['달잠 미니룸','별을 매달고 자는 한밤의 공중 다락','#9979da','#e0d9ff','#382956','#ffd778','#8173d1','#bbadf1'],
['햇살 한 스푼','꽃이랑 고양이가 함께 자라는 유리 온실','#8edbcc','#fff6c8','#314740','#ffce76','#56ab83','#ffedbd'],
['바다 한 칸','창밖으로 고래가 지나가는 바닷속 은신처','#74c9ed','#c6f4f2','#213966','#ffac95','#4286c4','#a5d7f2']]
const W='#fff9e7',P='#ff8896',Y='#ffcf54',G='#69bb87',L='#aa92f5'
const kids=[
 {hair:0,color:'#734032',skin:'#ffd7b4',face:0,shirt:P,item:1},
 {hair:1,color:'#37345b',skin:'#ffe4c3',face:1,shirt:'#599be2',item:2},
 {hair:2,color:'#e97b3c',skin:'#ae6246',face:2,shirt:Y,item:3},
 {hair:3,color:'#9772bd',skin:'#ffceae',face:3,shirt:G,item:0},
 {hair:4,color:W,skin:W,face:0,shirt:P,item:1},
 {hair:5,color:'#ffb85d',skin:'#ffe4aa',face:1,shirt:L,item:2}]
let ctx,I,A,B,T,t
function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function box(x,y,w,h,c){r(x,y,w,h,I);r(x+1,y+1,w-2,h-2,c)}
function oval(x,y,w,h,c){for(let j=-h;j<=h;j++){let q=Math.round(w*Math.sqrt(1-j*j/(h+.15)**2));r(x-q,y+j,2*q+1,1,c)}}
function o(x,y,w,h,c){oval(x,y,w,h,I);oval(x,y,w-1,h-1,c)}
function heart(x,y,c){r(x-2,y-1,2,1,c);r(x+1,y-1,2,1,c);for(let j=0;j<4;j++)r(x-3+j,y+j,7-j*2,1,c)}
function star(x,y,c=W){r(x-2,y,5,1,c);r(x,y-3,1,7,c);r(x-1,y-1,3,3,c)}
function flower(x,y,c){for(let i of [-2,2]){oval(x+i,y,1,1,c);oval(x,y+i,1,1,c)}r(x-1,y-1,3,3,Y)}
const sprite=document.createElement('canvas')
sprite.width=34;sprite.height=44
function person(x,y,k,scale=1){
 const {hair:h,color:c,skin:s,face:f,shirt:u,item:a}=k
 const screen=ctx
 ctx=sprite.getContext('2d');ctx.clearRect(0,0,34,44)
 ctx.save();ctx.translate(17,40)
 oval(0,0,11,2,'#44234244')
 for(let i of [-1,1]){o(i*4,-1,3,2,I);r(i*4-2,-2,4,1,W)}
 const tall=[0,4,2,1][T]
 ctx.translate(0,-tall)
 if(h===0||h===3)o(0,-12,11,9,c)
 box(-7,-10,15,10+tall,u)
 for(let i of [-1,1]){o(i*7,-4,2,3,s);r(i*7-1,-6,3,3,u)}
 r(-5,-2,11,1,W);heart(0,-6,W)
 ctx.translate(0,Math.round(Math.sin(t*3+x)*.65))
 for(let i of [-1,1]){
 if(h===4){o(i*6,-25,3,8,c);oval(i*6,-26,1,5,'#ffacaf')}
 if(h===5)for(let j=0;j<7;j++){r(i*9-j,-26+j,2*j+1,1,I);if(j>1)r(i*9-j+1,-26+j,2*j-1,1,P)}
 if(h===0)o(i*9,-20,4,4,c)
 }
 o(0,-15,11,9,c)
 if(h===2||h===3)for(let j=-2;j<=2;j++)o(j*4,-21+Math.abs(j),3,4,c)
 oval(0,-13,9,6,s)
 if(h<4)for(let j=-2;j<=2;j++)oval(j*4,-20+Math.abs(j),2,j===0?4:2,c)
 for(let i of [-1,1]){
  const z=i*5
  r(i*7-2,-12,4,2,'#ff9497')
  if((t+x)%4<.16||f===1){r(z-2,-14,4,1,I);r(z-1,-15,2,1,I)}
  else if(f===2){r(z-1,-15,2,2,I);r(z-2,-17,4,1,I)}
  else {oval(z,-14,1,2,I);r(z,-15,1,1,W)}
  if(f===3){r(z-3,-17,7,1,I);r(z-3,-11,7,1,I);r(z-3,-16,1,5,I);r(z+3,-16,1,5,I);r(-2,-15,5,1,I)}
 }
 if(h===5)for(const j of [-1,1]){r(j*10-1,-12,4,1,I);r(j*10-1,-10,3,1,I)}
 if(f===3){r(-1,-9,3,1,I);r(2,-10,1,1,I)}
 else if(f===2)o(0,-11,1,1,P)
 else{r(-1,-11,3,1,I);r(-2,-12,1,1,I);r(2,-12,1,1,I);if(f===1)r(-1,-10,3,1,P)}
 if(a===1){o(7,-21,3,2,'#ed4966');o(12,-22,2,3,'#ed4966');r(9,-22,2,2,Y)}
 if(a===2)star(-8,-20,Y)
 if(a===3)flower(8,-20,W)
 ctx.restore();ctx=screen;ctx.imageSmoothingEnabled=false
 ctx.drawImage(sprite,x-Math.round(17*scale),y-Math.round(40*scale),Math.round(34*scale),Math.round(44*scale))
}
function dog(x,y){
 oval(x,y,10,2,'#46203c44')
 for(let i of [-1,1]){o(x+i*6,y-11,3,5,'#ef8b38');r(x+i*6-1,y-14,3,4,P);o(x+i*4,y-1,2,2,W)}
 o(x,y-7,9,7,'#fb9a3e');oval(x,y-5,7,4,W);r(x-1,y-12,3,6,W)
 for(let i of [-4,4])r(x+i-1,y-9,2,3,I)
 r(x-1,y-6,3,2,I);r(x-1,y-4,3,2,P)
}
function poo(x,y){o(x,y,6,3,'#aa5240');o(x,y-3,4,2,'#d47539');r(x,y-7,2,4,I);r(x-4,y,2,1,W);r(x+3,y,2,1,W)}
function pot(x,y){
 box(x-5,y-7,11,8,'#ec805f');box(x-6,y-9,13,4,W)
 for(let j=0;j<5;j++){let a=x+(j%2?3:-3);o(a,y-11-j*2,4,2,j%2?G:'#379878');r(a-2,y-12-j*2,4,1,'#b7e675')}
 flower(x+2,y-20,P)
}
function notes(x,y){for(let i=0;i<3;i++){let a=x+i*9,b=y+i%2*4;box(a,b,9,10,[Y,W,P][i]);r(a+3,b-1,3,2,I);if(i===1)heart(a+4,b+4,P);else{r(a+2,b+4,5,1,I);r(a+2,b+6,3,1,I)}}}
function bed(x,y){
 box(x,y,42,18,'#c6795c');box(x+1,y-3,40,15,W);box(x+2,y-6,15,8,W)
 box(x+14,y-4,28,17,A);box(x+14,y-4,5,17,W)
 for(let j=0;j<3;j++)heart(x+23+7*j,y+4,W)
 for(let a of [x,x+37])box(a,y+8,5,12,'#d4825b')
}
function shelf(x,y){
 box(x,y,30,4,'#cc815c')
 for(let j=0;j<4;j++){let h=7+j%2*3;box(x+1+j*4,y-h,5,h+1,[P,Y,G,W][j]);r(x+2+j*4,y-h+2,3,1,W)}
 o(x+23,y-5,5,5,W);r(x+23,y-8,1,4,I);r(x+23,y-5,3,1,I)
}

function floor(y){
 for(let j=y;j<144;j+=9){
  r(5,j,118,9,I);r(5,j+1,118,8,T===3?'#80adc9':'#e99d75');r(5,j+1,118,1,'#fff8db88')
  for(let x=11+j%4*10;x<122;x+=41)r(x,j,1,9,'#58334b77')
 }
 box(4,143,120,5,A)
}
function mat(x,y,w,h){
 o(x,y,w,h,W);oval(x,y,w-3,h-2,A)
 for(let j=-2;j<=2;j++)heart(x+j*12,y+h-7,W)
}
function windowView(x,y,w,h){
 box(x,y,w,h,W)
 for(let j=0;j<h-4;j++)r(x+2,y+j+2,w-4,1,T===2?(j<h/2?'#8edbee':'#b7e686'):j<h/3?'#b3a2ee':j<h*.65?'#ffb6bb':'#ffd284')
 oval(x+w*.62,y+h*.44,6,6,'#fff5ae')
 for(let j=0;j<5;j++){let k=x+6+j*(w-12)/5;oval(k,y+h-7,4,4,T===2?G:'#c187ab')}
 r(x+w/2,y+1,2,h-2,W);r(x+1,y+h*.6,w-2,2,W)
 box(x-2,y+h-2,w+4,4,'#ffeabd')
}
function roomBase(){
 if(T===1){
 // Diamond platform
 for(let y=0;y<148;y++){
 const d=Math.min(62,2*y,2*(147-y))
 r(64-d,y,2*d,1,I)
 if(d>2)r(65-d,y,2*d-2,1,y<80?'#514285':'#7551a0')
 }
 for(let x=3;x<=124;x++){
 let j=Math.floor(Math.abs(x-64)/2)
 r(x,j+2,1,76,x<64?'#574283':'#8062ab');r(x,j+2,1,3,B)
 r(x,78+j,1,3,I);r(x,81+j,1,59-j*2,'#a489ce');r(x,140-j,1,2,B)
 for(let i=0;i<6;i++){if(83+j+i*10<140-j)r(x,83+j+i*10,1,1,'#846ab4')}
 }
 for(let j=0;j<18;j++)star(9+j*37%110,31+j*17%39,j%2?W:Y)
 o(63,38,25,25,I);o(63,38,23,23,'#302563')
 oval(62,39,15,15,'#ffdc7d');oval(68,33,14,14,'#302563')
 star(72,35);star(55,24,Y);star(79,43,Y)
 for(let x of [16,33,91,112]){r(x,Math.abs(x-64)/2+3,1,17,Y);star(x,Math.abs(x-64)/2+20,Y)}
 shelf(7,62);notes(92,52);bed(10,77);pot(111,92);mat(64,109,33,18)
 }else{
 box(4,32,120,112,B)
 for(let x=7;x<122;x+=6)r(x,33,2,58,'#ffffff45')
 floor(88)
 if(T===0){
 for(let y=0;y<=34;y++){
 const d=Math.min(64,4+y*2)
 r(64-d,y,d*2,1,I);if(y>1)r(66-d,y,2*d-4,1,y%6===0?'#c75065':'#fa7782')
 }
 for(let j=0;j<12;j++){let x=8+j*10;o(x,34,5,5,j%2?'#ffabb3':W);r(x-4,32,9,3,j%2?'#ffabb3':W)}
 o(64,21,12,12,W);heart(64,20,'#f05069')
 windowView(15,42,48,29)
 for(let x of [11,56]){box(x,41,10,28,P);r(x+2,42,2,26,'#ffbdc3');box(x-1,55,12,4,Y)}
 shelf(82,53);notes(85,62);bed(9,78);pot(112,100)
 mat(64,117,43,19)
 }else if(T===2){
 for(let j=0;j<34;j++){const d=Math.min(60,Math.round(60*Math.sqrt(1-((34-j)/34)**2)))
 r(64-d,j+1,2*d,1,I);if(j>2)r(66-d,j+1,2*d-4,1,'#b6ebe3')}
 for(let x=8;x<120;x+=14){let y=37-Math.round(33*Math.sqrt(1-((64-x)/60)**2));r(x,y,2,37-y,W)}
 windowView(9,33,110,45)
 for(let x=12;x<120;x+=11){
 let h=12+(x*7)%15
 r(x,18,1,h,I)
 for(let j=0;j<h;j+=4)oval(x+(j%8?2:-2),18+j,3,2,j%8?'#589e5c':'#82be59')
 flower(x,18+h,x%2?W:P)
 }
 box(5,17,118,4,G);notes(85,59)
 for(let x of [14,28,102,115])pot(x,89+x%9)
 mat(64,114,44,21)
 for(let x of [11,18,25,99,108,117]){r(x,131,1,12,G);flower(x,130+x%6,x%2?W:P)}
 }else{
 box(4,5,120,86,A);box(8,9,112,76,I)
 for(let j=0;j<70;j++)r(10,j+11,108,1,['#7be2eb','#43bdda','#2699cc','#3379b6'][Math.floor(j/18)])
 for(let j=0;j<15;j++){let x=15+j*31%100,y=20+Math.floor((j*7+50-t*3%50)%50);o(x,y,2,2,'#6be3f0');r(x-1,y-1,2,1,W)}
 ctx.save();ctx.translate(59+Math.round(8*Math.sin(t*.65)),42+Math.round(2*Math.sin(t*2)))
 o(26,-3,6,6,'#6a7ac6');o(32,-9,5,4,'#849be7');o(35,0,5,4,'#849be7')
 o(0,0,24,17,'#879ef8');oval(-3,8,18,8,'#cfecff');oval(4,6,6,4,'#6986d3')
 oval(-13,-2,2,3,I);r(-14,-4,2,2,W);oval(-11,3,4,2,P);r(-23,3,6,1,I);star(-4,-11)
 ctx.restore()
 for(let x=14;x<117;x+=9){let y=68+x%8;oval(x,y,4,2,x%2?Y:P);r(x-5,y-2,2,5,W);r(x+2,y,1,1,I)}
 box(6,81,116,6,'#ffe2bd');notes(88,73);pot(13,105);mat(64,116,41,21)
 }
 }
}
function draw(canvas,i,mode,selected,act){
 ctx=canvas.getContext('2d');T=i;[I,,A,B]=themes[i].slice(4)
 ctx.clearRect(0,0,128,150)
 if(mode===2){
 for(let j=0;j<6;j++){let x=23+j%3*41,y=69+Math.floor(j/3)*66
 o(x,y-22,19,29,j===selected?Y:W);person(x,y,kids[j],1.4)}
 return
 }
 roomBase()
 let home=mode===0, x=home?64:44,y=i===1?114:117
 if(home){
 person(x,y,kids[[4,0,5,1][i]],i===1?2:2.1)
 heart(96,65+Math.round(Math.sin(t*3)),'#fb496b')
 }else{
 let scale=[1.55,1.25,1.5,1.45][i]
 person(x,y,kids[selected],scale)
 person(84,y,kids[(selected+1)%6],scale)
 if(act===0)poo(93,i===1?120:133)
 else if(act===1)for(let x of [30,68,93])star(x,119+Math.round(Math.sin(t*5)*2),W)
 else{box(90,118,14,12,P);r(95,119,3,10,Y);heart(96,115,Y)}
 }
 dog((i===1?54:35)+Math.round(4*Math.sin(t*2)),i===1?130:132)
 if(home){o(97,125,8,5,'#ac9cba');for(let x of [94,100])r(x,124,1,2,I);flower(101,120,W)}
}

const one=+location.hash.slice(1)
if(one)document.body.className='single'
const screens=[]
themes.forEach(([name,desc,sky,low,ink,accent],i)=>{
 if(one&&one!==i+1)return
 const el=document.createElement('article')
 document.querySelector('main').append(el)
 el.innerHTML='<section style="--sky:'+sky+';--low:'+low+';--ink:'+ink+';--accent:'+accent+'"><h1></h1><p></p><canvas width="128" height="150" aria-label="'+name+'"></canvas><button class="big"></button><aside><button></button></aside><nav><button>첫 화면</button><button>내 방</button><button>미니미 6</button></nav></section><footer><a href="#'+(i+1)+'">0'+(i+1)+'　'+name+' ↗</a><small>'+desc+'</small>'+(one?'<a href="#">전체 비교</a>':'')+'</footer>'
 const $=q=>el.querySelector(q),cv=$('canvas')
 let mode=0,selected=i,act=0
 function show(m){
 mode=m
 $('h1').textContent=['소꾸','우군이네','미니미'][m]
 $('p').textContent=['나만의 작은 픽셀 세상',['친구가 뭔가 놓고 갔다…','증거를 인멸했습니다!','집들이 선물 도착!'][act],'마음에 드는 친구를 콕 눌러 봐!'][m]
 $('.big').textContent=['내 방 만들기   ▶','장난 바꾸기   ↻','이 모습으로 입주하기'][m]
 $('aside button').textContent=['우군이네 놀러 가기 →','내 모습 바꾸기','다른 친구 보기 ↻'][m]
 el.querySelectorAll('nav button').forEach((b,j)=>{b.classList.toggle('on',m===j);b.onclick=()=>show(j)})
 }
 $('.big').onclick=()=>{if(mode===1)act=(act+1)%3;show(mode===0?2:1)}
 $('aside button').onclick=()=>{if(mode===2){selected=(selected+1)%6;show(2)}else show(mode+1)}
 cv.onclick=e=>{
 if(mode!==2)return $('.big').click()
 const l=cv.getBoundingClientRect()
 selected=Math.min(2,Math.floor(e.offsetX/l.width*3))+(e.offsetY/l.height>.49?3:0)
 show(2)
 }
 show(0)
 screens.push(()=>draw(cv,i,mode,selected,act))
})
window.onhashchange=()=>location.reload()
function render(ms){t=ms/1000;screens.forEach(fn=>fn());setTimeout(()=>requestAnimationFrame(render),90)}
render(0)
