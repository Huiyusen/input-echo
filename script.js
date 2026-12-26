(function(){
const Doc=document;
const ById=Id=>Doc.getElementById(Id);
const Esc=S=>String(S).replace(/[&<>"]/g,C=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[C]));
const Pick=Arr=>Arr[Math.floor(Math.random()*Arr.length)];

let Logs=[];
function AddLog(Chapter,Text){
  if(Chapter.startsWith('02')||Chapter.startsWith('03')){
   const old=Logs.find(l=>l.Chapter===Chapter);
   if(old){old.Text=Text;RenderLogs();return}
  }
  const Now=new Date();
  const Time=String(Now.getHours()).padStart(2,'0')+':'+String(Now.getMinutes()).padStart(2,'0');
  Logs.push({Chapter,Text,Time});
  RenderLogs();
}
function RenderLogs(){
  ById('LedgerCount').textContent=Logs.length;
  ById('Logs').innerHTML=Logs.length?Logs.map(X=>'<div class="LogItem"><span class="LogMeta">'+Esc(X.Chapter)+' · '+Esc(X.Time)+'</span>'+Esc(X.Text)+'</div>').join(''):'<div class="Note">每一次选择，都会留下不同的回声。</div>';
  ById('Summary').innerHTML=Logs.length?Logs.map(X=>'<div class="SummaryItem"><span class="logChapter">'+Esc(X.Chapter.split(' / ').pop())+'</span><span class="SummaryTime">'+Esc(X.Time)+'</span><span>'+Esc(X.Text)+'</span></div>').join(''):'<div class="Note">你的选择会留在回声账本里。</div>';
}

const Phrases=[
  {Html:'他认真<span class="Blank"></span>听着',Answer:'地',Why:'“认真地听着”中，“地”连接状语和动作。'},
  {Html:'她跑<span class="Blank"></span>很快',Answer:'得',Why:'“跑得很快”中，“得”连接动作和补充说明。'},
  {Html:'窗外<span class="Blank"></span>风景',Answer:'的',Why:'“窗外的风景”中，“的”连接修饰语和名词。'}
];
let PhraseIndex=0;
function SetPhrase(){
  PhraseIndex=Math.floor(Math.random()*Phrases.length);
  ById('QuizPhrase').innerHTML=Phrases[PhraseIndex].Html;
}
ById('QuizChoices').addEventListener('click',E=>{
  const Btn=E.target.closest('button[data-v]');
  if(!Btn)return;
  Doc.querySelectorAll('#QuizChoices .Choice').forEach(X=>X.classList.remove('Selected'));
  Btn.classList.add('Selected');pulse(ById('QuizPhrase'));
  const P=Phrases[PhraseIndex];
  const Ok=Btn.dataset.v===P.Answer;
  Doc.querySelector('.Blank').textContent=Btn.dataset.v;
  ById('QuizFeedback').textContent=Ok?'选择正确。你停下来辨认了它。':P.Why;
  ById('QuizFeedback').style.color=Ok?'#98cffe':'#edf6ff';
  ById('NextChoice').disabled=false;
  AddLog('02 / 选择','选择了「'+Btn.dataset.v+'」。'+(Ok?'用字正确。':P.Why));
});

let SelectedSuggestion='';
const type=ById('TypeInput'),row=ById('Suggestions'),feedback=ById('TypeFeedback');
const lexicon={
 '今天':['天气很好','想早点回家','有点想你','也想写封信'],
 '明天':['见','一起去看海吧','再试一次'],
 '你好':['，很高兴认识你','，好久不见','，最近过得好吗？'],
 '我想':['回家','念那段日子','给你写一封信','再试一次'],
 '喜欢':['你','下雨的夜晚','一个人散步'],
 '想念':['家乡','从前的你','夏天的风'],
 '谢谢':['你','你的耐心','你记得我'],
 '晚安':['，明天见','，做个好梦','，早点休息'],
 '提笔':['忘字','写信','时停了一下'],
 '输入':['法','文字','拼音'],
 '写字':['的习惯','越来越慢','的时候'],
 '汉字':['的笔画','书写','的来历'],
 '犹豫':['不决','了一下','了很久'],
 '忐忑':['不安','的心情'],
 '春天':['来了','的第一场雨','的风'],
 '如果':['可以','有一天','时间能倒流'],
 '再见':['，明天见','，朋友','，我的夏天']
};
Object.assign(lexicon,{"今天": ["天气很好", "想早点回家", "有点想你", "也想写封信", "过得怎么样？", "一起吃饭吧", "是个好日子", "终于放晴了", "你有空吗？", "想去散步"], "今天想": ["早点休息", "吃点好吃的", "出去走走"], "今天天气": ["真好", "有点凉", "怎么样？"], "今天我": ["想你了", "很开心", "学会了一个新字"], "今天天气很": ["好", "暖和", "舒服"], "明天": ["见", "会更好", "一起去看海吧", "再试一次", "你有空吗？"], "昨天": ["晚上", "的事情", "下了一场雨"], "现在": ["出发", "几点了", "还来得及"], "今晚": ["吃什么", "一起看电影吧", "月色真美"], "早上": ["好", "吃什么", "起得很早"], "早安": ["，新的一天", "，好梦初醒", "，记得吃早餐"], "晚上": ["好", "一起吃饭吧", "早点睡"], "中午": ["好", "吃什么", "一起吃饭"], "周末": ["快乐", "有什么安排", "一起出去玩吧"], "星期": ["一", "二", "三", "四", "五", "六", "天"], "今年": ["夏天", "的第一场雪", "过得真快"], "去年": ["冬天", "的今天", "去过那里"], "时间": ["过得真快", "不早了", "慢一点"], "以前": ["的我", "的朋友", "的事情"], "以后": ["再见", "还有机会", "会更好"], "最近": ["怎么样", "还好吗", "有点忙"], "好久": ["不见", "没有联系", "没回家了"], "好久不见": ["，你还好吗？", "，甚是想念", "，有空聚聚"], "天气": ["真好", "预报", "越来越冷了"], "下雨": ["了", "天", "的声音"], "下雪": ["了", "的日子", "天"], "太阳": ["出来了", "落山了", "很暖"], "月亮": ["出来了", "很圆", "爬上了树梢"], "夏天": ["的风", "来了", "的味道"], "秋天": ["的第一片落叶", "到了", "的颜色"], "冬天": ["的雪", "来了", "的早晨"], "朋友": ["你好", "圈", "之间"], "我们": ["一起回家吧", "好久没见了", "以后再聊", "去哪里？"], "你们": ["好", "在哪里", "在做什么"], "大家": ["好", "辛苦了", "晚安"], "你在": ["做什么", "哪里", "忙吗"], "你是": ["谁", "我的朋友", "认真的吗"], "你还": ["好吗", "记得吗", "在吗"], "你有": ["空吗", "时间吗", "什么想法"], "你要": ["去哪里", "不要一起", "来吗"], "你想": ["吃什么", "去哪儿", "说什么"], "你的": ["名字", "消息", "声音"], "我是": ["一名学生", "认真的", "来道别的"], "我的": ["朋友", "家乡", "梦想"], "我想你": ["了", "的时候", "，你呢？"], "我喜欢": ["你", "看书", "这样的天气"], "我爱": ["你", "我的家", "这座城市"], "我爱你": ["，一直都是", "，谢谢你", "，晚安"], "我在": ["这里", "等你", "回家的路上"], "我要": ["回家了", "出发了", "去上课"], "我也": ["是", "这么觉得", "很想你"], "我会": ["记住的", "继续努力", "等你"], "我有": ["一个问题", "点累了", "时间"], "我不": ["知道", "明白", "想放弃"], "我很": ["开心", "想你", "喜欢"], "我觉得": ["很好", "可以再试试", "有道理"], "我知道": ["了", "你很忙", "该怎么做"], "我希望": ["一切顺利", "你能来", "明天放晴"], "我想要": ["一杯咖啡", "回家", "的生活"], "想要": ["的答案", "说的话", "做的事"], "想你": ["了", "的时候", "的夜晚"], "想起": ["从前", "那天", "你的名字"], "记得": ["吃饭", "回家", "给我写信"], "忘记": ["了", "怎么写", "了时间"], "记忆": ["里", "中的你", "深处"], "希望": ["你开心", "如愿以偿", "一切都好"], "祝你": ["生日快乐", "一路顺风", "万事如意"], "生日": ["快乐", "礼物", "愿望"], "新年": ["快乐", "好", "愿望"], "快乐": ["的一天", "的时光", "的童年"], "开心": ["一点", "就好", "的事"], "心情": ["不错", "有点复杂", "很好"], "突然": ["想起", "发现", "很想你"], "终于": ["到家了", "等到你", "想起来了"], "因为": ["喜欢", "有你", "那件事"], "所以": ["呢", "我想试试", "我来了"], "但是": ["我还记得", "没关系", "我不知道"], "还是": ["算了", "想回家", "你好"], "可以": ["吗", "试试看", "一起去吗"], "可能": ["是吧", "会迟到", "还要等一会儿"], "应该": ["怎么写", "怎么办", "没问题"], "需要": ["帮忙吗", "多久", "什么"], "真的": ["吗", "很喜欢", "谢谢你"], "一定": ["要记得", "会好起来的", "要幸福"], "一起": ["去看海", "吃饭", "回家吧"], "加油": ["，你可以的", "，明天会更好", "吧"], "不用": ["谢", "担心", "着急"], "不好": ["意思", "说", "吗"], "对不起": ["，让你久等了", "，我来晚了", "，是我忘了"], "没关": ["系", "，不用担心"], "没有": ["关系", "问题", "时间"], "没事": ["的", "，别担心", "，慢慢来"], "好的": ["，谢谢", "，明天见", "，我知道了"], "知道": ["了", "吗", "怎么写"], "什么": ["时候", "意思", "都可以"], "怎么": ["了", "办", "写"], "为什么": ["会这样", "呢", "不试试"], "哪里": ["可以找到", "见", "有"], "什么时间": ["出发", "见面", "方便"], "请问": ["你有空吗", "现在几点", "怎么走"], "麻烦": ["你了", "了", "你帮我看看"], "辛苦": ["了", "你了", "一天了"], "回家": ["了", "的路上", "吃饭"], "吃饭": ["了吗", "的时候", "去吧"], "吃什么": ["好呢", "都行", "？"], "上班": ["去了", "的路上", "时间"], "下班": ["了", "回家", "后见"], "工作": ["顺利", "结束了", "计划"], "学习": ["汉字", "计划", "方法"], "学校": ["见", "的操场", "门口"], "考试": ["加油", "顺利", "结束了"], "老师": ["好", "辛苦了", "谢谢您"], "同学": ["们", "好", "聚会"], "妈妈": ["我想你了", "的手", "生日快乐"], "爸爸": ["妈妈", "的背影", "回来了"], "家乡": ["的味道", "的小路", "的风景"], "生活": ["中", "的意义", "越来越好"], "旅行": ["计划", "的意义", "日记"], "咖啡": ["店", "的香气", "好了吗"], "北京": ["天气", "的秋天", "欢迎你"], "上海": ["的夜景", "见", "天气"], "中国": ["传统文化", "汉字", "书法"], "中文": ["输入法", "书写", "学习"], "文字": ["的力量", "记录", "输入"], "拼音": ["输入法", "怎么写", "练习"], "输入法": ["候选词", "联想", "越来越智能"], "手写": ["汉字", "输入法", "的温度"], "书写": ["习惯", "练习", "的意义"], "笔画": ["顺序", "怎么写", "练习"], "提笔忘字": ["的时候", "怎么办", "的现象"], "打字": ["速度", "越来越快", "的习惯"], "键盘": ["输入", "上的字母", "声"], "手机": ["输入法", "没电了", "里的照片"], "电脑": ["输入法", "开机", "屏幕"], "人工": ["智能", "服务", "客服"], "设计": ["方案", "作品", "灵感"], "网站": ["设计", "页面", "开发"], "动画": ["效果", "设计", "演示"], "测试": ["一下", "输入", "功能"], "欢迎": ["光临", "回家", "你来"], "第一次": ["见面", "写信", "听说"], "写信": ["给你", "的时候", "的人"], "写下": ["你的名字", "这句话", "来"], "名字": ["怎么写", "的由来", "是什么"], "答案": ["是什么", "在哪里", "就在这里"], "沉默": ["了一会儿", "不语", "的时候"], "温柔": ["的风", "的人", "的声音"], "遗憾": ["的是", "没能见到你", "也很美"], "自由": ["自在", "地飞翔", "的感觉"], "未来": ["可期", "的生活", "的自己"], "梦想": ["成真", "的力量", "从这里开始"], "再来": ["一次", "一遍", "一杯"]});
Object.assign(lexicon,{
 猫咪:['在睡觉','喜欢晒太阳','跑到窗边了'],小猫:['睡着了','在窗台上','好可爱'],小狗:['摇着尾巴','在等我回家','跑了过来'],
 明天早上:['见','一起吃早餐','几点出发'],我想去:['看海','旅行','图书馆','散步'],我今天:['很开心','想早点回家','有点累'],
 我们一起:['去看海吧','吃晚饭吧','写封信吧'],我想吃:['火锅','面条','冰淇淋'],你今天:['过得怎么样？','有空吗？','想吃什么？'],
 想去:['看看世界','海边','旅行'],爱你:['到永远','的每一天','如初'],明天见:['，晚安','，路上小心','，别迟到'],
 早上好:['，新的一天开始了','，今天也要加油','，吃早餐了吗？'],早晨:['的阳光','好','的风'],漂亮:['的花','的风景','极了'],
 想吃:['点什么','火锅','一碗面'],吃饭了:['吗？','，等会儿聊','，你呢？'],吃饭了吗:['？','，要不要一起？','，我刚到家'],
 你喜欢:['什么','看书吗','听什么歌'],作业:['写完了吗','好多','还没写完'],加班:['到很晚','结束了','辛苦了'],
 休息:['一下','一会儿','好了再出发'],开心吗:['？','，今天过得怎么样？'],压力:['很大','有点大','慢慢减轻了'],
 早起:['的习惯','去跑步','的一天'],明白:['了','你的意思','自己的心意'],谢谢你:['的帮助','一直陪着我','还记得我'],
 你知道:['吗','答案吗','我在想什么吗'],你好吗:['？','，好久没见了','，最近怎么样？'],那天:['下了一场雨','我们见面了','的风很轻'],
 记忆里:['的夏天','的家乡','的那个人'],好想:['你','回家','再见你一面'],难过:['的时候','的事情','也没关系']
});
const corrections={'犹预':'犹豫','忧豫':'犹豫','辩接':'辩解','辨解':'辩解','徘回':'徘徊','徘怀':'徘徊','尴介':'尴尬','以经':'已经','因该':'应该','在见':'再见','提笔忘自':'提笔忘字','迫不急待':'迫不及待','再接再励':'再接再厉','一愁莫展':'一筹莫展','按步就班':'按部就班','不知所错':'不知所措'};
let lastValue=null,page=0,all=[],composing=false;
const forward=ById('NextSuggest'),py=ById('pronounce'),more=ById('More'),refresh=ById('Refresh');
function showBatch(){
 row.replaceChildren();
 const val=lastValue;
 const batch=all.slice(page*4,page*4+4);
 if(SelectedSuggestion!==val&&!batch.includes(SelectedSuggestion))SelectedSuggestion=val;
 for(const s of [...batch,val]){
  const b=Doc.createElement('button');b.className='SuggestChip';b.textContent=s===val?'保留原文':s;
  b.classList.toggle('Active',SelectedSuggestion===s);
  b.setAttribute('aria-pressed',String(SelectedSuggestion===s));
  b.onclick=()=>{
   if(type.value.trim()!==val){detect();return}
   SelectedSuggestion=s;forward.disabled=(s.match(/\p{Script=Han}/gu)||[]).length<2;
   for(const el of row.children){el.classList.toggle('Active',el===b);el.setAttribute('aria-pressed',String(el===b))}
   feedback.textContent=(s===val?'保留了原文':'选择了')+'「'+s+'」';pulse(feedback)
  };
  row.append(b)
 }
 more.hidden=all.length<=4;forward.disabled=(SelectedSuggestion.match(/\p{Script=Han}/gu)||[]).length<2;
}
function detect(force=false){
 const val=type.value.trim();
 if(force!==true&&val===lastValue)return;
 lastValue=val;page=0;all=[];SelectedSuggestion='';forward.disabled=true;
 row.replaceChildren();more.hidden=true;feedback.textContent='';py.textContent='';
 if(!val){row.textContent='输入两个汉字试试，比如「今天」。';return}
 const han=val.match(/\p{Script=Han}/gu)||[];
 if(!han.length){row.textContent='请先输入汉字。';return}
 const typo=Object.keys(corrections).find(k=>val.includes(k));
 const stem=val.replace(/[，。！？、,.!?\s]+$/u,'');
 const add=s=>{if(s&&s!==val&&!all.includes(s))all.push(s)};
 if(typo)add(val.replace(typo,corrections[typo]));
 for(let n=Math.min(8,stem.length);n>=1;n--){
  const key=stem.slice(-n);
  if(lexicon[key]){lexicon[key].forEach(v=>add(stem+v));break}
  const terms=window.commonTerms?.[key];
  if(terms&&(n>=2||stem.length===1)){terms.forEach(v=>add(stem+v));break}
 }
 if(!all.length&&!typo&&stem){
  for(const key of Object.keys(lexicon)){
   if(!stem.startsWith(key)&&!key.startsWith(stem))continue;
   for(const tail of lexicon[key])if((key+tail).startsWith(stem))add(key+tail)
  }
 }
 if(all.length===0)['，你还记得吗？','，我想把它写下来。','，让我想起了从前。','，你怎么看？'].forEach(v=>add(stem+v));
 SelectedSuggestion=val;forward.disabled=han.length<2;
 showBatch();
 feedback.textContent=han.length<2?'再输入一个字，或选择一个完整词语。':typo?'可能想写「'+corrections[typo]+'」？请核对。':'可直接继续，也可以选一句。';
 try{py.textContent=window.pinyinPro.pinyin(val)}catch{py.textContent=val==='今天'?'jīn tiān':''}
}
more.onclick=()=>{page=(page+1)%Math.ceil(all.length/4);showBatch();feedback.textContent=SelectedSuggestion===lastValue?'可直接继续，也可以选一句。':'已选择「'+SelectedSuggestion+'」';pulse(row)};
refresh.onclick=()=>{detect(true);pulse(row)};
function syncInput(){detect();requestAnimationFrame(()=>detect());setTimeout(()=>detect(),90)}
type.addEventListener('compositionstart',()=>{composing=true});
type.addEventListener('compositionend',()=>{composing=false;syncInput()});
for(const event of ['input','change','keyup','paste','cut','focus','blur','compositionupdate'])type.addEventListener(event,syncInput);
setInterval(()=>{if(!Doc.hidden&&ById('s4').classList.contains('Active')&&type.value.trim()!==lastValue)detect()},160);
type.onkeydown=e=>{if(e.key==='Enter'&&!composing&&!e.isComposing&&e.keyCode!==229){e.preventDefault();detect();row.querySelector('button')?.focus()}};
forward.onclick=()=>{
 detect();if(!SelectedSuggestion||forward.disabled)return;
 AddLog('03 / 候选',SelectedSuggestion===type.value.trim()?'保留了原文「'+SelectedSuggestion+'」。':'从「'+type.value.trim()+'」选到了「'+SelectedSuggestion+'」。');
 ShowScreen(5)
};
const Words=[
  {Word:'犹豫',Py:'yóu yù'},
  {Word:'辩解',Py:'biàn jiě'},
  {Word:'惆怅',Py:'chóu chàng'},
  {Word:'忐忑',Py:'tǎn tè'},
  {Word:'尴尬',Py:'gān gà'},
  {Word:'徘徊',Py:'pái huái'}
];
for(const Word of '遗憾 温柔 沉默 自由 想念 愤怒 散步 朋友 记忆 键盘 书写 习惯 清晨 黄昏 旅行 告别 柔软 偶然 窗户 瞬间 缘分 相遇 喜欢 勇敢 微笑 眼睛 熟悉 蝴蝶 蜻蜓 蔚蓝 晴朗 落叶 晚霞 圆满 幸福 感谢 牵挂 愿望 糊涂 骄傲 谦虚 鼓励 繁忙 安静 慌张 解释 观察 聪明 答案 脚步 思绪 故事'.split(' ')){
 if(typeof window.pinyinPro?.pinyin==='function')Words.push({Word,Py:window.pinyinPro.pinyin(Word)})
}
let currentWord=null,history=[],stroke=null,generation=0,reader=null,checked=false,logged=false;
const Pad=ById('Pad'),pen=Pad.getContext('2d'),echo=ById('WriteEcho'),next=ById('NextWrite'),answer=ById('Answer');
function SizePad(){
 const r=Pad.getBoundingClientRect();if(!r.width)return;
 const d=Math.min(devicePixelRatio,3);
 Pad.width=r.width*d;Pad.height=r.height*d;
 pen.setTransform(Pad.width/600,0,0,Pad.height/300,0,0);redraw()
}
function redraw(){
 pen.clearRect(0,0,600,300);pen.lineCap='round';pen.lineJoin='round';pen.strokeStyle='#ecf7ff';pen.lineWidth=5;
 for(const s of history){
  pen.beginPath();const off=s.side*300;
  for(let p of s.points)pen.lineTo(p[0]+off,p[1]);pen.stroke()
 }
 ById('Undo').disabled=!history.length;
 ById('Check').disabled=![0,1].every(i=>history.some(s=>s.side===i))
}
function clearResult(){
 generation++;checked=false;answer.hidden=true;next.disabled=true;ById('inkResult').textContent='';
 echo.textContent='按拼音写下两个字，写完再检测。';ById('Check').textContent='检测手写';redraw()
}
function newWord(){
 currentWord=currentWord?Words[(Words.indexOf(currentWord)+1)%Words.length]:Words[0];
 history=[];logged=false;ById('Pinyin').textContent=currentWord.Py;
 answer.textContent=currentWord.Word;clearResult()
}
function point(e){
 const r=Pad.getBoundingClientRect();return [(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*300/r.height]
}
Pad.onpointerdown=e=>{
 if(stroke||e.button!==0)return;e.preventDefault();
 let [x,y]=point(e),side=+(x>=300);stroke={id:e.pointerId,side,points:[[x-side*300,y]]};history.push(stroke);
 Pad.setPointerCapture(e.pointerId);clearResult()
};
Pad.onpointermove=e=>{
 if(!stroke||stroke.id!==e.pointerId)return;
 let [x,y]=point(e);x=Math.min(298,Math.max(2,x-stroke.side*300));y=Math.min(298,Math.max(2,y));
 let [a,b]=stroke.points.at(-1);if(Math.hypot(x-a,y-b)<1.6)return;
 stroke.points.push([x,y]);redraw()
};
Pad.onpointerup=Pad.onlostpointercapture=Pad.onpointercancel=e=>{
 if(!stroke||stroke.id!==e.pointerId)return;
 const pts=stroke.points;if(pts.length===1)pts.push([pts[0][0]+3,pts[0][1]+3]);
 stroke=null;redraw()
};
ById('Undo').onclick=()=>{history.pop();clearResult()};
ById('ClearPad').onclick=()=>{history=[];clearResult()};
for(let i of [0,1])ById('clear'+i).onclick=()=>{history=history.filter(s=>s.side!==i);clearResult()};
ById('NewWord').onclick=newWord;
function reveal(){
 generation++;answer.hidden=false;next.disabled=false;ById('Check').textContent='检测手写';redraw();
 if(!checked){echo.textContent='已显示正确写法，可对照后重写。';ById('inkResult').textContent=''}
}
ById('Reveal').onclick=reveal;
function failed(){generation++;echo.textContent='暂时无法识别，请重试或查看答案。';reader?.terminate();reader=null;ById('Check').textContent='重新检测';redraw()}
ById('Check').onclick=()=>{
 const ink=[0,1].map(i=>history.filter(s=>s.side===i).map(s=>s.points));
 if(ink.some(s=>!s.length))return;
 if(ink.some(s=>s.length>40)){echo.textContent='单格笔画太多，请清空该格重写。';return}
 const id=++generation;
 echo.textContent='正在识别两格笔迹…';ById('Check').disabled=true;
 try{
 if(!reader){reader=new Worker('vendor/reader.js');reader.onerror=failed}
 reader.onmessage=({data})=>{
 if(data.id!==generation)return;if(data.error)return failed();
 let raw=data.result.map(a=>a[0]||'？').join(''),goal=currentWord.Word;
 let states=data.result.map((a,i)=>a[0]===goal[i]?'匹配':a.includes(goal[i])||!a.length?'待确认':'未匹配');
 checked=true;reveal();
 ById('inkResult').textContent='识别为「'+raw+'」';
 echo.textContent=raw===goal?'两个字都匹配。':('左格'+states[0]+'，右格'+states[1]+'。识别可能有误，可单格重写。');
 ById('Check').textContent='重新检测';
 const record='手写「'+goal+'」，识别为「'+raw+'」。';
 if(Logs.includes(logged)){logged.Text=record;RenderLogs()}
 else{AddLog('04 / 手写',record);logged=Logs.at(-1)}
 };
 reader.postMessage({id,ink});
 setTimeout(()=>{if(id===generation)failed()},10000)
 }catch{failed()}
};
next.onclick=()=>{if(!logged){AddLog('04 / 手写','查看了「'+currentWord.Word+'」的写法。');logged=Logs.at(-1)}ShowScreen(6)};
const WordItems=Array.from(Doc.querySelectorAll('.Word'));
let WordsTouched=false;
function ResetWords(){
  WordItems.forEach(Item=>{
    Item.textContent=Item.dataset.word;
    Item.classList.remove('Gone','Back');
    Item.dataset.state='word';
  });
  const Silent=WordItems.find(Item=>Item.dataset.word==='沉默');
  if(Silent){
    Silent.textContent=Silent.dataset.py;
    Silent.classList.add('Gone');
    Silent.dataset.state='gone';
  }
  syncWords();ById('WordEcho').textContent='词语的去留，也是一种选择。';
}
function removeWord(item){
  const Alive=WordItems.filter(Item=>Item.dataset.state==='word');
  if(!Alive.length){
    ById('WordEcho').textContent='这里已经没有可以删去的词了。';
    return;
  }
  const Target=item||Pick(Alive);
  const W=Target.dataset.word;lastWord=W;
  Target.textContent=Target.dataset.py;
  Target.classList.remove('Back');
  Target.classList.add('Gone');
  Target.dataset.state='gone';
  ById('WordEcho').textContent='你删去了「'+W+'」，它只剩下一串拼音。';
  AddLog('05 / 去留','删除了一个词：「'+W+'」。');
  pulse(Target);syncWords();WordsTouched=true;
  ById('NextWords').disabled=false;
};
function restoreWord(item){
  const Lost=WordItems.filter(Item=>Item.dataset.state==='gone');
  if(!Lost.length){
    ById('WordEcho').textContent='没有被删去的词，等你去救。';
    return;
  }
  const Target=item||Pick(Lost);
  const W=Target.dataset.word;lastWord=W;
  Target.textContent=W;
  Target.classList.remove('Gone');
  Target.classList.add('Back');
  Target.dataset.state='word';
  setTimeout(()=>Target.classList.remove('Back'),900);
  ById('WordEcho').textContent='你把「'+W+'」救了回来。它不必是高频词，也值得被表达。';
  AddLog('05 / 去留','救回了一个词：「'+W+'」。');
  pulse(Target);syncWords();WordsTouched=true;
  ById('NextWords').disabled=false;
};

ById('DeleteWord').onclick=()=>removeWord();
ById('SaveWord').onclick=()=>restoreWord();
WordItems.forEach(el=>el.onclick=()=>el.dataset.state==='gone'?restoreWord(el):removeWord(el));
const calm=matchMedia('(prefers-reduced-motion:reduce)');
function pulse(el){
 if(!calm.matches)el.animate([{opacity:.22,filter:'blur(5px)',transform:'translateY(6px)'},{opacity:1,filter:'blur(0)',transform:'none'}],{duration:410,easing:'ease-out'})
}
function syncWords(){
 ById('DeleteWord').disabled=!WordItems.some(el=>el.dataset.state==='word');
 ById('SaveWord').disabled=!WordItems.some(el=>el.dataset.state==='gone');
}
Doc.querySelectorAll('aside [data-page]').forEach(b=>b.onclick=()=>{
 const n=Number(b.dataset.page);
 if(n!==Screen)ShowScreen(n)
});
const fog=Doc.querySelector('.mist');
'sh i an a zh en xiang c g ui j ang n t k in a yin ong s ei i l x uan yu o w en g ou h e ch eng un'.split(' ').forEach((x,i)=>{
 const el=Doc.createElement('span');el.textContent=x;
 el.style.cssText='left:'+((i*37.56+9)%96)+'%;top:'+((i*17.32+4)%98)+'%;animation-delay:-'+i*.71+'s;font-size:'+(11+i%6)+'px';
 fog.append(el)
});
let Screen=1,queued=0,locked=false,lastWord='';
const stage=Doc.querySelector('.Stage');
const pages=[...Doc.querySelectorAll('.Screen')];
const footers=pages.map(page=>{
 const footer=page.querySelector('.ScreenActions');
 if(footer){footer.hidden=true;stage.append(footer)}
 return footer
});
function ShowScreen(N){
 if(locked){queued=N;return;}
 if(calm.matches||N===Screen){mount(N);return}
 locked=true;stage.inert=true;ById('LedgerBtn').inert=true;
 window.flood(()=>{
  mount(N);
  stage.inert=false;
  if(N===2)ById('s2').style.opacity='0';
 },()=>{
  stage.inert=false;ById('LedgerBtn').inert=false;locked=false;
  ById('s'+N).focus({preventScroll:true});
  if(N===2){playHands(true);ById('s2').style.opacity=''}
  if(queued){const dest=queued;queued=0;if(dest!==Screen)ShowScreen(dest)}
 });
}
function mount(N){
 ById('Page').dataset.view=N;
 footers.forEach((el,i)=>{if(el)el.hidden=i!==N-1});
 Doc.querySelectorAll('aside button').forEach(b=>{
  if(+b.dataset.page===N)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')
 });
 if(N===8)ById('remember').textContent=lastWord?'刚才，你点过「'+lastWord+'」。':'想一个你很久没有写过的词。';
 window.scene(N);

  const from=Screen; Screen=N;
  Doc.querySelectorAll('.Screen').forEach((El,I)=>El.classList.toggle('Active',I===N-1));
  ById('progress').style.transform='scaleX('+(N-1)/7+')';
  Doc.documentElement.style.setProperty('--sweep',N>from?'22px':'-22px');
  ById('prevScene').onclick=()=>ShowScreen(1);
  const Cur=ById('s'+N);
  if(Cur){Cur.scrollTop=0;Cur.setAttribute('tabindex','-1');Cur.focus({preventScroll:true})}
  playHands(N===2&&!locked);


  if(N===4)syncInput();
  if(N===5){if(!currentWord)newWord();SizePad();}
}
ById('StartBtn').onclick=()=>resetSession(2);
ById('NextScene').onclick=()=>ShowScreen(3);
ById('PrevChoice').onclick=()=>ShowScreen(2);
ById('NextChoice').onclick=()=>ShowScreen(4);
ById('PrevSuggest').onclick=()=>ShowScreen(3);
ById('PrevWrite').onclick=()=>ShowScreen(4);

ById('PrevWords').onclick=()=>ShowScreen(5);
ById('NextWords').onclick=()=>ShowScreen(7);

const modal=ById('LedgerModal');
function ledger(open){
 modal.classList.toggle('Show',open);
 Doc.querySelector('.Stage').inert=open;
 ById('LedgerBtn').inert=open;
 ById(open?'CloseLedger':'LedgerBtn').focus({preventScroll:true})
}
ById('LedgerBtn').onclick=()=>ledger(true);
ById('CloseLedger').onclick=()=>ledger(false);
ById('LedgerModal').addEventListener('click',E=>{
  if(E.target===ById('LedgerModal'))ledger(false);
});
Doc.addEventListener('keydown',E=>{
  if(E.key==='Escape'&&modal.classList.contains('Show'))ledger(false);
});

ById('Restart').onclick=()=>{newWord();ShowScreen(5)};
function resetSession(dest){
  lastWord='';Logs=[];
  RenderLogs();
  Doc.querySelectorAll('#QuizChoices .Choice').forEach(X=>X.classList.remove('Selected'));
  ById('QuizFeedback').textContent='选一个你认为准确的字。';
  ById('QuizFeedback').style.color='#98cffe';
  ById('NextChoice').disabled=true;
  SetPhrase();
  ById('TypeInput').value='';
  ById('Suggestions').innerHTML='<span class="Note">输入后，候选词会出现在这里。</span>';
  ById('TypeFeedback').textContent='';
  ById('NextSuggest').disabled=true;
  detect(true);
  ResetWords();
  WordsTouched=false;
  ById('NextWords').disabled=true;
  currentWord=null;generation++;history=[];stroke=null;ShowScreen(dest);
};
ById('toEnd').onclick=()=>ShowScreen(8);
ById('toEcho').onclick=()=>ShowScreen(7);
ById('backWords').onclick=()=>ShowScreen(6);
ById('again').onclick=()=>{newWord();ShowScreen(5)};
ById('Finish').onclick=()=>ShowScreen(1);

let ResizeTimer=null;
window.addEventListener('resize',()=>{
  clearTimeout(ResizeTimer);
  ResizeTimer=setTimeout(()=>{

    if(Screen===5)SizePad();
  },200);
});

SetPhrase();
RenderLogs();
ResetWords();
ShowScreen(1);

})();
