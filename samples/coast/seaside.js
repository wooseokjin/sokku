const $=s=>document.querySelector(s),scene=$('#view'),screen2=scene.getContext('2d')
let g=screen2,dark=false,state='home',seed=1,choice=0,prank=0,chat=0
const K='#462b3c',M='#754039',D='#a3533e',T='#cc7650',H='#ffbd78',F='#ffebac',W='#fffbe8',Y='#ffd74f',R='#f4665c',V='#27665c',Q='#5cb361',B='#ff98a3'
function rand(n){seed=seed*16807%2147483647;return Math.floor(seed*n/2147483647)}
function r(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
function box(x,y,w,h,c,k=K){r(x,y,w,h,k);r(x+1,y+1,w-2,h-2,c)}
function round(x,y,w,h,c,k=K){r(x+2,y,w-4,h,k);r(x,y+2,w,h-4,k);r(x+1,y+1,w-2,h-2,k);r(x+2,y+1,w-4,h-2,c);r(x+1,y+2,w-2,h-4,c)}
function ell(x,y,w,h,c){for(let j=-h;j<=h;j++){let a=Math.round(w*Math.sqrt(1-j*j/(h+.24)**2));r(x-a,y+j,a*2+1,1,c)}}
function tile(x,y,rows,pal={}){
 const colors={k:K,w:W,r:R,b:B,y:Y,f:F,g:Q,v:V,h:H,m:M,d:D,t:T,...pal}
 rows.split('/').forEach((line,j)=>[...line].forEach((s,i)=>{if(colors[s])r(x+i,y+j,1,1,colors[s])}))
}
function shine(x,y,c=W){r(x-2,y,5,1,c);r(x,y-3,1,7,c);r(x-1,y-1,3,3,c)}
function flower(x,y,c){tile(x-2,y-2,'.cc./ccccc/.cyc./ccccc/.c.c.',{c})}
function heart(x,y){tile(x,y,'.kk.kk./krbkrbk/krrrrrk/.krrrk./..krk../...k...')}
function sky(){
 seed=126
 const gr=g.createLinearGradient(0,0,0,121)
 gr.addColorStop(0,dark?'#252559':'#4ab3ef');gr.addColorStop(.64,dark?'#454699':'#9fe6ff');gr.addColorStop(1,dark?'#e08bc4':'#fff7c9')
 r(0,0,200,200,gr)
 if(dark){for(let i=0;i<100;i++)r(rand(200),rand(108),1,1,W);ell(151,34,10,10,F);ell(155,30,9,9,'#333375')}
 function cloud(x,y,w){
 for(let j=0;j<3;j++){
 const col=(dark?['#6e68b1','#54549d','#514e93']:['#fffef0','#e3f6ff','#c1e7fd'])[j]
 for(let i=0;i<w;i+=2){
 let h=Math.max(0,Math.round((Math.sin(i/w*Math.PI)*(.69+.24*Math.sin(i*.21)+.13*Math.cos(i*.51)))*w*.45)-j*5-rand(3))
 r(x+i,y-h,2,h,col)
 }}
 for(let i=0;i<15;i++)r(x+rand(w+8)-4,y-rand(5),rand(10)+1,1,dark?'#9d80bd':'#fffccf')
 }
 cloud(-10,96,76);cloud(128,93,85);cloud(29,105,44);cloud(92,105,50)
 for(let x=0;x<200;x+=2){const y=Math.floor(110-3*Math.sin(x*.12)-2*Math.sin(x*.24)-Math.max(0,Math.abs(x-95)-36)*.27)
 r(x,y,2,34,dark?'#655ca0':'#80c8d3')}
 r(0,110,200,44,dark?'#414992':'#3fbada');r(0,111,200,2,dark?'#aa78c3':'#8cebea')
 for(let i=0;i<166;i++)r(rand(200),112+rand(35),1+rand(9),1,dark?'#b388da':'#92edf3')
 for(let x of [22,147]){
 for(let i=0;i<35;i++){let a=x+rand(44),y=106+rand(19)
 r(a,y,rand(10)+4,15,dark?'#353b75':i%2?'#54988a':'#6daf79')
 if(i%3){r(a,y,7,6,dark?'#6d5a92':'#fff6d2');r(a-1,y-1,9,2,dark?'#45326e':'#e5875c');r(a+1,y+2,2,2,dark?Y:'#489db6')}}
 }
 // headland lighthouse
 r(143,99,7,22,W);r(143,105,7,5,R);r(142,96,9,4,'#494572');r(144,97,5,2,Y)
 r(142,94,9,2,R);r(144,92,5,2,R);r(146,89,1,3,K)
 for(let x of [126,69]){let y=x===126?120:113
 r(x,y,1,10,M);for(let j=1;j<8;j++)r(x-j+1,y+j, j,1,W);r(x-9,y+9,14,2,'#df7354')}
 for(let [x,y] of [[45,79],[54,85],[146,68]])tile(x,y,'kk...kk/..k.k../...k...', {k:dark?'#b09be0':'#4b87b4'})
 for(let i=0;i<3;i++)for(let j=0;j<200;j++){
 const y=128+i*5+Math.round(Math.sin(j*.04+i)*4)-rand(3)
 r(j,y,1,24,dark?['#47477c','#353665','#292b53'][i]:['#acd964','#70b668','#448471'][i])}
 for(let j=0;j<280;j++)r(rand(200),137+rand(20),2,2,dark?'#474774':[Q,'#bdd858','#ffe481','#fff7db'][rand(4)])
}
function train(t){
 let x=200-Math.round(t*15+139)%480
 for(let j=0;j<4;j++,x+=60){
 round(x,128,59,16,'#fffbe2','#465575');r(x+4,127,42,2,'#526381')
 r(x+1,139,57,3,dark?'#ae4681':'#e66747')
 for(let i=0;i<7;i++){let X=x+4+i*7
 r(X,131,5,6,'#45617a');r(X+1,131,4,5,dark?'#ffe897':'#87d3ee');r(X+1,131,1,3,W)}
 for(let d of [2,38]){r(x+d,130,8,13,'#748393');r(x+d+1,131,6,11,'#f2ecd6');r(x+d+2,132,4,5,dark?Y:'#5ea1b8')}
 }
 r(0,144,200,3,'#324667');r(0,145,200,1,'#8597a2')
}
function sprig(x,y,n){
 for(let i=0;i<n;i++){
 const s=i%2?1:-1
 r(x,y-i*3,1,4,V);ell(x+s*3,y-i*3,3,2,V);ell(x+s*3,y-i*3-1,2,1,i%3?Q:'#9bd360')
 }}
function plant(x,y){
 round(x-6,y-9,13,10,T);r(x-4,y-6,3,6,H);box(x-7,y-10,15,4,F)
 sprig(x,y-12,6);sprig(x-4,y-11,3)
}
function frame(){
 seed=712
 r(0,0,200,4,M);r(0,4,200,2,T)
 for(let x of [0,193]){box(x,0,7,170,T);r(x+2,0,3,170,H)}
 for(let x of [32,165]){r(x,0,3,166,dark?'#817baa':'#fffef1');r(x+3,0,1,166,'#80597860')}
 r(0,148,200,3,W);r(0,151,200,1,'#75464867')
 for(let d=0;d<2;d++){
 g.save()
 if(d){g.translate(200,0);g.scale(-1,1)}
 for(let y=0;y<164;y++){
 let w=27+Math.round(6*Math.cos(y*.034)+4*Math.cos(y*.012))-Math.round(y*.04)
 if(y>110)w+=Math.round((y-110)*.19)
 r(0,y,w,1,'#526082')
 for(let x=0;x<w-1;x++){
 let m=x/w
 let a=Math.cos(19*m+y*.018)
 let c=a>.56?'#66b8ab':a>.1?'#87d4c1':a>-.5?'#afe8cf':'#dbf6d7'
 if(m>.82)c=m>.91?'#fffbe4':'#ffdfac'
 r(x,y,1,1,c)
 }
 if(y%11<2)r(0,y,w-6,1,'#fffce72f')
 if(y%19===0)flower(8+rand(5),y,W)
 }
 box(0,109,22,6,Y);r(1,110,20,1,W)
 for(let j=0;j<4;j++){let x=12+j*9,l=8+rand(18);sprig(x,l,Math.floor(l/3)+1);flower(x+1,l-4,j%2?W:Y)}
 g.restore()
 }
 for(let i=0;i<200;i++){
 let y=Math.round(3+9*Math.abs(Math.sin(i*Math.PI/100)))
 r(i,y,1,1,M)
 if(i%16===4){r(i,y,1,4,K);ell(i,y+5,5,5,'#fff59433');ell(i,y+5,2,2,'#ffcb50');r(i-1,y+3,3,3,W)}
 }
 for(let x of [57,143]){r(x,12,1,14,M);starIcon(x-5,25)}
 // wainscot and pine floor
 r(0,165,200,40,H)
 for(let i=0;i<200;i+=12){r(i,165,1,40,T);r(i+1,165,1,40,F)}
 box(-1,163,202,7,T);r(0,164,200,2,F)
 box(-2,195,204,6,T)
 for(let j=201;j<304;j+=13){
 r(0,j,200,13,'#a35847');r(0,j+1,200,12,['#e89a65','#f4af73','#f8b578'][rand(3)]);r(0,j+1,200,1,'#ffcc89')
 for(let m=0;m<22;m++)r(rand(200),j+3+rand(9),rand(9)+1,1,rand(2)?'#c986586e':'#ffde954f')
 for(let x=rand(50);x<200;x+=56)r(x,j,1,13,'#b36b51')
 }
 for(let x of [40,78,140])for(let j=0;j<100;j++)r(x-Math.floor(j*.5),202+j,33,1,'#fffab82c')
}
function starIcon(x,y){tile(x,y,'....kkk..../....kyk..../...kywyk.../kkkywwyykkk/kyyyyyyyyyk/.khyyyyyyk./..khyyyhk../..kyyyyyk../..kyhkhyk../..kkk.kkk..')}

function furniture(){
 // polaroids
 for(let [x,y] of [[54,148],[66,150],[128,148]]){
 box(x,y,11,13,W,M);r(x+2,y+2,7,7,'#79d9ec');r(x+2,y+6,7,3,Q);r(x+4,y-1,4,3,Y)}
 plant(41,164);plant(155,163)
 // low writing desk and books
 ell(30,233,40,4,'#82464444')
 box(-3,180,60,52,D);box(0,187,52,42,'#995343');box(1,207,52,4,H)
 for(let i=0;i<6;i++){let h=13+rand(6),x=3+i*5;box(x,208-h,6,h,[Y,W,R,'#60c4b3','#7b86c5',Y][i]);r(x+1,210-h,4,2,W)}
 for(let x of [4,28]){box(x,210,24,17,'#eb9763');r(x+1,211,22,2,F);box(x+8,214,8,4,Y)}
 box(-2,178,63,9,T);r(0,179,60,3,F)
 // lamp
 r(15,150,2,27,K);round(7,173,18,5,Y)
 for(let j=0;j<13;j++){let w=7+Math.floor(j*.42);r(16-w,144+j,w*2,1,K);if(j>0&&j<12)r(17-w,144+j,w*2-2,1,j>9?H:Y)}
 ell(16,157,5,2,'#fff49a');r(9,152,3,3,W)
 // stereo
 round(29,162,25,16,'#f07e69');r(31,163,21,2,'#ffb079')
 for(let x of [35,48]){ell(x,171,4,4,K);ell(x,171,2,2,M);r(x-1,169,2,1,F)}
 r(40,167,4,3,W);r(49,153,1,9,K);r(50,150,1,5,K)
 // bed
 ell(167,233,43,4,'#8f485262')
 round(178,160,28,70,T);round(183,164,19,33,H)
 box(135,183,70,45,D);round(134,177,72,38,'#fff6dc')
 round(170,168,25,18,'#ffd19a');round(172,170,22,14,W);heart(180,173)
 round(133,180,39,36,'#f57b74')
 for(let y=183;y<215;y+=8)r(134,y,37,4,'#ffdac199')
 for(let x=136;x<171;x+=8)r(x,181,4,34,'#ffdac166')
 box(165,180,8,36,W);r(166,181,2,34,'#ffdfbb')
 box(130,214,76,11,T);r(132,215,68,3,H)
 round(129,199,9,34,T);r(131,201,3,29,H)
 // fringed rug
 ell(99,260,80,32,'#9d594a77')
 for(let i=0;i<52;i++){let a=i*Math.PI/26;ell(99+Math.cos(a)*77,257+Math.sin(a)*30,5,3,'#a75d47');ell(99+Math.cos(a)*77,256+Math.sin(a)*30,5,3,W)}
 ell(99,256,77,30,'#ffe5a0');ell(99,256,72,28,'#e59b52');ell(99,256,70,27,'#ffd778')
 for(let i=0;i<26;i++){let a=i*Math.PI/13;flower(Math.round(99+Math.cos(a)*63),Math.round(256+Math.sin(a)*22),W)}
 for(let x of [3,187])plant(x,273)
 // foreground
 for(let x of [0,190])for(let j=0;j<14;j++){
 let a=x+rand(20)-6,y=304-rand(16);ell(a,y,7,6,V);ell(a,y-2,5,4,Q);if(j%2)flower(a,y-4,j%3?W:R)
 }
}
function makeIcon(c,type){
 g=c.getContext('2d');g.clearRect(0,0,18,18)
 if(type==='key'){
 tile(0,1,'..........kkkkk../.........kywwwyk./........kyyyyyyyk/........kyyykkyyk/........kyyykkyyk/.......kyyyyyyyyk/......kyyyhyyyyk./.....kyyykhkkkk../....kyyyk.k....../...kyyyk........./..kyyyhkk......../.kyyykyyk......../kyyykkkk........./kyhyk............/.kkk.............')
 }else if(dark){ell(8,8,6,6,K);ell(8,8,5,5,Y);for(let i=0;i<4;i++){r(7,0,2,2,K);g.translate(8,8);g.rotate(Math.PI/2);g.translate(-8,-8)}}
 else{ell(7,8,6,6,K);ell(7,8,5,5,Y);ell(10,5,5,5,K);ell(11,4,5,5,'#fff9eb');shine(12,5,T)}
 g=screen2
}
const looks=[[2,1,1,14,4,0],[4,3,1,11,0,3],[1,0,0,9,1,0],[9,4,2,8,0,1],[7,18,1,18,0,2],[3,2,0,4,1,3]]
const pets=[0,1,2,3].map(kind=>[0,1].map(i=>{let c=document.createElement('canvas');babyArt(c,{kind,look:kind===1?1:0},i?-1:0);return c}))
const doggie=DeskPals.draw(1,0,1)
function pal(kind,x,y,t){ell(x,y,14,2,'#76404250');g.drawImage(pets[kind][t%5<1?0:1],x-18,y-35+Math.round(Math.sin(t*4)*.7))}
function person(n,x,y,t){
 ell(x,y,21,3,'#7c434840')
 g.save();g.translate(x-24,y-62);g.scale(2,2)
 const black='#221c31',a=looks[n]
 const color=['#f4a2ca','#718d45','#47729e','#bb2c63','#f9e38c','#d58c17'][n]
 const flesh=['#ffdcba','#ffe8d7','#ffdcba','#eeb081','#b97252','#ffe8d7'][n]
 for(let i of [6,13]){
  box(i,25,5,6,'#725477',black);r(i+1,28,3,2,W)
  r(i===6?i-1:i+4,29,2,2,black);r(i===6?i:i+4,29,1,1,W)
 }
 box(5,22,14,6,color,black);r(6,26,12,1,'#54274955')
 const dy=Math.round(Math.sin(t*3)*.55)
 g.drawImage(OfficePixels.body(a),0,0,24,22,0,dy,24,22)
 g.drawImage(OfficePixels.body(a),6,21,12,5,6,21+dy,12,5)
 for(let i of [3,16]){
  box(i,21+dy,5,5,color,black)
  box(i,24+dy,5,4,flesh,black)
  r(i+1,23+dy,3,1,W)
 }
 g.restore()
}
function bake(fn){const cv=document.createElement('canvas');cv.width=200;cv.height=304;g=cv.getContext('2d');fn();g=screen2;return cv}
let back,front
function build(){
 back=bake(sky);front=bake(()=>{frame();furniture()})
 makeIcon($('#light canvas'),'light')
 document.body.classList.toggle('night',dark)
}
function paint(t){
 g.imageSmoothingEnabled=false;g.drawImage(back,0,0)
 for(let i=0;i<8;i++)if(Math.sin(i*4+t*3)>.4)shine(49+(i*19)%90,113+i%4*3)
 train(t)
 g.drawImage(front,0,0)
 pal(1,158,188,t)
 if(dark){
 r(0,0,200,304,'#35196b4a')
 const glow=g.createRadialGradient(15,156,1,15,156,66);glow.addColorStop(0,'#fff298cc');glow.addColorStop(1,'#ffac4600');r(0,90,86,140,glow)
 for(let i=4;i<200;i+=16){let y=Math.round(3+9*Math.abs(Math.sin(i*Math.PI/100)))+5;ell(i,y,5,5,'#ffe79e30');ell(i,y,2,2,F)}
 }
 for(let i=0;i<14;i++){let a=i*39+t*4;let x=15+((a*1.5)%165),y=49+(i*31+t*5)%230
 r(x,y,2,1,'#fff7c6');r(x+1,y+1,2,1,'#ffb5ab')}
 let visiting=state==='visit'
 person(state==='home'?0:choice,visiting?78:100,257,t)
 if(visiting)person((choice+2)%6,122,257,t+.7)
 else pal(0,59,263,t+2)
 let dx=150+Math.round(11*Math.sin(t*1.3))
 ell(dx,268,15,3,'#78473f44')
 g.drawImage(doggie,dx-18,234+Math.round(Math.sin(t*5)))
 if(visiting){
 if(prank===1)tile(45,258,'......kk......./.....kdkk....../....kdddk....../...kdddddk...../..kkkkkkkkk..../.kdhdddddddk.../kdddkdddkdddk../kdddwdddwdddk../.kkkkkkkkkkk...')
 else if(prank===2){box(41,255,17,14,R);box(40,253,19,5,B);r(48,254,3,14,Y);heart(46,247)}
 else heart(dx-3,228+Math.round(Math.sin(t*4)))
 }
 for(let i=0;i<2;i++)if(Math.sin(t*2+i*4)>.3)shine(61+i*79,47+i*6)
}

const dlg=$('dialog'),bubble=$('#speak')
let name='',draft=0
function show(s){
 state=s;prank=0
 const first=s==='home'
 $('header').classList.toggle('inside',!first)
 $('h1').textContent=first?'소꾸':s==='visit'?'우군이네':name+'의 방'
 $('header p').textContent=first?'나만의 작은 픽셀 세상':s==='visit'?'친구가 놀러 왔어요':'오늘도 바다가 맑아요'
 $('#go span').textContent=first?'내 방 만들기':s==='visit'?'장난치기':'친구 시점으로 보기'
 $('#visit').textContent=first?'우군이네 놀러 가기 ›':'처음으로'
 $('#own').textContent=first?(name?'내 방으로':'밤 풍경 보기'):s==='visit'?'내 방 만들기':'모습 바꾸기'
 if(first&&!name&&dark)$('#own').textContent='낮 풍경 보기'
 bubble.textContent=first?'놀러 올래?':s==='visit'?'여기서 뭐 하고 놀까?':'이사 완료!'
}
function make(){
 draft=choice
 $('input').value=name
 function mark(){document.querySelectorAll('#heads button').forEach((b,i)=>b.classList.toggle('sel',i===draft))}
 $('#heads').replaceChildren(...looks.map((a,i)=>{
 const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','미니미 '+(i+1))
 b.append(OfficePixels.body(a).cloneNode())
 b.firstChild.getContext('2d').drawImage(OfficePixels.body(a),0,0)
 b.onclick=()=>{draft=i;mark()}
 return b
 }))
 mark();dlg.showModal()
}
$('form').onsubmit=e=>{e.preventDefault();if(!$('input').value.trim())return
 name=$('input').value.trim();choice=draft;dlg.close();show('mine')}
$('#close').onclick=()=>dlg.close()
$('#light').onclick=()=>{dark=!dark;build();paint(0);if(state==='home'&&!name)$('#own').textContent=dark?'낮 풍경 보기':'밤 풍경 보기'}
$('#visit').onclick=()=>show(state==='home'?'visit':'home')
$('#own').onclick=()=>state==='home'?(name?show('mine'):$('#light').click()):make()
$('#go').onclick=()=>{
 if(state==='home')return make()
 if(state==='mine')return show('visit')
 prank=(prank+1)%3
 bubble.textContent=['코기가 너랑 살겠대.','반려돌인 척해 봐.','휴지 30롤 두고 간다!'][prank]
}
$('#tap').onclick=e=>{
 let x=e.offsetX/e.target.clientWidth,y=e.offsetY/e.target.clientHeight
 bubble.textContent=x>.62?y<.47?'토끼는 낮잠 중이야.':'산책? 산책이라고 했어?':x<.37?'여기부터 고양이 땅.':['전철 지나간다!','오늘부터 우리 이웃이야.','놀러 올래?'][chat++%3]
}
makeIcon($('#go canvas'),'key');build();show('home')
function loop(t){paint(t/1000);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setTimeout(()=>requestAnimationFrame(loop),64)}
loop(0)
document.addEventListener('click',()=>paint(performance.now()/1000))

