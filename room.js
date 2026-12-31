const $=s=>document.querySelector(s),g=$('#room').getContext('2d'),ink='#392440',milk='#fff0bf',wood='#b75e47',gold='#ffcf60'
g.imageSmoothingEnabled=false
function r(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function b(x,y,w,h,c){r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,c)}
function sky(){
 const a=$('#sky'),s=a.getContext('2d'),w=a.width=Math.ceil(innerWidth/3),h=a.height=Math.ceil(innerHeight/3)
 for(let i=1;i<w*.85;i++){
  const x=Math.floor(w*((i*.61803)%1)),y=Math.floor(((Math.sin(i*913)*4521)%1+1)%1*h*.66)
  s.fillStyle=i%3?'#ffefbb99':'#fff8da';s.fillRect(x,y,1,1)
  if(i%17===0){s.fillRect(x-1,y,3,1);s.fillRect(x,y-2,1,5)}
 }
 const x=Math.floor(w*.16),y=Math.floor(h*.14)
 for(let i=-9;i<=9;i++){let j=Math.round(Math.sqrt(81-i*i));s.fillStyle=milk;s.fillRect(x-j,y+i,Math.min(j*2,Math.max(0,Math.round(j+4-Math.sqrt(Math.max(0,81-(i+4)**2))))),1)}
 // Layered cotton candy clouds
 for(let k=0;k<9;k++){
  const left=k%2? w-12:12,base=Math.round(h*(.22+.078*k))
  for(let layer=0;layer<3;layer++){
   s.fillStyle=['#fff1d9aa','#ffbaca90','#9b6dc56b'][layer]
   for(let i=-48;i<48;i+=2){
    const v=Math.max(0,12-Math.abs(i*.3)+3*Math.cos(i*.31+k))
    s.fillRect(left+i,base-Math.floor(v)+layer*2,2,Math.ceil(v))
   }
  }
 }
 for(let j=0;j<3;j++)for(let i=0;i<w;i+=3){
  const t=h-16-(2-j)*14-Math.round(5*Math.sin(i*.063+j)+4*Math.cos(i*.1))
  s.fillStyle=['#bb88b0','#946ca3','#614780'][j];s.fillRect(i,t,3,h)
  if(j===1&&i%9===0){s.fillRect(i,t-9,8,15);s.fillStyle='#f7bc8f';s.fillRect(i+1,t-7,2,2)}
 }
 for(let i=-4;i<w;i+=23){
  const y=h-14-Math.round(6*Math.sin(i))
  s.fillStyle='#473467';s.fillRect(i,y,19,24)
  for(let m=0;m<7;m++)s.fillRect(i+m-2,y-m,23-m*2,1)
  s.fillRect(i+14,y-7,3,6)
  for(let m=0;m<3;m++){s.fillStyle=m===1?'#cc83aa':'#ffca82';s.fillRect(i+3+m*5,y+3,3,4)}
 }
}
sky();addEventListener('resize',sky)
const pet=DeskPals.draw(1,0,1,'desk')
function paint(t,look,action,phase,visitor,items,welcome,stuck=0){
 g.clearRect(0,0,192,128)
 r(9,122,174,4,'#482c6855')
 b(4,5,184,116,wood);b(6,3,180,113,'#ffb779')
 r(9,8,174,63,'#ffcfaf');r(9,9,174,6,'#f3a186')
 for(let i=10;i<182;i+=6)r(i,15,2,52,'#ffc0a1')
 for(let y=69;y<114;y+=9){
  r(8,y,176,9,'#ad5449');r(8,y,176,8,'#db8154');r(8,y,176,1,'#f2a465')
  for(let x=10+y%4*10;x<182;x+=38)r(x,y,1,8,'#a75846')
 }
 b(7,64,178,6,wood);b(4,2,184,6,'#98504b');r(6,3,180,1,'#ef9560')
 for(let x of [4,182])b(x,5,6,112,'#945047')
 b(4,113,184,9,'#934248');r(6,114,180,2,'#f4a666')
 // Window in the last light
 b(20,14,65,46,milk)
 for(let [y,c] of [[16,'#776cbb'],[23,'#c98bc0'],[30,'#ffaf92'],[38,'#ffda94']])r(22,y,61,57-y,c)
 r(59,31,10,8,milk);r(60,30,8,10,milk)
 for(let i=0;i<10;i++){
  let x=22+i*6,y=39+i*7%10
  r(x,y,6,18-(y-39),i%2?'#735793':'#56497f')
  for(let j=y+2;j<55;j+=4)r(x+2,j,2,2,gold)
 }
 r(51,15,3,43,milk);r(21,34,62,1,milk)
 for(let x of [16,76]){b(x,12,12,45,'#497990');r(x+2,13,3,41,'#83ccbd');r(x+6,13,2,42,'#60b7ad');b(x-1,39,14,4,gold)}
 b(15,56,74,4,milk)
 function plant(x,y){
  b(x,y,10,8,'#e86e4a');b(x-1,y,12,3,milk)
  for(let i=0;i<5;i++){let a=x+(i%2?5:-2);b(a,y-4-i*3,7,5,'#44865f');r(a+1,y-3-i*3,4,1,'#a3d66c')}
 }
 plant(65,48)
 // Bed, quilt, strawberry pillow
 b(12,59,8,25,wood);b(14,67,55,18,wood);b(15,64,52,13,milk);b(16,60,20,9,'#ffdfb6')
 b(32,62,36,16,'#ef7864');r(33,64,34,3,'#ffaf87')
 for(let x=36;x<65;x+=8){r(x,71,3,2,milk);r(x+1,70,1,4,milk)}
 b(32,61,6,17,'#fff2ca');b(63,68,7,17,wood)
 // Fridge and bookshelf
 b(155,36,23,42,'#f9e0ad');r(156,37,18,39,'#fff4d4');r(155,50,23,2,ink)
 b(157,43,3,6,wood);b(157,54,3,10,wood);b(164,40,8,7,'#f88274');r(165,42,6,1,milk)
 plant(162,28)
 b(100,32,45,5,wood)
 for(let i=0;i<6;i++){let h=9+i%3*2;b(102+i*4,33-h,5,h,['#4dad9e','#e35a5a',milk][i%3]);r(103+i*4,35-h,3,1,gold)}
 b(130,20,11,13,wood);r(132,22,7,9,milk);r(134,24,4,5,'#ec7065')
 b(100,60,5,21,wood);b(130,60,18,21,wood)
 for(let y of [63,71]){b(131,y,16,8,'#d7814f');r(137,y+3,4,1,ink)}
 b(96,56,55,7,wood);r(97,57,53,2,milk)
 b(113,40,25,17,'#af8180');b(115,42,19,12,'#423960');r(117,44,8,1,'#80d9cc');r(117,47,13,1,'#be92ec')
 b(99,54,9,3,wood);r(103,46,1,9,ink);b(98,43,11,6,gold);r(100,41,7,5,gold)
 b(140,50,7,7,milk);r(142,52,3,2,'#e66b60')
 for(let x=12;x<183;x++){
  const y=8+Math.round(Math.abs(Math.sin((x-11)*.055))*6)
  r(x,y,1,1,ink)
  if(x%11===0){r(x-2,y+1,5,5,'#ffe69d42');r(x-1,y+1,3,3,x%2?milk:gold)}
 }
 // 방명록 포스트잇. 여덟 장까지 벽에 보인다
 for(let i=0;i<Math.min(8,stuck);i++){
  const [x,y]=[[148,22],[91,23],[149,31],[90,33],[147,40],[122,21],[92,43],[113,21]][i],c=[gold,'#ff9fb8','#9be3cf'][i%3]
  r(x,y+1,7,7,'#8c4b5055');r(x,y,7,7,c);r(x,y,7,1,'#ffffff88');r(x+1,y+3,5,1,'#7a4a5a');r(x+1,y+5,3,1,'#7a4a5a')
 }
 // rug
 for(let i=-11;i<=11;i++){
  const len=Math.round(48*Math.sqrt(1-(i/12)**2))
  r(98-len,96+i,len*2,1,Math.abs(i)>9?'#7c4b58':'#fff0b6')
  if(Math.abs(i)<9)r(104-len,96+i,len*2-12,1,'#dd7867')
 }
 function heart(x,y,c){
  r(x+1,y,2,1,c);r(x+4,y,2,1,c);r(x,y+1,7,2,c)
  for(let j=1;j<=3;j++)r(x+j,y+j+2,7-2*j,1,c)
 }
 for(let x of [64,80,96,112,128])heart(x,94,'#ffdc9a')
 heart(122,45,'#ff90ac');heart(165,58,'#fb838e')
 for(let x=22;x<85;x+=8){r(x,54,3,2,'#ff89a0');r(x+1,53,1,1,milk)}
 for(let x=12;x<180;x+=11){
  const y=10+Math.round(Math.abs(Math.sin((x-11)*.055))*6)
  if(Math.sin(t*.003+x)>.3){r(x-4,y-4,8,8,'#fffa9b45');r(x-1,y,2,2,'#fffedf')}
 }
 plant(18,94)
 const px=45+Math.round(9*Math.sin(t*.0015))
 g.drawImage(pet,px-9,73+Math.round(Math.sin(t*.007)),pet.width*2,pet.height*2)
 b(136,91,15,8,'#99839b');b(139,88,9,7,'#b2a0bb');r(137,92,13,6,'#ad9cb7');r(140,93,1,2,ink);r(146,93,1,2,ink)
 function person(a,x,y){
  r(x+3,y+27,18,2,'#77374377');r(x+5,y+25,5,3,ink);r(x+14,y+25,5,3,ink)
  g.drawImage(OfficePixels.body(a),x,y+Math.round(Math.sin(t*.004)))
 }
 if(welcome){
  g.save();g.translate(92,94+Math.round(Math.sin(t*.004)))
  r(-17,1,35,3,'#8c494b88')
  const white='#fff9e6',pink='#ff9ab1'
  function oval(x,y,w,h,c){
   for(let j=-h;j<=h;j++){const d=Math.round(w*Math.sqrt(1-(j/(h+.25))**2));r(x-d,y+j,2*d+1,1,c)}
  }
  for(let i of [-1,1]){
   const x=i*8
   oval(x,-35,5,12,ink);oval(x,-35,4,11,white);oval(x,-36,2,8,pink)
  }
  oval(0,-8,12,10,ink);oval(0,-8,11,9,'#f68286')
  for(let i of [-1,1]){oval(i*8,0,5,3,ink);oval(i*8,0,4,2,white)}
  oval(0,-21,18,14,ink);oval(0,-21,17,13,white)
  for(let i of [-1,1]){
   oval(i*11,-17,4,2,pink)
   if(t%3700<170)r(i*7-2,-21,4,1,ink)
   else{oval(i*7,-21,2,3,ink);r(i*7-1,-23,2,2,white)}
   const y=i===1?-10+Math.round(2*Math.sin(t*.01)):-7
   oval(i*13,y,4,4,ink);oval(i*13,y,3,3,white)
  }
  r(-1,-19,3,2,ink);r(0,-17,1,2,ink);r(-3,-16,2,1,ink);r(2,-16,2,1,ink)
  heart(-3,-6,white);heart(21,-35+Math.round(2*Math.sin(t*.005)),'#ea486b')
  g.restore()
 }else{
  const scale=action?1.5:2,base=action?82:94
  r(92-9*scale,base,18*scale,3,'#77374366')
  for(const x of [-7,2])b(92+x*scale,base-2*scale,5*scale,3*scale,'#604051')
  g.drawImage(OfficePixels.body(look),92-12*scale,base-26*scale+Math.round(Math.sin(t*.004)),24*scale,26*scale)
 }
 if(action){let end={rock:110,dog:px+15,poop:136,snack:147,gift:112,clean:60,note:136}[action]
 const u=Math.min(1,phase*4,(1-phase)*5)
 person(visitor,Math.round(171+(end-171)*u),Math.round(82-u*6+Math.sin(phase*28)*2))}
 // 똥은 코기에 가리지 않는 오른쪽 빈 바닥에 둔다
 if(items.poop){b(160,99,15,7,'#8c4737');b(162,95,11,6,'#a5533c');b(165,91,6,6,'#bd6a4a');r(165,101,1,2,milk);r(169,101,1,2,milk)}
 if(items.gift){b(109,94,14,12,'#ec5264');b(108,92,16,5,'#ff8e71');r(115,92,3,13,gold);b(111,89,5,4,gold);b(117,89,5,4,gold)}
 if(items.dog)heart(px+4,65,'#ee3359')
 if(items.snack){b(157,52,20,23,'#67507a');r(158,62,17,2,milk);b(174,52,8,23,milk)}
 if(items.clean)for(let x of [33,58,105,137,164]){r(x,84+x%19,5,1,milk);r(x+2,82+x%19,1,5,milk)}
}
