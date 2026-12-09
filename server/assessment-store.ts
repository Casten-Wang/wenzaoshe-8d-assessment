import { randomBytes, randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { AssessmentProfile, AssessmentRecord, CourseSessionLog } from '../src/types/assessment';
import {
  appendCourseSessionToRecord,
  buildAssessmentRecord,
  calculateBaselineScoresFromAnswers,
} from '../src/utils/scoring';

export type CourseSessionInput = Omit<CourseSessionLog, 'id' | 'createdAt' | 'gainedByDimension'>;

function createRecordIdentity() {
  return {
    id: randomUUID(),
    archiveCode: `WZS-${new Date().getFullYear()}-${randomBytes(12).toString('hex').toUpperCase()}`,
  };
}

function readRecord(row: Record<string, unknown> | undefined): AssessmentRecord | null {
  return typeof row?.record_json === 'string' ? JSON.parse(row.record_json) : null;
}

export function openAssessmentStore(path: string) {
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA busy_timeout = 5000;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS assessments (
      id TEXT PRIMARY KEY,
      archive_code TEXT NOT NULL UNIQUE,
      updated_at TEXT NOT NULL,
      creation_request_id TEXT NOT NULL UNIQUE,
      record_json TEXT NOT NULL
    ) STRICT;
  `);

  const byId = db.prepare('SELECT record_json FROM assessments WHERE id = ?');
  const byCode = db.prepare('SELECT record_json FROM assessments WHERE archive_code = ?');
  const byRequest = db.prepare('SELECT record_json FROM assessments WHERE creation_request_id = ?');
  const allRecords = db.prepare('SELECT record_json FROM assessments ORDER BY updated_at DESC, id');
  const insert = db.prepare(`
    INSERT INTO assessments (id, archive_code, updated_at, creation_request_id, record_json)
    VALUES (?, ?, ?, ?, ?)
  `);
  const update = db.prepare('UPDATE assessments SET updated_at = ?, record_json = ? WHERE id = ?');
  const remove = db.prepare('DELETE FROM assessments WHERE id = ?');

  function transaction<T>(operation: () => T): T {
    db.exec('BEGIN IMMEDIATE');
    try {
      const result = operation();
      db.exec('COMMIT');
      return result;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }

  function insertRecord(record: AssessmentRecord, requestId: string) {
    insert.run(
      record.id,
      record.archiveCode,
      record.updatedAt,
      requestId,
      JSON.stringify(record),
    );
    return record;
  }

  return {
    list() {
      return allRecords.all().map((row) => JSON.parse(String(row.record_json)) as AssessmentRecord);
    },
    findByCode(archiveCode: string) {
      return readRecord(byCode.get(archiveCode));
    },
    create(profile: AssessmentProfile, answers: Record<string, number>, requestId: string) {
      return transaction(() => {
        const existing = readRecord(byRequest.get(requestId));
        if (existing) return existing;
        const scores = calculateBaselineScoresFromAnswers(answers);
        return insertRecord(buildAssessmentRecord(profile, scores, [], createRecordIdentity()), requestId);
      });
    },
    addCourseSession(id: string, course: CourseSessionInput, requestId: string) {
      return transaction(() => {
        const sessionId = `cls_${requestId}`;
        const current = readRecord(byId.get(id));
        if (!current || current.courseLogs.some((log) => log.id === sessionId)) return current;
        const next = appendCourseSessionToRecord(current, course, sessionId);
        update.run(next.updatedAt, JSON.stringify(next), id);
        return next;
      });
    },
    delete(id: string) {
      remove.run(id);
    },
  };
}
