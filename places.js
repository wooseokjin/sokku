// 창밖 동네. 리라의 samples/move-in/places.js가 원본. 이 이름이 서버에 저장되니 바꾸지 않는다(public/api.php의 REGIONS와 같게).
const regions={sea:'바다',city:'도시',country:'시골',snow:'설산'}
function landscape(){
 if(region==='sea')return sky()
 seed=987
 const snow=region==='snow',city=region==='city'
 const skyColors=by(city?['#5aaeea','#a9defb','#fff4d2']:snow?['#6598ed','#a7e3fe','#fffdfa']:['#50b6ea','#79dfff','#fffcb1'],city?['#8379d9','#ffac9d','#ffe192']:snow?['#8a86dc','#ffb5b5','#ffeccb']:['#8280d8','#ff9f94','#ffe39c'],['#1d2153','#654c95','#f486a3'])
 const grad=g.createLinearGradient(0,20,0,120)
 skyColors.forEach((c,i)=>grad.addColorStop(i/2,c));r(0,0,200,165,grad)
 if(dark){for(let i=0;i<110;i++)r(rand(200),rand(110),1,1,W);ell(80,71,10,10,F);ell(84,67,9,9,'#503f81')}
 else{ell(81,82,13,13,'#fff2be65');ell(81,82,10,10,W)}
 for(let i=0;i<14;i++){
 const x=rand(200),y=48+rand(40),c=by('#fffef0','#ffdcc0','#8472ae')
 for(let j=0;j<6;j++)ell(x+j*4,y,6,2+rand(4),c)
 r(x-12,y+6,rand(15)+12,1,c)
 }
 for(let i=0;i<2;i++)for(let x=0;x<200;x++){
 let v=Math.round(102+i*10+6*Math.sin(x*.097+i)+5*Math.sin(x*.04+i))
 if(snow)v=Math.round(68+i*19+Math.abs((x+i*27)%56-28)+4*Math.sin(x*.38))
 r(x,v,1,160-v,dark?['#565088','#393b70'][i]:(snow?by(['#95aee4','#658ccc'],['#b9a0d8','#8f86cc']):city?by(['#a9c4e6','#86a6d3'],['#b579a3','#925f91']):by(['#78c398','#388f79'],['#a79a8c','#6e7a78']))[i])
 if(snow&&v<86+i*19)r(x,v,1,5+rand(7),by(W,'#ffe6dc','#adaee7'))
 }
 if(city){
 for(let x=18;x<180;x+=8){
 let y=85+rand(25);if(x>64&&x<96)y+=13
 const c=by(x%3?'#7d95c8':'#6c86bd',x%3?'#81638e':'#78547d','#303361')
 r(x,y,8,127-y,c);r(x,y,2,127-y,'#ffffff28')
 for(let j=y+3;j<124;j+=4)for(let k=1;k<7;k+=3)r(x+k,j,2,2,rand(3)?by('#e4f4ff','#ffe197','#ffe197'):'#ffb29065')
 }
 r(119,75,4,43,'#51416c');r(120,56,2,21,'#403d69')
 for(let i=0;i<3;i++)r(120,56+i*3,2,2,R)
 box(114,63,14,11,W);r(115,66,12,5,'#69346a');r(116,67,10,2,Y);r(113,62,16,2,R)
 r(0,123,200,40,by('#66b4dc','#977cbb','#303370'))
 for(let i=0;i<150;i++)r(rand(200),124+rand(30),rand(4)+1,1,rand(2)?by('#f3fdff','#ffda95','#ffda95'):by('#a8e0f5','#ffb6a1','#ffb6a1'))
 for(let x=20;x<190;x+=27)box(x,142,6,17,'#777a9e')
 return
 }
 r(0,117,200,49,dark?'#425577':snow?by('#cee9ff','#efd8ea'):by('#98cc48','#c9b254'))
 for(let j=0;j<80;j++){
 let x=rand(200),y=120+rand(44)
 r(x,y,rand(26)+2,2,dark?'#7176a6':snow?'#f3ffff':rand(2)?'#ffdd57':'#c9eb60')
 }
 function pine(x,y,h){
 r(x-1,y-8,3,10,M)
 for(let j=0;j<h;j++){let w=Math.floor(j*.4)%6+Math.floor(j*.18)
 r(x-w,y-h+j,w*2+1,1,snow&&j%7<3?(dark?'#8aa9d3':W):dark?'#233360':j%7>4?V:'#48966f')}
 }
 for(let i=0;i<30;i++)pine(rand(200),116+rand(9),10+rand(snow?29:10))
 for(let x of [37,124,146]){
 const y=x===124?112:119
 box(x,y,21,14,snow?'#ba6753':'#ffdda0',M)
 for(let j=0;j<9;j++)r(x-j+6,y-8+j,9+j*2,1,snow&&j<6?'#e8f6ff':j<6?'#e36643':M)
 box(x+3,y+3,6,7,by('#82cedb',Y,Y));box(x+13,y+4,5,10,D)
 }
 if(!snow){
 for(let j=0;j<36;j++)r(77+Math.round(Math.sin(j/7)*12),127+j,4+Math.round(j*.44),1,dark?'#ac87a3':'#ffde94')
 for(let j=0;j<28;j++)r(90-Math.floor(j/7),100+j,7+Math.floor(j/7)*2,1,W)
 for(let j=0;j<8;j++)r(93-j,92+j,1+j*2,1,R)
 for(let j=0;j<30;j++)flower(rand(200),139+rand(20),rand(2)?Y:W)
 }else{for(let x of [26,58,137,165])pine(x,157,32)}
}
function motion(t){
 if(region==='sea'||region==='city'){train(t);return}
 if(region==='country'){
 for(let j=0;j<4;j++){
 const a=t*.53+j*Math.PI/2
 for(let i=1;i<22;i++){let x=93+Math.cos(a)*i,y=100+Math.sin(a)*i
 r(x,y,i>8?4:2,i>8?4:2,i>19?R:i>8?F:M)}
 }
 ell(94,102,3,3,M)
 }else{
 for(let i=0;i<80;i++)r(i*37%192+3*Math.sin(i+t),Math.floor(i*17+t*(7+i%8))%163,i%2+1,i%2+1,W)
 for(let i=0;i<4;i++)ell(127+Math.sin(i+t)*4,103-(i*4+Math.floor(t*5))%16,3,2,'#ffffff99')
 }
}

