import fs from 'node:fs'
const read=n=>fs.readFileSync(n,'utf8')
fs.writeFileSync('index.html',read('page.html').replace('FONT','data:font/woff2;base64,'+fs.readFileSync('../dot.woff2').toString('base64')).replace('CODE',()=>['../../office-pixels.js','../../desk-pals.js','buddies.js','seaside.js'].map(read).join('\n;\n'))+'<!--'+read('../Galmuri-OFL.txt')+'-->')
