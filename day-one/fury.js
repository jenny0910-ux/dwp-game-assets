import {AnimationMixer,LoopOnce} from 'three'
export function createFury(gltf,audioContext,buffer,onEnd=()=>{}){
 const root=gltf.scene,clip=gltf.animations.find(x=>x.name==='FeatherFury')
 if(!clip||Math.abs(clip.duration-buffer.duration)>.03)throw Error('Fury clip/audio mismatch')
 const mixer=new AnimationMixer(root),action=mixer.clipAction(clip)
 action.setLoop(LoopOnce,1);action.clampWhenFinished=true;root.visible=false
 let start=-Infinity,active=false
 const remaining=()=>Math.max(0,45-(audioContext.currentTime-start))
 function trigger(caught){
  if(!caught||active||remaining()>0||audioContext.state!=='running')return false
  const sound=audioContext.createBufferSource()
  sound.buffer=buffer;sound.connect(audioContext.destination)
  start=audioContext.currentTime;sound.start(start)
  action.reset().play();mixer.setTime(0);root.visible=true;active=true
  return true
 }
 function update(){
  if(!active)return
  const t=audioContext.currentTime-start
  mixer.setTime(Math.min(t,clip.duration))
  if(t>=clip.duration){active=false;root.visible=false;onEnd({stun:4,invulnerable:2})}
 }
 return {root,trigger,update,remaining,get active(){return active}}
}
