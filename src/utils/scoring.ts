import { DIMENSIONS, DIMENSION_MAP } from '../data/dimensions';
import { QUESTIONS } from '../data/questions';
import { RUBRIC_MAP } from '../data/rubrics';
import { matchArchetype } from '../data/archetypes';
import {
  AssessmentProfile,
  AssessmentRecord,
  CourseSessionLog,
  DimensionDiagnosis,
  DimensionId,
  TeacherEvaluation,
  TierLevel,
} from '../types/assessment';

export const BASELINE_MIN = 42;
export const BASELINE_MAX = 70;
export const MAX_SCORE = 100;
export const MAX_SESSION_GAIN_PER_DIM = 10;

export function emptyDimensionScores(initialValue = 0): Record<DimensionId, number> {
  return {
    critical: initialValue,
    creativity: initialValue,
    communication: initialValue,
    leadership: initialValue,
    tech: initialValue,
    empathy: initialValue,
    learning: initialValue,
    vision: initialValue,
  };
}

export function generateArchiveCode(): string {
  const year = new Date().getFullYear();
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `WZS-${year}-${suffix}`;
}

export function getTierLevel(score: number): TierLevel {
  if (score >= 88) return '领航者';
  if (score >= 75) return '卓越翼';
  if (score >= 60) return '进阶星';
  return '探索芽';
}

export function getTierColor(tier: TierLevel): string {
  switch (tier) {
    case '领航者':
      return '#2563EB';
    case '卓越翼':
      return '#10B981';
    case '进阶星':
      return '#F59E0B';
    case '探索芽':
      return '#FF7A2F';
  }
}

export function calculateBaselineScoresFromAnswers(
  answers: Record<string, number>
): Record<DimensionId, number> {
  const sums = emptyDimensionScores(0);
  const counts = emptyDimensionScores(0);

  for (const q of QUESTIONS) {
    const val = answers[q.id];
    if (typeof val === 'number') {
      sums[q.dimensionId] += val;
      counts[q.dimensionId] += 1;
    }
  }

  const result = emptyDimensionScores(BASELINE_MIN);
  for (const dim of DIMENSIONS) {
    const count = counts[dim.id] || 3;
    const minRaw = count * 1;
    const maxRaw = count * 4;
    const raw = Math.max(minRaw, Math.min(maxRaw, sums[dim.id] || count * 2));
    const ratio = (raw - minRaw) / (maxRaw - minRaw);
    const calibrated = Math.round(BASELINE_MIN + ratio * (BASELINE_MAX - BASELINE_MIN));
    result[dim.id] = Math.max(BASELINE_MIN, Math.min(BASELINE_MAX, calibrated));
  }
  return result;
}

export function computeTeacherGain(
  checkedRubricIds: string[],
  extraBonus?: Partial<Record<DimensionId, number>>
): Record<DimensionId, number> {
  const gain = emptyDimensionScores(0);
  for (const id of checkedRubricIds) {
    const item = RUBRIC_MAP[id];
    if (item) {
      gain[item.dimensionId] += Math.max(0, item.points);
    }
  }
  if (extraBonus) {
    for (const dim of DIMENSIONS) {
      const b = Math.max(0, Math.min(3, Math.round(extraBonus[dim.id] ?? 0)));
      gain[dim.id] += b;
    }
  }
  return gain;
}

/**
 * Aggregates multiple teachers' evaluations per dimension by averaging across
 * teachers who observed positive evidence on that dimension, so specialists
 * evaluating different dimensions do not dilute each other's scores.
 */
export function aggregateSessionGains(
  evaluations: TeacherEvaluation[]
): Record<DimensionId, number> {
  const aggregated = emptyDimensionScores(0);
  if (evaluations.length === 0) return aggregated;

  for (const dim of DIMENSIONS) {
    const positiveVals = evaluations
      .map((ev) => Math.max(0, ev.computedGain[dim.id] ?? 0))
      .filter((v) => v > 0);
    if (positiveVals.length === 0) {
      aggregated[dim.id] = 0;
    } else {
      const avg = positiveVals.reduce((a, b) => a + b, 0) / positiveVals.length;
      aggregated[dim.id] = Math.min(MAX_SESSION_GAIN_PER_DIM, Math.ceil(avg));
    }
  }
  return aggregated;
}

export function getCourseLogsNewestFirst(courseLogs: readonly CourseSessionLog[]): CourseSessionLog[] {
  return [...courseLogs]
    .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt))
    .reverse();
}

export function applyCourseLogs(
  baselineScores: Record<DimensionId, number>,
  courseLogs: CourseSessionLog[]
): {
  scores: Record<DimensionId, number>;
  totalGrowthByDimension: Record<DimensionId, number>;
} {
  const rawGrowth = emptyDimensionScores(0);
  for (const log of courseLogs) {
    for (const dim of DIMENSIONS) {
      rawGrowth[dim.id] += Math.max(0, Math.round(log.gainedByDimension[dim.id] ?? 0));
    }
  }

  const scores = emptyDimensionScores(0);
  const totalGrowthByDimension = emptyDimensionScores(0);

  for (const dim of DIMENSIONS) {
    const base = Math.max(
      BASELINE_MIN,
      Math.min(BASELINE_MAX, Math.round(baselineScores[dim.id] ?? BASELINE_MIN))
    );
    const nextScore = Math.min(MAX_SCORE, base + rawGrowth[dim.id]);
    scores[dim.id] = nextScore;
    totalGrowthByDimension[dim.id] = Math.max(0, nextScore - base);
  }

  return { scores, totalGrowthByDimension };
}

export function buildAssessmentRecord(
  profile: AssessmentProfile,
  rawBaselineScores: Record<DimensionId, number>,
  courseLogs: CourseSessionLog[] = [],
  existingMeta?: { id?: string; archiveCode?: string; createdAt?: string; isSample?: boolean }
): AssessmentRecord {
  const baselineScores = emptyDimensionScores(BASELINE_MIN);
  let baseSum = 0;

  for (const dim of DIMENSIONS) {
    const clampedBase = Math.max(
      BASELINE_MIN,
      Math.min(BASELINE_MAX, Math.round(rawBaselineScores[dim.id] ?? BASELINE_MIN))
    );
    baselineScores[dim.id] = clampedBase;
    baseSum += clampedBase;
  }

  const { scores, totalGrowthByDimension } = applyCourseLogs(baselineScores, courseLogs);

  let currentSum = 0;
  for (const dim of DIMENSIONS) {
    currentSum += scores[dim.id];
  }

  const baselineOverall = Math.round(baseSum / DIMENSIONS.length);
  const overallScore = Math.round(currentSum / DIMENSIONS.length);

  const sorted = [...DIMENSIONS].sort((a, b) => scores[b.id] - scores[a.id]);
  const topStrengths = sorted.slice(0, 2).map((d) => d.id);
  const growthAreas = sorted.slice(-2).reverse().map((d) => d.id);
  const archetype = matchArchetype(scores);

  const diagnoses = {} as Record<DimensionId, DimensionDiagnosis>;
  for (const dim of DIMENSIONS) {
    const score = scores[dim.id];
    const baselineScore = baselineScores[dim.id];
    const growthPoints = totalGrowthByDimension[dim.id];
    const tier = getTierLevel(score);
    const meta = DIMENSION_MAP[dim.id];
    diagnoses[dim.id] = {
      dimensionId: dim.id,
      score,
      baselineScore,
      growthPoints,
      tier,
      evaluation: meta.tiers[tier],
      advice: meta.advice,
    };
  }

  const now = new Date().toISOString();

  return {
    id: existingMeta?.id ?? `rec_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    archiveCode: existingMeta?.archiveCode ?? generateArchiveCode(),
    createdAt: existingMeta?.createdAt ?? now,
    updatedAt: now,
    profile: {
      ...profile,
      studentName: profile.studentName.trim() || '小创客',
    },
    baselineScores,
    scores,
    totalGrowthByDimension,
    baselineOverall,
    overallScore,
    archetypeId: archetype.id,
    topStrengths,
    growthAreas,
    diagnoses,
    courseLogs,
    isSample: existingMeta?.isSample,
  };
}

export function appendCourseSessionToRecord(
  record: AssessmentRecord,
  sessionInput: Omit<CourseSessionLog, 'id' | 'createdAt' | 'gainedByDimension'>,
  sessionId = `cls_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
): AssessmentRecord {
  const normalizedEvals: TeacherEvaluation[] = sessionInput.evaluations.map((ev) => ({
    ...ev,
    teacherName: ev.teacherName.trim() || '问造社导师',
    computedGain: computeTeacherGain(ev.checkedRubricIds, ev.extraBonus),
  }));

  const gainedByDimension = aggregateSessionGains(normalizedEvals);
  const newLog: CourseSessionLog = {
    id: sessionId,
    date: sessionInput.date,
    courseTitle: sessionInput.courseTitle.trim() || '问造社少儿科创工坊',
    campTheme: sessionInput.campTheme,
    evaluations: normalizedEvals,
    gainedByDimension,
    createdAt: new Date().toISOString(),
  };

  return buildAssessmentRecord(
    record.profile,
    record.baselineScores,
    [...record.courseLogs, newLog],
    {
      id: record.isSample ? undefined : record.id,
      archiveCode: record.isSample ? undefined : record.archiveCode,
      createdAt: record.isSample ? undefined : record.createdAt,
      isSample: false,
    }
  );
}

export function formatRecordDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '近期测评';
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}
