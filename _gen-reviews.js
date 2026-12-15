/**
 * Rebuild affix-reviews.js with natural EN/ZH sentence pairs.
 * One sentence per derived word and per base (when present).
 * Lines are aligned so SENTENCE_MAP can index by word.
 */
const fs = require("fs");

eval(fs.readFileSync("affix-data.js", "utf8").replace("window.AFFIX_LESSONS", "global.AFFIX_LESSONS"));

function shortZh(s) {
  return String(s || "")
    .split(/[；;]/)[0]
    .trim();
}

function bareZh(s) {
  return shortZh(s).replace(/[的地得]$/g, "") || shortZh(s);
}

function article(word) {
  return /^[aeiou]/i.test(word) ? "an" : "a";
}

/** Hand overrides for words that fight generic templates */
const OVERRIDE = {
  exit: { en: "Please use the exit.", zh: "请走这个出口。" },
  previous: { en: "That was a previous meeting.", zh: "那是以前的一次会议。" },
  premise: { en: "Your premise is wrong.", zh: "你的前提是错的。" },
  prejudice: { en: "We should avoid prejudice.", zh: "我们应该避免偏见。" },
  predict: { en: "Can you predict the result?", zh: "你能预测结果吗？" },
  prepare: { en: "Please prepare for the test.", zh: "请为考试做好准备。" },
  preview: { en: "Please preview the lesson.", zh: "请预习这一课。" },
  progress: { en: "She made good progress.", zh: "她取得了很好的进步。" },
  proceed: { en: "Please proceed to the next step.", zh: "请继续进行下一步。" },
  promote: { en: "They want to promote the product.", zh: "他们想推广这个产品。" },
  produce: { en: "Factories produce cars.", zh: "工厂生产汽车。" },
  exclude: { en: "Do not exclude anyone.", zh: "不要把任何人排除在外。" },
  expose: { en: "Do not expose the secret.", zh: "不要泄露这个秘密。" },
  export: { en: "They export tea.", zh: "他们出口茶叶。" },
  expel: { en: "The school may expel him.", zh: "学校可能会开除他。" },
  inject: { en: "Nurses inject the medicine.", zh: "护士注射药物。" },
  include: { en: "Please include everyone.", zh: "请把每个人都包括进来。" },
  face: { en: "Wash your face.", zh: "洗一下你的脸。" },
  view: { en: "I like this view.", zh: "我喜欢这个景色。" },
  heat: { en: "I need more heat.", zh: "我需要更多热量。" },
  caution: { en: "Use caution here.", zh: "这里要小心。" },
  condition: { en: "Health is one condition.", zh: "健康是一个条件。" },
  historic: { en: "This is a historic place.", zh: "这是一个有历史意义的地方。" },
  judge: { en: "Do not judge too quickly.", zh: "不要太快下判断。" },
  determine: { en: "Please determine the date.", zh: "请确定日期。" },
  active: { en: "This person is active.", zh: "这个人很活跃。" },
  pose: { en: "Please pose for a photo.", zh: "请摆个姿势拍照。" },
  door: { en: "Please close the door.", zh: "请关门。" },
  side: { en: "Stand by my side.", zh: "站在我身边。" },
  land: { en: "They reached land.", zh: "他们登上了陆地。" },
  ward: { en: "The patient is in the ward.", zh: "病人在病房里。" },
  habit: { en: "Reading is a good habit.", zh: "阅读是一个好习惯。" },
  boyfriend: { en: "He is her boyfriend.", zh: "他是她的男朋友。" },
  wife: { en: "He loves his wife.", zh: "他爱他的妻子。" },
  member: { en: "She is a club member.", zh: "她是俱乐部成员。" },
  partner: { en: "He is my partner.", zh: "他是我的伙伴。" },
  mayor: { en: "The mayor spoke today.", zh: "市长今天发了言。" },
  colleague: { en: "She is my colleague.", zh: "她是我的同事。" },
  president: { en: "The president arrived.", zh: "总统到了。" },
  head: { en: "My head hurts.", zh: "我的头疼。" },
  arm: { en: "He raised his arm.", zh: "他举起了手臂。" },
  front: { en: "Please wait at the front.", zh: "请在前面等候。" },
  man: { en: "That man is kind.", zh: "那个人很友善。" },
  ground: { en: "Sit on the ground.", zh: "坐在地上。" },
  cast: { en: "Please cast the net.", zh: "请抛出渔网。" },
  tell: { en: "Please tell the truth.", zh: "请说实话。" },
  see: { en: "I can see the river.", zh: "我能看见那条河。" },
  warn: { en: "Please warn them early.", zh: "请提前警告他们。" },
  sight: { en: "The sight is beautiful.", zh: "这景色很美。" },
  war: { en: "War brings pain.", zh: "战争带来痛苦。" },
  graduate: { en: "She will graduate soon.", zh: "她很快就要毕业了。" },
  modern: { en: "This building is modern.", zh: "这座楼很现代。" },
  box: { en: "Open the box.", zh: "打开这个箱子。" },
  card: { en: "I need a card.", zh: "我需要一张卡片。" },
  mark: { en: "Please mark the answer.", zh: "请标记答案。" },
  natural: { en: "This food is natural.", zh: "这种食物是天然的。" },
  power: { en: "Knowledge is power.", zh: "知识就是力量。" },
  hero: { en: "He is a hero.", zh: "他是一名英雄。" },
  way: { en: "This is the best way.", zh: "这是最好的办法。" },
  marine: { en: "Marine life is rich.", zh: "海洋生物很丰富。" },
  merge: { en: "The two roads merge.", zh: "这两条路会合了。" },
  conscious: { en: "He is still conscious.", zh: "他仍然有意识。" },
  region: { en: "This region is quiet.", zh: "这个地区很安静。" },
  union: { en: "They formed a union.", zh: "他们成立了一个联盟。" },
  form: { en: "Please fill in the form.", zh: "请填写表格。" },
  new: { en: "This idea is new.", zh: "这个想法是新的。" },
  write: { en: "Please write your name.", zh: "请写下你的名字。" },
  build: { en: "They build houses.", zh: "他们建造房屋。" },
  call: { en: "Please call me later.", zh: "请稍后再给我打电话。" },
  construct: { en: "Workers construct a bridge.", zh: "工人们建造一座桥。" },
  set: { en: "Please set the table.", zh: "请摆好桌子。" },
  arrange: { en: "Please arrange the chairs.", zh: "请安排好椅子。" },
  verse: { en: "Read this verse.", zh: "读一下这节诗。" },
  operate: { en: "Doctors operate carefully.", zh: "医生认真做手术。" },
  worker: { en: "He is a worker.", zh: "他是一名工人。" },
  league: { en: "Our team joined the league.", zh: "我们队加入了联盟。" },
  labor: { en: "Hard labor builds strength.", zh: "辛勤劳动增强力量。" },
  exist: { en: "Dinosaurs no longer exist.", zh: "恐龙不再存在。" },
  founder: { en: "She is the founder.", zh: "她是创始人。" },
  author: { en: "He is the author.", zh: "他是作者。" },
  star: { en: "I saw a bright star.", zh: "我看见一颗明亮的星星。" },
  plant: { en: "Please plant a tree.", zh: "请种一棵树。" },
  action: { en: "We need action now.", zh: "我们现在需要行动。" },
  figure: { en: "Look at this figure.", zh: "看这个数字。" },
  script: { en: "Please read the script.", zh: "请读一下剧本。" },
  net: { en: "Fishermen use a net.", zh: "渔民使用渔网。" },
  national: { en: "This is a national holiday.", zh: "这是全国性节日。" },
  act: { en: "Please act now.", zh: "请现在就行动。" },
  mobile: { en: "This desk is mobile.", zh: "这张桌子可以移动。" },
  alarm: { en: "The alarm is loud.", zh: "警报声很大。" },
  focus: { en: "Please focus on study.", zh: "请专注于学习。" },
  pilot: { en: "The pilot is ready.", zh: "飞行员准备好了。" },
  bus: { en: "I take the bus.", zh: "我坐公交车。" },
  dress: { en: "She bought a dress.", zh: "她买了一条连衣裙。" },
  computer: { en: "I need a computer.", zh: "我需要一台电脑。" },
  social: { en: "Humans are social.", zh: "人类是社会性的。" },
  bacterial: { en: "This is a bacterial infection.", zh: "这是细菌感染。" },
  body: { en: "Exercise helps the body.", zh: "运动有益身体。" },
  claim: { en: "Do not claim too much.", zh: "不要声称太多。" },
  attack: { en: "Do not attack others.", zh: "不要攻击他人。" },
  charge: { en: "Please charge the phone.", zh: "请给手机充电。" },
  measure: { en: "We need a new measure.", zh: "我们需要一项新措施。" },
  part: { en: "This is an important part.", zh: "这是重要的一部分。" },
  tone: { en: "Watch your tone.", zh: "注意你的语气。" },
  drama: { en: "I like this drama.", zh: "我喜欢这部戏。" },
  cycle: { en: "Life is a cycle.", zh: "生命是一个循环。" },
  lingual: { en: "This skill is lingual.", zh: "这项技能与语言有关。" },
  angle: { en: "Look at this angle.", zh: "看这个角度。" },
  media: { en: "Media shapes opinions.", zh: "媒体影响观点。" },
  carefully: { en: "Please work carefully.", zh: "请认真工作。" },
  feels: { en: "He feels tired today.", zh: "他今天觉得累。" },
  object: { en: "What is this object?", zh: "这个物体是什么？" },
  place: { en: "This place is quiet.", zh: "这个地方很安静。" },
  invade: { en: "They tried to invade the city.", zh: "他们试图侵入这座城市。" },
  introduce: { en: "Please introduce yourself.", zh: "请介绍一下你自己。" },
  involve: { en: "Do not involve him in this.", zh: "不要把他卷进这件事。" },
  insert: { en: "Please insert the key.", zh: "请插入钥匙。" },
  inhabit: { en: "Birds inhabit the forest.", zh: "鸟类栖息在森林里。" },
  postpone: { en: "We must postpone the meeting.", zh: "我们必须推迟会议。" },
  supervise: { en: "Teachers supervise the exam.", zh: "老师监督考试。" },
  submit: { en: "Please submit your homework.", zh: "请提交你的作业。" },
  review: { en: "Please review this chapter.", zh: "请复习这一章。" },
  repeat: { en: "Please repeat after me.", zh: "请跟我重复。" },
  refuse: { en: "Do not refuse their help.", zh: "不要拒绝他们的帮助。" },
  reject: { en: "They reject the offer.", zh: "他们拒绝这个提议。" },
  rebel: { en: "The people rebel against unfair rules.", zh: "人们反抗不公正的规则。" },
  reverse: { en: "Please reverse the car.", zh: "请倒车。" },
  cooperate: { en: "We should cooperate with them.", zh: "我们应该与他们合作。" },
  collect: { en: "Please collect the papers.", zh: "请收齐这些试卷。" },
  collaborate: { en: "They collaborate on the project.", zh: "他们在这个项目上合作。" },
  coordinate: { en: "Please coordinate the schedule.", zh: "请协调一下日程。" },
  coexist: { en: "These ideas can coexist.", zh: "这些想法可以共存。" },
  translate: { en: "Please translate this sentence.", zh: "请翻译这个句子。" },
  transfer: { en: "Please transfer the money.", zh: "请转账这笔钱。" },
  transmit: { en: "Radios transmit signals.", zh: "收音机传输信号。" },
  interrupt: { en: "Do not interrupt the speaker.", zh: "不要打断发言者。" },
  interfere: { en: "Do not interfere with their work.", zh: "不要干涉他们的工作。" },
  interact: { en: "Students interact in class.", zh: "学生们在课堂上互动。" },
  unify: { en: "They want to unify the rules.", zh: "他们想统一规则。" },
  automate: { en: "Factories automate many jobs.", zh: "工厂使许多工作自动化。" },
  minimize: { en: "Please minimize the risk.", zh: "请把风险降到最低。" },
  counteract: { en: "This medicine can counteract the poison.", zh: "这种药可以解毒。" },
  predetermine: { en: "Do not predetermine the result.", zh: "不要预先决定结果。" },
  preheat: { en: "Please preheat the oven.", zh: "请预热烤箱。" },
  precondition: { en: "Hard work is a precondition.", zh: "勤奋是一个先决条件。" },
  preface: { en: "Please read the preface.", zh: "请读一下前言。" },
  precaution: { en: "Take every precaution.", zh: "请采取一切预防措施。" },
  proactive: { en: "Be proactive at work.", zh: "工作中要积极主动。" },
  propel: { en: "Wind can propel the boat.", zh: "风能推动小船。" },
  indoor: { en: "This is an indoor game.", zh: "这是室内游戏。" },
  inward: { en: "He looked inward.", zh: "他向内审视。" },
  inside: { en: "Please wait inside.", zh: "请在里面等候。" },
  inland: { en: "They moved inland.", zh: "他们迁往内陆。" },
  inner: { en: "Trust your inner voice.", zh: "相信你内心的声音。" },
  forehead: { en: "He touched his forehead.", zh: "他摸了摸前额。" },
  forearm: { en: "My forearm is sore.", zh: "我的前臂酸痛。" },
  forefront: { en: "She is at the forefront.", zh: "她处于最前线。" },
  foreman: { en: "The foreman gave orders.", zh: "工头下达了命令。" },
  foreground: { en: "Look at the foreground.", zh: "看看前景。" },
  forecast: { en: "The forecast says rain.", zh: "预报说会下雨。" },
  foretell: { en: "No one can foretell the future.", zh: "没有人能预言未来。" },
  foresee: { en: "I did not foresee this.", zh: "我没有预见到这一点。" },
  forewarn: { en: "Please forewarn the team.", zh: "请提前警告团队。" },
  foresight: { en: "Foresight saves time.", zh: "先见之明能节省时间。" },
  enable: { en: "This tool can enable us.", zh: "这个工具能帮助我们做到。" },
  enlarge: { en: "Please enlarge the photo.", zh: "请放大这张照片。" },
  enrich: { en: "Reading can enrich your mind.", zh: "阅读能丰富你的头脑。" },
  ensure: { en: "Please ensure safety.", zh: "请确保安全。" },
  encourage: { en: "Teachers encourage students.", zh: "老师鼓励学生。" },
  endanger: { en: "Pollution can endanger life.", zh: "污染会危及生命。" },
  empower: { en: "Education can empower people.", zh: "教育能赋能人们。" },
  embrace: { en: "Please embrace change.", zh: "请拥抱变化。" },
  befriend: { en: "She tried to befriend him.", zh: "她试着和他做朋友。" },
  belittle: { en: "Do not belittle others.", zh: "不要小看别人。" },
  approve: { en: "Parents approve the plan.", zh: "父母赞成这个计划。" },
  disapprove: { en: "They disapprove of smoking.", zh: "他们不赞成吸烟。" },
  believe: { en: "I believe you.", zh: "我相信你。" },
  disbelieve: { en: "Do not disbelieve her.", zh: "不要不相信她。" },
  like: { en: "I like this book.", zh: "我喜欢这本书。" },
  dislike: { en: "I dislike waiting.", zh: "我不喜欢等待。" },
  claim: { en: "Do not claim too much.", zh: "不要声称太多。" },
  disclaim: { en: "They disclaim responsibility.", zh: "他们否认责任。" },
  activate: { en: "Please activate the card.", zh: "请激活这张卡。" },
  deactivate: { en: "Please deactivate the alarm.", zh: "请关闭警报。" },
  frighten: { en: "Loud noise may frighten children.", zh: "巨大的声响可能会吓到孩子。" },
  threaten: { en: "Do not threaten others.", zh: "不要威胁他人。" },
  apologize: { en: "Please apologize sincerely.", zh: "请真诚地道歉。" },
  memorize: { en: "Please memorize these words.", zh: "请记住这些单词。" },
  achieve: { en: "You can achieve your goal.", zh: "你可以实现你的目标。" },
  forest: { en: "They forest the empty hills.", zh: "他们在荒山上造林。" },
  deforest: { en: "Do not deforest this area.", zh: "不要砍伐这片森林。" },
  code: { en: "Please code this message.", zh: "请给这条信息编码。" },
  decode: { en: "Can you decode the message?", zh: "你能破译这条信息吗？" },
  value: { en: "We value your advice.", zh: "我们重视你的建议。" },
  devalue: { en: "Do not devalue their effort.", zh: "不要贬低他们的努力。" },
  port: { en: "Ships enter the port.", zh: "船只进入港口。" },
  deport: { en: "They may deport the visitor.", zh: "他们可能会驱逐这名访客。" },
  fame: { en: "Fame came to her early.", zh: "她很早就获得了名声。" },
  defame: { en: "Do not defame others.", zh: "不要诽谤他人。" },
  appear: { en: "Stars appear at night.", zh: "星星在夜里出现。" },
  disappear: { en: "The sun may disappear behind clouds.", zh: "太阳可能会消失在云后。" },
  discover: { en: "Scientists discover new facts.", zh: "科学家发现新的事实。" },
  cover: { en: "Please cover the box.", zh: "请盖上这个箱子。" },
  unlock: { en: "Please unlock the door.", zh: "请打开门锁。" },
  untie: { en: "Please untie the rope.", zh: "请解开绳子。" },
  tie: { en: "Please tie the rope.", zh: "请系上绳子。" },
  understanding: { en: "Understanding takes time.", zh: "理解需要时间。" },
  inability: { en: "His inability surprised us.", zh: "他的无能让我们吃惊。" },
  incompetence: { en: "Incompetence causes problems.", zh: "无能会造成问题。" },
  unemployment: { en: "Unemployment rose this year.", zh: "今年失业率上升了。" },
  disability: { en: "Disability should not stop learning.", zh: "残疾不应阻碍学习。" },
  disorder: { en: "Disorder filled the room.", zh: "房间里一片混乱。" },
  disagreement: { en: "Disagreement is normal in teams.", zh: "团队里有分歧很正常。" },
  inconvenience: { en: "Sorry for the inconvenience.", zh: "抱歉给您带来不便。" },
  inaccuracy: { en: "This report has an inaccuracy.", zh: "这份报告有一处不准确。" },
  justice: { en: "People want justice.", zh: "人们想要公正。" },
  injustice: { en: "Injustice makes people angry.", zh: "不公正会让人愤怒。" },
  Internet: { en: "I use the Internet every day.", zh: "我每天都用互联网。" },
  internet: { en: "I use the Internet every day.", zh: "我每天都用互联网。" },
  "ex-boyfriend": { en: "She met her ex-boyfriend.", zh: "她遇见了她的前男友。" },
  "ex-wife": { en: "He talked with his ex-wife.", zh: "他和前妻谈了话。" },
  "ex-member": { en: "He is an ex-member of the club.", zh: "他是俱乐部的前成员。" },
  "ex-partner": { en: "She is my ex-partner.", zh: "她是我的前伴侣。" },
  "ex-mayor": { en: "The ex-mayor visited the school.", zh: "前市长参观了学校。" },
  "ex-colleague": { en: "I saw an ex-colleague today.", zh: "我今天见到了一位前同事。" },
  "ex-president": { en: "The ex-president gave a speech.", zh: "前总统发表了演讲。" },
  actress: { en: "She is an actress.", zh: "她是一名女演员。" },
  waitress: { en: "She is a waitress.", zh: "她是一名女服务员。" },
  employer: { en: "He is an employer.", zh: "他是一名雇主。" },
  employee: { en: "She is an employee.", zh: "她是一名雇员。" },
  interviewee: { en: "The interviewee looked nervous.", zh: "被面试者看起来很紧张。" },
  interviewer: { en: "The interviewer asked questions.", zh: "面试官提出了问题。" },
};

function adjPair(word, meaning) {
  const m = shortZh(meaning);
  const bare = bareZh(meaning);
  if (/贵|便宜|廉价|价格|负担|买不起|买得起/.test(m)) return { en: `This bag is ${word}.`, zh: `这个包是${m}。` };
  if (/正确|错误|准确|误差|完整|清楚|含糊|不完全/.test(m)) return { en: `The answer is ${word}.`, zh: `这个答案是${m}。` };
  if (/开心|快乐|难受|舒服|不安|耐心|友好|健康|幸运|确定|高兴|忧虑|自在|幸运|不幸|友善|不友善/.test(m)) {
    return { en: `He feels ${word} today.`, zh: `他今天觉得${bare}。` };
  }
  if (/活跃|成熟|礼貌|诚实|忠诚|残疾|失业|负责|独立|依靠|主动|社会|反社会/.test(m)) {
    return { en: `This person is ${word}.`, zh: `这个人是${m}。` };
  }
  if (/相关|重要|必要|合适|恰当|道德|公平|合法|逻辑|独特|现代|自然|国家/.test(m)) {
    return { en: `That idea is ${word}.`, zh: `那个想法是${m}。` };
  }
  if (/方便|高效|低效|实际|稳定|规律|直接|间接|可能|完美|自动|室内|向内|内陆|内部/.test(m)) {
    return { en: `This plan is ${word}.`, zh: `这个计划是${m}。` };
  }
  if (/安全|危险|整洁|拥挤|熟悉|陌生/.test(m)) {
    return { en: `This place is ${word}.`, zh: `这个地方是${m}。` };
  }
  return { en: `That is ${word}.`, zh: `那是${m}。` };
}

function nounPair(word, meaning) {
  const bare = bareZh(meaning);
  const a = article(word);
  if (/人|员|家|师|工|生|官|兽|英雄|总统|市长|同事|伴侣|男友|妻子|雇员|雇主/.test(bare)) {
    return { en: `He is ${a} ${word}.`, zh: `他是一名${bare}。` };
  }
  if (/出口|入口|通道/.test(bare)) return { en: `Please use the ${word}.`, zh: `请使用这个${bare}。` };
  if (/互联网|网络/.test(bare)) return { en: `I use the ${word} every day.`, zh: `我每天都用${bare}。` };
  return { en: `I need more ${word}.`, zh: `我需要更多${bare}。` };
}

function verbPair(word, meaning) {
  const bare = bareZh(meaning);
  if (/出现|消失|同意|存在|前进|睡觉|醒来|生活|漂浮|反抗|共存|互动|毕业/.test(bare)) {
    return { en: `They ${word} every day.`, zh: `他们每天都会${bare}。` };
  }
  if (/锁|开锁|解开|折叠|展开|装载|卸载|系|打结/.test(bare)) {
    return { en: `Please ${word} the door.`, zh: `请${bare}门。` };
  }
  if (/^使/.test(bare)) {
    const action = bare.replace(/^使/, "") || bare;
    return { en: `This may ${word} people.`, zh: `这可能会让人${action}。` };
  }
  if (/理解|误解|记住|忘记|学习|复习|预习|准备|预测|翻译|介绍|加强|简化|美化|组织|创造|保护|讨论|决定|加长|加深|加宽|加快|削弱|减少/.test(bare)) {
    return { en: `Please ${word} carefully.`, zh: `请认真${bare}。` };
  }
  // Default: no dummy object pronoun in Chinese
  return { en: `We should ${word} this.`, zh: `我们应该${bare}这个。` };
}

function advPair(word, meaning) {
  const bare = bareZh(meaning);
  return { en: `She speaks ${word}.`, zh: `她说得${bare}。` };
}

function pairFor(word, meaning, pos) {
  const key = String(word);
  if (OVERRIDE[key]) return OVERRIDE[key];
  const low = key.toLowerCase();
  if (OVERRIDE[low]) return OVERRIDE[low];

  const p = String(pos || "").toLowerCase();
  if (p.startsWith("adj")) return adjPair(word, meaning);
  if (p.startsWith("adv")) return advPair(word, meaning);
  if (p.startsWith("v")) return verbPair(word, meaning);
  if (p.startsWith("n")) return nounPair(word, meaning);
  return { en: `I remember ${word}.`, zh: `我记得「${bareZh(meaning)}」。` };
}

function escRe(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function countWhole(text, word) {
  return (String(text).match(new RegExp("(^|[^a-zA-Z])" + escRe(word) + "([^a-zA-Z]|$)", "gi")) || []).length;
}

function buildLesson(lesson) {
  const en = [];
  const zh = [];
  en.push(`Simple sentences for「${lesson.title}」。`);
  zh.push(`「${lesson.title}」简单句。`);
  en.push("");
  zh.push("");

  for (const g of lesson.groups || []) {
    en.push(`[${g.affix}]`);
    zh.push(`[${g.affix} · ${g.memory || ""}]`);
    for (const w of g.words || []) {
      if (w.base) {
        const b = pairFor(w.base, w.baseMeaning || "", w.basePos || w.pos || "");
        en.push(b.en);
        zh.push(b.zh);
      }
      const d = pairFor(w.word, w.meaning || "", w.pos || "");
      en.push(d.en);
      zh.push(d.zh);
    }
    en.push("");
    zh.push("");
  }

  // coverage check
  const enText = en.join("\n");
  const missing = [];
  for (const g of lesson.groups || []) {
    for (const w of g.words || []) {
      for (const term of [w.base, w.word]) {
        if (!term) continue;
        if (!countWhole(enText, term)) missing.push(term);
      }
    }
  }
  if (missing.length) {
    console.warn(lesson.id, "missing in EN:", missing.join(", "));
  }

  return {
    title: "复习句子",
    tip: "一词一句，语义自然；点单词可看讲解",
    en: en.join("\n").trim() + "\n",
    zh: zh.join("\n").trim() + "\n",
  };
}

const out = {};
for (const lesson of global.AFFIX_LESSONS) {
  out[lesson.id] = buildLesson(lesson);
}

const file =
  "/** Natural meaning-aware sentences, one per word. */\n" +
  "window.AFFIX_REVIEWS = " +
  JSON.stringify(out, null, 2) +
  ";\n";

fs.writeFileSync("affix-reviews.js", file);
console.log("Wrote affix-reviews.js for", Object.keys(out).join(", "));

// sample mean1
const m = out.mean1;
const enLines = m.en.split("\n").slice(0, 25);
const zhLines = m.zh.split("\n").slice(0, 25);
for (let i = 0; i < enLines.length; i++) {
  console.log(enLines[i], "||", zhLines[i]);
}
