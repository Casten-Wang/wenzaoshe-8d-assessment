import type { AssessmentProfile, AssessmentRecord, CampTheme, TeacherEvaluation } from '../types/assessment';

export interface CourseSessionInput {
  date: string;
  courseTitle: string;
  campTheme: CampTheme;
  evaluations: TeacherEvaluation[];
}

export class ApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

export function createRequestId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function apiErrorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

async function request<T>(
  path: string,
  options: { method?: 'POST' | 'DELETE'; body?: object; signal?: AbortSignal } = {},
): Promise<T> {
  const { method = 'GET', body, signal } = options;
  const response = await fetch(path, {
    method,
    credentials: 'same-origin',
    signal,
    headers: {
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const message = typeof data?.error === 'string' ? data.error : '请求未成功，请稍后重试。';
    throw new ApiError(response.status, message);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function createAssessment(
  profile: AssessmentProfile,
  answers: Record<string, number>,
  requestId: string,
  asMentor: boolean,
) {
  const path = asMentor ? '/api/mentor/assessments' : '/api/assessments';
  return request<AssessmentRecord>(path, { method: 'POST', body: { profile, answers, requestId } });
}

export function lookupAssessment(archiveCode: string) {
  return request<AssessmentRecord>('/api/assessments/lookup', { method: 'POST', body: { archiveCode } });
}

export function getCurrentAssessment(assessmentId: string, signal?: AbortSignal) {
  return request<AssessmentRecord | null>(`/api/assessments/current/${encodeURIComponent(assessmentId)}`, { signal });
}

export function clearCurrentAssessment(assessmentId: string) {
  return request<void>(`/api/assessments/current/${encodeURIComponent(assessmentId)}`, { method: 'DELETE' });
}

export function getMentorSession(signal?: AbortSignal) {
  return request<{ authenticated: boolean; expiresInMs: number }>('/api/mentor/session', { signal });
}

export function openMentorSession(passcode: string) {
  return request<{ authenticated: true; expiresInMs: number }>('/api/mentor/session', { method: 'POST', body: { passcode } });
}

export function closeMentorSession() {
  return request<void>('/api/mentor/session', { method: 'DELETE' });
}

export function listMentorAssessments(signal?: AbortSignal) {
  return request<AssessmentRecord[]>('/api/mentor/assessments', { signal });
}

export function deleteMentorAssessment(id: string) {
  return request<void>(`/api/mentor/assessments/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export function addMentorCourseSession(id: string, input: CourseSessionInput, requestId: string) {
  return request<AssessmentRecord>(`/api/mentor/assessments/${encodeURIComponent(id)}/course-sessions`, {
    method: 'POST',
    body: { ...input, requestId },
  });
}
