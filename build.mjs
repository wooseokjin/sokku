import fs from 'node:fs'
const read=n=>fs.readFileSync(n,'utf8')
fs.writeFileSync('banggeut.html',read('index.html').replace(/<script src="([^"]+)"><\/script>/g,(_,n)=>'<script>\n'+read(n)+'\n</script>').replace('Galmuri11-Bold.woff2','data:font/woff2;base64,'+fs.readFileSync('Galmuri11-Bold.woff2').toString('base64'))+'\n<!--'+read('Galmuri-OFL.txt')+'-->')
fs.copyFileSync('banggeut.html','public/index.html')
