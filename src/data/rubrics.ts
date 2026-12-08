import { DimensionId, RubricItem } from '../types/assessment';

export const RUBRIC_ITEMS: RubricItem[] = [
  // 批判性思维
  {
    id: 'rub-critical-1',
    dimensionId: 'critical',
    label: '对比多张 AI 出图并按轮廓清晰度择优',
    points: 2,
    sourceTask: '任务05 · AI选图',
  },
  {
    id: 'rub-critical-2',
    dimensionId: 'critical',
    label: '转动 3D 模型检查正面/侧面/底面发现结构问题',
    points: 3,
    sourceTask: '任务05 · 三维检视',
  },
  {
    id: 'rub-critical-3',
    dimensionId: 'critical',
    label: '课后复盘能提出具体二次迭代改进方向',
    points: 2,
    sourceTask: '任务06 · 作品回顾',
  },

  // 创造力
  {
    id: 'rub-creativity-1',
    dimensionId: 'creativity',
    label: '在灵感卡上写出 2–3 个差异化改造点子',
    points: 2,
    sourceTask: '任务03 · 一起想点子',
  },
  {
    id: 'rub-creativity-2',
    dimensionId: 'creativity',
    label: '跳出课堂示例，提出原创功能或跨界想象',
    points: 3,
    sourceTask: '任务03 · 原创想象',
  },
  {
    id: 'rub-creativity-3',
    dimensionId: 'creativity',
    label: '保留建筑核心特征并自然融合新创意',
    points: 2,
    sourceTask: '任务04 · 手绘设计',
  },

  // 沟通与协作
  {
    id: 'rub-communication-1',
    dimensionId: 'communication',
    label: '制作中做到“边做边说”，清晰同步进度想法',
    points: 2,
    sourceTask: '任务05 · 边做边说',
  },
  {
    id: 'rub-communication-2',
    dimensionId: 'communication',
    label: '路演完整讲清 4 要素并转动展示三维模型',
    points: 3,
    sourceTask: '任务06 · 我的路演',
  },
  {
    id: 'rub-communication-3',
    dimensionId: 'communication',
    label: '认真倾听同伴路演并指出最欣赏的点子',
    points: 2,
    sourceTask: '任务06 · 互相发现',
  },

  // 领导力
  {
    id: 'rub-leadership-1',
    dimensionId: 'leadership',
    label: '遵守“自己的点子自己定”，主导核心创意决策',
    points: 3,
    sourceTask: '任务02 · 设计小约定',
  },
  {
    id: 'rub-leadership-2',
    dimensionId: 'leadership',
    label: '主动协调家长或队友分工配合（搭把手而非代劳）',
    points: 2,
    sourceTask: '任务02 · 亲子/小组协同',
  },
  {
    id: 'rub-leadership-3',
    dimensionId: 'leadership',
    label: '大方上台独立掌控路演与答辩节奏',
    points: 2,
    sourceTask: '任务06 · 独立路演',
  },

  // 技术能力
  {
    id: 'rub-tech-1',
    dimensionId: 'tech',
    label: '按约束写全提示词（主体清楚、零件粗壮无细长件）',
    points: 2,
    sourceTask: '任务03 · 提示词约束',
  },
  {
    id: 'rub-tech-2',
    dimensionId: 'tech',
    label: '独立完成混元 3D 图生 3D 并导出命名 OBJ 模型',
    points: 3,
    sourceTask: '任务05 · 建模导出',
  },
  {
    id: 'rub-tech-3',
    dimensionId: 'tech',
    label: '尝试用拓竹 Bambu Studio 调整尺寸与摆放方向',
    points: 2,
    sourceTask: '任务05 · 切片进阶',
  },

  // 共情与责任
  {
    id: 'rub-empathy-1',
    dimensionId: 'empathy',
    label: '严格遵守热床/喷嘴安全线与设备规范',
    points: 2,
    sourceTask: '任务01 · 安全规范',
  },
  {
    id: 'rub-empathy-2',
    dimensionId: 'empathy',
    label: '明确思考“想放在谁那里/为谁设计”，兼顾使用体验',
    points: 3,
    sourceTask: '任务03 · 使用对象',
  },
  {
    id: 'rub-empathy-3',
    dimensionId: 'empathy',
    label: '草图、效果图与 OBJ 文件完整保存并整理工位',
    points: 2,
    sourceTask: '任务02/06 · 善始善终',
  },

  // 学习能力
  {
    id: 'rub-learning-1',
    dimensionId: 'learning',
    label: '准确复述“草图 → AI图 → 三维模型 → 3D打印”流程',
    points: 2,
    sourceTask: '任务01/06 · 原理理解',
  },
  {
    id: 'rub-learning-2',
    dimensionId: 'learning',
    label: '快速上手元宝/混元 3D 等陌生工具并能迁移运用',
    points: 3,
    sourceTask: '任务05 · 新工具探索',
  },
  {
    id: 'rub-learning-3',
    dimensionId: 'learning',
    label: '遇到报错或出图不理想时冷静重试迭代',
    points: 2,
    sourceTask: '任务05 · 抗挫迭代',
  },

  // 视野与认知
  {
    id: 'rub-vision-1',
    dimensionId: 'vision',
    label: '准确提炼并描述世界地标建筑的关键结构特征',
    points: 2,
    sourceTask: '任务01/02 · 建筑观察',
  },
  {
    id: 'rub-vision-2',
    dimensionId: 'vision',
    label: '跳出参考图库，联想到自己见过或喜欢的真实建筑',
    points: 2,
    sourceTask: '任务01 · 视野迁移',
  },
  {
    id: 'rub-vision-3',
    dimensionId: 'vision',
    label: '清晰阐明“这样设计是因为…”背后的生活或文化价值',
    points: 2,
    sourceTask: '任务04 · 价值阐述',
  },
];

export const RUBRIC_MAP: Record<string, RubricItem> = RUBRIC_ITEMS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, RubricItem>
);

export const RUBRICS_BY_DIMENSION: Record<DimensionId, RubricItem[]> = RUBRIC_ITEMS.reduce(
  (acc, item) => {
    acc[item.dimensionId].push(item);
    return acc;
  },
  {
    critical: [],
    creativity: [],
    communication: [],
    leadership: [],
    tech: [],
    empathy: [],
    learning: [],
    vision: [],
  } as Record<DimensionId, RubricItem[]>
);
