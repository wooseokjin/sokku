// Wider room. Coordinates match the 200px centre canvas.
const isWide=matchMedia('(min-width:720px) and (min-aspect-ratio:1/1)')
const wideCanvas=$('#wide'),wg=wideCanvas.getContext('2d')
const pine='#397865',mint='#90d4ab',paper='#fff1cd',rose='#ed7663',lav='#8791c4',shade='#813e3547'
let cached=null,wasDark
function arc(x,y,w,h,c,k=K){
 ell(x,y,w,w,k);r(x-w,y,w*2+1,h,k);ell(x,y,w-2,w-2,c);r(x-w+2,y,w*2-3,h-2,c)
}
function timber(x,y,w,h=6){
 box(x,y,w,h,D);r(x+1,y+1,w-2,1,F);r(x+1,y+2,w-2,h-4,T)
}
function wall(){
 seed=712
 r(-400,0,1000,201,'#ffe4b7')
 for(let x=-400;x<600;x+=10){
  r(x,0,3,170,'#ffdcab')
  for(let y=19;y<164;y+=24)tile(x,y+(x%20?9:0),'.a./aba/.a.',{a:'#f9cb96',b:'#fff0bd'})
 }
 for(let x=-396;x<600;x+=12){r(x,165,12,35,H);r(x,165,1,35,T);r(x+1,165,1,35,F)}
 for(let j=201;j<354;j+=13){
  r(-400,j,1000,13,'#a35847');r(-400,j+1,1000,12,['#e89a65','#f4af73','#f8b578'][rand(3)]);r(-400,j+1,1000,1,'#ffcc89')
  for(let m=0;m<22;m++)r(rand(200),j+3+rand(9),rand(9)+1,1,rand(2)?'#c986586e':'#ffde954f')
  const l=rand(50)
  for(let n=-7;n<11;n++)r(l+56*n,j,1,13,'#b36b51')
 }
 for(let i=0;i<950;i++)r(rand(1000)-400,204+rand(150),rand(10)+1,1,i%2?'#c986586e':'#ffde954f')
 for(let y of [0,163,195])timber(-400,y,1000,7)
 r(-400,7,1000,4,shade)
 for(let x of [-194,-9,200,385]){timber(x,0,9,202);r(x+2,1,2,198,H)}
 for(let x of [-65,-15,210,247])for(let j=0;j<146;j++)r(x-Math.floor(j*.53),202+j,22,1,'#ffefa82b')
}
function trailing(x,y,n){
 for(let i=0;i<n;i++){const s=(i%2===0?1:-1)
 r(x,y+3*i,1,4,pine);ell(x+2*s,y+i*3,2,2,V);ell(x+2*s,y+i*3-1,2,1,i%3?mint:Q)}
}
function shelf(x,y,w){
 r(x,y+4,w,4,shade)
 for(let a of [x+5,x+w-9])timber(a,y+3,4,10)
 timber(x,y,w)
}
function books(x,y,n){
 for(let i=0;i<n;i++){
 let h=11+rand(9)
 box(x,y-h,6,h,[mint,rose,F,lav,paper,Y][rand(6)])
 r(x+1,y-h+2,4,1,W);r(x+2,y-4,2,2,H);x+=5
 }
}
function framePic(x,y,w,h,variant){
 r(x+2,y+3,w,h,shade);box(x,y,w,h,W,M);box(x+2,y+2,w-4,h-4,paper,D)
 r(x+5,y+5,w-10,h-10,variant?'#86cdea':'#ffae7b')
 ell(x+w*.64,y+h*.4,Math.floor(w/8),Math.floor(w/8),W)
 for(let i=5;i<w-5;i++){
 let j=Math.round(4+Math.abs(Math.sin(i/w*5))*h*.24)
 r(x+i,y+h-5-j,1,j,variant?pine:'#bf575e')
 }
}
function leftWing(){
 // threshold and arched door
 ell(-134,215,46,10,shade);ell(-134,214,45,9,pine);ell(-134,214,40,7,mint)
 for(let i=-2;i<=2;i++)flower(-134+11*i,213,W)
 arc(-135,95,41,111,D);arc(-135,95,36,109,'#6cb39a')
 for(let x=-164;x<-99;x+=10){r(x,101,1,101,pine);r(x+1,101,1,101,mint)}
 arc(-135,96,26,29,paper);arc(-135,96,22,25,dark?'#383762':'#8bdef1')
 for(let j=0;j<3;j++)r(-154+j*8,101-j*8,6,2,W)
 if(dark){ell(-130,87,6,6,F);ell(-127,86,5,5,'#383762')}
 for(let i=-2;i<=2;i++)ell(-135+i*8,116,5,4,dark?V:Q)
 r(-136,73,3,49,paper);r(-159,95,49,3,paper)
 for(let j=0;j<=10;j++)for(let s of [-1,1])r(-135+j*s,105+j,1,1,M)
 box(-149,114,29,13,paper);heart(-138,117);r(-146,119,4,2,T);r(-128,119,4,2,T)
 box(-111,136,8,18,D);ell(-108,143,5,5,K);ell(-108,143,4,4,Y);r(-110,141,3,2,W)
 for(let x of [-165,-142]){box(x,143,21,46,mint,pine);box(x+2,145,17,41,'#68b599',pine)}
 // boots
 for(let x of [-115,-101]){
 round(x,202,12,18,Y);round(x-4,213,16,8,H);r(x-3,214,13,4,Y);r(x+1,204,10,2,W);r(x-3,218,13,1,M)}
 // desk
 ell(-40,230,53,6,shade)
 timber(-84,180,8,52);timber(-8,180,8,52);timber(-84,184,85,8)
 timber(-89,176,91,10)
 box(-74,169,38,7,'#b67352')
 round(-80,132,48,39,'#e79a6e');round(-78,133,42,35,'#ffebb6')
 round(-74,136,33,25,K);round(-73,138,30,21,dark?'#3c3359':'#527687')
 r(-71,140,25,2,'#ffffff33');r(-46,164,4,2,Q);r(-71,164,18,1,M)
 box(-82,171,44,7,F)
 for(let i=0;i<10;i++){r(-80+i*4,173,3,1,T);r(-80+i*4,175,3,1,T)}
 round(-31,171,9,6,W);r(-27,172,1,3,K)
 // pencil cup
 for(let i=0;i<4;i++)box(-16+3*i,154-rand(7),3,17,[R,Y,Q,lav][i])
 box(-17,162,14,14,mint);heart(-14,165)
 // chair
 ell(-51,250,28,5,shade)
 for(let x of [-69,-39])timber(x,216,6,34)
 round(-76,207,50,15,pine);r(-74,209,46,6,mint)
 for(let x of [-69,-40])timber(x,185,6,37)
 round(-74,188,44,23,pine);round(-72,190,40,17,mint)
 flower(-52,198,W)
 // suspended bookcase
 shelf(-88,93,74)
 books(-84,93,6);framePic(-49,66,20,26,1);plant(-22,93)
 trailing(-19,92,8)
 // hanging clock
 r(-57,0,1,23,K)
 for(let x of [-68,-46]){ell(x,24,6,7,K);ell(x,24,5,5,T)}
 ell(-57,37,18,18,K);ell(-57,37,16,16,T);ell(-57,37,13,13,W)
 for(let j=0;j<12;j++){const t=j*Math.PI/6;r(-57+Math.cos(t)*11,37+Math.sin(t)*11,1,1,M)}
}

function rightWing(){
 // Headboard and legs extending out of the centre frame
 r(200,160,6,70,K);r(200,161,5,67,T);r(200,164,3,32,H)
 r(200,177,4,37,W);r(200,214,5,11,K);r(200,215,5,9,H)
 round(198,202,9,31,T);r(201,204,3,25,H)
 // bulletin board
 r(224,55,86,63,shade);box(221,52,86,63,T);box(225,56,78,55,'#ce8351',M)
 for(let j=0;j<126;j++)r(226+rand(74),57+rand(51),2,1,'#a8614180')
 for(let i=0;i<6;i++){
 let x=230+i%3*23,y=62+Math.floor(i/3)*24+rand(4)
 let color=[Y,W,B,'#a1e3cc',F,W][i]
 if(i===1||i===5){
 box(x,y,18,18,W);r(x+1,y+1,16,13,i===1?'#90e1ef':'#e5aff1')
 if(i===1){r(x+1,y+9,16,5,'#459d94');ell(x+10,y+6,3,3,F)}
 else heart(x+6,y+4)
 }else{
 box(x,y,18,16,color,M);r(x+3,y+5,10,1,T);r(x+3,y+8,12,1,T);r(x+3,y+11,6,1,T)}
 ell(x+9,y,2,2,K);r(x+8,y-1,3,3,i%2?Y:R)
 }
 // full-height fridge
 ell(341,227,34,6,shade)
 round(305,112,67,115,'#d45d53');round(306,113,62,112,'#fa9985')
 round(308,115,57,105,'#ffb29b');round(309,116,55,100,'#fc9077')
 r(309,117,52,2,'#ffc898');r(306,151,62,3,M)
 for(let y of [131,160]){round(310,y,7,17,F);r(312,y+1,2,14,W)}
 box(330,128,22,15,W);heart(338,132)
 starIcon(345,161);flower(335,172,W);heart(321,182)
 plant(357,112);books(316,112,4)
 // table below board, books and fern
 timber(216,178,74,47);box(218,180,70,43,'#853d3c')
 books(220,201,7);box(259,186,24,15,F);r(268,190,7,2,M)
 timber(218,200,70,5)
 for(let x of [219,253]){box(x,205,34,18,H);round(x+11,208,12,4,M)}
 timber(212,173,82,8)
 // fish bowl
 ell(245,155,21,17,K);ell(245,155,20,16,'#cef2f2')
 for(let i=-8;i<=14;i++){
 let w=Math.round(19*Math.sqrt(1-(i/15)**2))
 r(245-w,155+i,2*w,1,i>11?H:i>8?'#4fa8b9':'#6aceda')
 }
 round(231,136,29,5,'#a8eada');r(234,137,20,1,W)
 round(230,168,30,6,M);r(232,169,25,2,T)
 sprig(234,164,3);plant(281,173)
 // miniature puff stool with sleeping chick
 ell(262,269,28,5,shade);ell(262,259,26,12,K);ell(262,259,25,11,'#d97a7b');ell(262,256,25,9,'#ffac99')
 for(let j=-2;j<=2;j++)r(261+9*j,266-Math.abs(j)*2,2,2,W)
 // pendant
 r(345,2,2,50,K);round(341,42,10,9,T)
 ell(346,69,10,10,K);ell(346,69,9,9,F)
 for(let i=0;i<20;i++){let w=9+Math.floor(i*.83);r(346-w,i+48,w*2,1,K);if(i>1)r(348-w,i+48,w*2-4,1,i<16?Y:H)}
 round(318,66,56,6,W)
}
function edges(){
 // high foliage and honey string lights
 for(let flip=0;flip<2;flip++){
 g.save()
 if(flip){g.translate(200,0);g.scale(-1,1)}
 for(let i=0;i<196;i++){
 let y=4+Math.round(Math.sin(i*.017)*19)
 r(-i,y,1,1,K)
 if(i%15===0){r(-i,y,1,4,M);ell(-i,y+5,3,3,T);ell(-i,y+5,2,2,F)}
 }
 for(let x of [-189,-179,-14,-5])trailing(x,5,6+rand(11))
 // plant stand
 ell(-173,264,24,5,shade)
 for(let j=0;j<16;j++){
 let x=-173+rand(34)-17
 let y=198+rand(40)
 r(x,y,2,Math.max(0,239-y),V);ell(x,y,8,10,V);ell(x,y-1,6,8,Q);r(x-2,y-6,2,7,mint)}
 round(-191,232,37,31,T);round(-195,229,45,9,H);r(-189,232,33,2,F)
 for(let x of [-183,-174,-165])flower(x,248,W)
 // side windows for wide monitors
 for(let j=0;j<3;j++){
 let x=-298-j*118
 box(x,26,90,133,T);box(x+4,30,82,124,dark?'#524a8a':'#9de3ff')
 for(let m=0;m<9;m++)ell(x+10+m*8,149-rand(16),5,8,dark?'#383363':V)
 for(let a of [30,58])r(x+a,31,3,122,W)
 r(x+5,88,80,3,W);timber(x-2,151,94,8)
 plant(x+23,151);plant(x+71,151)
 }
 // foreground flowers
 for(let j=0;j<80;j++){
 let x=rand(144)-188,y=356-rand(21)-Math.floor(-x*.13)
 ell(x,y,11,10,V);ell(x,y-1,8,7,j%2?Q:mint)
 if(j%2)flower(x,y-4,j%3?W:Y)
 }
 g.restore()
 }
}
function coffee(){
 ell(-78,306,49,10,shade)
 for(let a of [-112,-49])timber(a,280,7,24)
 round(-124,271,91,19,D);round(-124,263,91,21,H)
 for(let x=-121;x<-36;x+=10)r(x,265,2,17,'#ffebb039')
 // tablecloth
 r(-111,264,38,24,paper)
 for(let j=-111;j<-73;j+=6)r(j,264,3,24,'#ec67546b')
 for(let j=264;j<288;j+=6)r(-111,j,38,3,'#ec67546b')
 ell(-93,271,13,5,K);ell(-93,271,12,4,W)
 round(-102,262,18,11,F);r(-101,266,16,2,rose);r(-101,263,16,2,W)
 heart(-96,257)
 round(-57,260,8,9,F);round(-69,257,15,16,W);r(-67,259,11,2,M);heart(-65,264)
}
function makeWide(){
 cached=document.createElement('canvas');cached.width=1000;cached.height=354
 g=cached.getContext('2d');g.translate(400,0)
 wall();leftWing();rightWing();edges();coffee()
 wasDark=dark;g=screen2
}
function lamp(x,y,s){
 let glow=g.createRadialGradient(x,y,0,x,y,s);glow.addColorStop(0,'#fff79d90');glow.addColorStop(1,'#ffa23c00');r(x-s,y-s,2*s,2*s,glow)
}
function panorama(t){
 if(!isWide.matches)return
 if(!cached||wasDark!==dark)makeWide()
 g=wg;g.drawImage(cached,0,0);g.save();g.translate(400,0)
 const now=new Date()
 for(const [angle,len] of [[now.getHours()/12+now.getMinutes()/720,7],[now.getMinutes()/60,10]]){
  for(let i=0;i<len;i++)r(-57+i*Math.sin(angle*2*Math.PI),37-i*Math.cos(angle*2*Math.PI),2,2,K)
 }
 r(-58,36,3,3,R)
 const fish=244+Math.round(8*Math.sin(t*.92))
 ell(fish,156,6,4,R);r(fish-8,153,3,7,R);r(fish+2,154,2,2,K);r(fish-2,153,2,7,W)
 for(let i=0;i<3;i++)ell(fish+8,155-Math.floor(t*5+i*4)%12,1,1,W)
 heart(-61,146+Math.round(Math.sin(t*3)))
 r(-68,155,21,1,mint)
 for(let i=0;i<3;i++)r(-66+Math.round(Math.sin(i+t*2)*3)+i*4,255-Math.floor(t*6+i*4)%13,2,4,'#fffee3ae')
 pal(3,262,256,t)
 if(dark){
 r(-400,0,1000,354,'#35196b4a')
 lamp(346,77,87);lamp(-58,149,49);lamp(15,156,66)
 for(let i=0;i<196;i+=15)for(let x of [-i,200+i]){let y=9+Math.round(Math.sin(i*.017)*19);lamp(x,y,10);ell(x,y,2,2,W)}
 }
 g.restore();g=screen2
}
const objects=[
 [-178,54,82,148,'현관','택배는 문 앞에 놔 주세요.'],
 [-87,127,78,50,'컴퓨터','인터넷 연결 중… 엄마 전화 끊어!'],
 [-122,251,88,39,'딸기 케이크','내일의 내가 먹으려고 했는데.'],
 [221,51,86,64,'방명록','누가 내 얼굴에 콧수염 그렸어?'],
 [306,110,66,112,'냉장고','내 푸딩 여기 있었는데…'],
 [223,134,44,40,'금붕어','방금 밥 준 거 기억하지?'],
 [234,219,55,49,'찹쌀오리','오리는 의자를 점령했다.']
]
for(const [x,y,w,h,label,msg] of objects){
 const btn=document.createElement('button')
 btn.style.cssText='left:calc('+ (x-100)+' * var(--s));top:calc('+y+' * var(--s));width:calc('+w+' * var(--s));height:calc('+h+' * var(--s))'
 btn.setAttribute('aria-label',label)
 btn.onclick=()=>{bubble.textContent=msg}
 $('#objects').append(btn)
}
isWide.addEventListener('change',()=>{build();paint(0)})
