import {plantTrim} from './wardrobe.js'
const hybrids=['月牙旅店','奶蛙堡','风铃屋','鸢尾书屋','仙人掌堡','月光奶蛙','晚钟','月光手记','弦月掌','风铃奶蛙','书页奶蛙','扳手奶蛙','蓝铃书签','铃铛掌','扳手鸢尾']
// The sprite sheet lists the unique pairs in ascending parent order.
function pair(a,b){
 if(a>b)return pair(b,a)
 return a*(11-a)/2+b-a-1
}
const twins=['双层南瓜屋','双生奶蛋','双生奶蛙','双生风铃','双生鸢尾','双生仙人掌']
export function hybridName(a,b){return a===b?twins[a]:hybrids[pair(a,b)]}
// Rows on moon-dealers.png are arranged by character, not by planting order.
const characterArt=[5,1,null,null,null,0,6,7,8,2,3,4]
export function flower(kind,graft){
 let style='',sprite,id
 if(graft==null){
  sprite='s'+kind%6+(kind===1||kind===2?' bloom':'')
 }else if(kind===graft){
  sprite='evolved evo'+kind
  style='background-position:'+kind%3*50+'% '+Math.floor(kind/3)*100+'%'
 }else{
  id=pair(kind,graft)
  const character=characterArt[id]
  const i=character??id,cols=character==null?5:3
  sprite=character==null?'graft':'cross'
  style='background-position:'+i%cols*100/(cols-1)+'% '+Math.floor(i/cols)*50+'%'
 }
 return '<div class="specimen" aria-hidden="true"><i class="sprite '+sprite+'" style="'+style+'">'+plantTrim(kind,graft,id)+'</i></div>'
}
