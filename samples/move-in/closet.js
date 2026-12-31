const sets=[
 ['딸기 소풍',[7,1,1,20,20,0]],['꼬마 선장',[1,2,9,21,21,1]],['당근 농장',[12,3,1,22,22,3]],['눈꽃 산책',[2,0,9,23,23,0]],['꿀잠 요정',[3,4,4,24,24,3]],['꿀벌 탐정',[17,18,1,25,25,2]],
 ['벚꽃 우유',[9,16,1,14,4,0]],['민트 초코',[4,14,9,7,9,2]],['콩나물',[11,3,8,11,8,1]],['바다 소풍',[0,0,0,9,1,0]],['달토끼',[2,15,6,8,10,3]],['락스타',[6,19,1,17,3,4]]
]
parts[3][1].push('딸기 멜빵','세일러','당근 주머니','눈꽃 목도리','별빛 잠옷','꿀벌 단가라')
parts[4][1].push('딸기 핀','선장 모자','새싹 밀짚모자','곰돌이 귀마개','초승달 수면모','꿀벌 더듬이')
const shirts=['#345b9d','#229e82','#db543a','#9751b0','#d58c17','#393447','#fcf7e6','#176757','#bb2c63','#47729e','#363356','#718d45','#ed7734','#aeabcb','#f4a2ca','#4c6867','#562436','#211c33','#f9e38c','#097383','#f64f6c','#455da7','#5aa26b','#e35145','#a282d6','#ffc23c']
const skin=['#ffdcba','#eeb081','#ae6246','#ffe8d7','#91533f','#de905b']
const outfits=new Map()
function dressed(a){
 const id=a.join('/')
 if(outfits.has(id))return outfits.get(id)
 const [h,c,f,j,k,s]=a,base=OfficePixels.body([h,c,f,j<20?j:6,k<20?k:0,s])
 const cv=document.createElement('canvas');cv.width=32;cv.height=40
 const prev=g;g=cv.getContext('2d');g.translate(4,7)
 const line='#221c31',col=shirts[j]
 for(let x of [6,13]){box(x,26,5,6,'#614367',line);r(x+1,29,3,2,W)}
 box(5,21,14,7,col,line)
 g.drawImage(base,0,0,24,21,0,0,24,21)
 if(j<20)g.drawImage(base,6,21,12,5,6,21,12,5)
 for(let x of [3,16]){
 box(x,21,5,6,col,line);box(x,25,5,4,skin[s],line);r(x+1,24,3,1,W)
 }
 if(j===20){r(7,21,9,3,W);for(let x of [8,14]){r(x,21,2,4,col);r(x,24,1,1,Y)}r(11,25,2,1,W)}
 if(j===21){tile(6,21,'www......www/.wwwwwwwwww./.....rr...../....rrrr..../.....rr.....')}
 if(j===22){tile(8,21,'yy....yy/yy.gg.yy/yygrrgyy/..hrrh../...hh.../...h....')}
 if(j===23){box(3,20,18,4,R);r(4,21,16,1,W);r(14,23,3,5,R);r(14,27,3,1,W);flower(8,24,W)}
 if(j===24){tile(7,21,'w.......w/.ww...ww./...www.../....y..../....w....');r(7,25,2,1,Y)}
 if(j===25){for(let y of [22,25])r(7,y,9,1,K);r(10,21,4,1,W)}
 if(k===20)tile(13,0,'...k.k.../..kgkgk../.kkgggkk./krrgggrrk/krwrrrwrk/krbrrrbrk/.krwrwrk./..krrrk../...kkk...')
 if(k===21){round(3,-2,18,9,W);box(3,5,18,3,'#354580');tile(9,0,'..y../.yyy./..y../y.y.y/.yyy.')}
 if(k===22){round(4,-2,16,9,'#ffc14b');r(5,4,14,2,R);round(-1,6,26,4,Y);flower(17,4,W)}
 if(k===23){for(let x of [3,20]){ell(x,5,4,4,K);ell(x,5,3,3,T);ell(x,5,2,2,F);round(x-3,9,7,9,R);r(x-1,11,3,5,F)}}
 if(k===24){for(let i=0;i<10;i++){r(11-i,-4+i,11+i,1,K);if(i>0)r(12-i,-4+i,9+i,1,'#ac88ef')}round(2,4,20,4,W);ell(23,5,3,3,K);ell(23,5,2,2,W);tile(12,-2,'yy../y.../y..y/.yy.')}
 if(k===25)for(let x of [5,18]){r(x,0,2,5,K);ell(x,-1,3,3,K);ell(x,-1,2,2,Y)}
 g=prev;outfits.set(id,cv);return cv
}
let look=sets[0][1].slice(),tab=-1
function person(n,x,y,t){
 ell(x,y,21,3,'#7c434840')
 g.drawImage(dressed(look),x-32,y-78+Math.round(Math.sin(t*3)*.7),64,80)
}
