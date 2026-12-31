// 一个对象就是一格。新作品可只写 {title:'...',url:'https://...',category:'生活'}。
// slot 为可选固定格号（从 1 开始），不填就用空格。items 是同一作品下的入口，不另占格。
const site='https://dddzzz123-dz.github.io/', repo='https://github.com/dddzzz123-dz/'
const page=(title,slug)=>({title,url:site+slug+'/'})
const plugin=(title,slug,desc)=>({title,url:repo+slug,desc,external:true,zip:repo+slug+'/archive/refs/heads/main.zip'})
export const projects=[
 {title:'通勤租房',category:'生活',slot:2,kind:0,
  items:[page('深圳 · 罗湖','luohu-rental-map'),page('北京 · 北沙滩','beishatan-rental-map'),
   {title:'通勤租房 Skill',url:repo+'metro-rental-research-skill',desc:'两张地图背后的找房方法，可以交给 Agent 使用。',external:true,copy:true}]},
 {title:'奶蛋桌宠',category:'兴趣',slot:11,kind:1,
  items:[{title:'奶蛋桌宠',url:site+'naidan/',live:true}]},
 {title:'打把牌',category:'兴趣',slot:25,kind:2,
  items:[{title:'打把牌',url:'../game/'}]},
 {title:'奶娃扭蛋',category:'兴趣',slot:9,kind:'gacha',
  items:[page('奶娃扭蛋','naiwa-gacha-web')]},
 {title:'选课板',category:'学习',slot:6,kind:3,
  items:[page('选课板','cityu-msaib-course-board')]},
 {title:'期末复习',category:'学习',slot:21,kind:4,
  items:[page('Python','is5312-study'),page('金融科技','EF5560-study'),page('数据分析','is6400-study'),page('AI 伦理','is5113-study')]},
 {title:'浏览器插件',category:'浏览器插件',slot:15,kind:5,
  items:[plugin('Pinterest','pinterest-collection-console','保存图片时，一起记录搜索词和尺寸。'),
   plugin('花瓣','huaban-downloader','保留队列、去重，下次接着采。'),
   plugin('站酷','zcool-downloader','从列表和详情页保存图片。'),
   plugin('wikiHow','wikihow-clipper','把文章批量保存为 Markdown。')]}
]

