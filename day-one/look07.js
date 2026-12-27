import * as T from 'three'
export function lightScene(scene,ren){
let [base,line,pack,cast]=scene.children[0].children
scene.background=new T.Color(0x0b2930);scene.fog=new T.FogExp2(0x0f343a,.068)
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap
scene.add(new T.HemisphereLight(0x7cddff,0x955d41,.82))
let l=new T.DirectionalLight(0xffd497,2.74);scene.add(l,l.target);l.position.set(28,10,3);l.target.position.set(22,0,7);l.castShadow=true;Object.assign(l.shadow.camera,{left:-10,right:10,top:7,bottom:-7,near:.25,far:34});l.shadow.mapSize.set(1024,1024);l.shadow.normalBias=.009;l.shadow.bias=-.00021
let shadow=new Map(),rt=new T.WebGLRenderTarget(384,216),mirror=new T.PerspectiveCamera(),vp=new T.Matrix4(),floor=scene.getObjectByName('Planta_1_geo'),strength={value:0}
function surf(m,people){
let key=m.uuid+people
if(shadow.has(key))return shadow.get(key)
let isFloor=m.name.startsWith("Hormigon");let mat=m.clone();mat.normalScale.multiplyScalar(.6)
if(people&&m.color.r<.017){let eye=new T.MeshBasicMaterial({color:0x120d19});shadow.set(key,eye);return eye}
mat.customProgramCacheKey=()=>people?'hero':isFloor?'floor':'room'
mat.onBeforeCompile=sh=>{
sh.vertexShader='varying vec3 P;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nP=transformed;\n#ifdef USE_INSTANCING\nP=(instanceMatrix*vec4(P,1.)).xyz;\n#endif\nP=(modelMatrix*vec4(P,1.)).xyz;')
sh.uniforms.reflTex={value:isFloor?rt.texture:null};sh.uniforms.vp={value:vp};sh.uniforms.shine=strength;sh.fragmentShader='uniform sampler2D reflTex;uniform mat4 vp;uniform float shine;varying vec3 P;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 N=inverseTransformDirection(normal,viewMatrix);
 vec3 V=normalize(cameraPosition-P);
 vec3 R=reflect(-V,N);
 float fres=pow(1.-max(0.,dot(N,V)),2.4);
 vec3 warm=vec3(1.,.39,.074);
 vec3 cool=vec3(.03,.84,.86);
 float back=smoothstep(-.38,.86,dot(N,normalize(vec3(1.,.51,-.73))));
 float top=smoothstep(.1,.98,N.y);
 float cold=smoothstep(.0,.9,dot(N,normalize(vec3(-1.,.24,-.55))));
 ${people?`
 float yellow=step(.38,diffuseColor.r-diffuseColor.b);
 float mask=step(.1,diffuseColor.b-diffuseColor.r);
 outgoingLight*=mix(.44,.73,yellow)+.24*mask;
 outgoingLight+=diffuseColor.rgb*(vec3(.056,.076,.086)+vec3(.29,.15,.02)*yellow+(.15+.08*yellow)*max(0.,N.z));
 outgoingLight+=diffuseColor.rgb*warm*.22*back;
 outgoingLight+=diffuseColor.rgb*cool*.25*cold;
 
 outgoingLight+=fres*(warm*(.08+back*2.16)+cool*cold*.8);
 outgoingLight+=.11*pow(max(0.,dot(R,normalize(vec3(-.3,1.,.4)))),16.);
 `:`
 float source=pow(max(0.,dot(R,normalize(vec3(.85,.34,-.45)))),18.);
 float pool=pow(.5+.5*cos(1.38*P.x+.2),6.)*pow(.5+.5*cos(2.33*P.z-2.5),2.);
 float hot=exp(-.72*abs(P.x-25.84))*exp(-.38*abs(P.z-8.68))+exp(-.94*abs(P.z-.45));
 outgoingLight*=vec3(.28,.43,.51)+.65*pool*cool+hot*warm*1.85;
 if(diffuseColor.r>diffuseColor.b*3.)outgoingLight+=diffuseColor.rgb*.24; outgoingLight+=fres*(.048*cool+back*.22*warm)+.06*source*warm;
 if(P.y<.004 && N.y>.95){
 vec2 B=P.xz+R.xz*(3.23/max(.035,R.y));
 float band=pow(.5+.5*cos(B.y*2.327-2.56),3.)*smoothstep(-.7,.2,cos((B.x-19.)*1.363));
 float a=length((P.xz-vec2(25.84,8.68))*vec2(1.22,.44));
 float d=length((P.xz-vec2(15.65,8.5))*vec2(1.43,.53));
 float grain=fract(52.982*fract(dot(floor(P.xz*145.),vec2(.06711,.00583))));
 outgoingLight*=.32;
 vec4 uvp=vp*vec4(P,1.);
 vec2 coord=uvp.xy/max(.001,uvp.w)*.5+.5+N.xz*.054;
 vec2 rad=vec2(.002,.006)*(roughnessFactor+.35);
 vec3 refl=(texture2D(reflTex,coord+rad).rgb+texture2D(reflTex,coord-rad).rgb+texture2D(reflTex,coord+vec2(rad.x,-rad.y)).rgb+texture2D(reflTex,coord+vec2(-rad.x,rad.y)).rgb)*.25;
 outgoingLight+=shine*refl*(.185+.29*fres);
 float streak=exp(-abs(P.x-25.4+.31*(P.z-8.5))*3.1-abs(P.z-9.)*.51);
 float stripes=sin(P.z*72.+grain*1.7)*.08+1.;
 outgoingLight+=warm*streak*.8*stripes;
 outgoingLight+= (.008+.073*fres)*cool*band*(.81+.19*grain)+warm*(.89*exp(-a*1.56)+.35*exp(-d*1.64))*(.92+.08*grain)+.006*cool*grain;
 }
 `}
 #include <opaque_fragment>
`)
}
shadow.set(key,mat);return mat}
for(let root of [base,line,pack,cast])root.traverse(o=>{
 if(!o.isMesh||o.material.emissiveIntensity>1)return
 o.castShadow=root!==base&&!o.name.startsWith('Planta');o.receiveShadow=true
 o.material=surf(o.material,root===cast)
})
let plane=new T.PlaneGeometry(1,1);plane.rotateX(-Math.PI/2)
function tex(isShadow){
 let c=document.createElement('canvas');c.width=c.height=128;let con=c.getContext('2d'),rad=con.createRadialGradient(64,64,0,64,64,64)
 for(let [q,a] of (isShadow?[[0,.87],[.35,.62],[.72,.14],[1,0]]:[[0,.9],[.18,.46],[.44,.16],[1,0]]))rad.addColorStop(q,'rgba(255,255,255,'+a+')')
 con.fillStyle=rad;con.fillRect(0,0,128,128);return new T.CanvasTexture(c)}
let mat=new T.MeshBasicMaterial({map:tex(true),transparent:true,color:0x040d16,depthWrite:false})
let blobs=new T.InstancedMesh(plane,mat,cast.children.length);blobs.frustumCulled=false;scene.add(blobs)
let glow=tex(false)
function halo(x,y,z,w,h,col,intensity,parent){
let a=new T.Sprite(new T.SpriteMaterial({color:col,opacity:intensity,map:glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
a.position.set(x,y,z);a.scale.set(w,h,1);parent.add(a)}
let neon=base.children.find(o=>o.name=='Cercha_Neon')
for(let z of [1.1,3.8,6.5,9.2])for(let x of [14.39,19,23.61,28.6])halo(x,3.14,z,3.2,1.24,0x11ede8,.42,neon)
for(let x of [12.16,25.85,26.15])for(let z of [1.6,4.35,8.68,11.36])halo(x,1.62,z,1.58,2.85,0xff690b,.73,base)
for(let x of [12.3,15.8,19.7,23.8,25.52])halo(x,1.4,.45,2.75,4.65,0xff8023,.46,base)
let tmp=new T.Matrix4()
return function update(cam){
 neon.visible=cam.position.y<3.6
 let i=0;for(let o of cast.children){
 if(!o.visible)continue
 let {x,y,z}=o.position,h=o.name.startsWith('Tecnico'),c=o.name.startsWith('Pio'),w=h?1.28:c?.54:.34
 if(y>.16)continue
 blobs.setMatrixAt(i++,tmp.makeScale(w,1,w*.72).setPosition(x,.005,z))}
 blobs.count=i;blobs.instanceMatrix.needsUpdate=true
 strength.value=0
 if(cam.position.y<2.32&&window.reflect!==false){
 mirror.copy(cam);mirror.position.y=-cam.position.y
 let dir=cam.getWorldDirection(new T.Vector3());dir.y*=-1
 mirror.up.set(0,-1,0);mirror.lookAt(dir.add(mirror.position));mirror.updateMatrixWorld()
 vp.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
 let hidden=scene.getObjectByName('Planta_1_geo_1')
 let save=floor.visible,save2=blobs.visible;floor.visible=false;blobs.visible=false
 ren.shadowMap.autoUpdate=false;ren.setRenderTarget(rt);ren.render(scene,mirror);ren.setRenderTarget(null);ren.shadowMap.autoUpdate=true
 floor.visible=save;blobs.visible=save2;strength.value=1.
 }
}}
