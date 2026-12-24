import {dressVisitor} from './wardrobe.js'
export const sizes=[.85,.69,1.12]

export function monster(kind,variant){
 const node=document.createElement('i')
 const id='ABC'[kind]+(variant+1),src='monsters/'+id
 node.style.setProperty('--motion','url("'+src+'.webp")')
 node.style.setProperty('--still','url("'+src+'.png")')
 dressVisitor(node,id)
 return node
}
