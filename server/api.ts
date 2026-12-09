import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import express, { type CookieOptions, type ErrorRequestHandler, type Request } from 'express';
import { rateLimit } from 'express-rate-limit';
import { AGE_GROUP_LABELS, CAMP_THEME_LABELS, DIMENSIONS } from '../src/data/dimensions';
import { QUESTIONS } from '../src/data/questions';
import { RUBRIC_MAP } from '../src/data/rubrics';
import type { AssessmentProfile, AssessmentRecord, TeacherEvaluation, TeacherRole } from '../src/types/assessment';
import { emptyDimensionScores } from '../src/utils/scoring';
import { openAssessmentStore, type CourseSessionInput } from './assessment-store';

const MENTOR_COOKIE = 'ask8d_mentor';
const STUDENT_COOKIE = 'ask8d_report';
const MENTOR_SESSION_MS = 8 * 60 * 60 * 1000;
const PHONE_LAST4 = /^\d{4}$/;
const REQUEST_ID = /^(?:[0-9a-f]{32}|[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/i;
const ARCHIVE_CODE = /^WZS-\d{4}-[0-9A-F]{24}$/;
const TEACHER_ROLES: TeacherRole[] = ['主讲导师', '科创助教', '特邀评委'];

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function hasKey<T extends object>(object: T, key: unknown): key is keyof T {
  return typeof key === 'string' && Object.prototype.hasOwnProperty.call(object, key);
}

function parseProfile(value: unknown): AssessmentProfile | null {
  if (!isObject(value)) return null;
  const { studentName, phoneLast4, ageGroup, campTheme } = value;
  const name = typeof studentName === 'string' ? studentName.trim() : '';
  if (!name || name.length > 80 || typeof phoneLast4 !== 'string' || !PHONE_LAST4.test(phoneLast4)) return null;
  if (!hasKey(AGE_GROUP_LABELS, ageGroup) || !hasKey(CAMP_THEME_LABELS, campTheme)) return null;
  return { studentName: name, phoneLast4, ageGroup, campTheme };
}

function parseAnswers(value: unknown): Record<string, number> | null {
  if (!isObject(value)) return null;
  const answers: Record<string, number> = {};
  for (const question of QUESTIONS) {
    const answer = value[question.id];
    if (typeof answer !== 'number' || !question.options.some((option) => option.score === answer)) return null;
    answers[question.id] = answer;
  }
  return answers;
}

function parseEvaluation(value: unknown): TeacherEvaluation | null {
  if (!isObject(value)) return null;
  const { id, teacherName, role, comment, checkedRubricIds } = value;
  if (
    typeof id !== 'string' || id.length > 100 ||
    typeof teacherName !== 'string' || teacherName.length > 80 ||
    typeof comment !== 'string' || comment.length > 2000 ||
    !Array.isArray(checkedRubricIds) || !checkedRubricIds.every((item) => hasKey(RUBRIC_MAP, item)) ||
    !isObject(value.extraBonus)
  ) return null;
  const teacherRole = TEACHER_ROLES.find((item) => item === role);
  if (!teacherRole) return null;

  const extraBonus = emptyDimensionScores();
  for (const dim of DIMENSIONS) {
    const bonus = value.extraBonus[dim.id] ?? 0;
    if (typeof bonus !== 'number' || !Number.isInteger(bonus) || bonus < 0 || bonus > 3) return null;
    extraBonus[dim.id] = bonus;
  }
  return {
    id,
    teacherName,
    role: teacherRole,
    comment,
    checkedRubricIds: [...new Set<string>(checkedRubricIds)],
    extraBonus,
    computedGain: emptyDimensionScores(),
  };
}

function parseCourse(value: unknown): CourseSessionInput | null {
  if (!isObject(value)) return null;
  const { date, courseTitle, campTheme, evaluations } = value;
  if (
    typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    typeof courseTitle !== 'string' || courseTitle.length > 160 ||
    !hasKey(CAMP_THEME_LABELS, campTheme) || !Array.isArray(evaluations) || !evaluations.length
  ) return null;
  const timestamp = Date.parse(date);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== date) return null;
  const teachers: TeacherEvaluation[] = [];
  for (const draft of evaluations) {
    const teacher = parseEvaluation(draft);
    if (!teacher) return null;
    teachers.push(teacher);
  }
  return { date, courseTitle, campTheme, evaluations: teachers };
}

function getCookie(req: Request, name: string): string | undefined {
  const prefix = `${name}=`;
  return req.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith(prefix))
    ?.slice(prefix.length);
}

function digest(value: string) {
  return createHash('sha256').update(value).digest();
}

function studentReport(record: AssessmentRecord): AssessmentRecord {
  return { ...record, profile: { ...record.profile, phoneLast4: '' } };
}

export function createAssessmentApi(databasePath: string, mentorPasscode: string | undefined, secureCookies: boolean) {
  const store = openAssessmentStore(databasePath);
  const sessions = new Map<string, number>();
  const expectedPasscode = mentorPasscode ? digest(mentorPasscode) : null;
  const api = express.Router();
  const mentor = express.Router();
  const mentorCookie: CookieOptions = { httpOnly: true, sameSite: 'strict', path: '/api/mentor' };
  const studentCookie: CookieOptions = { httpOnly: true, sameSite: 'strict' };

  function studentCookieOptions(req: Request, id: string) {
    return cookieOptions(req, { ...studentCookie, path: `/api/assessments/current/${id}` });
  }

  function cookieOptions(req: Request, options: CookieOptions): CookieOptions {
    return { ...options, secure: secureCookies || req.secure };
  }

  const throttle = (limit: number) => rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: '尝试次数过多，请稍后再试。' },
  });

  function currentStudent(req: Request) {
    const id = req.params.id;
    const code = getCookie(req, STUDENT_COOKIE);
    if (!id || !code || !ARCHIVE_CODE.test(code)) return null;
    const record = store.findByCode(code);
    return record?.id === id ? record : null;
  }

  function mentorSessionExpiry(req: Request) {
    const token = getCookie(req, MENTOR_COOKIE);
    if (!token) return null;
    const expiresAt = sessions.get(token);
    if (!expiresAt) return null;
    if (expiresAt > Date.now()) return expiresAt;
    sessions.delete(token);
    return null;
  }

  api.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (req.method === 'POST' && !req.is('application/json')) {
      res.status(415).json({ error: '请使用 JSON 提交数据。' });
      return;
    }
    next();
  });
  api.use(express.json({ limit: '64kb' }));

  function createBaseline(req: Request, asMentor: boolean) {
    const profile = parseProfile(req.body?.profile);
    const answers = parseAnswers(req.body?.answers);
    const requestId = req.body?.requestId;
    if (!profile || !answers || typeof requestId !== 'string' || !REQUEST_ID.test(requestId)) return null;
    const key = `${asMentor ? 'mentor:' : ''}${requestId.toLowerCase()}`;
    return store.create(profile, answers, key);
  }

  api.post('/assessments', throttle(120), (req, res) => {
    const record = createBaseline(req, false);
    if (!record) {
      res.status(400).json({ error: '学员资料或答题数据不完整，请核对后重试。' });
      return;
    }
    res.cookie(STUDENT_COOKIE, record.archiveCode, studentCookieOptions(req, record.id)).status(201).json(studentReport(record));
  });

  api.post('/assessments/lookup', throttle(60), (req, res) => {
    const archiveCode = req.body?.archiveCode;
    const code = typeof archiveCode === 'string' ? archiveCode.trim().toUpperCase() : '';
    const record = ARCHIVE_CODE.test(code) ? store.findByCode(code) : null;
    if (!record) {
      res.status(404).json({ error: '未找到对应档案，请核对查询信息。' });
      return;
    }
    res.cookie(STUDENT_COOKIE, record.archiveCode, studentCookieOptions(req, record.id)).json(studentReport(record));
  });

  api.get('/assessments/current/:id', (req, res) => {
    const record = currentStudent(req);
    res.json(record ? studentReport(record) : null);
  });

  api.delete('/assessments/current/:id', (req, res) => {
    const record = currentStudent(req);
    if (record) res.clearCookie(STUDENT_COOKIE, studentCookieOptions(req, record.id));
    res.status(204).end();
  });

  mentor.get('/session', (req, res) => {
    const expiresAt = mentorSessionExpiry(req);
    res.json({ authenticated: expiresAt !== null, expiresInMs: Math.max(0, (expiresAt ?? 0) - Date.now()) });
  });
  mentor.post('/session', throttle(20), (req, res) => {
    if (!expectedPasscode) {
      res.status(503).json({ error: '导师入口尚未配置，请联系管理员。' });
      return;
    }
    const passcode = req.body?.passcode;
    if (typeof passcode !== 'string' || !timingSafeEqual(expectedPasscode, digest(passcode))) {
      res.status(401).json({ error: '导师口令不正确，请核对后重试。' });
      return;
    }

    const now = Date.now();
    for (const [token, expiresAt] of sessions) {
      if (expiresAt <= now) sessions.delete(token);
    }
    const previousToken = getCookie(req, MENTOR_COOKIE);
    if (previousToken) sessions.delete(previousToken);
    const token = randomBytes(32).toString('hex');
    sessions.set(token, now + MENTOR_SESSION_MS);
    res.cookie(MENTOR_COOKIE, token, { ...cookieOptions(req, mentorCookie), maxAge: MENTOR_SESSION_MS }).json({ authenticated: true, expiresInMs: MENTOR_SESSION_MS });
  });

  mentor.delete('/session', (req, res) => {
    const token = getCookie(req, MENTOR_COOKIE);
    if (token) sessions.delete(token);
    res.clearCookie(MENTOR_COOKIE, cookieOptions(req, mentorCookie)).status(204).end();
  });

  mentor.use((req, res, next) => {
    if (mentorSessionExpiry(req)) next();
    else res.status(401).json({ error: '导师会话已失效，请重新验证口令。' });
  });

  mentor.get('/assessments', (_req, res) => res.json(store.list()));
  mentor.post('/assessments', (req, res) => {
    const record = createBaseline(req, true);
    if (!record) {
      res.status(400).json({ error: '学员资料或答题数据不完整，请核对后重试。' });
      return;
    }
    res.status(201).json(record);
  });
  mentor.delete('/assessments/:id', (req, res) => {
    store.delete(req.params.id);
    res.status(204).end();
  });

  mentor.post('/assessments/:id/course-sessions', (req, res) => {
    const course = parseCourse(req.body);
    const requestId = req.body?.requestId;
    if (!course || typeof requestId !== 'string' || !REQUEST_ID.test(requestId)) {
      res.status(400).json({ error: '课堂评估信息不完整，请核对后重试。' });
      return;
    }
    const record = store.addCourseSession(req.params.id, course, requestId.toLowerCase());
    if (!record) {
      res.status(404).json({ error: '该档案已不存在。' });
      return;
    }
    res.json(record);
  });

  api.use('/mentor', mentor);
  api.use((_req, res) => res.status(404).json({ error: '接口不存在。' }));
  const apiError: ErrorRequestHandler = (error, _req, res, _next) => {
    if (error.type === 'entity.parse.failed' || error.type === 'entity.too.large') {
      res.status(error.status).json({ error: '提交的数据格式不正确或内容过长。' });
      return;
    }
    console.error('Assessment API failed:', error.code ?? error.name);
    res.status(500).json({ error: '暂时无法访问档案，请稍后重试。' });
  };
  api.use(apiError);
  return api;
}
