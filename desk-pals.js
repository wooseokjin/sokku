// 햄찌·웰시코기·고양이 그림. 원본은 skins/desk-pals/pals.js(리라, v1.16). 고칠 때는 두 파일을 같이 바꾼다.
// DeskPals.draw(종 0..2, 분기 0..5, 성장 일수, 표정) → 투명 canvas
const DeskPals=(()=>{
const K='#352338',W='#fff7df',L='#fffdf5',P='#ff9892',R='#ec4755',D='#a13a46',Y='#ffc342',H='#ffef93',B='#4260a1',A='#73ccef',T='#38a58a',G='#9ed463',V='#9971bc',N='#414063',S='#9991ad',M='#d9dcf1'
const coats=[
 [['#f7ae55','#b65b34','#ffda87'],['#bf764a','#7b3d30','#eeab67'],['#aca8be','#656182','#dddbeb'],['#ffd486','#c5834b','#fff1b3'],['#f69463','#c05443','#ffc899'],['#efe7d2','#a89289','#fffef1']],
 [['#f59a39','#b6512b','#ffca6a'],['#e9843d','#99412e','#ffc06c'],['#55414c','#382939','#896451'],['#f6aa4a','#c8692f','#ffdb8f'],['#d98b55','#9d4f36','#f4bc83'],['#ea9240','#ab4f2a','#ffe392']],
 [['#b6b8c8','#746782','#e6e9ed'],['#edb37e','#b96147','#ffdeb0'],['#48415b','#28253c','#746480'],['#f2e6d7','#c38565','#fffbed'],['#8a92a7','#50516b','#bfcad4'],['#fa9b3b','#d96031','#ffcf72']]
]
function draw(sp,branch,day,pose='idle'){
 const small=pose==='desk',n=small?14:36,c=document.createElement('canvas');c.width=c.height=n
 const ctx=c.getContext('2d'),grid=Array.from({length:n},()=>Array(n))
 const r=(x,y,w,h,C)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>=0&&i<n&&grid[j])grid[j][i]=C}
 const p=(x,y,C)=>r(x,y,1,1,C)
 const line=(x,y,u,v,C,size=1)=>{const m=Math.max(Math.abs(u-x),Math.abs(v-y),1);for(let i=0;i<=m;i++)r(Math.round(x+(u-x)*i/m),Math.round(y+(v-y)*i/m),size,size,C)}
 const box=(x,y,w,h,C)=>{r(x,y,w,h,K);r(x+1,y+1,w-2,h-2,C)}
 const o=(x,y,w,h,C)=>{for(let j=-h;j<=h;j++){let q=Math.round(w*Math.sqrt(1-(j/(h+.32))**2));r(x-q,y+j,2*q+1,1,C)}}
 function stamp(x,y,rows,colors={},flip=false){
  const palette={k:K,w:W,l:L,p:P,r:R,d:D,y:Y,h:H,b:B,a:A,t:T,g:G,v:V,n:N,s:S,m:M,...colors}
  rows.forEach((row,j)=>[...row].forEach((s,i)=>{if(palette[s])p(x+(flip?-i:i),y+j,palette[s])}))
 }
 function finish(){
  grid.forEach((row,y)=>{for(let x=0;x<n;x++){
   const col=row[x]||((grid[y-1]?.[x]||grid[y+1]?.[x]||row[x-1]||row[x+1])&&K)
   if(col){ctx.fillStyle=col;ctx.fillRect(x,y,1,1)}
  }});return c
 }
 const hamster=sp===0,dog=sp===1,cat=sp===2,young=day<7,baby=day<3,gear=day>=14,full=day>=30,k=young?-1:branch+6*sp
 const [f,d,h]=coats[sp][young?0:branch],joy=pose==='joy',blink=pose==='blink',accent=[T,R,V,B,G,N,B,R,N,T,V,Y,A,N,R,B,G,R][k]||P
 if(small){
  const pal={f,d,e:h,c:accent}
  if(baby){stamp(2,5,['ff......ff','fpffffffpf','.fffeefff.','ffkffffkff','fpwwkkwwpf','.wwwwwwww.','..pp..pp..'],pal);if(!hamster){p(2,4,f);p(11,4,f)}if(dog)r(6,6,2,2,W);if(cat)r(5,6,1,2,d);return finish()}
  stamp(1,2,hamster?['.ff......ff.','fppfeeeefppf','.ffeeeeefff.','.ffffeeffff.','ffkffffffkff','wwkwwkkwwkww','wppwwwwwwppw','wwwwwppwwwww','.ffwwwwwwff.','..fppwwppf..','..pp....pp..']:dog?['ff........ff','fpf......fpf','fpfffeefffpf','fpfffwwfffpf','.ffffwwffff.','.fkffwwffkf.','ffkwwkkwwkff','wppwwkkwwppw','.wwwwppwwww.','..fccyyccf..','..ww....ww..']:['f..........f','ff........ff','fpffeeeeffpf','fppfdfdfippf'.replace('i','f'),'ffffdfdfffff','ffkffffffkff','ffkwfppfwkff','wppwwkkwwppw','.wwwwwwwwww.','..fccyyccf..','..ww....ww..'],pal)
  if(k===0){r(1,8,3,3,W);r(10,8,3,3,W);p(1,9,P);p(12,9,P)}
  if(k===1||k===7)r(2,4,10,1,R)
  if(k===2){r(3,8,2,1,V);r(9,8,2,1,V)}
  if([3,5,15,11].includes(k))for(let x of [2,8]){r(x,6,4,3,k===3?Y:K);r(x+1,7,2,1,k===11?N:A)}
  if(k===8||k===4){r(3,2,8,2,accent);r(2,4,10,1,K);p(6,2,Y)}
  if(k===10)r(2,9,10,3,V)
  if(k===14)r(3,10,8,1,R)
  if(gear){
   if(k===0)stamp(4,9,['.wwww.','wrrrrw','..ww..'])
   if(k===1)stamp(1,10,['ns......sn','nnssssssnn','ns......sn'])
   if(k===2)for(let x of [1,10])stamp(x,10,['ddd','wvw','www'])
   if(k===3)stamp(7,9,['nnnnnn','ngnngr','nnrrnn','nbbbbn'])
   if(k===4)stamp(9,8,['.tg.','gtgg','ggtg','tgtt'])
   if(k===5||k===6)stamp(5,10,['bbbb','wrrw','wwww'])
   if(k===7||k===17)stamp(6,10,['rr','rr','.r'])
   if(k===8)stamp(10,8,['..k','nnn','ngn','nnn'])
   if(k===9){r(3,9,8,1,T);r(2,9,1,4,T)}
   if(k===10){r(3,2,8,2,V);r(2,4,10,1,M)}
   if(k===11)r(4,10,6,1,Y)
   if(k===12||k===13)stamp(1,10,k===12?['mmmmmmmmmmma','nkkkkkkkkkkn','mmwwwwwwwwmm']:['nmnnmnnmnnmn','nnmnnmnnmnnn','nnnnnaannnnn'])
   if(k===14)stamp(8,10,['yyyyy','nyyyn','nnnnn'])
   if(k===15)r(4,10,6,2,N)
   if(k===16)stamp(4,9,['wwwwww','wssssw','wwwrrw','wwwwww'])
  }
  if(full){
   if(k===11)stamp(4,0,['y.y.y','yyyyy','hhhhh'])
   else if(k===5||k===8)stamp(3,1,['.nnynn.','nnnnnnn','bbbbbbb'])
   else if(k===1||k===7||k===14)stamp(10,1,['r.r','rr.','.rr'])
   else if(k===2||k===10||k===12)stamp(9,0,['bbb','.b.','bbb'])
   else if(k===6||k===15||k===17)stamp(1,8,['.ww','ww.'])
   else stamp(0,1,['.y.','yhy','.y.'])
  }
  return finish()
 }
 const X=17,cy=baby?24:young?20:cat&&k<14?15:dog?16:15,w=baby?8:young?10:11,ht=baby?6:young?8:9
 const both=fn=>{fn(-1);fn(1)}
 if(dog&&pose==='wag'&&!young){
  // 내 자리 쪽으로 돌아앉아 꼬리 흔들기
  both(s=>{
   const x=X+s*8
   for(let j=0;j<10;j++)r(s<0?x-3:x+3-j,3+j,j+1,1,f)
   o(x,31,3,2,K);o(x,31,2,1,W)
  })
  o(X,13,11,7,f);o(X,12,9,5,h);r(9,17,17,3,accent)
  both(s=>{o(X+s*5,24,8,7,d);o(X+s*5,23,8,7,f);o(X+s*5,26,6,5,W);r(X+s*9-1,23,3,1,P)})
  o(18,20,4,3,K);o(18,20,3,2,f);r(18,18,3,2,W)
  if(k===11)stamp(12,2,['y....y....y','yy..yyy..yy','yyyyyyyyyyy','.hhyrryyhh.'])
  if(k===7)stamp(12,15,['rr...rr','.rrrrr.','..rrr..','..r.rr.','.rr..rr'])
  if(k===10){o(17,12,10,6,V);r(11,11,13,2,M)}
  for(let s of [-1,1]){r(17+s*15,17,1,4,Y);r(17+s*14,15,1,2,Y)}
  return finish()
 }
 function star(x,y){r(x-2,y,5,1,Y);r(x,y-2,1,5,Y);p(x,y,H)}
 function paw(x,y,big=2){o(x,y,big,2,K);o(x,y,big-1,1,hamster?P:W);p(x,y-1,L)}
 function coin(x,y){o(x,y,3,3,'#ae592d');o(x,y-1,3,2,Y);r(x,y-2,1,3,H)}
 function paper(x,y){box(x,y,10,10,W);r(x+2,y+2,6,1,S);r(x+3,y+4,4,1,S);r(x+5,y+6,3,2,R)}
 function tie(x,y){stamp(x,y,['ww.rr.ww','.wrrrrw.','...dd...','..rrrr..','..rrpr..','..rrrr..','...rr...'])}
 function cap(color){
  o(17,6,10,4,K);o(17,6,9,3,color);box(6,7,21,3,N);r(8,8,14,1,color);r(16,4,3,3,Y);p(17,5,H)
 }
 function mug(x,y,col){
  box(x,y,8,9,col);r(x+1,y+1,6,2,'#774536');r(x+2,y+4,4,2,W);r(x+2,y,4,1,W)
  if(full){r(x+2,y-4,1,3,M);r(x+4,y-3,1,2,L)}
 }
 // 자세와 뒷소품
 if(k===11){box(3,6,30,24,'#713543');box(5,3,26,23,'#a84b43');r(7,4,22,2,Y);for(let x of [3,29]){box(x,22,5,10,'#894338');r(x,22,5,2,Y)}}
 if(k===4&&gear){line(29,5,33,29,'#74452a',2);o(28,20,6,9,T);o(29,20,4,7,G);stamp(27,10,['gg.gg','.ttt.','..g..']);for(let x of [30,32])r(x,18+x%3,1,3,W)}
 if(cat&&!baby){
  for(let j=0;j<12;j++){const x=25+Math.round(6*Math.sin(j/6)),y=30-j;o(x,y,2,2,j>8?W:j%4===0?d:f)}
 }
 if(!baby){
  o(17,26,young?8:10,6,d);o(17,25,young?8:10,6,f)
  o(17,26,young?6:7,6,W)
  both(s=>{const x=X+s*(young?5:7);o(x,31,3,2,K);o(x,31,2,1,hamster?P:W);p(x,32,hamster?R:P)})
  if(k===1){both(s=>{o(17+s*10,25,4,4,d);o(17+s*10,24,4,4,f);r(17+s*10-1,22,3,1,h)})}
  if(k===5||k===6||k===8||k===15||k===17){for(let s of [-1,1]){const x=X+s*6;o(x,26,4,4,accent);r(x-2,26,5,5,accent)}}
 }
 // 둥근 귀와 뾰족한 귀. 큰 귀 코기는 귓바퀴를 한 겹 더 그린다.
 both(s=>{
  const x=X+s*(w-2)
  if(hamster){
   o(x,cy-ht+1,baby?3:4,baby?3:4,K);o(x,cy-ht+1,baby?2:3,baby?2:3,h)
   o(x,cy-ht+1,2,2,P);p(x,cy-ht,D)
  }else{
   const height=baby?9:dog?13:10
   for(let j=0;j<height;j++){
    const a=X+s*(w+(dog&&!baby?2:0)),y=cy-ht-(baby?3:dog?6:4)+j,span=Math.min(j+1,8)
    const ex=s>0?a-span+1:a
    r(ex,y,span,1,f)
    if(j>=3&&j<height-1)r(ex+1,y,span-2,1,j===height-2?d:P)
   }
  }
 })
 // 머리, 볼 주머니, 주둥이
 o(X,cy,w,ht+1,d);o(X,cy-1,w,ht,f);r(14,cy-ht,7,1,h);r(11,cy-ht+1,4,1,h)
 const cheek=hamster?(k===0?7:5):3
 both(s=>{
  const x=X+s*(w-2)
  o(x,cy+3,cheek,hamster?5:4,d);o(x,cy+2,cheek,hamster?5:4,f)
  o(x,cy+4,cheek,hamster?5:3,W)
  if(hamster&&k===0){r(x-2,cy,4,1,h);r(x-3,cy+5,2,1,'#efc89d')}
 })
 o(X,cy+5,w-2,4,'#edc4a0');o(X,cy+4,w-2,4,W)
 if(hamster||dog){for(let j=0;j<ht;j++){const a=j===0?0:j<ht-4?(hamster?1:2):j<ht-2?2:3;r(X-a,cy-ht+2+j,a*2+1,1,W)}}
 if(cat){for(let j of [-4,0,4])r(X+j-1,cy-ht+1,2,j?3:5,d);both(s=>{for(let j=0;j<2;j++)line(X+s*8,cy+3+j*2,X+s*(w+2),cy+2+j*4,K)})}
 if(k===14){r(7,cy,21,3,N);o(17,cy+4,4,3,W)}
 const eyes=baby?4:5
 both(s=>{
  const x=X+s*eyes
  r(x+(s>0?1:-4),cy+3,4,hamster?2:1,P)
  if(k===2){o(x,cy+1,3,3,V);o(x,cy,3,2,L);r(x-2,cy-2,5,1,D)}
  if(blink||joy||(k===10||k===12)&&!joy){r(x-2,cy,5,1,K);if(joy)r(x-1,cy-1,3,1,K);else r(x-1,cy+1,3,1,K)}
  else if(k===7||k===15){r(x-2,cy-1,5,1,K);r(x-1,cy,3,2,K);p(x-1,cy,W)}
  else {r(x-1,cy-2,3,5,K);p(x-1,cy-2,L);p(x+1,cy+1,'#935354')}
  if(k===1||k===8)line(x-2,cy-4-s,x+2,cy-4+s,K)
 })
 r(16,cy+1,3,dog?2:1,dog?K:'#8f4845');p(17,cy+2,K)
 if(joy||dog&&k!==8||k===0){r(15,cy+3,5,3,K);r(16,cy+5,3,2,P);r(16,cy+5,3,1,R)}
 else stamp(14,cy+3,['k..k..k','.kk.kk.'])
 if(hamster&&k===0)r(16,cy+3,2,1,L)
 if(k===3||k===5||k===11||k===15){
  const frame=k===3?'#ac6625':K
  both(s=>{const x=17+s*5
   if(k===11){r(x-4,cy-2,9,5,K);r(x-3,cy+3,7,1,K);line(x-2,cy+1,x,cy-1,A)}
   else{r(x-4,cy-3,9,1,frame);r(x-4,cy+3,9,1,frame);for(let t of [-4,4])r(x+t,cy-2,1,5,frame);p(x-3,cy-2,L);if(k===3)r(x-3,cy-3,5,1,Y)}
  });r(16,cy-2,3,1,frame)
 }
 if(baby){paw(12,31);paw(22,31)}
 else if(young){paw(14,26);paw(20,26)}
 else{
  paw(11,26);paw(23,26)
  if(k===1||k===7){r(7,8,21,3,R);r(8,8,18,1,P);r(16,8,3,3,W);p(17,9,R);if(k===7)stamp(24,4,['..rr..rr','...rr.rr','...rrrr','..ddrr','..rr..rr','...rr..rr'])}
  if(k===4)stamp(8,22,['ggggggggggggggggggg','.ttttttttttttttttt','.......ggggg','....ggggttgggg','...gggg....gggg'])
  if(k===8)cap(B)
  if(k===10){o(17,29,12,4,V);o(17,28,12,3,'#c7a2e8');for(let i=8;i<30;i+=5)r(i,28,2,2,W);r(9,25,17,1,W)}
  if(k===12){box(5,25,25,9,M);r(7,26,21,2,S);box(9,29,17,4,W);r(25,26,2,1,T);paw(11,24);paw(23,24)}
  if(k===13){box(2,25,31,8,N);for(let j=0;j<3;j++)for(let i=4;i<32;i+=3)r(i,26+2*j,2,1,j===0?S:M);r(12,30,11,1,A);paw(12,26);paw(22,26)}
  if(k===14||k===17)r(10,23,15,2,R)
  if(k===15){r(10,25,15,6,N);line(10,26,23,29,B,2);line(24,26,12,29,B,2);paw(11,29);paw(24,29)}
  if(k===16){r(11,23,13,2,T);r(22,24,7,2,T)}
 }
 if(gear){
  switch(k){
   case 0:
    // 한쪽 볼에 연필, 반대쪽 볼에 사원증. 앞발에는 테이프.
    line(2,9,6,15,K,3);line(2,9,6,15,Y,2);r(1,8,3,2,R)
    box(27,10,7,7,B);r(28,11,5,4,W);r(29,12,2,2,A);r(29,15,3,1,R)
    o(17,27,5,4,K);o(17,27,4,3,'#61c9b6');o(17,27,2,1,K);r(18,30,5,2,'#a5f1cf');paw(12,28);paw(22,28);break
   case 1:
    box(3,26,29,4,S)
    for(let x of [2,5,27,30]){box(x,23,4,10,N);r(x+1,24,2,2,A)}
    paw(11,27);paw(23,27);break
   case 2:mug(4,23,V);mug(23,23,B);paw(12,27);paw(22,27);break
   case 3:
    box(13,22,18,12,N)
    for(let i=0;i<6;i++){const j=[4,2,3,4,5,7][i];r(15+i*2,32-j,1,j,i===1?A:R)}
    line(15,28,18,30,G);line(18,30,27,24,G);r(24,24,4,1,G);r(27,24,1,4,G);paw(12,27);break
   case 4:line(27,16,10,31,K,3);line(27,16,10,31,'#b76f3c',2);paw(14,27);break
   case 5:tie(13,23);box(21,20,11,13,'#ae6941');r(22,21,9,11,W);r(24,20,5,2,N);for(let j=23;j<31;j+=3){r(23,j,2,2,T);r(26,j,4,1,S)}paw(22,28);break
   case 6:line(10,22,16,28,B,2);line(23,22,17,28,B,2);box(13,26,9,8,W);r(14,27,7,2,B);r(15,30,2,2,A);r(18,30,2,1,R);break
   case 7:tie(13,24);r(22,26,4,3,P);break
   case 8:r(29,16,1,10,K);box(22,22,10,12,N);r(24,24,6,3,G);for(const j of [29,31])r(24,j,5,1,S);paw(22,28);break
   case 9:r(9,23,17,2,R);coin(17,26);line(16,20,6,24,K,2);line(6,24,4,29,K,2);o(5,30,3,3,R);o(5,30,1,1,W);break
   case 10:case 12:
    o(17,7,9,4,accent);r(7,8,21,2,W);r(12,6,2,2,H);r(18,4,2,2,W);r(24,6,6,2,accent);o(29,8,2,2,L);break
   case 11:for(let i=-3;i<=3;i++)o(17+i*2,26-Math.abs(i),1,1,Y);coin(17,28);break
   case 13:box(7,4,21,3,N);for(let x of [5,26]){box(x,11,4,8,N);r(x+1,12,2,5,T);r(x,8,2,5,N)}break
   case 14:box(15,25,15,9,N);r(16,27,13,2,Y);r(25,31,3,1,H);paw(15,28);break
   case 15:case 17:tie(13,23);break
   case 16:paper(14,19);r(16,19,3,1,K);paw(22,28);break
  }
 }
 if(full){
  switch(k){
   case 0:stamp(24,2,['.bbbb.','baaaab','bawwab','baaaab','.baab.','..bb..']);star(3,3);break
   case 1:stamp(28,2,['r..r','rr.r','..r.','rr.r','r..r']);star(5,18);break
   case 2:stamp(26,2,['aaaa','..a.','.a..','aaaa']);r(4,9,2,4,A);p(5,8,L);break
   case 3:coin(4,28);coin(7,24);coin(5,6);star(29,5);break
   case 4:case 16:
    stamp(1,22,['.kkkkkkkk.','kwwwwwwwwk','kwwwwwgtwk','kwwwwtggwk','kwwwwtttwk','kwwwwwwwwk','kkkkkkkkkk','....kk....','....kk....','....kk....','....kk....']);line(3,25,7,25,T);p(6,24,T);p(6,26,T);break
   case 5:cap(N);stamp(3,22,['..rr..','.rrrr.','..dd..','..dd..','kkkkkk','rrrrrr']);break
   case 6:r(24,16,4,11,K);r(25,16,2,10,f);line(28,16,24,14,K,3);line(28,16,24,14,W,2);star(3,4);break
   case 7:stamp(1,22,['.wwwww.','wwwwwww','.yyyyy.','.yhyyy.','.yhyyy.','.yhyhy.','.yyyyy.','.wwwww.']);r(6,15,3,2,R);r(25,15,3,2,R);break
   case 8:star(4,19);r(28,15,3,2,R);break
   case 9:stamp(25,25,['...yy....','..yyyy...','.ybyyby..','.yyyyyy..','..yyyy...','..y..y...','..y..y...']);heart(27,2);break
   case 10:case 12:stamp(1,5,['..bbb','....b','...b.','..bbb','.....','bbb..','.b...','bbb..']);break
   case 11:stamp(11,1,['y....y....y','yy..yyy..yy','yyyyyyyyyyy','.hhyrryyhh.','.ddddddddd.']);star(30,9);break
   case 13:stamp(10,29,['tttttttttttttt','kkkktktktkkktk']);star(31,8);break
   case 14:box(3,24,10,9,'#85c5ce');r(4,26,8,4,R);r(6,27,3,2,W);r(9,27,1,2,W);break
   case 15:box(22,22,10,11,W);r(23,23,8,3,R);r(25,27,2,4,K);r(28,27,2,4,K);break
   case 17:heart(25,3);box(3,22,9,10,W);r(4,23,7,2,B);r(5,27,5,3,Y);p(6,28,K);p(8,28,K);break
  }
 }
 function heart(x,y){stamp(x,y,['.rr.rr.','rplrrpr','rrrrrrr','.rrrrr.','..rrr..','...r...'])}
 if(joy)heart(2,2)
 return finish()
}
return {draw}
})()
