const T=THREE,{sin,cos,min,max,PI,exp}=Math,clamp=x=>max(0,min(1,x)),lerp=(x,y,k)=>x+(y-x)*k
const buf=Uint8Array.from(atob(payload),c=>c.charCodeAt(0)),lengthJSON=new DataView(buf.buffer).getUint32(12,true),meta=JSON.parse(new TextDecoder().decode(buf.subarray(20,20+lengthJSON)))
const view=i=>{let v=meta.bufferViews[i];return buf.subarray(28+lengthJSON+v.byteOffset,28+lengthJSON+v.byteOffset+v.byteLength)}
function read(i){let a=meta.accessors[i],data=view(a.bufferView),F=({5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[a.componentType];return new F(data.buffer,data.byteOffset,data.byteLength/F.BYTES_PER_ELEMENT)}
const scene=new T.Scene,camera=new T.OrthographicCamera(-1,1,1,-1,.01,8),R=new T.WebGLRenderer({antialias:true,alpha:true})
const canvas=R.domElement;document.body.append(canvas)
const geometry=new T.BufferGeometry(),primitive=meta.meshes[0].primitives[0],arr=primitive.attributes
for(let [n,k,m] of [['position','POSITION',3],['normal','NORMAL',3],['uv','TEXCOORD_0',2],['skinIndex','JOINTS_0',4],['skinWeight','WEIGHTS_0',4]])geometry.setAttribute(n,new T.BufferAttribute(read(arr[k]),m))
geometry.setIndex(new T.BufferAttribute(read(primitive.indices),1))
let imgURL=URL.createObjectURL(new Blob([view(0)],{type:'image/jpeg'}))
const map=new T.TextureLoader().load(imgURL,()=>{URL.revokeObjectURL(imgURL);document.getElementById('msg').hidden=true;window.ready=true})
map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
const coat=new T.MeshLambertMaterial({map,side:T.DoubleSide})
const cat=new T.SkinnedMesh(geometry,coat),bones=meta.skins[0].joints.map(i=>{let b=new T.Bone;b.name=meta.nodes[i].name;scene.add(b);return b})
const skeleton=new T.Skeleton(bones,bones.map((_,i)=>new T.Matrix4().fromArray(read(meta.skins[0].inverseBindMatrices),16*i)))
cat.bind(skeleton,new T.Matrix4());cat.frustumCulled=false;scene.add(cat)
const tracks=meta.animations.map(a=>a.samplers.map(s=>read(s.output)))
function groom(){
let seed=7387;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const G=geometry.attributes,index=geometry.index.array,xyz=[],ns=[],uv=[],ji=[],we=[]
let v=(a,i)=>new T.Vector3().fromBufferAttribute(a,i)
for(let region of meta.extras.regions){
let name=region.name
if(/whisker|pad/.test(name))continue
let body=name==='body',head=name==='head',ear=name.includes('ear'),paw=name.includes('paw'),leg=name.includes('leg')
for(let f=region.start;f<region.stop;f+=3){
let i=index[f],j=index[f+1],k=index[f+2],a=v(G.position,i),b=v(G.position,j),c=v(G.position,k),ab=b.sub(a),ac=c.sub(a)
let area=ab.clone().cross(ac).length()*.5
if(area<1e-10)continue
let n=v(G.normal,i),s=v(G.normal,j).sub(n),t=v(G.normal,k).sub(n)
let du=G.uv.getX(j)-G.uv.getX(i),dv=G.uv.getX(k)-G.uv.getX(i),flow=ac.clone().multiplyScalar(du).addScaledVector(ab,-dv).normalize()
if(head||ear||body)flow.negate()
let count=Math.floor(area*(head?195000:body?151000:126000)+rand())
for(let z=0;z<count;z++){
let r=rand(),q=rand();if(r+q>1){r=1-r;q=1-q}
let p=a.clone().addScaledVector(ab,r).addScaledVector(ac,q)
if(head&&p.z>.175&&p.y>.404&&p.y<.5&&p.x>-.078&&p.x<.067)continue
let norm=n.clone().addScaledVector(s,r).addScaledVector(t,q).normalize()
let len=(head?(p.y<.415?.0051:.0057):ear?.0027:body?.0075:paw?.003:.006)*(.5+rand()*.94)
if(head&&p.y<.418&&p.z>.117)flow.set(.26*p.x,-.74,-.31);if(body&&p.y>.29&&p.z>.068)flow.y-=.4;let grow=flow.clone().multiplyScalar(.92).addScaledVector(norm,.58+rand()*.45)
grow.x+=.43*(rand()-.5);grow.y+=.4*(rand()-.68);grow.z+=.44*(rand()-.5)
let edge=grow.clone().cross(norm).normalize().multiplyScalar(.00033+.00051*rand())
let root=p.addScaledVector(norm,-.00042),end=root.clone().addScaledVector(grow,len)
let joint=(ii,k)=>G.skinIndex.getX(ii)+G.skinWeight.getY(ii)
let id=joint(i)*(1-q-r)+joint(j)*r+joint(k)*q,l=Math.floor(id)
let X=G.uv.getX(i)*(1-q-r)+G.uv.getX(j)*r+G.uv.getX(k)*q,Y=G.uv.getY(i)*(1-q-r)+G.uv.getY(j)*r+G.uv.getY(k)*q
xyz.push(...root.clone().add(edge).toArray(),...root.clone().sub(edge).toArray(),...end.toArray())
for(let m=0;m<3;m++){ns.push(norm.x,norm.y,norm.z);uv.push(X,Y);ji.push(l,min(60,l+1),0,0);we.push(1-id+l,id-l,0,0)}
}}}
let g=new T.BufferGeometry
for(let [n,data,sz] of [['position',xyz,3],['normal',ns,3],['uv',uv,2],['skinWeight',we,4]])g.setAttribute(n,new T.Float32BufferAttribute(data,sz))
g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ji,4))
let m=new T.MeshLambertMaterial({map,side:T.DoubleSide,transparent:true,opacity:.62,depthWrite:false,forceSinglePass:true})
m.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''))}
let hair=new T.SkinnedMesh(g,m);hair.bind(skeleton,new T.Matrix4());hair.frustumCulled=false;scene.add(hair);return hair}
const hair=groom()
// Continuous contact shading on the ruff. Shared by the guard hairs and the underlying coat.
function shadeRuff(){for(const coat of [cat.material,hair.material]){
 const before=coat.onBeforeCompile
 coat.onBeforeCompile=function(shader,renderer){
  before.call(this,shader,renderer)
  shader.vertexShader='varying float ruffShade;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  float id=skinIndex.x+skinWeight.y;
  vec3 d=(position-vec3(-.004,.429,.169))*vec3(8.7,10.6,8.4);
  float nearJaw=(1.-smoothstep(.42,1.14,length(d)));
  ruffShade=1.-.335*nearJaw*(1.-step(12.9,id));
  `)
  shader.fragmentShader='varying float ruffShade;\n'+shader.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight*=ruffShade;\n#include <opaque_fragment>')
 }
}

}
function samplePose(clip,t,w=1){
let f=clamp(t)*42,i=Math.min(41,Math.floor(f)),d=f-i,p=new T.Vector3,q=new T.Quaternion
for(let j=0;j<bones.length;j++){let bone=bones[j],a=tracks[clip][2*j],b=tracks[clip][2*j+1]
p.fromArray(a,i*3).lerp(new T.Vector3().fromArray(a,i*3+3),d);q.fromArray(b,i*4).slerp(new T.Quaternion().fromArray(b,i*4+4),d)
bone.position.lerp(p,w);bone.quaternion.slerp(q,w)}}
function light(c,p,x,y,z){let l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l);return l}
scene.add(new T.HemisphereLight(0xfffefd,0xf4f5ff,2.34));let sun=light(0xfffcf6,1.14,-2,4,4);light(0xcfdfff,1.2,2,3,-4)
let soft=document.createElement('canvas');soft.width=soft.height=256
let ctx=soft.getContext('2d'),grad=ctx.createRadialGradient(128,128,0,128,128,128)
for(let i=0;i<20;i++)grad.addColorStop(i/19,'rgba(49,31,16,'+Math.max(0,Math.exp(-5*(i/19)**2)-.007)+')')
ctx.fillStyle=grad;ctx.fillRect(0,0,256,256);let shadowTex=new T.CanvasTexture(soft);shadowTex.colorSpace=T.SRGBColorSpace
const shadows=[]
for(let j of [0,4,8,13,19,21,27,29,37,45,51,55,59]){
let sh=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));sh.rotation.x=-PI/2;scene.add(sh);shadows.push({j,sh})}
let u=0,spin=0,rub=0,now=0,phase=0,zoom=1
const blink={value:0},attention={value:new T.Vector2()},focus=new T.Vector2()
window.addEventListener('pointermove',ev=>{
 focus.set(Math.tanh((ev.clientX/innerWidth-.5)*3.3),Math.tanh((.33-ev.clientY/innerHeight)*2.5))
},{passive:true})
document.addEventListener('pointerleave',()=>focus.set(0,0))
coat.onBeforeCompile=shader=>{
shader.uniforms.closed=blink;shader.uniforms.look=attention
shader.vertexShader='varying vec3 rest;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrest=position;')
shader.fragmentShader='varying vec3 rest;uniform float closed;uniform vec2 look;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
if(rest.z>.165 && rest.y>.44 && rest.y<.51){
  float side=step(0.,rest.x);
  vec2 p=(rest.xy-mix(vec2(-.035,.468),vec2(.031,.478),side))*1000.;
  p/=vec2(mix(15.9,13.85,side),11.1);
  p.y-=mix(-.12,.16,side)*p.x;
  if(abs(p.x)<1.2 && abs(p.y)<1.34){
    float h=pow(max(0.,1.-p.x*p.x),.69);
    float edge=h-abs(p.y);
    float socket=smoothstep(-.23,-.025,edge)*(1.-smoothstep(.94,1.16,abs(p.x)));
    vec2 g=p-look+vec2(mix(-.045,.045,side),-.035);
    float radius=length(g*vec2(1.,.72));
    float pupil=length(g/vec2(.51,.94));
    float r=atan(g.y,g.x);
    vec3 iris=mix(vec3(.207,.296,.158),vec3(.531,.52,.267),clamp(.47-.4*g.y,0.,1.));
    iris*=.95+.095*sin(42.*r+.7*sin(22.*radius))+.069*sin(73.*r+2.*radius)+.066*cos(25.*r-4.*radius);
    iris*=.83+.18*smoothstep(.48,.75,radius);
    vec3 dark=vec3(.002,.003,.0035);
    iris=mix(dark,iris,smoothstep(.93,1.062,pupil));
    float mid=.095*(1.-p.x*p.x)+.05*closed;
    float opening=h*(.88-.89*closed);
    float under=opening-abs(p.y-mid);
    iris*=.54+.46*smoothstep(.0,.68,opening-p.y+mid);
    iris+=.04*vec3(.78,.92,1.)*smoothstep(.04,.44,g.y);
    vec2 glass=p-look*.38;
    iris=mix(iris,vec3(1.,.99,.92),1.-smoothstep(.041,.162,length((glass-vec2(-.235,.393))*vec2(1.,.81))));
    iris+=vec3(.095)*(1.-smoothstep(.005,.09,length(glass-vec2(.23,-.31))));
    vec3 lid=mix(vec3(.0006,.0007,.0008),vec3(.0034,.0036,.0042),smoothstep(.04,.41,abs(p.y-mid)));
    lid*=.3+.7*smoothstep(.02,.17,abs(p.y-mid));
    lid+=vec3(.0026,.0027,.0031)*(1.-smoothstep(.02,.23,abs(p.y-mid+.18)));
    lid*=.84+.16*sin(71.*p.y+11.*p.x);
    vec3 eye=mix(lid,iris,smoothstep(.0,.18,under));
    diffuseColor.rgb=mix(diffuseColor.rgb,eye,socket);
  }
}

`)
}
shadeRuff()
function breathe(){
let s=sin(now*2.35),calm=1-u,head=bones[13]
const att=attention.value
let f=clamp(1-Math.abs(Math.sin(spin/2))*1.6)*calm
att.x=lerp(att.x,.158*f*focus.x+.021*sin(now*1.35),.14)
att.y=lerp(att.y,.15*f*focus.y+.028*sin(now*.93),.14)
head.rotateX(-.025-.14*att.y);head.rotateY(att.x*.49)
head.rotateZ(.034*calm*sin(now*.71)+.032*f*focus.x)
for(let j=10;j<13;j++){
 let t=(j-9)/3
 bones[j].rotateY(att.x*.38*t);bones[j].rotateX(-.12*att.y*t)
 bones[j].position.y+=.0016*s*t
}
head.position.y+=.0019*s;head.rotateZ(.016*sin(now*.98)*calm);head.rotateY(.024*sin(now*.64)*calm)
for(let i=3;i<12;i++){let size=.012*s*sin(i*PI/13);bones[i].scale.set(1+size,1+size,1)}
for(let i=56;i<=60;i++){let f=(i-56)/4;bones[i].position.x+=.014*f*f*sin(now*2.0-f);bones[i].position.y+=.005*f*f*(1+sin(now*2.0-f))}
let cycle=(now+2.5)%11.4
let relax=exp(-(((cycle-5.8)/.235)**2)),quick=exp(-(((cycle-10.5)/.14)**2))
blink.value=max(.99*relax,.93*quick,rub*(.72+.205*cos(now*3.35)))
}

function draw(){
samplePose(0,u);if(rub>0&&u===1)samplePose(1,phase,rub)
breathe();let k=u*u*(3-2*u),e=.068+.58*k,a=innerWidth/innerHeight
let v=max((innerHeight<600?1.014:.94)-k*.125,(.49+.56*min(1,k*2.35)+.63*Math.abs(sin(spin))*(1-k))/a)/2/zoom
camera.left=-a*v;camera.right=a*v;camera.top=v;camera.bottom=-v
let mid=.268-.162*min(1,k*1.75);camera.position.set(2*sin(spin)*cos(e),mid+2*sin(e),2*cos(spin)*cos(e));camera.lookAt(0,mid,0);camera.updateProjectionMatrix()
for(let {j,sh} of shadows){let p=bones[j].position,sz=j<14?.57:j>45?.26:.29
sh.scale.set(sz,sz*.84,1);sh.position.set(p.x,.002,p.z);sh.material.opacity=j<14?.47*clamp((.36-p.y)/.24):.55*clamp((.14-p.y)/.13)}
R.render(scene,camera)}
onresize=()=>{R.setPixelRatio(min(2,devicePixelRatio));R.setSize(innerWidth,innerHeight);draw()};onresize()
map.onUpdate=()=>{requestAnimationFrame(draw)}
const $=id=>document.getElementById(id),isTouch=matchMedia('(pointer:coarse)').matches
const flip=$('flip'),hint=$('hint')
let mode=false,drag=null,spinTarget=0,held=false,lock=false,until=0,stroke=-10,lastHeart=-10,previous=0,stamp=-1,skip=false
const testRay=new T.Raycaster(),mouse=new T.Vector2(),touchPoint=new T.Vector3()
function hit(e){
mouse.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
testRay.setFromCamera(mouse,camera)
for(let i=0;i<bones.length;i++){
let radius=i<14?(i===13?.11:.114):i<46?.037:.023
if(testRay.ray.distanceSqToPoint(bones[i].position)<radius*radius)return true}
return false}
function pet(e){
stroke=now
if(now-lastHeart<.36)return
let h=document.createElement('i');h.textContent='♥';h.style.left=e.clientX-10+'px';h.style.top=e.clientY-30+'px';document.body.appendChild(h);setTimeout(()=>h.remove(),1250);lastHeart=now}
function point(e){
if(mode){if(drag){spinTarget=drag.a-(e.clientX-drag.x)*.008;canvas.style.cursor='grabbing'}return}
if(skip){if(!hit(e))skip=false;return}
let over=hit(e);canvas.style.cursor=over?'grab':'auto'
if(over){held=true;until=now+3.8;if(u>.94)pet(e)}else release()}
function release(){if(held)until=now+(u>.98?1.75:3.0);held=false}
canvas.onpointerdown=e=>{if(mode){drag={x:e.clientX,a:spinTarget};canvas.setPointerCapture(e.pointerId)}point(e)}
canvas.onpointermove=point
canvas.onpointerup=e=>{drag=null;if(mode)canvas.style.cursor='grab';if(e.pointerType!=='mouse')release()}
canvas.onpointercancel=canvas.onpointerleave=()=>{release();drag=null;skip=false}
function setMode(m){
mode=m;held=false;lock=false;until=0;drag=null
if(!mode)spinTarget=Math.round(spin/(2*PI))*PI*2
canvas.style.cursor=mode?'grab':'auto'
$('touch').setAttribute('aria-pressed',String(!mode));$('orbit').setAttribute('aria-pressed',String(mode))}
$('touch').onclick=()=>{setMode(false);stroke=-10}
$('orbit').onclick=()=>setMode(true)
function toggle(){let reset=lock||held||until>now;held=false;until=0;lock=!reset;skip=reset;stroke=-10}
flip.onclick=toggle
window.onkeydown=e=>{
if(e.code==='Space'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();toggle()}
if(e.key==='Escape')setMode(false)
if(mode&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))spinTarget+=e.key==='ArrowLeft'?-.21:.21}
function tick(ms){
requestAnimationFrame(tick)
if(document.hidden||!window.ready)return
if(ms-stamp<(u===0&&!mode?32:15))return
stamp=ms;let dt=min(.12,(ms-previous)*.001);previous=ms;now+=dt
let active=lock||held||until>now
u=clamp(u+dt*(active?1/1.72:-1/1.53))
spin=lerp(spin,spinTarget,1-exp(-14*dt))
rub=lerp(rub,now-stroke<.45?1:0,1-exp(-dt*5.7));phase=now/1.55%1
const str=mode?'左右拖动，看看 muffin 的花纹':u>.95?'在肚皮上轻轻来回摸一摸':active?'muffin 正在翻身…':isTouch?'点一下 muffin，看看它的肚皮':'把鼠标移到 muffin 身上，等它翻个身'
if(str!==hint.textContent)hint.textContent=str
let label=active?'坐起来':'翻个身';if(flip.lastElementChild.textContent!==label)flip.lastElementChild.textContent=label
draw()}
requestAnimationFrame(tick)
