process.chdir(__dirname)
const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8'),asset=p=>fs.readFileSync('../assets/'+p,'base64')
const page=read('index.txt')+'\n<script>'+read('three.cjs')+'\n</script><script>\nconst payload="'+asset('muffin.glb')+'";\n'+read('web.js')+'\n</script>'
fs.writeFileSync('../assets/muffin.html',page)
