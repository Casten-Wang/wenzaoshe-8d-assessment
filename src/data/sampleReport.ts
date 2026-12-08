import {
  AssessmentProfile,
  AssessmentRecord,
  CourseSessionLog,
  DimensionId,
  TeacherEvaluation,
} from '../types/assessment';
import { aggregateSessionGains, buildAssessmentRecord, computeTeacherGain } from '../utils/scoring';

const SAMPLE_BASELINE: Record<DimensionId, number> = {
  critical: 58,
  creativity: 68,
  communication: 55,
  leadership: 52,
  tech: 61,
  empathy: 65,
  learning: 63,
  vision: 66,
};

const SAMPLE_PROFILE: AssessmentProfile = {
  studentName: '林小宇',
  phoneLast4: '0812',
  ageGroup: '8-10',
  campTheme: '3d-print',
};

function makeEval(
  id: string,
  teacherName: string,
  role: TeacherEvaluation['role'],
  checkedRubricIds: string[],
  extraBonus: Partial<Record<DimensionId, number>>,
  comment: string
): TeacherEvaluation {
  const fullBonus: Record<DimensionId, number> = {
    critical: extraBonus.critical ?? 0,
    creativity: extraBonus.creativity ?? 0,
    communication: extraBonus.communication ?? 0,
    leadership: extraBonus.leadership ?? 0,
    tech: extraBonus.tech ?? 0,
    empathy: extraBonus.empathy ?? 0,
    learning: extraBonus.learning ?? 0,
    vision: extraBonus.vision ?? 0,
  };
  return {
    id,
    teacherName,
    role,
    checkedRubricIds,
    extraBonus: fullBonus,
    computedGain: computeTeacherGain(checkedRubricIds, fullBonus),
    comment,
  };
}

export function createSampleRecord(): AssessmentRecord {
  const session1Evals: TeacherEvaluation[] = [
    makeEval(
      'ev-1a',
      '毛老师',
      '主讲导师',
      [
        'rub-creativity-1',
        'rub-creativity-2',
        'rub-creativity-3',
        'rub-vision-1',
        'rub-vision-2',
        'rub-vision-3',
        'rub-tech-1',
        'rub-tech-2',
        'rub-empathy-2',
        'rub-empathy-3',
      ],
      { creativity: 2, vision: 3, tech: 2, empathy: 2 },
      '小宇把江南古亭改造成“雨水收集太阳能空中花园”，在元宝提示词里主动加了“零件粗壮”，还特别考虑给社区爷爷奶奶加装无障碍坡道。'
    ),
    makeEval(
      'ev-1b',
      '陈助教',
      '科创助教',
      [
        'rub-critical-1',
        'rub-critical-2',
        'rub-critical-3',
        'rub-tech-2',
        'rub-tech-3',
        'rub-empathy-1',
        'rub-communication-2',
        'rub-communication-3',
        'rub-learning-1',
        'rub-learning-2',
      ],
      { critical: 2, communication: 3, learning: 3 },
      '在混元 3D 检视环节自己转出底面缺口并重生成了一版，路演时能大方讲完 4 个步骤，活动结束把文件归档得特别整齐！'
    ),
  ];

  const session2Evals: TeacherEvaluation[] = [
    makeEval(
      'ev-2a',
      '周老师',
      '主讲导师',
      [
        'rub-critical-2',
        'rub-critical-3',
        'rub-leadership-1',
        'rub-leadership-2',
        'rub-leadership-3',
        'rub-communication-1',
        'rub-communication-2',
        'rub-learning-2',
        'rub-learning-3',
      ],
      { leadership: 3, communication: 3, critical: 3 },
      '掌心机甲 2v2 赛前主动和搭档约定“左包抄右顶防”战术，第一轮翻车后没有灰心，马上调整配重块成功逆转。'
    ),
    makeEval(
      'ev-2b',
      '陈助教',
      '科创助教',
      [
        'rub-tech-2',
        'rub-tech-3',
        'rub-creativity-2',
        'rub-creativity-3',
        'rub-empathy-2',
        'rub-empathy-3',
        'rub-learning-1',
        'rub-vision-2',
        'rub-vision-3',
      ],
      { creativity: 3, tech: 3, empathy: 3, learning: 3, vision: 3 },
      '学会把上一课学到的公差经验直接迁移到机甲护盾卡扣上，答辩非常稳健。'
    ),
  ];

  const courseLogs: CourseSessionLog[] = [
    {
      id: 'sample-cls-1',
      date: '2026-11-29',
      courseTitle: '《世界之大》AI 三维造物工作坊',
      campTheme: '3d-print',
      evaluations: session1Evals,
      gainedByDimension: aggregateSessionGains(session1Evals),
      createdAt: '2026-11-29T16:30:00.000Z',
    },
    {
      id: 'sample-cls-2',
      date: '2026-12-06',
      courseTitle: '「掌心机甲」创新设计体验赛',
      campTheme: 'mecha',
      evaluations: session2Evals,
      gainedByDimension: aggregateSessionGains(session2Evals),
      createdAt: '2026-12-06T16:30:00.000Z',
    },
  ];

  return buildAssessmentRecord(SAMPLE_PROFILE, SAMPLE_BASELINE, courseLogs, {
    id: 'sample-wenzaoshe-linxiaoyu',
    archiveCode: 'WZS-2026-0812',
    createdAt: '2026-11-22T10:00:00.000Z',
    isSample: true,
  });
}
