const areas=['바다','도시','시골','설산']
function menu(root,list,click){
 const buttons=list.map((name,i)=>{let b=document.createElement('button');b.textContent=name;b.onclick=()=>click(i);return b})
 $(root).replaceChildren(...buttons);return buttons
}
const selected=(b,on)=>{b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
const cities=menu('#places',areas,i=>{region=i;cities.forEach((b,j)=>selected(b,j===i));build();paint(0)})
cities.forEach((b,i)=>{
 let cv=document.createElement('canvas');cv.width=cv.height=16;g=cv.getContext('2d')
 if(i===0){box(1,10,14,5,'#5ec4f0');tile(4,1,'...k.../...kr../..wkrr./.wwkrrr/wwwk.../kkkkkkk/.ktttk./..kkk..')}
 if(i===1){for(let x of [0,5,10]){let y=x===5?1:6;box(x,y,6,15-y,'#8075ac');for(;y<13;y+=3)r(x+2,y+1,2,1,Y)}}
 if(i===2){box(2,7,12,8,F);for(let j=0;j<7;j++){r(7-j,1+j,j*2+2,1,K);if(j>0)r(8-j,1+j,j*2,1,R)}r(7,10,3,5,M);r(4,10,2,2,Q)}
 if(i===3)for(let j=0;j<13;j++){let w=Math.floor(j*.6);r(8-w,j+2,w*2+1,1,K);if(w)r(9-w,j+2,w*2-1,1,j<6?W:'#88c5e0')}
 g=screen2;b.prepend(cv)
})
const tabs=menu('nav',['추천',...parts.map(p=>p[0])],i=>{tab=i-1;drawOptions()})
function drawOptions(stay=false){
 const list=tab<0?sets.map(s=>s[0]):parts[tab][1]
 const root=$('#shelf'),top=stay?root.scrollTop:0
 tabs.forEach((b,i)=>selected(b,tab===i-1))
 const ids=list.map((_,i)=>i)
 if(tab===3||tab===4)ids.unshift(...ids.splice(20))
 root.replaceChildren(...ids.map(i=>{
 const a=tab<0?sets[i][1].slice():look.slice()
 if(tab>=0)a[tab]=i
 let b=document.createElement('button'),cv=document.createElement('canvas')
 cv.width=32;cv.height=40;cv.getContext('2d').drawImage(dressed(a),0,0)
 b.append(cv);b.title=list[i];b.setAttribute('aria-label',list[i])
 b.onclick=()=>{look=a;drawOptions(true)}
 selected(b,look.join()===a.join())
 return b
 }))
 $('#label').textContent=tab<0?sets.find(s=>s[1].join()===look.join())?.[0]||'내 취향대로':list[look[tab]]
 root.scrollTop=top;paint(0)
}
$('#dice').onclick=()=>{look=parts.map(p=>Math.floor(Math.random()*p[1].length));drawOptions()}
$('#light').onclick=()=>{dark=!dark;build();paint(0)}
$('form').onsubmit=e=>{
 e.preventDefault();let name=$('input').value.trim();if(!name)return
 $('main').className='done';$('strong').textContent=name+'의 방'
 $('#end div').textContent=areas[region]+' 마을에 이사 왔어요!'
 scrollTo(0,0)
}
$('#end button').onclick=()=>{$('main').className='';$('strong').textContent='소꾸 · 첫 이사'}
cities[0].click();drawOptions()
function loop(t){if(!document.hidden)paint(t/1000);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setTimeout(()=>requestAnimationFrame(loop),75)}
loop(0)
