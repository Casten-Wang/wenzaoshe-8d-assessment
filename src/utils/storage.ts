const ACTIVE_STUDENT_SESSION_KEY = 'wenzaoshe_server_assessment_id';

export function saveActiveStudentId(id: string | null): void {
  try {
    if (id) sessionStorage.setItem(ACTIVE_STUDENT_SESSION_KEY, id);
    else sessionStorage.removeItem(ACTIVE_STUDENT_SESSION_KEY);
  } catch {
    // Resume is optional when session storage is unavailable.
  }
}

export function loadActiveStudentId(): string | null {
  try {
    return sessionStorage.getItem(ACTIVE_STUDENT_SESSION_KEY);
  } catch {
    return null;
  }
}
