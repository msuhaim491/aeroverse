import * as T from 'three'
export function aircraft(type) {
 const plane=new T.Group(), fans=[]
 const white=0xf1f4fa, ink=0x102442, dark=0x081329, steel=0x8499ad
 const paint=[0xff440b,0x00b9af,0xffad11][type]
 const mats={}
 function mesh(g,c,parent=plane){
   const material=mats[c]??=new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.34,metalness:c===steel?.62:.12})
   let obj=new T.Mesh(g,material)
   parent.add(obj)
   return obj
 }
 function ball(x,y,z,a,b,d,c,parent){
   let m=mesh(new T.SphereGeometry(1,24,14),c,parent)
   m.scale.set(a,b,d);m.position.set(x,y,z);return m
 }
 function block(x,y,z,a,b,d,c,parent){
   let m=mesh(new T.BoxGeometry(a,b,d),c,parent)
   m.position.set(x,y,z);return m
 }
 // Axial cross sections with a raised tail cone.
 function shell(profile,c,parent=plane){
   const points=[],idx=[]
   profile.forEach(([x,r,y=0],i)=>{
     for(let j=0;j<64;j++){
       const a=j*Math.PI/32
       points.push(x,y+r*Math.cos(a),r*Math.sin(a))
       const k=i*64+j,l=i*64+(j+1)%64
       if(i)idx.push(k-64,l-64,k,k,l-64,l)
     }
   })
   const geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute(points,3));geom.setIndex(idx);geom.computeVertexNormals()
   return mesh(geom,c,parent)
 }
 // Swept, tapered airfoil sections. Each row specifies two chord ends, elevation and span.
 function foil(rows,c,vertical=false) {
   let points=[],idx=[]
   for(let [x,end,y,z,w] of rows){
     for(let j=0;j<24;j++){
       const a=j*Math.PI/12,u=(1-Math.cos(a))/2,v=w*Math.sin(a)*(1.4-u)
       points.push(x+u*(end-x),y+(vertical?0:v),z+(vertical?v:0))
     }
   }
   for(let i=24;i<points.length/3;i++){
     let k=i%24===23?i-23:i+1
     idx.push(i-24,i,k,k,k-24,i-24)
   }
   let g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(idx);g.computeVertexNormals()
   mesh(g,c)
 }
 const jet=type===1, prop=type===2
 const r=jet?.43:prop?.64:.58
 shell([[-5,0,-.14],[-4.96,.12,-.14],[-4.82,r*.5,-.11],[-4.52,r*.73,-.06],[-4.1,r*.94],[-3.65,r],[-2,r],[2.7,r],[3.2,r*.93,.038],[4,r*.61,.16],[4.9,.085,.32],[5,0,.33]],jet?ink:white)
 // Curved windshield panels follow the radome.
 function panel(x1,x2,a,b,c){
   let pts=[],indices=[]
   for(let j=0;j<=12;j++){
     const q=a+(b-a)*j/12
     for(const x of [x1,x2]){
       const f=Math.max(0,(-x-4.1)/.42),rad=r*(.94-.21*f+.06*Math.min(1,Math.max(0,(x+4.1)/.45)))+.009
       pts.push(x,rad*Math.cos(q)-f*.06,rad*Math.sin(q))
     }
     let i=j*2
     if(j)indices.push(i-2,i-1,i,i,i-1,i+1)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(indices);g.computeVertexNormals();mesh(g,c)
 }
 for(const s of [-1,1]){
   panel(-4.46,-4.13,s*.032,s*1.30,dark)
   panel(-4.10,-3.88,s*.64,s*1.31,dark)
   panel(-3.65,2.68,s*1.77,s*1.84,paint)
   panel(-3.65,2.68,s*1.87,s*2.16,jet?steel:ink)
   for(let i=0;i<(jet?8:prop?17:30);i++){
     const x=-3.08+i*(jet?.67:prop?.33:.184)
     ball(x,.114,s*(r-.012),jet?.11:prop?.075:.045,jet?.108:.067,.023,jet?steel:dark)
   }
   for(const x of [-3.42,2.53]){
     block(x,.045,s*r,.205,.466,.014,steel)
     block(x,.045,s*(r+.009),.181,.446,.014,jet?ink:white)
     ball(x,.144,s*(r+.019),.042,.051,.013,dark)
   }
   const span=jet?3.8:prop?5.5:5.12, sweep=jet?3.36:prop?.55:2.82, y=prop?.39:-.23
   const tip=[sweep,sweep+.42,y+.48,s*span,.027]
   foil([[-1.33,1.95,y,0,.174],[-.68,1.93,y+.06,s*1.48,.117],tip],jet?steel:white)
   foil([tip,[sweep+.33,sweep+.61,y+(prop?.53:1.04),s*(span+.22),.009]],paint)
   foil([[3.18,4.85,.24,0,.09],[4.56,4.95,.48,s*2,.02],[4.66,4.96,.51,s*2.1,0]],jet?ink:white)
   const engine=new T.Group()
   plane.add(engine)
   const scale=jet?.76:prop?.72:1
   engine.scale.setScalar(scale)
   engine.position.set(jet?2.03:-.63,jet?.04:prop?.08:-.63,s*(jet?.75:1.82))
   if(!jet)block(.42,.36,0,1.05,.49,.12,steel,engine)
   shell([[-.82,.41],[-.71,.47],[-.28,.49],[.38,.442],[.75,.34]],prop?paint:ink,engine)
   shell([[-.71,.471],[-.79,.45],[-.83,.41],[-.79,.363],[-.69,.36]],steel,engine)
   shell([[-.69,.36],[-.48,.35],[-.47,0]],dark,engine)
   shell([[.74,.343],[.88,.31],[.89,.27],[.7,.23],[.71,0]],steel,engine)
   shell([[.73,.24],[1.04,.06],[1.05,0]],dark,engine)
   const fan=new T.Group();engine.add(fan);fans.push(fan)
   fan.position.x=prop?-.9:-.62
   for(let j=0;j<(prop?6:22);j++){
     const a=2*Math.PI*j/(prop?6:22),d=prop?.58:.191
     let blade=block(0,d*Math.cos(a),d*Math.sin(a),.027,prop?1:.309,prop?.103:.028,prop?dark:steel,fan)
     blade.rotation.set(a,.34,0)
   }
   ball(0,0,0,.216,.124,.124,steel,fan)
 }
 foil([[2.6,4.86,.27,0,.116],[3.55,4.78,.94,0,.088],[4.36,4.96,jet?1.69:2.17,0,.014],[4.38,4.96,jet?1.7:2.18,0,0]],paint,true)
 for(const s of [-1,1])for(let j=0;j<2;j++)
   block(4.1+j*.255,1.21,s*.074,.114,.68,.013,white).rotation.z=-.61
 plane.userData.fans=fans
 return plane
}
