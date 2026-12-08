import { Ask8DPillar } from '../types/assessment';

export const ASK_8D_PILLARS: Ask8DPillar[] = [
  {
    id: 'cognitive',
    title: '认知建构域',
    englishTitle: 'Cognitive Core',
    accentColor: '#1D4ED8',
    summary: '聚焦科学实证推理、元学习迁移与跨学科世界观，考察孩子面对未知问题时如何建立因果判断与思维模型。',
    dimensionIds: ['critical', 'learning', 'vision'],
    academicCoordinate: '学术坐标映射 · OECD Learning Compass 2030 / NGSS 科学实证标准',
  },
  {
    id: 'making',
    title: '工程造物域',
    englishTitle: 'Making & Innovation',
    accentColor: '#EA580C',
    summary: '聚焦从抽象想象到三维建模、精密装配与软硬件调试的完整工程实现路径，衡量创造力落地的真实张力。',
    dimensionIds: ['creativity', 'tech'],
    academicCoordinate: '学术坐标映射 · 美国 ISTE 创新设计师与计算思维标准 / Stanford d.school',
  },
  {
    id: 'impact',
    title: '社会协同域',
    englishTitle: 'Leadership & Impact',
    accentColor: '#0F766E',
    summary: '聚焦团队角色统筹、结构化路演表达与以人为本的造物伦理，让科技探索真正指向现实关怀与协作共创。',
    dimensionIds: ['communication', 'leadership', 'empathy'],
    academicCoordinate: '学术坐标映射 · P21 协作素养 / 欧盟 EntreComp 与 DigComp 数字公民框架',
  },
];

export const ACADEMIC_NOTES = {
  modelName: '问造社 Ask-8D™ 青少年科创素养发展模型',
  methodology:
    'Ask-8D™ 以中国青少年科创工坊的真实项目制实践（从草图构思、AI 辅助原型、三维建模打印到公开路演答辩）为观测基底，构建了「认知建构—工程造物—社会协同」三大能力域与八项可观测行为维度。',
  alignment:
    '体系在指标定义上与 OECD Learning Compass 2030（经合组织学习罗盘）、美国 ISTE 学生技术标准、NGSS 工程实践规范及欧盟 EntreComp 框架保持学术坐标同频，既适合初次学情建档，也支持跨学期纵向追踪成长。',
};
