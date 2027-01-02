// B안 원룸의 벽, 마루, 입체 가구와 소품을 200×304 좌표에 그린다.
const rise=.6
const roof=x=>44+Math.round(Math.abs(x-100)*rise)
const wallBase=x=>roof(x)+117
const bottomEdge=x=>277-Math.round(Math.abs(x-100)*rise)
function prism(x,y,a,b,h,top,side,face,edge=M){
 // 마름모 윗면과 양 옆면. a,b는 두 축 방향으로 뻗은 모서리의 반 길이.
 for(let i=-a-b;i<=a+b;i++){
  const far=Math.round(y+rise*(Math.abs(i+a-b)-a-b))
  const near=Math.round(y+rise*(a+b-Math.abs(i-a+b)))
  const X=x+i
  r(X,far-h,1,near-far+h+1,edge)
  if(Math.abs(i)===a+b)continue
  if(near-far>1)r(X,far-h+1,1,near-far-1,top)
  if(h>1&&i!==a-b)r(X,near-h+1,1,h-1,i<a-b?side:face)
 }
}
function timber(x,y,a,b,h){
 prism(x,y,a,b,h,'#ffdf9e','#df9360','#be674b')
}
function sprout(x,y){
 round(x-5,y-8,11,9,F);r(x-3,y-4,5,4,H)
 for(let i=-1;i<=1;i++){ell(x+3*i,y-9,4,3,V);ell(x+3*i,y-10,3,2,Q)}
 flower(x-2,y-12,W);flower(x+3,y-10,Y)
}
function hanging(x,y,n){
 for(let i=0;i<n;i++){
  const X=x+Math.round(2*Math.sin(i)),Y=y+i*3
  ell(X,Y,4,3,V);ell(X-1,Y-1,3,2,i%2?Q:'#9bbc45')
  if(i%4===1)flower(X+2,Y,W)
 }
}
function studioSky(){
 seed=408
 const grad=g.createLinearGradient(0,0,0,297)
 grad.addColorStop(0,by('#55beff','#9382e0','#25234f'))
 grad.addColorStop(.55,by('#cef5ff','#ffd588','#8263ae'))
 grad.addColorStop(1,by('#79d5ff','#ff9290','#494280'))
 r(0,0,200,304,grad)
 for(const [x,y] of [[-5,41],[124,23],[171,66],[17,81],[-7,254],[135,274],[27,298]]){
  const c=by('#fffdf2','#ffdfa7','#7160a1')
  for(let i=0;i<6;i++){const w=4+rand(7);ell(x+i*7,y-w/2,w,w/2+1,c)}
  r(x-7,y,53,1,c);r(x+5,y+4,18,1,c)
 }
 for(let i=0;i<74;i++)r(rand(200),rand(304),1,1,W)
 for(const [x,y] of [[29,62],[156,44],[10,239],[172,267],[59,281],[137,295]])shine(x,y)
}
function vista(t){
 // 실내 창틀 안에서만 기존 네 동네의 풍경과 움직임을 합성한다.
 g.save();g.translate(24,roof(24)+19);g.transform(1,-rise,0,1,0,0)
 g.beginPath();g.rect(0,0,69,58);g.clip()
 g.transform(1,rise-.16,0,1,0,0);g.translate(0,-31);g.scale(.39,.56);g.translate(-12,0)
 g.drawImage(back,0,0);motion(t)
 if(region==='sea')for(let i=0;i<6;i++)if(Math.sin(t*3+i)>.4)shine(50+i*15,113+i%4*3)
 g.restore()
}
function studioFrame(style,plan){
 seed=1181
 const [curtain,wall,floor,rug]=[...style].map(Number)
 const paper=[['#fff2cc','#ffdcbd'],['#ffe9ed','#ffb9c3'],['#908ac7','#746da8'],['#dcf1b7','#afd8c2']][wall]
 const wood=[['#ebb179','#ffc68a','#f8be86','#d08c5a'],['#ffcebd','#ffe0cc','#ffd1b3','#e8a594'],['#98504b','#ad655a','#bb7661','#7e4241'],['#83c4bd','#a1dacb','#c6e8d9','#6da9a2']][floor]
 for(let x=3;x<=197;x++){
  const y=roof(x),base=wallBase(x),end=bottomEdge(x)
  r(x,y-4,1,end-y+12,K)
  r(x,y-3,1,6,T);r(x,y-2,1,2,H)
  r(x,y+4,1,107,paper[x>100?1:0])
  if(x%8===0)r(x,y+4,1,107,'#934f5c22')
  if(x%8===1)r(x,y+4,1,107,'#ffffff55')
  if(wall&&x%14===0)for(let j=0;j<6;j++){
   const v=y+11+j*17
   if(wall===2)shine(x-4,v,F)
   else flower(x-4,v,wall===1?'#ff95a7':'#7abc89')
  }
  r(x,base-5,1,5,D);r(x,base-5,1,2,H)
  r(x,end+2,1,5,D);r(x,end+2,1,2,H)
  for(let j=base+1;j<=end;j++){
   const a=Math.floor((j-161+(x-100)*rise)*.87),b=Math.floor((j-161-(x-100)*rise)*.87)
   const n=Math.floor(a/10),m=(b+(n%2)*22)%(floor===3?10:44)
   const tone=(n*7+Math.floor((b+(n%2)*22)/44)+6)%3
   r(x,j,1,1,(a%10===0||m===0)?wood[3]:wood[tone])
   if(a%10===1)r(x,j,1,1,wood[1])
  }
 }
 for(const x of [3,99,195]){box(x-1,roof(x)-3,4,123,T);r(x,roof(x)-1,1,119,H)}
 // 창밖 풍경이 들어갈 자리를 비운다.
 g.save();g.translate(24,roof(24)+19);g.transform(1,-rise,0,1,0,0)
 box(-3,-3,75,64,W);box(-1,-1,71,60,T,M);g.clearRect(0,0,69,58)
 box(-5,58,79,5,H);r(-4,59,77,1,W)
 if(plan.curtain)for(const x of [-2,71]){
  const cloth=drapes[curtain]
  for(let i=0;i<61;i++){
   let w=9-Math.floor(6*Math.sin(i/75*Math.PI))
   if(i>48)w++
   r(x-w,i-3,w*2+1,1,cloth[0]);r(x-w+1,i-3,w,1,cloth[2]);r(x+1,i-3,w-1,1,cloth[1]);r(x-2,i-3,1,1,cloth[3])
  }
  box(x-5,34,11,4,Y);flower(x,35,W)
 }
 g.restore()
 if(plan.pictures){
  // 오른쪽 벽의 그림과 기타
  g.save();g.translate(100,44);g.transform(1,rise,0,1,0,0)
  box(42,22,24,30,F);box(44,24,20,26,W,M);r(46,26,16,21,'#ff9992');ell(54,36,5,5,Y)
  r(46,37,16,10,'#8194c7');r(46,40,16,1,'#a0e5e0');r(50,38,7,1,W)
  box(69,29,13,17,W);r(71,31,9,13,'#99e1e7');flower(75,37,W)
  for(const y of [30,52]){
   box(7,y,29,4,T);r(8,y+1,27,1,F)
   if(y===30){ell(19,22,7,7,K);ell(19,22,2,2,R);box(27,18,7,12,F);r(28,20,4,7,'#75ceb8')}
   else{box(16,44,18,8,T);ell(24,44,7,3,K);ell(24,44,2,1,F)}
  }
  g.restore()
  sprout(110,77);sprout(112,102)
 }
 if(plan.wallGuitar)guitarArt(187,165)
 if(plan.lights){
  // 화분, 덩굴과 전구
  for(const x of [5,11,44,91,108,147,181,193])hanging(x,roof(x)-2,x===5||x===193?11:3)
  for(let x=7;x<194;x++){
   const y=roof(x)+5+Math.round(6*Math.abs(Math.sin((x-5)*Math.PI/47)))
   r(x,y,1,1,M)
   if(x%9===2){r(x,y,1,3,M);ell(x,y+3,3,3,'#ffcf5270');ell(x,y+3,2,2,Y);r(x,y+2,1,2,W)}
  }
  for(const x of [38,76,129,170])starIcon(x-5,roof(x)+10)
 }
 if(plan.rug){
  g.save();g.translate(91,235);g.scale(.55,.65);g.translate(-99,-256);drawRug(rug);g.restore()
 }
}
function chestArt(){
 timber(0,0,11,7,23)
 for(let i=0;i<2;i++){round(-10,-20+8*i,12,7,'#ffdfa4',M);r(-5,-17+8*i,3,1,D)}
 sprout(6,-22)
}
function guitarArt(x,y){
 ell(x,y-7,7,8,K);ell(x,y-7,6,7,H);ell(x,y-14,5,5,M);ell(x,y-13,4,5,H)
 box(x-2,y-34,5,22,D);box(x-3,y-39,7,9,T);ell(x,y-9,3,3,K);r(x,y-35,1,29,F);r(x-3,y-5,7,1,M)
}
function lampArt(x,y){
 ell(x,y,6,2,M);ell(x,y-1,5,1,H);r(x-1,y-19,3,18,M);r(x,y-19,1,18,Y)
 for(let i=0;i<=10;i++){
  const w=4+(i>>1)
  r(x-w,y-26+i,2*w+1,1,M)
  if(i>0&&i<10){r(x-w+1,y-26+i,2*w-1,1,Y);r(x-w+2,y-26+i,3,1,F)}
 }
}
// 왼쪽과 오른쪽 자리로 옮기면 자동으로 벽을 바라보는 방향을 맞춘다.
function bedArt(kind,quilt){
 const tone=['#b66d49','#e692aa','#7773a4'][kind],light=['#ffe3ad','#ffe1e9','#dad4ff'][kind]
 const [base,mid,edge]=[['#fff1db','#ffaba3','#e26868'],['#fff5e7','#ff96aa','#d35477'],['#dbd8ff','#8976ce','#534183'],['#e5fcff','#76c7db','#327ba6']][quilt]
 // 베개가 놓이는 머리판
 prism(14,-9,11,2,31,light,tone,tone)
 prism(14,-38,11,2,3,light,light,tone)
 prism(0,0,11,18,11,light,tone,tone)
 prism(0,-7,11,18,8,W,base,mid)
 prism(10,-22,8,5,4,W,base,'#ffe1cb')
 prism(-5,-14,11,13,4,mid,edge,edge)
 for(let a=-10;a<11;a++)for(let b=-12;b<13;b++){
  const x=a-b-5,y=Math.round((a+b)*rise)-18
  const u=(a+10)%8<4,v=(b+12)%8<4
  if(!quilt)r(x,y,1,1,u&&v?edge:u||v?mid:base)
  if(quilt===3&&((a+10+Math.round(Math.sin(b*.5)*1.6))%7===0))r(x,y,1,1,base)
 }
 if(quilt===1)for(const x of [-10,1])heart(x-3,-20)
 if(quilt===2)for(const [x,y] of [[-14,-16],[-3,-24],[3,-15]])shine(x,y,Y)
 prism(-17,10,12,1,10,light,light,tone)
 if(kind===1){
  round(4,-38,4,10,W);round(12,-38,4,10,W);round(2,-31,16,12,W)
  r(6,-27,1,2,K);r(13,-27,1,2,K);r(9,-25,2,1,R)
 }else starIcon(4,-34)
 if(kind===2){
  for(const [x,y] of [[-29,4],[-6,17],[4,-15],[26,-2]]){r(x,y-57,2,57,K);r(x,y-56,1,55,light)}
  prism(-1,-55,12,16,4,'#aba1ea','#9382d3','#6d65a3')
  for(let i=0;i<5;i++)shine(-24+i*10,-47+Math.round(i*2),F)
 }
}
function deskArt(kind){
 for(const x of [-17,17])timber(x,Math.round(-x*rise),7,5,18)
 timber(0,-17,8,23,4)
 for(let j=0;j<2;j++){
  g.save();g.translate(16,-26+j*7);g.transform(1,-rise,0,1,0,0)
  box(0,0,12,7,H);r(4,2,4,1,M);g.restore()
 }
 if(kind===2){
  timber(-3,-40,5,21,3);sprout(-12,-38);sprout(6,-50);sprout(16,-29);sprout(-9,-16)
 }else{
  lampArt(-15,-12)
  g.save();g.translate(-6,-34);g.transform(1,-rise,0,1,0,0)
  if(kind===0){
   round(0,0,16,11,'#ef7d59');ell(4,5,3,3,K);ell(11,5,3,3,K);r(4,-3,8,2,K)
   for(let i=0;i<4;i++)box(16+i*3,-4+i%2*3,4,15-i%2*3,[V,Y,R,W][i])
  }else{
   for(let i=0;i<2;i++){
    const x=i*15-4
    box(x,-6,15,14,K);r(x+1,-5,13,11,i?'#90cff7':'#8fe6d4');r(x+6,8,3,3,K);r(x+3,10,10,1,K)
    if(i){ell(x+10,-2,2,2,F);r(x+1,2,13,4,'#58a0be');r(x+4,3,5,1,W)}
    else{flower(x+7,0,W)}
   }
  }
  g.restore()
  if(kind===1)prism(4,-21,2,7,1,W,W,T)
  else flower(8,-20,W)
 }
 // 책상 의자
 timber(14,9,5,6,9);prism(14,0,6,6,3,'#9cd99e','#6cac91','#558377')
}
function itemAnchor(plan,i){
 const x=plan[3+2*i],y=plan[4+2*i],side=Math.abs(x-100)/69
 return [Math.round(100+(x-100)*.61),Math.round(180+21*side+(y-200)*(.93-.54*side))]
}
function inPlace(x,y,flip,draw){
 g.save();g.translate(x,y);if(flip)g.scale(-1,1);draw();g.restore()
}
function studioPiece(i,kind,q){
 return baking('iso:'+i+':'+kind+':'+q,()=>inPlace(40,76,false,()=>i?deskArt(kind):bedArt(kind,q)))
}
function diamond(x,y,w,selected){
 g.beginPath();g.moveTo(x-w,y);g.lineTo(x,y-w*rise);g.lineTo(x+w,y);g.lineTo(x,y+w*rise);g.closePath()
 g.fillStyle=selected?'#94ffd788':'#ff635944';g.fill()
 g.strokeStyle=selected?'#007b56':'#c03036';g.stroke()
}
function selection(x,y,w){
 diamond(x,y,w,true)
 for(let i=-1;i<=1;i+=2)for(let j=0;j<6;j++){
  for(const s of [-1,1]){
   r(x+i*(w-j),y+Math.round(j*rise)*s-1,1,3,W)
   r(x+s*j,y+i*Math.round((w-j)*rise)-1,1,3,W)
  }
 }
}
const propNames=['민트 의자','책장','스탠드','화분','기타']
const propSpots=[[148,238],[46,234],[100,263],[118,187],[170,219],[86,188],[67,249],[122,248],[152,211]]
// 각 소품의 일의 자리는 위치(0은 보관), 십의 자리는 좌우 방향이다.
const defaultProps=[1,0,0,0,0]
function propsOf(value){
 if(typeof value==='string')value=value.split(',').map(Number)
 if(!Array.isArray(value)||value.length!==5||value.some(n=>!Number.isInteger(n)||n<0||n>19||n===10))return defaultProps.slice()
 const used=value.filter(Boolean).map(n=>n%10)
 return new Set(used).size===used.length?value.slice():defaultProps.slice()
}
function objectArt(i){
 if(i===0){
  const green='#68b598',cream='#a2eac3'
  for(const x of [-10,6,12])box(x,-8,3,10,T)
  round(-6,-30,21,24,green);round(-5,-29,18,21,cream,V)
  round(-15,-16,27,14,green);round(-13,-17,24,10,cream,V)
  round(-16,-19,7,13,green);round(6,-15,9,13,cream)
  for(let i=0;i<5;i++)ell(3+Math.cos(i*1.26)*4,-21+Math.sin(i*1.26)*4,3,3,W)
  ell(3,-21,2,2,Y)
  r(8,-15,5,10,Y);r(10,-15,1,10,F);r(8,-10,5,1,F)
 }
 if(i===1){
  prism(0,0,4,11,34,'#ffda8b','#ce8050','#994c45')
  g.save();g.transform(1,-rise,0,1,-7,8)
  for(let j=0;j<2;j++)for(let k=0;k<5;k++)box(1+k*4,-15-j*16+k%2*3,4,13-k%2*3,[F,R,'#84becf',Y,'#99ca8d'][k])
  g.restore();sprout(0,-35)
 }
 if(i===2)lampArt(0,0)
 if(i===3){plant(0,0);flower(3,-24,W);flower(-4,-17,B)}
 if(i===4)guitarArt(0,0)
}
// 배치한 것만 저장한다. 가구는 바닥 중심 x, y와 좌우 반전 값이다.
const widths={bed:30,desk:31,chair:16,shelf:15,lamp:9,plant:8,guitar:7,fridge:12,chest:18,rock:10}
const furniture=Object.keys(widths)
const flags=['curtain','rug','pet','pictures','lights','wallGuitar']
const accents=['chair','shelf','lamp','plant','guitar']
const living=['fridge','chest','rock']
let placement={}
function placementOf(room){
 const v=room.placement
 if(v&&typeof v==='object'&&!Array.isArray(v)){
  const plan={}
  for(const k of flags)if(v[k]===true)plan[k]=true
  for(const k of furniture){
   const p=v[k]
   if(!Array.isArray(p)||p.length!==3||!p.every(Number.isInteger)||![0,1].includes(p[2]))continue
   const [x,y]=p
   const oldEdge=(k==='bed'||k==='desk')&&Math.abs(x-100)*3+Math.abs(y-219)*5<=220
   const oldCorner=k==='fridge'&&x===19&&y===224||k==='chest'&&x===173&&y===212
   if(onFloor(k,x,y)||oldEdge||oldCorner)plan[k]=p.slice()
  }
  return plan
 }
 // BG27 및 이전 방은 원래 화면 좌표로 한 번 해석한다. 저장 전까지 원본은 건드리지 않는다.
 const old=layoutOf(room.layout),bed=itemAnchor(old,0),desk=itemAnchor(old,1)
 const plan={bed:[...bed,+(bed[0]<100)],desk:[...desk,+(desk[0]>100)],fridge:[19,224,0],chest:[173,212,0],rock:[80,258,0]}
 for(const k of flags)plan[k]=true
 propsOf(room.props).forEach((n,i)=>{if(n)plan[accents[i]]=[...propSpots[n%10-1],+(n>10)]})
 return plan
}
function onFloor(k,x,y){
 return Math.abs(x-100)*3+Math.abs(y-219)*5<=(96-widths[k])*3
}
function drawItem(k,x,y,flip,open=false){
 inPlace(x,y,flip,()=>{
  if(k==='bed'||k==='desk'){
   const i=+(k==='desk')
   g.drawImage(studioPiece(i,layout[i],i?0:+decor[4]),0,0,80,102,-40,-76,80,102)
  }else if(k==='fridge'){g.translate(-73,-217);fridge(open)}
  else if(k==='chest')chestArt()
  else if(k==='rock')petRock(0,0)
  else objectArt(accents.indexOf(k))
 })
}
function placedKeys(){
 return furniture.filter(k=>placement[k]).sort((a,b)=>placement[a][1]-placement[b][1])
}
function placeFurniture(items={}){
 const selected=arranging()?activeItem():''
 for(const k of placedKeys()){
  const [x,y,flip]=placement[k],w=widths[k]
  if(k!=='rock'&&k!=='fridge')ell(x,y,w-2,Math.round(w*.32),'#70403944')
  if(k===selected)selection(x,y,w)
  drawItem(k,x,y,flip,items.snack)
 }
 if(drag?.blocked)diamond(...drag.blocked,widths[drag.key],false)
}
