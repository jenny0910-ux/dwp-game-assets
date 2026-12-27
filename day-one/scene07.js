import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {lightScene} from './look07.js'
import {batch} from './batch07.js'
export async function createFactory(renderer,base='https://raw.githubusercontent.com/jenny0910-ux/dwp-game-assets/main/day-one/',load,actors=[
 ['hero','Pio',28.48,10.03,.174],['worker','Tecnico',26.9,9.55,1],
 ['chick','Norte',27.6,10.55,.216],['chick','Norte',28.12,9.6,.21],['chick','Norte',27.12,10.02,.22]
]){
 const loader=new GLTFLoader()
 const names=['factory','escape','hero','worker','chick']
 const glbs=Object.fromEntries(await Promise.all(names.map(async n=>[n,await (load?load(n):loader.loadAsync(base+n+'07.glb'))])))
 const {scene,animations}=glbs.factory
 const factory=new T.AnimationMixer(scene)
 const alarm=factory.clipAction(animations[0])
 alarm.setLoop(T.LoopOnce,1);alarm.clampWhenFinished=true;alarm.play();factory.setTime(animations[0].duration)
 const cast=scene.getObjectByName('Reparto_9')
 const pack=scene.getObjectByName('Expedicion_7')
 pack.add(glbs.escape.scene)
 const gate=new T.AnimationMixer(glbs.escape.scene)
 const controls=actors.map(([type,id,x,z,scale],i)=>{
 const actor=new T.Group();actor.name=id+'_'+i;actor.position.set(x,0,z);cast.add(actor)
 const model=glbs[type].scene.clone(true);model.scale.multiplyScalar(scale);actor.add(model)
 const mixer=new T.AnimationMixer(model)
 const clips=glbs[type].animations
 mixer.clipAction(T.AnimationClip.findByName(clips,'Idle')).play()
 return {actor,mixer,clips}
 })
 const light=lightScene(scene,renderer),refresh=batch(scene)
 function update(camera,dt){
 for(const a of controls)a.mixer.update(dt)
 gate.update(dt);refresh();light(camera)
 }
 return {scene,controls,factory,alarm,gate,gateClips:glbs.escape.animations,update}
}
