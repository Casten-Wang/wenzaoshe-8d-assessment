export type DimensionId =
  | 'critical'
  | 'creativity'
  | 'communication'
  | 'leadership'
  | 'tech'
  | 'empathy'
  | 'learning'
  | 'vision';

export type DimensionPillar = 'cognitive' | 'making' | 'impact';

export type AgeGroup = '6-8' | '8-10' | '10-12';

export type CampTheme = 'general' | '3d-print' | 'mecha' | 'microduck';

export type TierLevel = '领航者' | '卓越翼' | '进阶星' | '探索芽';

export type TeacherRole = '主讲导师' | '科创助教' | '特邀评委';

export interface Ask8DPillar {
  id: DimensionPillar;
  title: string;
  englishTitle: string;
  accentColor: string;
  summary: string;
  dimensionIds: DimensionId[];
  academicCoordinate: string;
}

export interface DimensionMeta {
  id: DimensionId;
  pillar: DimensionPillar;
  name: string;
  shortName: string;
  englishName: string;
  standardCode: string;
  standardSource: string;
  color: string;
  softBg: string;
  tagline: string;
  description: string;
  makerScenario: string;
  tiers: Record<TierLevel, string>;
  advice: string;
  mentorTags: string[];
}

export interface QuestionOption {
  id: string;
  label: string;
  score: 1 | 2 | 3 | 4;
}

export interface Question {
  id: string;
  chapter: string;
  dimensionId: DimensionId;
  standardTag: string;
  scene: string;
  prompt: string;
  options: QuestionOption[];
}

export interface RubricItem {
  id: string;
  dimensionId: DimensionId;
  label: string;
  points: number;
  sourceTask: string;
}

export interface TeacherEvaluation {
  id: string;
  teacherName: string;
  role: TeacherRole;
  checkedRubricIds: string[];
  extraBonus: Record<DimensionId, number>;
  computedGain: Record<DimensionId, number>;
  comment: string;
}

export interface CourseSessionLog {
  id: string;
  date: string;
  courseTitle: string;
  campTheme: CampTheme;
  evaluations: TeacherEvaluation[];
  gainedByDimension: Record<DimensionId, number>;
  createdAt: string;
}

export interface AssessmentProfile {
  studentName: string;
  phoneLast4: string;
  ageGroup: AgeGroup;
  campTheme: CampTheme;
}

export interface DimensionDiagnosis {
  dimensionId: DimensionId;
  score: number;
  baselineScore: number;
  growthPoints: number;
  tier: TierLevel;
  evaluation: string;
  advice: string;
}

export interface Archetype {
  id: string;
  title: string;
  badgeColor: string;
  primaryDimension: DimensionId;
  subtitle: string;
  summary: string;
  recommendedCamps: {
    name: string;
    focus: string;
    reason: string;
  }[];
}

export interface AssessmentRecord {
  id: string;
  archiveCode: string;
  createdAt: string;
  updatedAt: string;
  profile: AssessmentProfile;
  baselineScores: Record<DimensionId, number>;
  scores: Record<DimensionId, number>;
  totalGrowthByDimension: Record<DimensionId, number>;
  baselineOverall: number;
  overallScore: number;
  archetypeId: string;
  topStrengths: DimensionId[];
  growthAreas: DimensionId[];
  diagnoses: Record<DimensionId, DimensionDiagnosis>;
  courseLogs: CourseSessionLog[];
  isSample?: boolean;
}
