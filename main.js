import * as T from 'three'
import {aircraft} from './model.js'
import {fleet,estimate} from './flight.mjs'
const $=id=>document.getElementById(id), canvas=$('stage'), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const scene=new T.Scene(), camera=new T.PerspectiveCamera(33,1,.1,150)
const models=fleet.map((data,i)=>{
 $('choice').add(new Option(data[0],i))
 let obj=aircraft(i);scene.add(obj);return obj
})
scene.add(new T.HemisphereLight(0xf2faff,0xadc6ed,1.43))
const sun=new T.DirectionalLight(0xffead2,2.04)
sun.position.set(-4,9,4);scene.add(sun)
const rim=new T.DirectionalLight(0xafdfff,1.25)
rim.position.set(2,2,-4);scene.add(rim)
let renderer
try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})}catch{}
let index=0, yaw=-.55, pitch=.19, zoom=1, target=new T.Vector3(), focus=new T.Vector3(), moving=false,prev=0, start=-10000,drag,visible=true
const clamp=T.MathUtils.clamp
function resize(){
 camera.aspect=canvas.clientWidth/canvas.clientHeight
 camera.updateProjectionMatrix()
 renderer?.setPixelRatio(Math.min(devicePixelRatio,1.7))
 renderer?.setSize(canvas.clientWidth,canvas.clientHeight,false)
}
function restore(){
 yaw=-.55;pitch=.19;zoom=1;target.set(0,0,0);$('note').hidden=true
}
function inspect(n){
 restore()
 yaw=[.25,-.8,.35][n];pitch=[.89,.075,.21][n];zoom=[1.67,2.55,2.32][n]
 target.set(...[[.95,0,2.7],index===1?[2,.04,.75]:[-.63,index===2?.08:-.63,1.82],[3.88,.84,0]][n])
 $('note').hidden=false;$('caption').textContent=$('cards').children[n].querySelector('p').textContent
 $('fleet').scrollIntoView()
}
function select(i){
 index=(i+3)%3
 restore()
 models.forEach((m,j)=>m.visible=j===index)
 const [name,kind,speed,range,span,seats,wing,engine]=fleet[index]
 for(const [key,value] of Object.entries({name:name.toUpperCase(),model:name,kind,speed:speed+' km/h',range:range.toLocaleString('en-US')+' km',span:span+' m',seats,num:'0'+(index+1)}))$(key).textContent=value
 $('bar').style.width=(index+1)*100/3+'%'
 $('cards').replaceChildren()
 ;[wing,engine,'The vertical fin stabilizes the nose from side to side. The horizontal tail helps control whether the nose points up or down.'].forEach((description,n)=>{
   let el=document.createElement('article')
   el.innerHTML='<div class="label">0'+(n+1)+'</div><h3>'+['Wing','Engine','Tail'][n]+'</h3><p>'+description+'</p><button>Inspect '+['wing','engine','tail'][n]+' ↗</button>'
   el.querySelector('button').onclick=()=>inspect(n)
   $('cards').append(el)
 })
 $('choice').value=index;calc()
 start=performance.now()
 if(!renderer){
    canvas.style.background='url('+['FALL0','FALL1','FALL2'][index]+') center/contain no-repeat'
    document.querySelectorAll('article button').forEach(b=>b.hidden=true)
 }
 if(!reduced)$('name').animate([{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:550})
}
function calc(){
 const km=+$('distance').value,w=+$('wind').value
 let {minutes,speed,excess}=estimate(+$('choice').value,km,w)
 $('km').textContent=km.toLocaleString('en-US')
 $('windtext').textContent=w?Math.abs(w)+' km/h '+(w<0?'headwind':'tailwind'):'Calm'
 $('time').textContent=Math.floor(minutes/60)+'h '+minutes%60+'m'
 $('status').textContent=speed+' km/h ground speed. '+(excess?'Exceeds nominal range by '+excess+' km. A stop is needed.':'Within nominal range.')
}
$('distance').oninput=$('wind').oninput=$('choice').onchange=calc
$('prev').onclick=()=>select(index-1);$('next').onclick=()=>select(index+1)
$('back').onclick=$('reset').onclick=restore
$('plus').onclick=()=>zoom=Math.min(zoom*1.2,3.5)
$('minus').onclick=()=>zoom=Math.max(zoom/1.2,.65)
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
canvas.onpointermove=e=>{
 if(!drag)return
 yaw-=(e.clientX-drag[0])*.009;pitch=clamp(pitch+(e.clientY-drag[1])*.008,-1.49,1.49)
 drag=[e.clientX,e.clientY]
}
canvas.onlostpointercapture=()=>drag=null
canvas.onkeydown=e=>{
 if(!e.key.startsWith('Arrow'))return
 e.preventDefault()
 yaw+=e.key==='ArrowLeft'?.13:e.key==='ArrowRight'?-.13:0
 pitch=clamp(pitch+(e.key==='ArrowUp'?.13:e.key==='ArrowDown'?-.13:0),-1.49,1.49)
}
let audio,gain,on=false
$('sound').onclick=async()=>{
 if(!audio){
   audio=new AudioContext();gain=audio.createGain();gain.gain.value=0;gain.connect(audio.destination)
   for(let f of [51,53,101,155]){
     let osc=audio.createOscillator();osc.frequency.value=f;osc.connect(gain);osc.start()
   }
 }
 await audio.resume();on=!on
 gain.gain.setTargetAtTime(on?.035:0,audio.currentTime,.15)
 $('sound').textContent=on?'Audio on':'Audio off'
 $('sound').setAttribute('aria-pressed',String(on))
}
new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(canvas)
let angle=yaw,tilt=pitch,mag=1
function frame(t){
 requestAnimationFrame(frame)
 if(!visible||t-prev<16)return
 const dt=Math.min(.1,(t-prev)/1000);prev=t
 const k=reduced?1:1-Math.exp(-dt*10), arrival=reduced?0:Math.pow(clamp(1-(t-start)/1100,0,1),3)
 angle+=(yaw-angle)*k;tilt+=(pitch-tilt)*k;mag+=(zoom-mag)*k;focus.lerp(target,k)
 const p=models[index]
 p.rotation.z=.095+arrival*.16+(reduced?0:Math.sin(t*.00084)*.018)
 p.position.set(arrival*9-.64*Number(zoom===1),(reduced?0:Math.sin(t*.0012)*.073)-.31*Number(zoom===1),0)
 if(!reduced)p.userData.fans.forEach(f=>f.rotation.x+=dt*7)
 const dist=Math.max(12.9,23.8/camera.aspect)/mag
 const center=focus.clone().applyEuler(p.rotation)
 camera.position.setFromSphericalCoords(dist,Math.PI/2-tilt,angle).add(center)
 camera.lookAt(center);camera.updateProjectionMatrix()
 renderer?.render(scene,camera)
}
window.addEventListener('resize',resize);resize();select(0)
if(renderer)requestAnimationFrame(frame)
else {document.querySelector('.hint').textContent='Enable WebGL for 3D';document.querySelector('.tools').style.display='none'}

