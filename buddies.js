// 리라가 가져온 학교 짝꿍 스프라이트 사본
const ink='#38293f',ctx=(cv,w,h)=>{cv.width=w;cv.height=h;const c=cv.getContext('2d');return(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}}
function babyArt(cv,p,mood=-1){
 const n=p.kind,r=ctx(cv,36,36)
 const [fur,shade,light]=[['#ffa64a','#dc7038','#ffcd69'],['#fff9f1','#edb6c1','#fff'],['#65d9a6','#2aab89','#a4f6a5'],['#ffdc4f','#f8a539','#fff591']][n]
 const cream='#fff8df',pink='#ff8394',rose='#ee3e61',aqua='#46c3d7'
 const tile=(x,y,lines,colors={})=>{
  const map={X:ink,f:fur,s:shade,h:light,w:cream,p:pink,r:rose,y:'#ffd44f',g:'#75d652',b:'#65baf4',...colors}
  lines.forEach((s,j)=>[...s].forEach((c,i)=>{if(map[c])r(x+i,y+j,1,1,map[c])}))
 }
 const oval=(x,y,w,h,c)=>{
  for(let j=0;j<h;j++){let pad=Math.round(w/2*(1-Math.sqrt(1-((j+.5)/h*2-1)**2)));r(x+pad,y+j,w-pad*2,1,c)}
 }
 const blob=(x,y,w,h,c)=>{oval(x,y,w,h,ink);oval(x+1,y+1,w-2,h-2,c)}
 if(n===0||n===2){
  tile(25,21,['.....XXX.','....XhhfX','....XffwX','....XffsX','...XhfsX.','XXXfffX..','XhfssX...','XsXXX....','XX.......'])
 }
 blob(9,19,18,15,shade);oval(10,20,16,12,fur);oval(13,24,10,8,cream)
 for(let x of [9,20])blob(x,30,7,5,n===3?'#ff903f':cream)
 if(n===0){
  const ear=['.XXX.....','.XhhXX...','.XhffXX..','XhffpffX.','XhfpppfX.','XhfpppffX','XhfppfffX','XfffffffX','XfffffffX']
  tile(6,5,ear);tile(21,5,ear.map(t=>[...t].reverse().join('')))
 }else if(n===1){
  for(const x of [9,20]){blob(x,1,7,16,fur);oval(x+2,4,3,10,pink)}
 }else if(n===2){
  tile(4,7,['.XX....','XyyX...','XwyX..X','XwyXXXg','Xyyyygg','.XXyggg'])
  tile(25,7,['....XX.','...XyyX','X..XywX','gXXXywX','ggyyyyX','gggyXX.'])
  tile(13,2,['......XXX','......XgX','XXX..XggX','XhgXXggX.','.XggXgX..','..XXgX...','....XX...','....XX...'])
 }else tile(14,4,['...XX.X.','..XhhXfX','.XhhfffX','XfffffX.','Xfffffff'])
 blob(5,9,26,17,shade);oval(6,10,24,14,fur);oval(11,10,13,2,light)
 if(n===0){r(7,11,3,4,fur);r(26,11,3,4,fur);for(let x of [14,17,20])r(x,10,2,x===17?4:3,shade);oval(10,18,16,6,cream)}
 if(n===2){oval(9,18,18,6,'#c7faad');r(8,15,2,2,light);r(25,14,2,2,light)}
 for(const x of [11,22]){
  if(mood===2){r(x,18,3,1,ink);r(x+1,19,2,1,ink)}
  else if(mood===1){r(x,17,3,1,ink);r(x,18,1,1,ink);r(x+2,18,1,1,ink);r(x+1,16,1,1,ink)}
  else {r(x,16,3,4,ink);r(x,16,1,1,'#fff')}
  r(x+(x===11?-2:1),20,4,2,pink)
 }
 if(n===3)tile(14,18,['..XXXX..','.XyyyyX.','XyyyyyyX','.XssssX.','..XXXX..'])
 else if(mood===0)tile(15,19,['X....X','.XXXX.','.XppX.','..XX..'])
 else tile(15,19,['..XX..','X.XX.X','.X..X.'])

 for(let x of [8,23])blob(x,26,5,5,light)
 if(p.look===1)tile(20,7,['XX.....XX','XrXX.XXrX','XrprXrprX','XrrrXrrrX','XrXX.XXrX','XX.....XX'])
 if(p.look===2){for(let x of [9,20]){r(x,14,7,1,ink);r(x,20,7,1,ink);r(x-1,15,1,5,ink);r(x+7,15,1,5,ink);r(x+1,15,1,1,'#fff')}r(16,16,4,1,ink)}
 if(p.look===3)tile(20,4,['......XXX','XXX..XggX','XggXXggX.','.XggXgX..','..XXgX...','....X....','...XyX...','....X....'])
 if(p.look===4)tile(11,3,['......XX......','X....XyyX....X','XX..XyyyyX..XX','XyXXyyyyyyXXyX','XyyyrwyywryyyX','.XyyyyyyyyyyX.','.XssssssssssX.','..XXXXXXXXXX..'],{s:'#f69c29'})
}
