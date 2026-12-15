import fs from 'node:fs/promises';
import { Presentation, PresentationFile } from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';

const W=1280,H=720;
const C={bg:'#F6F5EF',green:'#29483D',green2:'#386454',sage:'#DCE8D8',sage2:'#A9BEA0',cream:'#FFFDF7',orange:'#D9845C',gold:'#E5B768',ink:'#24342D',muted:'#718078',line:'#E2E5DC',red:'#BD6B54',blue:'#8AA5B7'};
const FONT='Microsoft JhengHei';
const p=Presentation.create({slideSize:{width:W,height:H}});

function shape(slide,name,geo,x,y,w,h,fill,line='none',lw=0){
  return slide.shapes.add({geometry:geo,name,position:{left:x,top:y,width:w,height:h},fill,line:{style:'solid',fill:line,width:lw}});
}
function txt(slide,name,text,x,y,w,h,size=18,color=C.ink,bold=false,align='left'){
  const s=shape(slide,name,'textbox',x,y,w,h,'none'); s.text=text;
  s.text.style={typeface:FONT,fontSize:`${size}pt`,color,bold,alignment:align}; return s;
}
function rr(slide,name,x,y,w,h,fill,r=18,line='none',lw=0){return shape(slide,name,'roundRect',x,y,w,h,fill,line,lw);}
function circle(slide,name,x,y,d,fill,line='none',lw=0){return shape(slide,name,'ellipse',x,y,d,d,fill,line,lw);}
function base(slide,index,kicker='操作流程'){
  slide.background.fill=C.bg;
  txt(slide,'brand-mark','食',64,31,40,38,19,C.cream,true,'center');
  circle(slide,'brand-disc',64,30,40,C.green);
  txt(slide,'brand-mark-top','食',64,31,40,38,18,C.cream,true,'center');
  txt(slide,'brand-name','中大食刻',113,31,145,25,15,C.green,true);
  txt(slide,'brand-en','NCU CAMPUS FOOD',114,55,180,16,8,C.muted,true);
  txt(slide,'scene-counter','操作流程',1035,40,100,20,9,C.muted,true,'right');
  txt(slide,'scene-counter-value',`${String(index).padStart(2,'0')} / 07`,1145,39,70,20,9,C.muted,true,'right');
  shape(slide,'footer-rule','rect',64,681,1152,1,C.line);
  txt(slide,'footer-copy',kicker,64,687,600,18,8,C.muted);
}
function phone(slide,screenTitle='挑選今天的好味道'){
  rr(slide,'app-window',632,82,584,570,C.cream,24,C.line,1);
  rr(slide,'app-topbar',632,82,584,62,C.green,24);
  // cover the bottom round corners of the top bar with the same fill
  shape(slide,'topbar-square','rect',632,118,584,26,C.green);
  txt(slide,'app-logo','食',654,96,36,34,16,C.cream,true,'center');
  circle(slide,'app-logo-disc',654,96,36,C.green2);
  txt(slide,'app-logo-label','食',654,96,36,34,16,C.cream,true,'center');
  txt(slide,'app-name','中大食刻',701,95,150,24,14,C.cream,true);
  txt(slide,'app-nav','找店家       管理者入口',986,102,205,18,9,'#E7EEE8',false,'right');
  txt(slide,'screen-title',screenTitle,666,163,505,32,18,C.green,true);
  return {x:666,y:205,w:505};
}
function chip(slide,name,label,x,y,w,selected=false,fill=undefined){
  rr(slide,name,x,y,w,38,fill||(selected?C.green:C.cream),14,selected?'none':C.line,selected?0:1);
  txt(slide,`${name}-text`,label,x+4,y+8,w-8,21,10,selected?C.cream:C.green,selected,'center');
}
function leftCopy(slide,eyebrow,title,body,step=''){
  txt(slide,'eyebrow',eyebrow.toUpperCase(),74,155,470,22,10,C.orange,true);
  txt(slide,'headline',title,74,205,505,122,31,C.green,true);
  txt(slide,'body-copy',body,74,354,488,120,16,C.muted,false);
  if(step){
    rr(slide,'step-pill',74,502,448,64,C.sage,18);
    txt(slide,'step-copy',step,96,521,408,29,13,C.green,true);
  }
}

// 1. Hook and product framing
{
  const s=p.slides.add(); base(s,1,'中大校園與後門商圈美食指南');
  txt(s,'cover-kicker','CENTRAL UNIVERSITY · FOOD GUIDE',74,155,490,24,10,C.orange,true);
  txt(s,'cover-title','今天，想吃點什麼？',74,214,535,114,37,C.green,true);
  txt(s,'cover-sub','一分鐘帶你用預算、距離和轉盤，\n找到中大附近的下一餐。',74,352,500,85,17,C.muted);
  rr(s,'cover-tag',74,488,310,45,C.green,16);
  txt(s,'cover-tag-text','手機優先 · 操作示意',92,500,277,23,11,C.cream,true,'center');
  // Food plate illustration made from editable shapes
  circle(s,'plate-shadow',892,166,244,'#EAE7DC');
  circle(s,'plate-outer',875,145,270,'#FFFFFF',C.line,2);
  circle(s,'plate-inner',905,175,210,'#F5F1E7','#EAE3D6',2);
  circle(s,'food-bowl',925,193,170,'#D8A65D');
  circle(s,'food-sauce',939,207,142,'#7F9B76');
  circle(s,'topping-1',959,225,40,C.orange);
  circle(s,'topping-2',1018,258,32,C.gold);
  circle(s,'topping-3',980,294,28,'#F3E8C9');
  circle(s,'topping-4',1044,315,26,C.red);
  txt(s,'food-label','附近好店',929,448,165,25,14,C.green,true,'center');
  txt(s,'food-note','校內與後門商圈',916,478,190,21,10,C.muted,false,'center');
}
// 2. Budget selection
{
  const s=p.slides.add();base(s,2);
  leftCopy(s,'01 · 先選預算','月底預算有限？\n先找價格合適的店。','依店家平均消費分區，先縮小選擇範圍，再看附近有哪些店。','篩選區間：$80 以下｜$81–150｜$151 以上');
  const a=phone(s,'選擇你的餐點預算');
  txt(s,'filter-label','平均消費',a.x,a.y,150,22,10,C.muted,true);
  chip(s,'price-low','$80 以下',a.x,a.y+32,112,false);
  chip(s,'price-mid','$81–150',a.x+124,a.y+32,112,true);
  chip(s,'price-high','$151 以上',a.x+248,a.y+32,112,false);
  rr(s,'filtered-card',a.x,a.y+94,a.w,240,'#F7F4EC',18,C.line,1);
  txt(s,'filter-result-label','符合預算的店家',a.x+22,a.y+110,250,22,10,C.muted,true);
  txt(s,'filter-shop-name','晚安丼屋',a.x+22,a.y+150,300,35,19,C.green,true);
  txt(s,'filter-shop-desc','平均消費 NT$145   ·   飯類',a.x+22,a.y+194,340,22,11,C.muted);
  txt(s,'filter-shop-status','營業中',a.x+22,a.y+230,110,21,10,C.green2,true);
  rr(s,'filter-open','查看店家',a.x+346,a.y+218,130,42,C.green,14);
  txt(s,'filter-open-label','查看詳情',a.x+356,a.y+229,110,20,10,C.cream,true,'center');
  txt(s,'demo-label','店家與價格為示範資料',a.x,a.y+354,a.w,18,8,C.muted,false,'right');
}
// 3. Nearby list and food type
{
  const s=p.slides.add();base(s,3);
  leftCopy(s,'02 · 找附近','不想走太遠？\n先看距離近的店。','清單依直線距離排序，也能選擇麵類、飯類或西餐，快速找到當下想吃的選項。','價位與餐點類型可以一起篩選');
  const a=phone(s,'附近好店');
  txt(s,'nearby-origin','以中央大學正門計距',a.x,a.y,270,20,9,C.muted);
  chip(s,'nearby-open','目前營業中',a.x+340,a.y-3,160,true);
  txt(s,'type-label','餐點類型',a.x,a.y+39,120,20,10,C.muted,true);
  chip(s,'type-noodle','麵類',a.x+105,a.y+32,82,true);
  chip(s,'type-rice','飯類',a.x+196,a.y+32,82,false);
  chip(s,'type-western','西餐',a.x+287,a.y+32,82,false);
  const items=[['禾日飯堂','飯類 · NT$125','202 公尺',C.sage],['轉角麵所','麵類 · NT$95','263 公尺','#F8E8D8'],['晚安丼屋','飯類 · NT$145','493 公尺','#E5EDF0']];
  items.forEach((it,i)=>{
    const y=a.y+91+i*91;rr(s,`near-card-${i}`,a.x,y,a.w,76,it[3],14,C.line,1);
    txt(s,`near-name-${i}`,it[0],a.x+16,y+11,210,23,12,C.green,true);
    txt(s,`near-desc-${i}`,it[1],a.x+16,y+42,280,18,9,C.muted);
    txt(s,`near-distance-${i}`,it[2],a.x+354,y+26,128,20,10,C.green2,true,'right');
  });
  txt(s,'near-demo','距離為直線距離；店家資訊為示範資料',a.x,a.y+372,a.w,18,8,C.muted,false,'right');
}
// 4. Wheel selection
{
  const s=p.slides.add();base(s,4);
  leftCopy(s,'03 · 選擇困難','還是不知道吃什麼？\n讓轉盤幫你決定。','轉盤只會抽出符合目前預算與篩選條件的店家，符合條件的店家至少兩家才能開始。','結果仍符合你剛才選的條件');
  const a=phone(s,'把選擇交給轉盤');
  txt(s,'wheel-budget','從 $81–150 價位符合條件的 4 家店中抽選',a.x+4,a.y,495,28,10,C.muted,false,'center');
  circle(s,'wheel-outer',a.x+111,a.y+38,282,'#F1E1CB',C.cream,5);
  circle(s,'wheel-inner',a.x+132,a.y+59,240,'#C98B64',C.cream,3);
  circle(s,'wheel-green',a.x+158,a.y+85,188,C.green2,C.cream,3);
  circle(s,'wheel-gold',a.x+184,a.y+111,136,C.gold,C.cream,3);
  circle(s,'wheel-center',a.x+226,a.y+153,52,C.cream,C.line,2);
  txt(s,'wheel-center-text','中大',a.x+228,a.y+169,48,20,9,C.green,true,'center');
  txt(s,'wheel-shop-1','禾日飯堂',a.x+126,a.y+151,102,22,9,C.cream,true,'center');
  txt(s,'wheel-shop-2','晚安丼屋',a.x+278,a.y+151,102,22,9,C.cream,true,'center');
  txt(s,'wheel-shop-3','轉角麵所',a.x+191,a.y+81,120,22,9,C.cream,true,'center');
  txt(s,'wheel-shop-4','巷口義麵',a.x+191,a.y+280,120,22,9,C.cream,true,'center');
  rr(s,'wheel-result',a.x+42,a.y+344,421,58,C.sage,16);
  txt(s,'wheel-result-label','今天就吃這家',a.x+57,a.y+350,180,17,9,C.muted,true);
  txt(s,'wheel-result-name','轉角麵所',a.x+57,a.y+369,250,24,14,C.green,true);
  txt(s,'wheel-demo','轉盤結果為示意，實際抽選為隨機',a.x,a.y+411,a.w,18,8,C.muted,false,'right');
}
// 5. Store details, actual example from the site
{
  const s=p.slides.add();base(s,5);
  leftCopy(s,'04 · 看店家詳情','開店前，先把資訊看清楚。','菜單、平均消費、每週營業時間與地圖連結集中在同一頁，方便你決定要不要出發。','範例：晚安丼屋 · 後門商圈');
  const a=phone(s,'店家資訊');
  txt(s,'detail-name','晚安丼屋',a.x,a.y,350,36,20,C.green,true);
  txt(s,'detail-meta','營業中   ·   飯類   ·   平均 NT$145',a.x,a.y+40,500,23,10,C.muted);
  rr(s,'hours-card',a.x,a.y+82,230,132,'#F5F2E8',16,C.line,1);
  txt(s,'hours-title','營業時間',a.x+15,a.y+95,180,19,10,C.green,true);
  txt(s,'hours-text','週一至週四 17:00–01:00\n週五、週六至 02:00\n週日 17:00–00:30',a.x+15,a.y+122,205,74,8,C.muted);
  rr(s,'menu-card',a.x+245,a.y+82,260,132,'#F5F2E8',16,C.line,1);
  txt(s,'menu-title','人氣菜單',a.x+260,a.y+95,190,19,10,C.green,true);
  txt(s,'menu-1','炙燒豬肉丼',a.x+260,a.y+123,160,19,9,C.ink);
  txt(s,'menu-price-1','NT$145',a.x+423,a.y+123,65,19,9,C.green2,true,'right');
  txt(s,'menu-2','唐揚雞丼',a.x+260,a.y+157,160,19,9,C.ink);
  txt(s,'menu-price-2','NT$155',a.x+423,a.y+157,65,19,9,C.green2,true,'right');
  rr(s,'map-button',a.x,a.y+230,505,47,C.green,14);
  txt(s,'map-button-label','在 Google Maps 查看',a.x+14,a.y+242,477,22,11,C.cream,true,'center');
  txt(s,'detail-demo','以上店名、營業時間及菜單為示範資料',a.x,a.y+294,505,19,8,C.red,true,'right');
}
// 6. Offers and anonymous tag reviews
{
  const s=p.slides.add();base(s,6);
  leftCopy(s,'05 · 學生優惠與評價','看優惠，也能留下\n匿名用餐心得。','詳情頁可查看優惠條件及示範碼，也能用必點或避雷標籤分享體驗，不必登入或填寫姓名。','評價目前只保存在這台瀏覽器');
  const a=phone(s,'晚安丼屋');
  rr(s,'offer-panel',a.x,a.y,a.w,150,'#F8E8D8',18,'#EBD2BE',1);
  txt(s,'offer-kicker','STUDENT PERK · DEMO',a.x+18,a.y+15,250,18,8,C.orange,true);
  txt(s,'offer-title','出示學生證加送小菜',a.x+18,a.y+42,450,30,15,C.green,true);
  txt(s,'offer-detail','每份主餐可兌換一份季節小菜',a.x+18,a.y+80,450,21,10,C.muted);
  rr(s,'offer-code-button',a.x+18,a.y+108,210,32,C.green,12);
  txt(s,'offer-code-button-text','出示 App 優惠券',a.x+26,a.y+115,194,18,9,C.cream,true,'center');
  txt(s,'offer-disclaimer','展示用優惠，尚未確認合作或串接核銷',a.x+240,a.y+114,245,19,8,C.red,false,'right');
  txt(s,'review-title','匿名標籤評價',a.x,a.y+173,320,26,14,C.green,true);
  chip(s,'tag-must','#必點推薦',a.x,a.y+211,123,true);
  chip(s,'tag-noodle','#份量超大',a.x+134,a.y+211,123,false,'#F5F2E8');
  chip(s,'tag-wait','#要等很久',a.x+268,a.y+211,123,false,'#F5F2E8');
  rr(s,'review-sample',a.x,a.y+267,a.w,80,'#F5F7F2',16,C.line,1);
  txt(s,'review-label','匿名同學 · 示範留言',a.x+16,a.y+278,260,18,9,C.muted,true);
  txt(s,'review-note','招牌丼飯很有飽足感。',a.x+16,a.y+304,465,23,11,C.ink);
  txt(s,'review-foot','短評最多 120 字，資料只存於目前瀏覽器',a.x,a.y+361,a.w,18,8,C.muted,false,'right');
}
// 7. Summary / brand close
{
  const s=p.slides.add();base(s,7,'結尾');
  txt(s,'end-kicker','NCU CAMPUS FOOD GUIDE',74,156,500,20,10,C.orange,true);
  txt(s,'end-title','少一點猶豫，\n更快找到下一餐。',74,209,548,142,33,C.green,true);
  txt(s,'end-body','從預算和餐點類型開始，\n找附近店家，再用轉盤替你做決定。',74,384,500,72,16,C.muted);
  const labels=[['預算篩選',74,492],['附近排序',239,492],['條件轉盤',404,492],['匿名評價',74,546],['店家詳情',239,546],['學生優惠',404,546]];
  labels.forEach((v,i)=>{rr(s,`end-chip-${i}`,v[1],v[2],146,38,i===2?C.green:C.sage,13);txt(s,`end-chip-text-${i}`,v[0],v[1]+5,v[2]+9,136,20,9,i===2?C.cream:C.green,true,'center');});
  rr(s,'end-device',785,124,362,474,C.cream,30,C.line,2);
  circle(s,'end-food-plate',847,190,236,'#F4F0E5',C.line,2);
  circle(s,'end-food-bowl',878,221,174,C.green2);
  circle(s,'end-food-top-1',912,251,48,C.orange);
  circle(s,'end-food-top-2',973,291,36,C.gold);
  circle(s,'end-food-top-3',925,330,30,'#F3E8C9');
  txt(s,'end-motto','為每一餐，少一點猶豫。',809,458,310,33,15,C.green,true,'center');
  txt(s,'end-disclaimer','店家、營業與優惠內容皆為展示範例',803,505,326,20,9,C.red,false,'center');
  txt(s,'end-link','yangyun-66.github.io/1204',803,547,326,20,9,C.muted,false,'center');
}

// Export slide renders for visual review and the intermediate PowerPoint used for MP4 rendering.
await fs.mkdir('tmp/video-render', {recursive:true});
for(let i=0;i<p.slides.items.length;i++){
  const blob=await p.export({slide:p.slides.getItem(i),format:'png',scale:1});
  await fs.writeFile(`tmp/video-render/slide-${String(i+1).padStart(2,'0')}.png`,new Uint8Array(await blob.arrayBuffer()));
}
const pptx=await PresentationFile.exportPptx(p);
await pptx.save('tmp/video-build/ncu-food-demo.pptx');
console.log('slides',p.slides.items.length,'pptx', 'tmp/video-build/ncu-food-demo.pptx');
