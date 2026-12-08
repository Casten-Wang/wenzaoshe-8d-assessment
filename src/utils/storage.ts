import { AssessmentRecord } from '../types/assessment';
import { buildAssessmentRecord } from './scoring';

const STORAGE_KEY = 'wenzaoshe_assessments_v2';
const LEGACY_STORAGE_KEY = 'wenzaoshe_assessments_v1';
const ACTIVE_STUDENT_SESSION_KEY = 'wenzaoshe_active_student_id';
const MENTOR_SESSION_KEY = 'wenzaoshe_mentor_unlocked';

export const MENTOR_PASSCODE = 'wzs2026';

function mapLegacyAgeGroup(rawAge: unknown): '6-8' | '8-10' | '10-12' {
  if (rawAge === '6-8' || rawAge === '8-10' || rawAge === '10-12') return rawAge;
  if (rawAge === '9-12') return '8-10';
  if (rawAge === '13-15') return '10-12';
  return '8-10';
}

function normalizeStoredRecord(raw: unknown): AssessmentRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<AssessmentRecord>;
  if (!obj.profile || !obj.scores) return null;

  const safeProfile = {
    ...obj.profile,
    ageGroup: mapLegacyAgeGroup(obj.profile.ageGroup),
    phoneLast4: obj.profile.phoneLast4 ?? '0000',
  };

  if (obj.baselineScores && Array.isArray(obj.courseLogs)) {
    return buildAssessmentRecord(safeProfile, obj.baselineScores, obj.courseLogs, {
      id: obj.id,
      archiveCode: obj.archiveCode,
      createdAt: obj.createdAt,
      isSample: obj.isSample,
    });
  }

  return buildAssessmentRecord(safeProfile, obj.scores, [], {
    id: obj.id,
    archiveCode: obj.archiveCode,
    createdAt: obj.createdAt,
  });
}

export function loadSavedRecords(): AssessmentRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normalizeStoredRecord)
      .filter((item): item is AssessmentRecord => item !== null);
  } catch {
    return [];
  }
}

export function saveRecord(record: AssessmentRecord): AssessmentRecord[] {
  const existing = loadSavedRecords().filter((r) => r.id !== record.id);
  const next = [record, ...existing].slice(0, 50);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function deleteRecord(id: string): AssessmentRecord[] {
  const next = loadSavedRecords().filter((r) => r.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function findStudentRecord(
  records: AssessmentRecord[],
  studentName: string,
  phoneLast4: string
): AssessmentRecord | null {
  const cleanName = studentName.trim().toLowerCase();
  const cleanPin = phoneLast4.trim();
  if (!cleanName || !cleanPin) return null;

  return (
    records.find(
      (r) =>
        r.profile.studentName.trim().toLowerCase() === cleanName &&
        r.profile.phoneLast4.trim() === cleanPin
    ) ?? null
  );
}

export function findStudentByArchiveCode(
  records: AssessmentRecord[],
  archiveCode: string
): AssessmentRecord | null {
  const cleanCode = archiveCode.trim().toUpperCase();
  if (!cleanCode) return null;
  return records.find((r) => r.archiveCode.toUpperCase() === cleanCode) ?? null;
}

export function saveActiveStudentId(id: string | null): void {
  try {
    if (id) sessionStorage.setItem(ACTIVE_STUDENT_SESSION_KEY, id);
    else sessionStorage.removeItem(ACTIVE_STUDENT_SESSION_KEY);
  } catch {
    // Ignore sessionStorage errors
  }
}

export function loadActiveStudentId(): string | null {
  try {
    return sessionStorage.getItem(ACTIVE_STUDENT_SESSION_KEY);
  } catch {
    return null;
  }
}

export function saveMentorUnlocked(unlocked: boolean): void {
  try {
    if (unlocked) sessionStorage.setItem(MENTOR_SESSION_KEY, '1');
    else sessionStorage.removeItem(MENTOR_SESSION_KEY);
  } catch {
    // Ignore sessionStorage errors
  }
}

export function loadMentorUnlocked(): boolean {
  try {
    return sessionStorage.getItem(MENTOR_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}
