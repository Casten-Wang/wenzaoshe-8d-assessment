import { Archetype, DimensionId } from '../types/assessment';

export const ARCHETYPES: Record<string, Archetype> = {
  critical: {
    id: 'critical',
    title: '逻辑小侦探',
    badgeColor: '#2563EB',
    primaryDimension: 'critical',
    subtitle: '以科学实证拆解谜题的冷静思考者',
    summary:
      '擅长从杂乱的现象中抽丝剥茧，遇到打印翘边、硬件报错或逻辑卡点时，不凭运气盲猜，而是习惯用对比实验和因果推理找到最优解。',
    recommendedCamps: [
      {
        name: '「掌心机甲」结构调校进阶营',
        focus: '批判思维 × 工程力学',
        reason: '通过控制变量测试配重、轮距与杠杆力矩，把理性分析直接转化为赛场胜率。',
      },
      {
        name: '电子传感器与物理仿真工作坊',
        focus: '数据验证 × 逻辑编程',
        reason: '亲手搭建对照实验采集真实数据，培养青少年科创竞赛最稀缺的实证研究力。',
      },
    ],
  },
  creativity: {
    id: 'creativity',
    title: '奇思发明家',
    badgeColor: '#FF6B2C',
    primaryDimension: 'creativity',
    subtitle: '把天马行空的想象变成可触摸的立体造物',
    summary:
      '拥有蓬勃的原创灵感与故事感，善于打破常规模板，将日常痛点、自然美学与黑科技混搭成令人眼前一亮的作品。',
    recommendedCamps: [
      {
        name: '3D打印营 ·「世界之大」创意建筑工坊',
        focus: '艺术想象 × 图像转3D',
        reason: '让孩子的手绘建筑直接跃迁为 3D 打印实体，最大化释放跨界脑洞。',
      },
      {
        name: 'MicroDuck & 潮流电子吧唧设计营',
        focus: 'IP 造型 × 互动玩法',
        reason: '从角色世界观到可穿戴/桌面互动硬件，打造专属自己的原创科创作品集。',
      },
    ],
  },
  communication: {
    id: 'communication',
    title: '路演星使者',
    badgeColor: '#0EA5E9',
    primaryDimension: 'communication',
    subtitle: '用清晰故事连接团队与观众的桥梁建造者',
    summary:
      '不仅能把复杂的设计思路讲得通俗生动，还懂得在协作中倾听队友想法、弥合分歧，让好创意真正被看见、被支持。',
    recommendedCamps: [
      {
        name: '小小造物主路演表达训练营',
        focus: '项目叙事 × 团队协作',
        reason: '围绕完整科创作品练习 3 分钟演讲与评委问答，打磨比赛与公开展示台风。',
      },
      {
        name: '「世界之大」家庭创客共创日',
        focus: '跨代沟通 × 协作交付',
        reason: '在亲子与小组协同场景中担任沟通核心，把团队灵感凝聚成一件共创精品。',
      },
    ],
  },
  leadership: {
    id: 'leadership',
    title: '机甲指挥官',
    badgeColor: '#F59E0B',
    primaryDimension: 'leadership',
    subtitle: '统筹节点、鼓舞士气的团队灵魂队长',
    summary:
      '具备天然的全局感与担当精神，在时间紧迫或团队遇挫时能主动拆分任务、合理分工、稳定军心并带领大家完成交付。',
    recommendedCamps: [
      {
        name: '「掌心机甲」2v2 团队对抗赛',
        focus: '战术统筹 × 临场指挥',
        reason: '在实战对抗与限时迭代的双重节奏中，锻炼队长级统筹决策与逆境动员能力。',
      },
      {
        name: '青少年黑客松（Mini Hackathon）项目营',
        focus: '项目管理 × 限时冲刺',
        reason: '以队长身份带领 3–4 人小队在限定时间内完成从创意立项到 Demo 交付全流程。',
      },
    ],
  },
  tech: {
    id: 'tech',
    title: '硬核小极客',
    badgeColor: '#7C3AED',
    primaryDimension: 'tech',
    subtitle: '精于尺寸公差与软硬件联调的实干工程师',
    summary:
      '对数字建模、结构连接和硬件调试有着敏锐手感，擅长把停留在纸面上的好主意扎扎实实地做成结构稳健的真实产品。',
    recommendedCamps: [
      {
        name: '精密结构与 CNC/3D 打印全链路工坊',
        focus: '工程公差 × 机械传动',
        reason: '深入学习齿轮传动、卡扣配合与多材料复合加工，让作品精度再上一个台阶。',
      },
      {
        name: 'MicroDuck 桌面智能宠物软硬开发营',
        focus: '嵌入式控制 × 传感联调',
        reason: '打通外壳建模、电路焊接与交互逻辑编程，打造真正能互动的智能硬件。',
      },
    ],
  },
  empathy: {
    id: 'empathy',
    title: '暖心造物主',
    badgeColor: '#EC4899',
    primaryDimension: 'empathy',
    subtitle: '用科技温度解决他人真实困扰的设计师',
    summary:
      '在创作时天然拥有“以人为本”的体贴视角，关注安全细节、适老适幼体验与公共环境责任感，让每一件科创作品都充满善意。',
    recommendedCamps: [
      {
        name: 'Social Innovation · 适老与无障碍造物营',
        focus: '设计思维 × 社会关怀',
        reason: '从真实生活访谈出发，用 3D 打印和传感器为家人或社区设计暖心实用辅具。',
      },
      {
        name: '「世界之大」理想社区微缩共建营',
        focus: '人文关怀 × 公共空间设计',
        reason: '把无障碍通道、生态绿地与共享空间融入建筑模型，构建有温度的未来城市。',
      },
    ],
  },
  learning: {
    id: 'learning',
    title: '敏捷进化星',
    badgeColor: '#10B981',
    primaryDimension: 'learning',
    subtitle: '面对新工具与陌生领域迅速上手的超级学习者',
    summary:
      '好奇心强且不惧怕未知，碰到陌生软件或跨学科新概念时能快速拆解规律、举一反三，持续刷新自己的能力边界。',
    recommendedCamps: [
      {
        name: 'AI + 3D 跨界快速原型训练营',
        focus: '前沿工具迁移 × 快速试错',
        reason: '连续体验多款最新 AI 辅助设计与三维生成工具，把超强学习力转化为十倍创造效率。',
      },
      {
        name: '全能创客跨学科探索营',
        focus: '跨学科贯通 × 知识迁移',
        reason: '贯通艺术绘画、物理机械与程序控制，在高频切换的任务中保持飞速成长。',
      },
    ],
  },
  vision: {
    id: 'vision',
    title: '未来建筑师',
    badgeColor: '#0D9488',
    primaryDimension: 'vision',
    subtitle: '站在世界文化与科技前沿思考的系统构想者',
    summary:
      '不局限于眼前的单个零件，习惯把作品放进城市生态、历史文脉或全球科创图景中审视，作品往往自带超越同龄人的格局与立意。',
    recommendedCamps: [
      {
        name: '3D打印营 ·「世界之大」文明地标与未来城',
        focus: '全球视野 × 绿色建筑',
        reason: '纵览五大洲经典建筑智慧并融入低碳能源构想，把大格局凝结成传世级建筑模型。',
      },
      {
        name: '未来城市与可持续发展科创研学营',
        focus: '前沿议题 × 系统设计',
        reason: '围绕碳中和、智慧交通与太空居住等宏大命题展开项目制研究与模型答辩。',
      },
    ],
  },
  allrounder: {
    id: 'allrounder',
    title: '全能科创星',
    badgeColor: '#1E6BFF',
    primaryDimension: 'creativity',
    subtitle: '八大素养均衡闪耀的六边形（八边形）小创客',
    summary:
      '在思考深度、原创想象、工程落地与团队担当上几乎没有短板，既能独立攻克技术难题，也能在团队中发光发热，具备极佳的综合赛事潜质。',
    recommendedCamps: [
      {
        name: '问造社 · 青少年科创竞赛孵化营',
        focus: '全流程研发 × 赛事冲刺',
        reason: '系统挑战完整课题立项、原型打磨与全国科创赛事答辩，冲击更高荣誉舞台。',
      },
      {
        name: 'MicroDuck + 机甲跨界综合工坊',
        focus: '跨学科共创 × 领衔主创',
        reason: '以核心主创身份驾驭软硬件与团队协同，产出高质量代表作。',
      },
    ],
  },
};

export function matchArchetype(scores: Record<DimensionId, number>): Archetype {
  const entries = Object.entries(scores) as [DimensionId, number][];
  const sorted = [...entries].sort((a, b) => b[1] - a[1]);
  const topScore = sorted[0][1];
  const bottomScore = sorted[sorted.length - 1][1];

  if (topScore >= 82 && topScore - bottomScore <= 10) {
    return ARCHETYPES.allrounder;
  }

  return ARCHETYPES[sorted[0][0]];
}
