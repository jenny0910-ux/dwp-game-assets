import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export function batch(scene){
 const [base,line,pack,cast]=scene.children[0].children,units=[],staticParts=new Map()
 scene.updateMatrixWorld(true)
 const batches=new Map()
 for(let actor of cast.children.slice(1)) actor.traverse(m=>{
 if(!m.isMesh)return
 const key=m.geometry.uuid+'_'+m.material.color.getHex()
 if(!batches.has(key))batches.set(key,[])
 batches.get(key).push([actor,m])})
 for(let entries of batches.values()){
 if(entries.length<3)continue
 const source=entries[0][1]
 const b=new T.InstancedMesh(source.geometry,source.material,entries.length)
 b.receiveShadow=true;b.castShadow=true;b.frustumCulled=false
 scene.add(b);units.push([b,entries]);for(let [,m] of entries)m.visible=false}
 for(let root of [base,line,pack]) root.traverse(m=>{
 if(m.name=='Planta_1_geo'||!m.isMesh||!m.material.vertexColors||!m.name.match(/^(Panel|Tablero|Conductos|Esclusa|Bastidor|IslaLuz|LineaAire|Puesto|Canaleta|Embalaje|Planta|cab|rack|wash|stack|Cintas|Carrusel)_\d+_geo/))return
 let g=m.geometry.clone().applyMatrix4(m.matrixWorld)
 g.computeBoundingBox();let c=g.boundingBox.getCenter(new T.Vector3())
 let key=[m.material.uuid,Math.floor(c.x/12),Math.floor(c.z/12),m.castShadow].join()
 if(!staticParts.has(key))staticParts.set(key,[])
 staticParts.get(key).push([m,g])})
 for(let list of staticParts.values()){
 if(list.length<2)continue
 let geo=mergeGeometries(list.map(([m,g])=>g))
 if(!geo)continue
 let m=list[0][0],b=new T.Mesh(geo,m.material)
 b.castShadow=m.castShadow;b.receiveShadow=true;scene.add(b)
 for(let [m,g] of list){m.visible=false;g.dispose()}}
 return function(){
 cast.updateMatrixWorld(true)
 for(let [b,entries] of units){
 let i=0;for(let [actor,m] of entries)if(actor.visible)b.setMatrixAt(i++,m.matrixWorld)
 b.count=i;b.instanceMatrix.needsUpdate=true}
 }
}
