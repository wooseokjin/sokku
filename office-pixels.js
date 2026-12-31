// 24칸 사원 얼굴을 5개 레이어로 조립한다. 원본 크기로 한 번만 그린다.
const OfficePixels=(()=>{
const cache=new Map()
function canvas(w,h){
 const el=document.createElement('canvas');el.width=w;el.height=h
 const c=el.getContext('2d');c.imageSmoothingEnabled=false
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 return {el,c,r}
}
const hair=[['#282237','#49415d'],['#673735','#ad6151'],['#354572','#6285b6'],['#e58a38','#ffce68'],['#793b74','#b05d98'],['#45515c','#a1adbb']]
const clothes=[['#345b9d','#a2d8ff'],['#229e82','#a9f1c9'],['#db543a','#ffcd88'],['#9751b0','#ffd1ef'],['#d58c17','#ffdd60'],['#393447','#adbed3']]
const skins=[['#ffdcba','#e49a7d'],['#eeb081','#ba6c4a'],['#b97252','#863d32'],['#ffe8d7','#edada3']]
hair.push(['#c72d42','#ff7278'],['#e66320','#ffb252'],['#efbf1e','#fff675'],['#198951','#70ee81'],['#0966cc','#59c9ff'],['#262888','#8378ed'],['#903bbb','#e986ff'],['#eb4a8b','#ffa6ce'],['#239591','#80fff2'],['#cbc4c9','#fffef7'],['#994642','#fc9277'],['#508732','#bfe64d'],['#493b3d','#94808b'],['#e25681','#ffdd29'])
clothes.push(['#fcf7e6','#93c9de'],['#176757','#65d3aa'],['#bb2c63','#ffbdd9'],['#47729e','#94d3fa'],['#363356','#f8c649'],['#718d45','#d6e566'],['#ed7734','#fff2b2'],['#aeabcb','#fff'],['#f4a2ca','#fff'],['#4c6867','#82f1e1'],['#562436','#e5c274'],['#211c33','#ce8cff'],['#f9e38c','#eb6e32'],['#097383','#a5fcf0'])
skins.push(['#91533f','#5c362f'],['#de905b','#975b45'])
// 얼굴 값은 기본 6칸 + 복지몰 장비 번호(있으면). 장비는 mall-items.js의 24×26 레이어를 같은 원점에 얹는다.
function person(a){
 if(a.length<=6)return body(a)
 const key=a.join();if(cache.has(key))return cache.get(key)
 const ids=a.slice(6),el=OfficeWear.dress(body(OfficeWear.under(a.slice(0,6),ids)),ids)
 cache.set(key,el);return el
}
function body(a){
 const key=a.join();if(cache.has(key))return cache.get(key)
 const [h,t,f,j,k,s=0]=a
 const {el,c,r}=canvas(24,26),x='#221c31',w='#fffdf3',[b,l]=hair[t],[g,u]=clothes[j],[p,d]=skins[s]
 const box=(X,Y,W,H,col)=>{r(X,Y,W,H,x);r(X+1,Y+1,W-2,H-2,col)}
 if([2,3,7,9,15,18].includes(h)){box(3,8,18,h===2?13:10,b);r(4,12,1,5,l)}
 if(h===4){box(13,0,7,6,b);r(14,1,4,1,l);r(15,4,5,1,u)}
 // Coat and collar
 box(3,21,18,6,g);box(5,20,14,5,g);r(4,22,16,4,g);r(6,23,1,3,x);r(17,23,1,3,x)
 r(8,20,8,3,w);r(9,22,6,2,w);r(10,24,4,2,w);r(11,22,2,4,j===0?'#f35c49':g)
 r(5,21,3,1,u);r(16,21,3,1,u)
 // Ears and face
 box(2,11,20,5,p);box(4,7,16,11,d);box(6,10,12,10,d);r(8,20,8,1,x)
 r(5,9,14,8,p);r(6,16,12,2,p);r(8,17,8,2,p);r(7,18,10,1,p)
 if(j>=6){
  r(4,22,16,4,g);r(7,22,1,4,u);r(16,22,1,4,u)
  if([6,8,10,13,16].includes(j)){r(8,21,8,2,u);r(10,23,4,2,w);r(11,22,2,4,j===6?'#c34446':x)}
  if(j===7||j===14||j===17){r(6,20,3,3,u);r(15,20,3,3,u);r(10,22,1,3,w);r(13,22,1,3,w)}
  if(j===9||j===12)for(let n of [22,24])r(5,n,14,1,u)
  if(j===11)for(let n of [5,9,13,17])r(n,22+(n%3),2,2,u)
  if(j===15||j===19){r(8,21,2,5,x);r(14,21,2,5,x);r(9,23,6,3,u);r(8,23,1,1,w);r(15,23,1,1,w)}
  if(j===18){r(7,21,10,4,x);r(8,22,8,2,u);r(11,21,2,4,g)}
 }
 // 20가지 헤어
 if(h!==5){
  box(4,5,16,6,b);box(6,3,12,6,b);r(8,2,8,2,x);r(8,3,8,2,b);r(6,5,12,4,b)
  r(5,6,14,3,b);r(6,5,4,1,l);r(10,4,3,1,l);r(16,5,1,1,l)
  if(h===0||h===2){r(5,9,14,2,b);r(9,9,1,2,p);r(15,10,1,1,p);r(6,8,3,1,l);r(11,8,2,1,l);r(16,8,2,1,l)}
  if(h===1||h===4){r(5,9,14,2,p);r(5,9,5,1,b);r(5,10,2,2,b);r(10,8,5,1,p);r(15,9,4,1,b);r(18,10,1,3,b)}
  if(h===3){r(5,9,14,2,p);r(5,9,8,1,b);r(5,9,3,3,b);r(6,10,5,1,b);r(17,9,2,3,b);r(3,7,2,5,b)}
 }else{r(6,5,12,3,x);r(7,6,10,3,p);r(5,8,2,3,b);r(17,8,2,3,b);r(9,7,3,1,w)}
 if(h===6){for(const [a,y] of [[0,6],[2,3],[6,1],[10,0],[15,1],[18,4],[18,7],[1,9]])box(a,y,6,6,b)
  r(4,5,16,5,b);r(8,2,8,5,b);for(let i=0;i<4;i++)r(4+i*4,5-i%2*2,3,1,l)}
 if(h===7){for(let a of [0,18]){box(a,5,6,10,b);r(a+1,6,3,2,l);r(a+1,12,3,5,b);r(a+2,10,4,1,u)}}
 if(h===8){for(let a of [4,8,12,16]){r(a,a%3,3,6,x);r(a+1,1+a%3,1,6,l)}}
 if(h===9){box(1,1,8,6,b);r(2,2,5,2,l);r(3,7,4,10,b);r(16,7,3,6,b)}
 if(h===10){r(5,7,14,4,p);r(8,5,8,3,b);box(10,0,5,9,b);r(12,1,1,5,l)}
 if(h===11){r(4,7,16,3,l);r(5,7,14,2,b);for(let a of [6,11,16])r(a,9,2,3,b)}
 if(h===12){box(1,2,8,6,b);box(15,2,8,6,b);r(3,3,3,1,l);r(17,3,3,1,l);r(6,7,12,3,b)}
 if(h===13){for(let a of [2,18]){r(a,8,4,9,b);r(a+1,10,1,8,l)}r(9,8,5,3,p)}
 if(h===14){r(4,8,16,3,b);r(7,10,9,2,b);r(10,11,3,3,b);r(9,6,6,2,l)}
 if(h===15){for(let a of [2,18])for(let y=7;y<21;y+=4)box(a,y,4,5,b)}
 if(h===16){box(6,1,14,6,b);r(7,2,10,2,l);r(8,8,10,3,p)}
 if(h===17){for(let a=3;a<20;a+=4){box(a,4+a%3,5,5,b);r(a+1,5+a%3,2,1,l)}}
 if(h===18){r(3,6,9,5,b);r(3,10,6,4,b);r(4,10,1,3,l);r(5,6,5,2,l)}
 if(h===19){box(10,0,5,5,b);r(7,4,10,2,l);r(6,9,3,3,b);r(15,9,3,3,b)}
 if(t===19)for(let y=0;y<12;y++)for(let a=0;a<24;a++){
  const col=c.getImageData(a,y,1,1).data;if(col[0]===226&&col[1]===86||col[0]===255&&col[1]===221)r(a,y,1,1,hair[6+Math.floor(a*7/24)][0])
 }
 r(6,15,2,1,d);r(16,15,2,1,d)
 for(const left of [8,14]){
  if(f===1){r(left-1,13,4,1,x);r(left,12,2,1,x)}
  else if(f===2){r(left-1,13,4,1,x);r(left+1,14,1,1,x);r(left,15,3,1,d)}
  else {r(left,12,k===1?1:2,3,x);if(f===3){r(left-1,15,3,3,'#5bd1ff');r(left,15,1,3,w)}}
 }
 if(f===0){r(11,16,2,1,x)}
 if(f===1){r(10,16,4,2,x);r(11,17,2,1,'#fb7160')}
 if(f===2)r(10,17,4,1,x)
 if(f===3)r(11,16,2,2,x)
 if(f>=4){
  r(7,12,10,3,p)
  for(const a of [8,14]){
   if(f===4){r(a-1,13,4,1,x);r(a,14,2,1,d)}
   if(f===5){r(a,12,2,3,x);r(a+(a===8?-1:1),11,2,1,x)}
   if(f===6){r(a-1,12,4,2,'#f43c56');r(a,14,2,1,'#f43c56')}
   if(f===7){r(a,12,2,2,x);r(a-1,11,4,1,x)}
   if(f===8){r(a,13,2,2,x);r(a,11,1,1,x)}
   if(f===9){r(a,12,2,3,x);r(a,12,1,1,w);r(a,15,2,2,'#fd907c')}
   if(f===10){r(a,11,2,4,w);r(a,13,2,1,x)}
   if(f===11){r(a,12,2,3,x);r(a-1,13,4,1,x);r(a,13,1,1,p)}
  }
  r(10,16,4,1,x);if(f===8||f===11)r(11,16,2,2,x);if(f===6||f===9)r(11,17,2,1,'#ef6e79')
 }
 if(k===1||k===2){
  for(const left of [5,13]){r(left,11,6,1,x);r(left,12,1,3,x);r(left+5,12,1,3,x);r(left+1,15,4,1,x);if(k===2){r(left,11,6,4,x);r(left+1,12,1,2,w);r(left+2,12,1,1,w)}}
  r(11,12,2,1,x)
 }
 if(k===3){r(3,10,2,6,x);r(19,10,2,6,x);box(1,10,5,7,u);box(18,10,5,7,u);r(20,17,1,2,x);r(15,18,6,1,x)}
 if(k===4){r(16,6,5,5,'#ef5d66');r(15,7,7,3,'#ff7783');r(17,7,3,3,'#ffdd41')}
 if(k===5){box(4,3,16,6,g);r(6,2,12,4,g);r(6,1,12,1,x);r(8,7,14,2,x);r(8,7,13,1,u);r(12,3,2,3,w);r(11,4,4,1,w)}
 if(k===6){box(4,14,16,5,'#e3fcff');r(7,15,10,1,w)}
 if(k===7){box(4,5,16,4,'#f14646');r(10,6,4,2,w);r(1,7,3,2,'#f14646')}
 if(k===8){r(12,0,1,5,'#007746');r(7,0,5,2,'#27bb65');r(13,1,4,2,'#65cf39')}
 if(k===9||k===10)for(let a of [3,16]){box(a,k===9?2:0,5,k===9?5:8,k===9?b:w);r(a+2,3,1,3,'#f69bb5')}
 if(k===11){box(5,4,14,4,'#ffdb26');for(let a of [5,11,17])r(a,1,2,4,'#ffb418');r(11,5,2,2,'red')}
 if(k===12){box(4,3,16,5,'#fcdf42');box(2,6,20,3,'#fcbe18');r(11,3,2,3,w)}
 if(k===13){r(2,11,20,3,x);for(let a=4;a<20;a+=3)r(a,12,1,1,w)}
 if(k===14){r(9,16,6,2,x);r(8,17,2,1,x);r(14,17,2,1,x)}
 if(k===15){box(13,7,8,4,'#ffd138');r(16,6,2,6,'#ffc027')}
 if(k===16){box(17,17,7,8,w);r(18,18,5,2,'#753c37');r(19,14,1,2,w)}
 if(k===17){box(0,15,7,10,'#fae590');r(1,17,5,1,x);r(1,19,4,1,x);r(1,21,3,1,x)}
 if(k===18){box(17,14,7,11,'#4683ad');r(18,15,5,7,'#acfbff');r(20,23,1,1,w)}
 if(k===19){box(3,5,18,4,'#dc4038');box(6,0,12,6,'#ef5647');r(11,2,2,3,w);r(9,3,6,1,w)}
 if(cache.size>240)cache.clear()
 cache.set(key,el);return el
}
// 도트 사무실. 창가에는 내 사원증과 동료들의 얼굴을 그대로 사용한다.
// 창밖은 시간(아침·낮·노을·밤), 하늘(맑음·구름·흐림), 계절(겨울 지붕 눈)에 따라 바뀐다. 내리는 눈·비는 office-weather.js가 창유리 위에만 그린다.
const views={
 morning:{top:'#ffd7b5',low:'#f6e6d6',bld:['#9aa8c8','#8a99bd'],lit:'#fff2c9',dim:'#d7dfef',glint:'#fff3e3'},
 day:{top:'#95d5ef',low:'#c0e8eb',bld:['#75a4c8','#86b3d1'],lit:'#fff0cb',dim:'#b9ddec',glint:'#def6f8'},
 sunset:{top:'#f39a7c',low:'#ffc98e',bld:['#7c6e9e','#8d7cab'],lit:'#ffe08a',dim:'#c99db2',glint:'#ffe1c4'},
 night:{top:'#1f2753',low:'#34406f',bld:['#252d52','#2d3660'],lit:'#ffd76a',dim:'#3e4a78',glint:'#5c6aa0'}
}
const greys={cloudy:['#b7c9d6','#d2dde3'],overcast:['#8794a5','#a9b3bf']}
function office(staff,scene={},mine=null){
 const {el,c,r}=canvas(192,95),ink='#342937',cream='#fff0cb',blue='#648ab5'
 const v={...views[scene.tod]||views.day},night=scene.tod==='night',winter=scene.season==='winter'
 if(!night&&greys[scene.sky]){[v.top,v.low]=greys[scene.sky];v.glint=v.low}
 if(night&&scene.sky==='overcast'){v.top='#2b2f45';v.low='#3a3f58'}
 const block=(x,y,w,h,col)=>{r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,col)}
 r(0,0,192,95,night?'#e7bf88':'#f6cf93');r(0,0,192,4,'#c88655');r(0,5,192,2,'#fbe4bc')
 for(let n=0;n<3;n++){
  const a=n*53+17
  block(a,8,50,38,'#fff4d6');r(a+2,10,46,34,v.top);r(a+2,24,46,20,v.low)
  if(night)for(let t=0;t<5;t++)r(a+5+(t*13+n*7)%40,12+(t*5+n*3)%9,1,1,'#fff6c8')
  for(let i=0;i<4;i++){
   let y=24+((i*3+n*8)%10),xx=a+3+i*11
   r(xx,y,10,44-y,v.bld[i%2])
   if(winter)r(xx,y,10,1,'#ffffff'),r(xx+1,y+1,8,1,'#eaf4ff')
   for(let fy=y+2;fy<43;fy+=4){r(xx+2,fy,2,2,night&&(fy+i+n)%3?v.dim:v.lit);r(xx+6,fy,2,2,night&&(fy+i)%2?v.lit:v.dim)}
  }
  if(!night)for(let t=0;t<6;t++)r(a+9+t,22-t*2,2,2,v.glint)
  r(a+24,9,2,36,cream);r(a+1,22,48,1,cream);block(a-1,44,52,3,'#ffefcd')
  for(let t=0;t<3;t++)r(a+1,9+t*2,48,1,'#fff0cd')
 }
 r(0,49,192,46,'#d59668');r(0,48,192,2,ink)
 for(let i=0;i<7;i++){r(0,52+i*7,192,1,'#b37956');for(let j=0;j<5;j++)r(43*j+20*(i%2),53+i*7,1,6,'#b37956')}
 // ceiling light and wall clock
 for(let a of [44,141]){r(a,0,1,8,ink);block(a-12,6,25,5,'#fffbdf');r(a-10,10,21,1,'#ffbc57')}
 block(177,13,13,13,cream);r(183,15,1,5,ink);r(183,19,4,1,ink)
 function plant(a,b){
  r(a+5,b-10,2,12,'#306456')
  for(let i=0;i<4;i++){let x=a+(i%2?6:0),y=b-14+i*3;r(x,y,6,4,ink);r(x+1,y+1,4,3,'#51a66d');r(x+2,y+1,2,1,'#ace175')}
  block(a+2,b,8,8,'#e76d48');block(a+1,b,10,3,'#fdb56d')
 }
 plant(2,47);plant(177,79)
 for(let [a,b,i] of [[22,54,1],[118,54,2],[71,72,0],[5,79,3],[133,79,4]]){
  OfficeDesk.seat(c,a,b,person(staff[i]),i?null:mine)
 }
 return el.toDataURL()
}
// 사내 마스코트. 책상, 낮잠 중인 김냥 대리, 깨어난 표정을 픽셀로 그린다.
const cats=[],catEls=[]
function cat(awake){
 const n=Number(awake)
 if(cats[n])return cats[n]
 const {el,r}=canvas(94,48);catEls[n]=el
 const ink='#382536',milk='#fff7df',hi='#ffcf72',orange='#fa9b3b',rust='#d96031',blue='#8f93ae'
 const box=(x,y,w,h,c)=>{r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,c)}
 const round=(x,y,w,h,c)=>{
  r(x+2,y,w-4,h,ink);r(x,y+2,w,h-4,ink);r(x+1,y+1,w-2,h-2,ink)
  r(x+2,y+1,w-4,h-2,c);r(x+1,y+2,w-2,h-4,c)
 }
 // 커피, 모니터, 키보드
 r(4,43,86,2,'#efd5b1');r(12,45,68,1,'#f8e1c5')
 box(33,29,30,8,blue);box(27,34,43,4,milk)
 round(20,5,54,28,'#dfc1a1');r(22,6,48,24,'#fff3d4')
 round(23,8,41,21,'#416081');r(25,10,37,16,'#273756')
 for(let i=0;i<3;i++)r(67,10+i*2,4,1,ink)
 box(67,22,4,3,'#56ecbc')
 r(27,12,1,3,'#8fe0dc');r(28,13,1,1,'#8fe0dc');r(30,14,4,1,'#8fe0dc')
 r(47,11,4,1,'#ff8087');r(52,11,3,1,'#ff8087');r(46,12,10,3,'#ff8087');r(48,15,6,2,'#ff8087');r(50,17,2,1,'#ff8087')
 box(19,37,54,7,blue);r(20,38,52,3,milk)
 for(let i=0;i<12;i++)r(22+i*4,39,3,1,blue)
 box(4,32,12,10,'#ed7972');box(1,33,5,6,milk);r(6,33,8,2,ink);r(9,37,3,3,milk)
 r(7,26,1,4,'#ac94a4');r(8,24,1,2,'#ac94a4');r(11,28,1,3,'#ac94a4')
 // 푹신한 몸과 줄무늬 꼬리
 round(39,23,35,16,orange);r(45,22,22,3,ink);r(45,23,22,3,hi)
 for(let i=0;i<3;i++)r(51+i*5,23,2,5-i,rust)
 round(65,33,17,7,orange);round(78,28,8,10,orange);round(81,25,7,7,milk)
 r(66,34,15,4,orange);r(79,30,5,7,orange);r(75,34,2,5,rust);r(79,32,6,2,rust)
 round(50,35,14,5,milk)
 const y=awake?18:22
 for(const x of [24,42]){
  r(x,y-5,2,10,ink);r(x,y-4,4,8,ink);r(x-1,y,8,7,ink)
  r(x+1,y-3,2,7,orange);r(x,y,4,5,'#ffaf8f')
 }
 round(21,y,30,17,orange);r(24,y+1,24,4,hi)
 for(let i=0;i<3;i++)r(31+i*4,y+1,2,3+i%2,rust)
 r(23,y+10,26,4,milk);r(25,y+14,22,2,milk);r(34,y+8,5,4,milk)
 for(const x of [27,41]){
  if(awake){r(x+1,y+5,3,5,ink);r(x+1,y+5,1,1,milk)}
  else{r(x,y+8,5,1,ink);r(x+1,y+9,3,1,ink)}
  r(x-1,y+10,4,1,'#ffa391')
 }
 r(35,y+10,3,1,ink);r(36,y+11,1,2,ink);r(34,y+13,2,1,ink);r(37,y+13,2,1,ink)
 for(let i=0;i<2;i++){r(19,y+10+i*2,6,1,ink);r(47,y+10+i*2,6,1,ink)}
 round(24,36,10,5,milk);round(39,36,10,5,milk)
 if(!awake){
  for(const [x,b] of [[9,14],[14,6]]){r(x,b,5,1,ink);r(x,b+4,5,1,ink);for(let j=1;j<4;j++)r(x+4-j,b+j,1,1,ink)}
 }else{r(12,11,2,5,rust);r(12,17,2,2,rust)}
 return cats[n]=el.toDataURL()
}
// 대나무숲 제목 옆에 붙는 작은 김냥 대리 얼굴(위 그림에서 머리만 잘라 쓴다).
const heads=[]
function catFace(awake){
 const n=Number(awake);if(heads[n])return heads[n]
 cat(awake);const y=awake?18:22,{el,c}=canvas(34,24)
 c.drawImage(catEls[n],19,y-6,34,24,0,0,34,24)
 return heads[n]=el.toDataURL()
}
// 사원증에 인쇄된 한강 풍경. 한 번 그린 뒤 두 스킨을 오가도 재사용한다.
let passArt
function passSkyline(){
 if(passArt)return passArt
 const {el,r}=canvas(180,39)
 const stripe=(y,h,c)=>r(0,y,180,h,c)
 stripe(0,39,'#93deff');stripe(15,9,'#b5eaff');stripe(24,10,'#ffe3c5')
 for(const [x,y] of [[-4,15],[34,22],[110,12],[160,18],[84,19]]){
  r(x,y,22,2,'#fff9e9');r(x+5,y-2,11,3,'#fff9e9');r(x+7,y-4,6,3,'#fff9e9')
 }
 for(const [x,y] of [[50,15],[55,13],[126,21]]){
  r(x,y,1,1,'#465287');r(x+1,y+1,1,1,'#465287');r(x+2,y,1,1,'#465287')
 }
 for(let x=0;x<180;x+=2){
  const y=Math.round(27+2*Math.sin(x*.11)+Math.sin(x*.27))
  r(x,y,2,8,'#94a7d5')
 }
 r(23,13,1,14,'#533754');r(23,12,1,2,'#ed5242');r(21,18,5,3,'#424668');r(22,19,3,1,'#fffccd')
 for(let x=0;x<54;x++){const h=Math.max(1,10-Math.floor(Math.abs(24-x)/2));r(x,34-h,1,h,'#489785');r(x,34-h,1,2,'#93ce70')}
 for(let x=0;x<180;x+=6){
  if(x>14&&x<37)continue
  const h=3+(x*17%7)+(x>139?3:0)
  r(x,34-h,5,h,'#5273a2');r(x,34-h,3,h,'#7e9dd1')
  for(let j=1;j<h;j+=3){r(x+1,34-h+j,1,1,'#fff1b1');r(x+3,34-h+j,1,1,'#d1ffff')}
 }
 stripe(34,5,'#63b8e2')
 for(let i=0;i<19;i++)r(i*17%178,35+i%4,3,1,'#d1f4ff')
 r(46,34,110,2,'#365776')
 for(let x=50;x<=150;x+=12)r(x,36,2,3,'#365776')
 r(67,30,55,4,'#24466c');r(68,30,53,3,'#fff4cf');r(68,33,53,1,'#228478')
 for(let x=69;x<121;x+=3)r(x,31,2,1,'#426998')
 return passArt=el.toDataURL()
}
return {passSkyline,body:person,face:a=>person(a).toDataURL(),office,cat,catFace}
})()
