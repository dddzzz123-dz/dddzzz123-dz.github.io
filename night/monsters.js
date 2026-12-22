export const sizes=[.85,.69,1.12]

export function monster(kind,variant){
 const node=document.createElement('i')
 const src='monsters/'+'ABC'[kind]+(variant+1)
 node.style.setProperty('--motion','url("'+src+'.webp")')
 node.style.setProperty('--still','url("'+src+'.png")')
 return node
}
