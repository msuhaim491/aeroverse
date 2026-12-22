const fs=require('fs')
const data=f=>'data:image/webp;base64,'+fs.readFileSync(f).toString('base64')
const bundle=require('esbuild').buildSync({entryPoints:['main.js'],bundle:true,minify:true,write:false,legalComments:'none'}).outputFiles[0].text
let html=fs.readFileSync('template.html','utf8').replace('SKY',data('sky.webp')).replace('APP_SCRIPT',()=>bundle.replace(/<\/script/gi,'<\\/script'))
for(let i=0;i<3;i++)html=html.replace('FALL'+i,data(i+'.webp'))
fs.writeFileSync('index.html',html.replace('</head>','<!-- '+fs.readFileSync('node_modules/three/LICENSE','utf8')+' --></head>'))
