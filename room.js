// 바다가 보이는 방. 리라의 samples/coast/seaside.js가 원본이고, 여기서는 실제 시간·지역·장난에 맞춰 그린다.
const $=s=>document.querySelector(s),screen2=$('#view').getContext('2d')
let g=screen2,seed=1
// 시간대: 06 아침, 09 낮, 17 노을, 19 밤. 기기 시각 기준.
const tods=['morning','day','sunset','night'],todAt=h=>h<6||h>18?'night':h<9?'morning':h<17?'day':'sunset'
let tod=todAt(new Date().getHours()),dark=tod==='night',region='sea'
const by=(day,sunset,night)=>dark?night:tod==='sunset'?sunset:day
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
 gr.addColorStop(0,by('#4ab3ef','#7a78d6','#252559'));gr.addColorStop(.64,by('#9fe6ff','#ff9fae','#454699'));gr.addColorStop(1,by('#fff7c9','#ffe08f','#e08bc4'))
 r(0,0,200,200,gr)
 if(dark){for(let i=0;i<100;i++)r(rand(200),rand(108),1,1,W);ell(151,34,10,10,F);ell(155,30,9,9,'#333375')}
 if(tod==='sunset'){ell(97,103,17,17,'#fff0b04d');ell(97,103,12,12,'#fff3c4')}
 function cloud(x,y,w){
 for(let j=0;j<3;j++){
 const col=by(['#fffef0','#e3f6ff','#c1e7fd'],['#ffe9c9','#ffc0b0','#e88fae'],['#6e68b1','#54549d','#514e93'])[j]
 for(let i=0;i<w;i+=2){
 let h=Math.max(0,Math.round((Math.sin(i/w*Math.PI)*(.69+.24*Math.sin(i*.21)+.13*Math.cos(i*.51)))*w*.45)-j*5-rand(3))
 r(x+i,y-h,2,h,col)
 }}
 for(let i=0;i<15;i++)r(x+rand(w+8)-4,y-rand(5),rand(10)+1,1,by('#fffccf','#ffd9a8','#9d80bd'))
 }
 cloud(-10,96,76);cloud(128,93,85);cloud(29,105,44);cloud(92,105,50)
 for(let x=0;x<200;x+=2){const y=Math.floor(110-3*Math.sin(x*.12)-2*Math.sin(x*.24)-Math.max(0,Math.abs(x-95)-36)*.27)
 r(x,y,2,34,by('#80c8d3','#b98ab9','#655ca0'))}
 r(0,110,200,44,by('#3fbada','#c77fa8','#414992'));r(0,111,200,2,by('#8cebea','#ffd49a','#aa78c3'))
 for(let i=0;i<166;i++)r(rand(200),112+rand(35),1+rand(9),1,by('#92edf3','#ffcf9b','#b388da'))
 for(let x of [22,147]){
 for(let i=0;i<35;i++){let a=x+rand(44),y=106+rand(19)
 r(a,y,rand(10)+4,15,dark?'#353b75':i%2?by('#54988a','#6f7f8a'):by('#6daf79','#8f9474'))
 if(i%3){r(a,y,7,6,by('#fff6d2','#ffdcb4','#6d5a92'));r(a-1,y-1,9,2,dark?'#45326e':'#e5875c');r(a+1,y+2,2,2,by('#489db6',Y,Y))}}
 }
 // headland lighthouse
 r(143,99,7,22,W);r(143,105,7,5,R);r(142,96,9,4,'#494572');r(144,97,5,2,Y)
 r(142,94,9,2,R);r(144,92,5,2,R);r(146,89,1,3,K)
 for(let x of [126,69]){let y=x===126?120:113
 r(x,y,1,10,M);for(let j=1;j<8;j++)r(x-j+1,y+j, j,1,W);r(x-9,y+9,14,2,'#df7354')}
 for(let [x,y] of [[45,79],[54,85],[146,68]])tile(x,y,'kk...kk/..k.k../...k...', {k:dark?'#b09be0':'#4b87b4'})
 for(let i=0;i<3;i++)for(let j=0;j<200;j++){
 const y=128+i*5+Math.round(Math.sin(j*.04+i)*4)-rand(3)
 r(j,y,1,24,dark?['#47477c','#353665','#292b53'][i]:by(['#acd964','#70b668','#448471'],['#d5b85c','#a08a5a','#6b6463'])[i])}
 for(let j=0;j<280;j++)r(rand(200),137+rand(20),2,2,dark?'#474774':[Q,'#bdd858','#ffe481','#fff7db'][rand(4)])
}
function train(t){
 let x=200-Math.round(t*15+139)%480
 for(let j=0;j<4;j++,x+=60){
 round(x,128,59,16,'#fffbe2','#465575');r(x+4,127,42,2,'#526381')
 r(x+1,139,57,3,dark?'#ae4681':'#e66747')
 for(let i=0;i<7;i++){let X=x+4+i*7
 r(X,131,5,6,'#45617a');r(X+1,131,4,5,by('#87d3ee','#ffd9a0','#ffe897'));r(X+1,131,1,3,W)}
 for(let d of [2,38]){r(x+d,130,8,13,'#748393');r(x+d+1,131,6,11,'#f2ecd6');r(x+d+2,132,4,5,by('#5ea1b8','#ffd9a0',Y))}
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
// 커튼, 벽지, 바닥, 러그, 침구 순서로 한 자리씩 저장한다.
const decorOf=v=>typeof v==='string'&&/^[0-3]{5}$/.test(v)?v:'00000'
let decor='00000'
const drapes=[
 ['#66b8ab','#87d4c1','#afe8cf','#dbf6d7'],
 ['#c95d80','#eb8e9d','#ffb3ba','#ffdcce'],
 ['#565097','#826cbc','#a79ce5','#dbcbff'],
 ['#4376a4','#659fd3','#93ceeb','#d8f5fa']]
function frame(style){
 const [curtain,wall,floor]=style.split('').map(Number)
 const cloth=drapes[curtain]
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
 let c=cloth[a>.56?0:a>.1?1:a>-.5?2:3]
 if(m>.82)c=m>.91?'#fffbe4':'#ffdfac'
 r(x,y,1,1,c)
 }
 if(y%11<2)r(0,y,w-6,1,'#fffce72f')
 if(y%19===0){
  const x=8+rand(5)
  if(curtain===1)heart(x-3,y)
  else if(curtain===2)shine(x,y,Y)
  else if(curtain===3){ell(x,y,4,2,W);ell(x+1,y-2,2,2,W)}
  else flower(x,y,W)
 }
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
 if(wall){
  r(0,170,200,25,['','#ffd3c4','#646099','#b3dfbd'][wall])
  for(let y=175;y<195;y+=10)for(let x=y===175?4:10;x<200;x+=12){
   if(wall===1)flower(x,y,'#f27979')
   if(wall===2){shine(x,y,F);r(x+5,y+2,1,1,W)}
   if(wall===3){r(x-1,y,2,4,V);r(x-4,y-2,4,3,Q);r(x,y-3,4,3,V)}
  }
 }
 box(-1,163,202,7,T);r(0,164,200,2,F)
 box(-2,195,204,6,T)
 for(let j=201;j<304;j+=13){
 r(0,j,200,13,'#a35847');r(0,j+1,200,12,['#e89a65','#f4af73','#f8b578'][rand(3)]);r(0,j+1,200,1,'#ffcc89')
 for(let m=0;m<22;m++)r(rand(200),j+3+rand(9),rand(9)+1,1,rand(2)?'#c986586e':'#ffde954f')
 for(let x=rand(50);x<200;x+=56)r(x,j,1,13,'#b36b51')
 }
 if(floor){
  const [a,b,line]=[[],['#fff1d6','#e9a695','#b97870'],['#926277','#815368','#53364e'],['#def6ed','#a0d8cf','#659f9c']][floor]
  r(0,201,200,103,line)
  const w=floor===2?44:16
  for(let j=0;j<9;j++)for(let i=-1;i<14;i++){
   const x=i*w+(floor===2&&j%2?22:0),y=202+j*12
   r(x,y,w-1,11,(i+j)%2?a:b)
   r(x,y,w-1,1,'#fff9dc65')
   if(floor===2){r(x+3,y+4,17,1,'#572c4c66');r(x+14,y+8,24,1,'#ebb89844')}
   if(floor===3)r(x-1,y-2,3,3,W)
  }
 }
 for(let x of [40,78,140])for(let j=0;j<100;j++)r(x-Math.floor(j*.5),202+j,33,1,'#fffab82c')
}
function starIcon(x,y){tile(x,y,'....kkk..../....kyk..../...kywyk.../kkkywwyykkk/kyyyyyyyyyk/.khyyyyyyk./..khyyyhk../..kyyyyyk../..kyhkhyk../..kkk.kkk..')}

function drawRug(rug){
 // fringed rug
 ell(99,260,80,32,'#9d594a77')
 if(rug===1){
  for(let x=26;x<178;x+=5){r(x,224,3,64,W);r(x,226,3,2,B)}
  round(22,228,156,56,'#c64d67',M);round(25,231,150,50,'#ffb0ae',W)
  for(let x=32;x<=164;x+=12)for(const y of [234,272])heart(x,y)
  round(31,242,138,28,'#ffd7c4','#eb7580')
 }else if(rug===2){
  ell(99,256,80,32,'#564886');ell(99,256,78,31,F);ell(99,256,76,30,'#7563b8')
  ell(99,256,64,21,'#483e85');ell(99,256,62,20,'#9285d4')
  for(let i=0;i<20;i++){let a=i*Math.PI/10;shine(99+Math.cos(a)*70,256+Math.sin(a)*25,i%2?W:Y)}
  for(const x of [36,152])starIcon(x,251)
 }else if(rug===3){
  for(const [dy,c] of [[2,'#548ea8'],[0,W]]){
   for(let i=0;i<12;i++){let a=i*Math.PI/6;ell(99+Math.cos(a)*65,256+dy+Math.sin(a)*21,17,13,c)}
   ell(99,256+dy,70,26,c)
  }
  ell(99,256,67,23,'#92d7eb');ell(99,256,64,21,'#c7f1fa')
  for(const x of [49,68,130,149])for(const y of [243,269])shine(x,y,W)
 }else{
 for(let i=0;i<52;i++){let a=i*Math.PI/26;ell(99+Math.cos(a)*77,257+Math.sin(a)*30,5,3,'#a75d47');ell(99+Math.cos(a)*77,256+Math.sin(a)*30,5,3,W)}
 ell(99,256,77,30,'#ffe5a0');ell(99,256,72,28,'#e59b52');ell(99,256,70,27,'#ffd778')
 for(let i=0;i<26;i++){let a=i*Math.PI/13;flower(Math.round(99+Math.cos(a)*63),Math.round(256+Math.sin(a)*22),W)}
 }
}
function drawDesk(kind){
 if(kind===1){
  ell(30,233,32,4,'#82464444')
  for(const x of [4,51]){box(x,186,7,47,'#8d7cb5');r(x+1,187,2,44,'#dacffd')}
  box(0,180,62,10,'#aa8acb');r(1,181,60,3,'#ffdbef')
  round(11,194,38,20,'#685581');box(15,198,30,12,'#433653')
  for(let i=0;i<3;i++)r(18+8*i,202,5,2,[B,'#97efd0',Y][i])
  box(22,164,8,14,'#bdb2f2');box(16,176,20,4,W)
  round(5,143,43,30,'#c6b7ed');box(8,146,37,24,'#55488f')
  for(let i=0;i<3;i++)shine(14+i*12,151+i%2*11,F)
  heart(23,153);r(14,165,25,1,B);box(11,177,31,4,'#ffb5d7')
  round(50,164,11,16,'#77d8cf');r(51,167,9,2,W);flower(55,162,B)
  return
 }
 if(kind===2){
  ell(30,233,32,4,'#82464444')
  box(3,181,56,51,'#548779');box(0,177,62,10,'#78b99a');r(1,178,60,3,'#ddffbe')
  for(const x of [6,32]){
   box(x,189,24,40,'#a8d6a6');box(x+3,192,18,34,'#8ecfa8','#578e77')
   for(let j=0;j<3;j++)r(x+6+j*5,194,2,30,'#bdedb5')
   box(x+9,198,6,5,Y)
  }
  plant(14,178);plant(46,177);flower(41,153,B);flower(51,160,Y)
  box(25,167,12,11,'#f4936e');r(23,165,16,4,K);r(24,166,14,2,F)
  r(30,155,2,10,V);flower(31,154,W)
  return
 }
 ell(30,233,40,4,'#82464444')
 box(0,180,57,52,D);box(0,187,52,42,'#995343');box(1,207,52,4,H)
 for(let i=0;i<6;i++){let h=13+(i*5%6),x=3+i*5;box(x,208-h,6,h,[Y,W,R,'#60c4b3','#7b86c5',Y][i]);r(x+1,210-h,4,2,W)}
 for(let x of [4,28]){box(x,210,24,17,'#eb9763');r(x+1,211,22,2,F);box(x+8,214,8,4,Y)}
 box(0,178,61,9,T);r(1,179,59,3,F)
 // lamp
 r(15,150,2,27,K);round(7,173,18,5,Y)
 for(let j=0;j<13;j++){let w=7+Math.floor(j*.42);r(16-w,144+j,w*2,1,K);if(j>0&&j<12)r(17-w,144+j,w*2-2,1,j>9?H:Y)}
 ell(16,157,5,2,'#fff49a');r(9,152,3,3,W)
 // stereo
 round(29,162,25,16,'#f07e69');r(31,163,21,2,'#ffb079')
 for(let x of [35,48]){ell(x,171,4,4,K);ell(x,171,2,2,M);r(x-1,169,2,1,F)}
 r(40,167,4,3,W);r(49,153,1,9,K);r(50,150,1,5,K)
}
function drawBed(kind,quilt){
 const wood=[T,'#eb8aa4','#69619f'][kind],light=[H,'#ffd2ce','#aea2ec'][kind]
 ell(167,233,43,4,'#8f485262')
 round(178,160,22,70,wood);round(183,164,15,33,light)
 if(kind===1){
  for(const x of [174,189]){round(x,141,10,23,W);r(x+3,145,4,13,B)}
  round(167,156,33,26,W)
  for(const x of [177,191])r(x,162,2,4,K)
  r(184,165,3,2,B)
 }
 if(kind===2){
  for(const x of [133,192]){box(x,139,5,76,wood);starIcon(x-3,132)}
  box(130,140,70,7,light)
  for(let x=135;x<200;x+=11){ell(x,147,6,6,K);ell(x,146,6,6,wood);shine(x,146,F)}
  for(let x of [145,165,185]){r(x,152,1,7,K);starIcon(x-5,158)}
 }
 box(135,183,65,45,D);round(134,177,66,38,'#fff6dc')
 round(170,168,25,18,'#ffd19a');round(172,170,22,14,W);heart(180,173)
 round(133,180,39,36,['#f57b74','#e76585','#59488b','#5299bb'][quilt])
 if(quilt){
  for(let y=185;y<214;y+=11)for(let x=139;x<165;x+=10){
   if(quilt===1){ell(x,y,3,3,'#a83251');r(x-1,y-4,4,2,V);r(x-2,y-1,1,1,F);r(x+1,y+1,1,1,F)}
   if(quilt===2)shine(x,y,x===149?Y:W)
   if(quilt===3){r(x-5,y,6,2,W);r(x+1,y-2,4,2,W)}
  }
 }else{
 for(let y=183;y<215;y+=8)r(134,y,37,4,'#ffdac199')
 for(let x=136;x<171;x+=8)r(x,181,4,34,'#ffdac166')
 }
 box(165,180,8,36,W);r(166,181,2,34,'#ffdfbb')
 box(130,214,70,11,wood);r(132,215,66,3,light)
 round(192,209,8,24,wood);r(194,211,2,19,light)
 round(129,199,9,34,wood);r(131,201,3,29,light)
}
// 침대·책상·동물 번호와 두 가구의 중심 하단 좌표. 웹과 오프라인 초대에서 같은 순서를 쓴다.
const initialLayout=[0,0,0,169,233,31,233]
function layoutOf(v){
 if(typeof v==='string')v=v.split(',').map(Number)
 if(!Array.isArray(v)||v.length!==7||!v.every(Number.isInteger))return initialLayout.slice()
 const [bed,desk,pet,x,y,u,z]=v
 if([bed,desk,pet].some(n=>n<0||n>2)||[x,u].some(n=>n<31||n>169)||[y,z].some(n=>n<200||n>280)||Math.abs(x-u)<64&&Math.abs(y-z)<64)return initialLayout.slice()
 return v.slice()
}
let layout=initialLayout.slice()
const petNames=['코기','치즈냥','토끼']
function piece(which,kind,quilt){
 return baking('piece:'+which+':'+kind+':'+(which?0:quilt),()=>which?drawDesk(kind):drawBed(kind,quilt))
}
function placeFurniture(plan,quilt){
 const [bed,desk,,x,y,u,z]=plan
 const paintBed=()=>g.drawImage(piece(0,bed,quilt),128,130,72,108,x-31,y-103,62,108)
 const paintDesk=()=>g.drawImage(piece(1,desk,0),0,138,62,100,u-31,z-95,62,100)
 if(y<z){paintBed();paintDesk()}else{paintDesk();paintBed()}
}
function furniture(style){
 const rug=+style[3]
 // polaroids
 for(let [x,y] of [[54,148],[66,150],[128,148]]){
 box(x,y,11,13,W,M);r(x+2,y+2,7,7,'#79d9ec');r(x+2,y+6,7,3,Q);r(x+4,y-1,4,3,Y)}
 plant(41,164);plant(155,163)
 drawRug(rug)
 for(let x of [3,187])plant(x,273)
 // foreground
 for(let x of [0,190])for(let j=0;j<14;j++){
 let a=x+rand(20)-6,y=304-rand(16);ell(a,y,7,6,V);ell(a,y-2,5,4,Q);if(j%2)flower(a,y-4,j%3?W:R)
 }
}
// 해·달 버튼. 지금 구경 중인 시간대를 그린다.
function makeIcon(c){
 g=c.getContext('2d');g.clearRect(0,0,18,18)
 if(dark){ell(7,8,6,6,K);ell(7,8,5,5,Y);ell(10,5,5,5,K);ell(11,4,5,5,'#fff9eb');shine(12,5,T)}
 else{
  const c=by(tod==='morning'?'#ffe89a':Y,'#ff9a5c')
  ell(8,8,6,6,K);ell(8,8,5,5,c)
  if(tod==='day')for(let i=0;i<4;i++){r(7,0,2,2,K);g.translate(8,8);g.rotate(Math.PI/2);g.translate(-8,-8)}
  else{r(0,10,16,6,'#fff9eb');r(1,10,14,1,K);r(tod==='morning'?3:4,12,tod==='morning'?10:8,1,K)}
 }
 g=screen2
}
const pets=[0,1,2,3].map(kind=>[0,1].map(i=>{let c=document.createElement('canvas');babyArt(c,{kind,look:kind===1?1:0},i?-1:0);return c}))
const doggie=DeskPals.draw(1,0,1)
function pal(kind,x,y,t){ell(x,y,14,2,'#76404250');g.drawImage(pets[kind][t%5<1?0:1],x-18,y-35+Math.round(Math.sin(t*4)*.7))}
function bake(fn){const cv=document.createElement('canvas');cv.width=200;cv.height=304;g=cv.getContext('2d');fn();g=screen2;return cv}
// 주인과 손님은 늘 같은 크기. 발끝이 (x,y)에 온다.
function person(look,x,y,t){
 ell(x,y,21,3,'#7c434840')
 g.drawImage(dressed(look),Math.round(x)-32,Math.round(y)-78+Math.round(Math.sin(t*3)*.7),64,80)
}
const keyIcon=(()=>{const c=bake(()=>tile(0,1,'..........kkkkk../.........kywwwyk./........kyyyyyyyk/........kyyykkyyk/........kyyykkyyk/.......kyyyyyyyyk/......kyyyhyyyyk./.....kyyykhkkkk../....kyyyk.k....../...kyyyk........./..kyyyhkk......../.kyyykyyk......../kyyykkkk........./kyhyk............/.kkk.............'));const o=document.createElement('canvas');o.width=o.height=18;o.getContext('2d').drawImage(c,0,0);return '<img alt="" src="'+o.toDataURL()+'">'})()
// 움직이지 않는 그림은 지역과 시간대마다 한 번만 그려 둔다.
let back,front,fade=null,fadeAt=0
const baked=new Map()
function baking(key,fn){if(!baked.has(key))baked.set(key,bake(fn));return baked.get(key)}
function build(){
 dark=tod==='night'
 back=baking(region+tod,landscape);front=bake(()=>{frame(decor);furniture(decor)})
 makeIcon($('#light canvas'))
 for(const n of tods)document.body.classList.toggle(n,n===tod)
}
// 시간대나 동네가 바뀌면 앞 그림이 스르르 사라진다.
function setView(where,when,style,plan){
 layout=plan
 if(where===region&&when===tod&&style===decor&&back)return
 if(style!==decor){decor=style;fade=null}
 else if(back&&!still()){fade=bake(()=>g.drawImage(screen2.canvas,0,0));fadeAt=performance.now()}
 region=where;tod=when;build()
}
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches

// 방 안에서 움직이는 자리. 손님이 오면 주인이 비켜 주고, 선택한 동물은 앞으로 나온다.
const spot={owner:100,dog:[150,268],pet:[150,268]}
// 둘이 설 때는 오른쪽으로 비켜서 왼쪽 냉장고 문과 손잡이가 보이게 한다.
const targets={rock:[42,114],dog:[150,104],snack:[34,114],gift:[146,102],poop:[150,104],clean:[148,100],note:[146,102]} // 손님, 주인
const notesAt=i=>[78+i*6,149+i*7%5]
function fridge(open){
 ell(73,217,14,2,'#82464444')
 round(62,172,21,45,'#9bdccb');r(64,173,16,2,'#d9f7e8');r(63,186,19,1,K);r(65,178,2,5,K);r(65,190,2,8,K);heart(71,177);flower(75,200,W)
 for(const x of [64,77])r(x,216,3,2,K)
 if(open){box(63,186,19,29,'#fff6c9');for(const y of [195,204])r(64,y,17,1,'#d8b98a');r(66,190,4,5,R);r(73,199,5,5,Q);r(67,207,11,6,'#8fd3ee');round(56,185,7,31,'#7cc9b6')}
}
function petRock(x,y){ell(x,y,11,2,'#76404250');round(x-9,y-11,19,12,'#a99bb5');round(x-6,y-14,12,8,'#bcaec6');r(x-5,y-11,10,5,'#bcaec6');r(x-4,y-7,2,3,K);r(x+3,y-7,2,3,K);r(x-1,y-5,3,1,K);r(x-7,y-5,2,1,B);r(x+6,y-5,2,1,B);flower(x+5,y-14,W)}
function sticky(x,y,i){r(x+1,y+1,9,9,'#80597866');box(x,y,9,9,[Y,B,'#9be3cf',F][i%4],M);r(x+2,y+3,5,1,M);r(x+2,y+5,3,1,M)}
function dung(x,y){tile(x-6,y-10,'......kk......./.....kdkk....../....kdddk....../...kdddddk...../..kkkkkkkkk..../.kdhdddddddk.../kdddkdddkdddk../kdddwdddwdddk../.kkkkkkkkkkk...')}
function present(x,y){box(x-8,y-13,17,14,R);box(x-9,y-15,19,5,B);r(x-1,y-14,3,14,Y);heart(x-3,y-21)}
function pudding(x,y){round(x-6,y-9,13,10,'#ffe28a');r(x-5,y-8,11,3,D);r(x-1,y-11,3,3,R)}

// 장난 아이콘. 방명록 쪽지에 붙는 작은 도트 그림.
const badges={
 rock:()=>petRock(11,19),poop:()=>dung(11,20),gift:()=>present(11,21),snack:()=>pudding(11,17),
 dog:()=>tile(3,4,'.kk........kk./khhk......khhk/khBhkkkkkkhBhk/khhhhwwwwhhhhk/khhhwwwwwwhhhk/khkkhwwwwhkkhk/khkkwwwwwwkkhk/kBBwwwkkwwwBBk/.kwwwwkkwwwwk./..kwwwBBwwwk../...kkkkkkkk...',{B}),
 clean:()=>{for(let i=0;i<12;i++)r(16-i*.5,1+i,2,1,i%5?T:K);round(4,12,12,9,Y);r(5,15,10,1,D);for(const x of [7,10,13])r(x,17,1,3,H);shine(4,6)}
}
const icons={}
function icon(a){
 if(a==='dog'&&layout[2])return '<img class="icon" alt="" src="'+pets[layout[2]-1][0].toDataURL()+'">'
 if(!icons[a]){
  const old=g,c=document.createElement('canvas');c.width=c.height=22;g=c.getContext('2d');badges[a]();g=old
  icons[a]='<img class="icon" alt="" src="'+c.toDataURL()+'">'
 }
 return icons[a]
}

// v: look 방 주인(없으면 null), guest 손님 모습, here 손님이 이미 방에 있음, action·phase 지금 장면, items 남은 흔적, stuck 포스트잇 수
function paint(t,v){
 const {look,guest,here,action,phase,items,stuck}=v,quiet=still()
 if(quiet)t=1
 g=screen2;g.imageSmoothingEnabled=false;g.globalAlpha=1;g.drawImage(back,0,0)
 if(region==='sea')for(let i=0;i<8;i++)if(Math.sin(i*4+t*3)>.4)shine(49+(i*19)%90,113+i%4*3)
 motion(t)
 g.drawImage(front,0,0)
 placeFurniture(layout,+decor[4])
 for(let i=0;i<Math.min(8,stuck);i++)sticky(...notesAt(i),i)
 fridge(items.snack)

 if(dark){
  r(0,0,200,304,'#35196b4a')
  if(layout[1]!==2){
   const x=layout[5]-(layout[1]?4:15),y=layout[6]-77
   const glow=g.createRadialGradient(x,y,1,x,y,66);glow.addColorStop(0,layout[1]?'#d8adff99':'#fff298cc');glow.addColorStop(1,'#ffac4600');r(x-66,y-66,132,132,glow)
  }
  for(let i=4;i<200;i+=16){let y=Math.round(3+9*Math.abs(Math.sin(i*Math.PI/100)))+5;ell(i,y,5,5,'#ffe79e30');ell(i,y,2,2,F)}
 }else if(tod==='sunset')r(0,0,200,304,'#ff70401f')
 else if(tod==='morning'){
  // 창에서 바닥까지 비스듬히 드는 햇살
  r(0,0,200,304,'#ffc46a14')
  for(const x of [62,104])for(let y=40;y<296;y+=2)r(x+(y-40)*.32,y,24+y*.05,2,'#fff3b01c')
 }
 for(let i=0;i<14;i++){let a=i*39+t*4;let x=15+((a*1.5)%165),y=49+(i*31+t*5)%230
  r(x,y,2,1,'#fff7c6');r(x+1,y+1,2,1,'#ffb5ab')}

 const busy=!!action,pair=busy||here,[there,aside]=busy?targets[action]:[150,here?104:100]
 const go=(k,to)=>spot[k]=quiet?to:Math.abs(to-spot[k])<.6?to:spot[k]+(to-spot[k])*.16
 go('owner',aside);const dog=pair?[170,293]:[layout[4]>250&&layout[3]>115&&layout[6]<=250?54:150,268];spot.dog=quiet?dog:spot.dog.map((n,i)=>n+(dog[i]-n)*.16)
 if(arranging())return
 if(items.clean)for(const [x,y] of [[52,240],[87,281],[134,247],[178,250],[70,226]])if(quiet||Math.sin(t*3+x)>-.3)shine(x,y)
 if(look)person(look,spot.owner,257,t)
 if(guest&&pair){
  let x=there
  if(busy){
   const from=here?150:236,u=quiet?1:Math.min(1,phase*4.5,(1-phase)*5)
   x=from+(there-from)*Math.max(0,u)
   if(action==='clean'&&u===1)x+=Math.round(Math.sin(t*5)*9)
  }
  const step=busy&&!quiet&&x!==there&&action!=='clean'?Math.abs(Math.round(Math.sin(t*14)*2)):0
  if(v.run>=0){ // 후다닥
   x=150+v.run*v.run*95
   for(let i=0;i<3;i++)ell(x-22-i*9,256-(i%2)*3,4-i,3-i,'#fff6dccc')
   person(guest,x,257-Math.abs(Math.round(Math.sin(t*22)*4)),t)
  }else person(guest,x,257-step,t+.7)
  if(busy&&phase>.22&&phase<.8){
   if(action==='snack')pudding(x+21,250)
   if(action==='note')sticky(x+17,228,stuck)
   if(action==='clean'){for(let i=0;i<34;i++)r(x-16-i*.35,226+i,2,1,i%9?T:H);round(x-35,258,16,8,Y);r(x-33,262,12,1,D)}
  }
 }
 petRock(27,280)
 const dx=Math.round(spot.dog[0])+Math.round((pair?2:11)*Math.sin(t*1.3)),dy=Math.round(spot.dog[1])
 spot.pet=[dx,dy]
 if(layout[2])pal(layout[2]-1,dx,dy,t+2)
 else{ell(dx,dy,15,3,'#78473f44');g.drawImage(doggie,dx-18,dy-34+Math.round(Math.sin(t*5)))}
 if(items.dog)heart(dx-3,dy-40+Math.round(Math.sin(t*4)))
 if(items.gift)present(108,293)
 if(items.poop)dung(132,293)
 for(let i=0;i<2;i++)if(Math.sin(t*2+i*4)>.3)shine(61+i*79,47+i*6)
 if(fade){
  const a=1-(performance.now()-fadeAt)/900
  if(a<=0)fade=null;else{g.globalAlpha=a;g.drawImage(fade,0,0);g.globalAlpha=1}
 }
}
// 눌린 자리에 무엇이 있는지 알려 준다. 좌표는 200x304 그림 기준.
function touched(x,y,v){
 const near=(a,b,w,h)=>Math.abs(x-a)<w&&y>b-h&&y<b+4
 if(v.stuck&&x>75&&x<78+Math.min(8,v.stuck)*6+6&&y>145&&y<165)return 'notes'
 if(near(27,280,12,18))return 'rock'
 if(near(...spot.pet,20,36))return ['dog','cat','bunny'][layout[2]]
 if(v.look&&near(spot.owner,257,22,64))return 'owner'
 if(near(73,217,12,46))return 'fridge'
 return y<148?'window':''
}
