import { AgeGroup, CampTheme, DimensionId, DimensionMeta } from '../types/assessment';

export const DIMENSIONS: DimensionMeta[] = [
  {
    id: 'critical',
    pillar: 'cognitive',
    name: '批判性思维',
    shortName: '批判思维',
    englishName: 'Critical Thinking',
    standardCode: 'NGSS-SEP',
    standardSource: 'NGSS 科学实证与因果推理坐标',
    color: '#2563EB',
    softBg: '#EAF1FF',
    tagline: '拆解问题根因，用证据和实验验证假设',
    description:
      '面对打印翘边、机甲重心偏移或代码报错时，不凭直觉盲目重来，而是会观察现象、控制变量、逐层定位原因并验证改进方案。',
    makerScenario: '3D打印模型悬空塌陷时，主动检查壁厚、支撑角度与底板温度。',
    tiers: {
      领航者: '能像小科学家一样主动拆解复杂故障，通过对比实验验证因果关系，并质疑不合理的默认做法。',
      卓越翼: '遇到失败能冷静回溯关键步骤，准确找到 1–2 个核心问题并提出针对性的修改依据。',
      进阶星: '能在老师或同伴提示下识别明显失误，开始尝试用“如果……就会……”来推理结果。',
      探索芽: '面对突发问题容易凭直觉试错或等待提示，建议多做“先猜原因再动手改”的小练习。',
    },
    advice: '在每次制作或试玩后，用“哪里卡住了—可能是什么原因—我改了哪一步”三句话记录一次迭代复盘。',
    mentorTags: [
      '能独立定位模型或电路报错根因',
      '改进前会先对比两版方案优劣',
      '善于用“为什么”追问现象背后原理',
      '实验失败后能冷静复盘而非直接放弃',
    ],
  },
  {
    id: 'creativity',
    pillar: 'making',
    name: '创造力',
    shortName: '创造力',
    englishName: 'Creativity',
    standardCode: 'ISTE-1.4',
    standardSource: 'ISTE 创新设计师与原型思维坐标',
    color: '#FF6B2C',
    softBg: '#FFF1E8',
    tagline: '把脑海里的奇思妙想，变成独一无二的立体作品',
    description:
      '能打破常规模板，将绘本故事、自然灵感或日常痛点转化为新颖的造型结构、玩法机制或跨界组合。',
    makerScenario: '在“你画的建筑也能生成3D模型”中，把树屋与太阳能风车融合成可旋转建筑。',
    tiers: {
      领航者: '想象力极具辨识度，能把看似无关的元素巧妙重组，并坚持为作品赋予独特的故事世界观。',
      卓越翼: '在完成基础任务后常主动加装原创细节或隐藏机关，作品有明显的个人风格。',
      进阶星: '乐于在参考范例的基础上做颜色、造型或局部玩法微调，具备不错的改良意识。',
      探索芽: '目前更习惯严格照着步骤复刻示例，可通过“换一个场景重新设计”激发原创灵感。',
    },
    advice: '每周挑一件日常物品做“10 分钟疯狂改造草图”，先画 3 个不考虑限制的脑洞，再选 1 个落地。',
    mentorTags: [
      '草图设计突破模板，有鲜明个人特色',
      '善于将故事背景融入结构或外观细节',
      '能为一个需求提出多种不同解法',
      '喜欢尝试废旧材料或跨界元素的混搭',
    ],
  },
  {
    id: 'communication',
    pillar: 'impact',
    name: '沟通与协作',
    shortName: '沟通协作',
    englishName: 'Communication',
    standardCode: 'P21-4Cs',
    standardSource: 'P21 结构化表达与协作坐标',
    color: '#0EA5E9',
    softBg: '#E6F6FE',
    tagline: '清晰讲出设计意图，也听得进队友的不同想法',
    description:
      '既能在小组分工中倾听、同步进度并化解分歧，也能在路演展示时用通俗生动的语言把作品亮点讲给观众听。',
    makerScenario: '掌心机甲对抗赛前，与队友清晰约定“谁主攻推进、谁负责护盾补位”。',
    tiers: {
      领航者: '表达有结构有感染力，且能敏锐接住队友情绪，把不同观点整合成大家都认可的协作方案。',
      卓越翼: '能主动与同伴核对接口与节奏，在路演台风自然，能讲清“我做了什么、为什么这样设计”。',
      进阶星: '在熟悉的同伴间能配合完成分工，但在公开路演或出现分歧时容易害羞或急着坚持己见。',
      探索芽: '更习惯独自埋头制作，需要多练习“用三句话介绍自己作品”以及倾听队友诉求。',
    },
    advice: '作品完成后担任“小小展馆讲解员”，用“解决什么问题—怎么做的—最得意的小机关”向家人做 1 分钟路演。',
    mentorTags: [
      '小组讨论中能耐心听完同伴发言再回应',
      '路演表达清晰自信，能回应现场提问',
      '出现意见分歧时愿意用测试结果说话',
      '主动与队友对齐进度并互帮互助',
    ],
  },
  {
    id: 'leadership',
    pillar: 'impact',
    name: '领导力',
    shortName: '领导力',
    englishName: 'Leadership',
    standardCode: 'EntreComp',
    standardSource: '欧盟 EntreComp 团队动员与统筹坐标',
    color: '#F59E0B',
    softBg: '#FEF7E6',
    tagline: '在团队需要时站出来统筹节奏、带动士气',
    description:
      '不只是“发号施令”，而是在时间紧迫或团队卡壳时，能够拆分任务、分配角色、稳住队伍情绪并推进交付。',
    makerScenario: '距离工坊作品交付只剩 15 分钟时，统筹谁负责修模、谁准备展示卡片。',
    tiers: {
      领航者: '具备天然的团队凝聚力，能看清全局进度并按队友特长合理排兵布阵，逆境中能稳住军心。',
      卓越翼: '敢于主动认领负责人角色，能帮小组定下时间节点并提醒大家按计划推进交付。',
      进阶星: '当被指定为组长时能认真完成组织任务，面对冷场或突发冲突时还需积累统筹经验。',
      探索芽: '倾向于跟随团队节奏完成自己那部分，可从“担任一次小组计时员或物料官”起步练习担当。',
    },
    advice: '在家庭项目或周末活动中尝试担任一次“总策划”，练习列出 3 项清单并协调成员按时间完成。',
    mentorTags: [
      '能主动拆分任务并照顾不同队友特长',
      '倒计时阶段能稳住团队节奏、确保交付',
      '同伴受挫时能给予鼓励并带动氛围',
      '敢于承担责任并代表小组汇报成果',
    ],
  },
  {
    id: 'tech',
    pillar: 'making',
    name: '技术能力',
    shortName: '技术能力',
    englishName: 'Technical Skill',
    standardCode: 'ISTE-1.5',
    standardSource: 'ISTE 计算思维与工程实现坐标',
    color: '#7C3AED',
    softBg: '#F3EEFF',
    tagline: '驾驭 3D 建模、硬件拼装与数字工具的硬核底座',
    description:
      '能够理解尺寸比例、结构连接、传感器与控制逻辑，熟练操作 3D 打印、机甲控制或编程软件完成精准实现。',
    makerScenario: '精确测量卡扣公差，使 3D 打印零件拼装顺滑不松脱。',
    tiers: {
      领航者: '工具上手极快，具备扎实的工程精度与结构意识，能自如打通“数字设计—物理成型—调试优化”全链路。',
      卓越翼: '能独立完成常见建模、拼装或逻辑配置，对尺寸误差和硬件连接稳定性有良好手感。',
      进阶星: '掌握基础工具操作流程，完成标准功能没有问题，处理复杂嵌套结构时仍需指导。',
      探索芽: '正处于工具熟悉期，实操中偶有尺寸错位或接线疏忽，多做模块化拆装练习会进步很快。',
    },
    advice: '使用卷尺或游标卡尺测量身边 5 件小物件的真实尺寸，在建模前先在草稿纸上标出长宽高。',
    mentorTags: [
      '空间比例感强，建模尺寸与公差控制准确',
      '动手组装稳健，能规范使用科创工具与设备',
      '能独立完成软件操作与参数调试',
      '对结构受力、重心或传动逻辑有直觉把握',
    ],
  },
  {
    id: 'empathy',
    pillar: 'impact',
    name: '共情与责任',
    shortName: '共情责任',
    englishName: 'Empathy & Responsibility',
    standardCode: 'DigComp',
    standardSource: 'OECD 社会责任与欧盟数字伦理坐标',
    color: '#EC4899',
    softBg: '#FDF0F6',
    tagline: '为真实的人而造物，也对自己与公共环境负责',
    description:
      '设计作品时会换位思考使用者的感受与安全；在工坊中爱护器材、遵守安全规范、善始善终收拾工作台。',
    makerScenario: '为社区老人或低龄小朋友设计建筑模型时，主动增加无障碍坡道与圆角护栏。',
    tiers: {
      领航者: '极具温暖的“以人为本”造物观，作品常从他人真实痛点出发，同时极度自律、主动照顾同伴与器材。',
      卓越翼: '能在设计中考虑到安全圆角、适老/适幼细节，实验结束后会自觉整理物料并检查设备归位。',
      进阶星: '具备基本的安全规范与分享意识，在提醒下能从“我喜欢”转向思考“别人用起来方不方便”。',
      探索芽: '创作时容易只关注炫酷外观而忽略安全或他人需求，建议多做“站在使用者角度试玩”的体验。',
    },
    advice: '做任何新发明前先问一个问题：“如果给爷爷奶奶、或比我小 3 岁的妹妹用，哪一点最需要贴心保护？”',
    mentorTags: [
      '设计方案主动考量他人便利与安全细节',
      '严格遵守工坊安全规范并爱护公共器材',
      '乐于把工具或技巧耐心地分享给进度慢的同伴',
      '活动结束后能主动整理桌面、善始善终',
    ],
  },
  {
    id: 'learning',
    pillar: 'cognitive',
    name: '学习能力',
    shortName: '学习能力',
    englishName: 'Learning Agility',
    standardCode: 'ISTE-1.1',
    standardSource: 'ISTE 赋能学习者与自主迁移坐标',
    color: '#10B981',
    softBg: '#E9FBF3',
    tagline: '面对陌生新工具，能快速摸索并迁移举一反三',
    description:
      '遇到从未见过的软件界面、英文参数或全新机制时，不畏惧退缩，善于利用图解、试错总结和迁移经验迅速掌握。',
    makerScenario: '首次接触图像转 3D 工具，5 分钟内摸清光影角度与草图清晰度规律。',
    tiers: {
      领航者: '拥有极强的元学习习惯，能自己总结规律并把上一课学到的原理迅速迁移到全新任务中。',
      卓越翼: '对新软件和新机制充满好奇，上手速度快，遇到卡点能主动查阅资料或向导师精准提问。',
      进阶星: '跟着示范能顺利跟上节奏，换一个陌生界面时前期需要一点适应缓冲时间。',
      探索芽: '面对不熟悉的工具容易产生畏难情绪，建议把大任务拆成“先点亮第一个小按钮”的微目标。',
    },
    advice: '每次学会一个新技巧后，尝试用它做一个“和课堂例子完全不同”的小物件，巩固迁移记忆。',
    mentorTags: [
      '面对陌生工具敢于试探，上手速度突出',
      '能把之前学过的知识迁移到新情境中',
      '卡壳时能说出自己卡在哪一步再精准求助',
      '善于观察他人优秀做法并迅速吸收化用',
    ],
  },
  {
    id: 'vision',
    pillar: 'cognitive',
    name: '视野与认知',
    shortName: '视野认知',
    englishName: 'Vision & Cognition',
    standardCode: 'OECD-2030',
    standardSource: 'OECD 全球胜任力与跨界视野坐标',
    color: '#0D9488',
    softBg: '#E6F7F5',
    tagline: '看见世界建筑、前沿科技与环保未来的大格局',
    description:
      '不局限于眼前的小零件，而是懂得把作品放进城市文化、绿色能源、AI 协作或航空航天等真实世界图景中去思考。',
    makerScenario: '在“世界之大”建筑创客活动中，结合地域气候与传统文化设计未来社区。',
    tiers: {
      领航者: '知识面广且富有思辨力，常把环保、文化传承或前沿科技趋势自然融进作品蓝图，立意远超同龄人。',
      卓越翼: '对世界科技与多元文化充满探索欲，能说出自己作品在现实生活中的社会价值或应用场景。',
      进阶星: '对感兴趣的科幻或建筑主题有一定积累，能结合常见生活常识来构思作品背景。',
      探索芽: '关注点多集中在眼前具体操作本身，多看纪录片、科技馆展览和建筑图鉴能快速打开格局。',
    },
    advice: '结合“世界之大”主题，每周了解 1 座世界地标建筑或 1 项中国前沿科创成果，思考“它解决了什么人类难题”。',
    mentorTags: [
      '作品立意结合了环保、城市或社会议题',
      '对世界多元建筑、科学史或前沿技术有积累',
      '能从“单件玩具”视角跃迁到“系统场景”思考',
      '提问有深度，常关注科技对未来生活的影响',
    ],
  },
];

export const DIMENSION_MAP: Record<DimensionId, DimensionMeta> = DIMENSIONS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<DimensionId, DimensionMeta>
);

export const AGE_GROUP_LABELS: Record<AgeGroup, { title: string; badge: string; desc: string }> = {
  '6-8': {
    title: '1–2 年级（6–8 岁）',
    badge: '启蒙探索家',
    desc: '激发好奇心与动手乐趣，建立立体空间与安全规范意识',
  },
  '8-10': {
    title: '3–4 年级（8–10 岁）',
    badge: '小小工程师',
    desc: '打通草图构思、AI 建模、3D 打印与团队协作表达闭环',
  },
  '10-12': {
    title: '5–6 年级（10–12 岁）',
    badge: '科创小队长',
    desc: '聚焦工程迭代优化、结构实证推理与项目路演统筹',
  },
};

export const CAMP_THEME_LABELS: Record<CampTheme, { title: string; tag: string }> = {
  general: { title: '通用少儿科创综合测评', tag: '全维度素养基线' },
  '3d-print': { title: '3D打印营 ·「世界之大」家庭创客', tag: '建筑画作转3D实体' },
  mecha: { title: '「掌心机甲」创新设计体验赛', tag: '结构对抗与团队战术' },
  microduck: { title: 'MicroDuck & 创意设计工坊', tag: '软硬结合与IP造物' },
};

export const AGE_BASELINES: Record<AgeGroup, Record<DimensionId, number>> = {
  '6-8': {
    critical: 66,
    creativity: 76,
    communication: 70,
    leadership: 64,
    tech: 65,
    empathy: 74,
    learning: 73,
    vision: 67,
  },
  '8-10': {
    critical: 73,
    creativity: 78,
    communication: 74,
    leadership: 70,
    tech: 75,
    empathy: 76,
    learning: 76,
    vision: 73,
  },
  '10-12': {
    critical: 79,
    creativity: 80,
    communication: 77,
    leadership: 75,
    tech: 80,
    empathy: 78,
    learning: 80,
    vision: 78,
  },
};
