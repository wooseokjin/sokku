import fs from 'node:fs'
const read=n=>fs.readFileSync(n,'utf8')
const parts=read('../../maker.js').split('// 처음 버전')[0]
if(!parts.includes('const parts=')||parts.includes('let draft'))throw Error('Check maker parts')
const coast=read('../coast/seaside.js').replaceAll('\r','').split('const dlg=')[0].replace(/function person[\s\S]*?function bake/,'function bake').replace('back=bake(sky)','back=bake(landscape)').replace(' train(t)\n',' motion(t)\n').replace('for(let i=0;i<8;i++)if','if(region===0)for(let i=0;i<8;i++)if')
const code=[read('../../office-pixels.js'),read('../../desk-pals.js'),read('../coast/buddies.js'),parts,coast,read('places.js'),read('closet.js'),read('ui.js')].join('\n;\n')
fs.writeFileSync('index.html',read('page.html').replace('FONT','data:font/woff2;base64,'+fs.readFileSync('../dot.woff2').toString('base64')).replace('CODE',()=>code)+'<!--'+read('../Galmuri-OFL.txt')+'-->')

