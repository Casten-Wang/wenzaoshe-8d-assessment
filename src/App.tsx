import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { KeyRound, Search, ShieldCheck } from 'lucide-react';
import { BrandMark } from './components/BrandMark';
import { ClassBoostView } from './components/ClassBoostView';
import { HeroView } from './components/HeroView';
import { MentorConsoleView } from './components/MentorConsoleView';
import { MentorPasscodeModal } from './components/MentorPasscodeModal';
import { ProfileSetupView } from './components/ProfileSetupView';
import { QuizView } from './components/QuizView';
import { ReportView } from './components/ReportView';
import { StudentLookupModal } from './components/StudentLookupModal';
import { createSampleRecord } from './data/sampleReport';
import { AssessmentProfile, AssessmentRecord } from './types/assessment';
import {
  addMentorCourseSession,
  ApiError,
  apiErrorMessage,
  clearCurrentAssessment,
  closeMentorSession,
  CourseSessionInput,
  createAssessment,
  createRequestId,
  deleteMentorAssessment,
  getCurrentAssessment,
  getMentorSession,
  listMentorAssessments,
  lookupAssessment,
  openMentorSession,
} from './utils/api';
import { loadActiveStudentId, saveActiveStudentId } from './utils/storage';

type ViewStage = 'hero' | 'setup' | 'quiz' | 'mentor-console' | 'boost' | 'report' | 'sample-report';
type PendingAction = 'quiz' | 'boost' | 'delete' | 'logout' | 'exit';

const EXPIRED_SESSION = '导师会话已过期，请重新验证口令。';

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function isUnauthorized(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

function getRequestId(requests: Map<string, string>, payload: unknown): string {
  const key = JSON.stringify(payload);
  const existing = requests.get(key);
  if (existing) return existing;
  const id = createRequestId();
  requests.set(key, id);
  return id;
}

export const App: React.FC = () => {
  const sampleRecord = useMemo(() => createSampleRecord(), []);
  const [mentorRecords, setMentorRecords] = useState<AssessmentRecord[]>([]);
  const [mentorExpiresAt, setMentorExpiresAt] = useState<number | null>(null);
  const isMentorMode = mentorExpiresAt !== null;
  const [studentRecord, setStudentRecord] = useState<AssessmentRecord | null>(null);
  const [mentorRecord, setMentorRecord] = useState<AssessmentRecord | null>(null);
  const studentRevision = useRef(0);
  const mentorRevision = useRef(0);
  const mentorSessionChannel = useRef<BroadcastChannel | null>(null);
  const quizRequests = useRef(new Map<string, string>());
  const courseRequests = useRef(new Map<string, string>());
  const rosterRefresh = useRef(0);

  const [stage, setStage] = useState<ViewStage>('hero');
  const [activeProfile, setActiveProfile] = useState<AssessmentProfile | null>(null);
  const [assessmentAsMentor, setAssessmentAsMentor] = useState(false);
  const [lookupOpen, setLookupOpen] = useState(false);
  const [mentorModalOpen, setMentorModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [submitError, setSubmitError] = useState('');
  const [rosterLoading, setRosterLoading] = useState(false);
  const [rosterError, setRosterError] = useState('');
  const [rosterVersion, setRosterVersion] = useState(0);
  const [mentorActionError, setMentorActionError] = useState('');

  const isReportStage = stage === 'report' || stage === 'sample-report';
  const activeRecord = stage === 'sample-report' ? sampleRecord : mentorRecord ?? studentRecord;

  const mentorWorkspaceOpen = stage === 'mentor-console' || stage === 'boost' || (stage === 'report' && Boolean(mentorRecord));

  const invalidateMentorSession = useCallback(() => {
    mentorRevision.current += 1;
    setMentorExpiresAt(null);
    setMentorRecords([]);
  }, []);

  const expireMentorSession = useCallback((keepDraft = false) => {
    invalidateMentorSession();
    if (!keepDraft) {
      setMentorRecord(null);
      setStage('hero');
    }
    setMentorModalOpen(true);
    setToast(EXPIRED_SESSION);
  }, [invalidateMentorSession]);

  useEffect(() => {
    const controller = new AbortController();
    const resumeId = loadActiveStudentId();
    const revision = studentRevision.current;
    if (resumeId) {
      getCurrentAssessment(resumeId, controller.signal).then((record) => {
        if (revision !== studentRevision.current || controller.signal.aborted) return;
        if (!record) saveActiveStudentId(null);
        setStudentRecord(record);
      }).catch(() => {
        // Resume is optional. The lookup form can retry explicitly.
      });
    }
    const loginRevision = mentorRevision.current;
    getMentorSession(controller.signal).then(({ authenticated, expiresInMs }) => {
      if (loginRevision !== mentorRevision.current || controller.signal.aborted) return;
      setMentorExpiresAt(authenticated ? Date.now() + expiresInMs : null);
    }).catch(() => {
      // The mentor entry can still verify a passcode explicitly.
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel('ask8d-mentor-session');
    mentorSessionChannel.current = channel;
    return () => {
      channel.close();
      mentorSessionChannel.current = null;
    };
  }, []);

  useEffect(() => {
    if (mentorExpiresAt === null) return;
    const controller = new AbortController();
    const channel = mentorSessionChannel.current;
    const revoke = () => {
      invalidateMentorSession();
      setMentorRecord(null);
      if (mentorWorkspaceOpen) {
        setStage('hero');
        setToast('导师工作台已锁定。');
        scrollToTop();
      }
    };
    const onExpiry = () => {
      if (mentorWorkspaceOpen) expireMentorSession(stage === 'boost');
      else invalidateMentorSession();
    };
    const recheck = () => {
      if (document.visibilityState !== 'visible') return;
      const revision = mentorRevision.current;
      getMentorSession(controller.signal).then(({ authenticated, expiresInMs }) => {
        if (controller.signal.aborted || revision !== mentorRevision.current) return;
        if (authenticated) setMentorExpiresAt(Date.now() + expiresInMs);
        else revoke();
      }).catch(() => {
        // The local expiration timer still applies while offline.
      });
    };
    const timer = window.setTimeout(onExpiry, Math.max(0, mentorExpiresAt - Date.now()));
    document.addEventListener('visibilitychange', recheck);
    channel?.addEventListener('message', revoke);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', recheck);
      channel?.removeEventListener('message', revoke);
      controller.abort();
    };
  }, [expireMentorSession, invalidateMentorSession, mentorExpiresAt, mentorWorkspaceOpen, stage]);

  useEffect(() => {
    if (!isMentorMode || stage !== 'mentor-console') return;
    const controller = new AbortController();
    const refresh = rosterRefresh.current;
    setRosterLoading(true);
    setRosterError('');
    listMentorAssessments(controller.signal).then((list) => {
      if (!controller.signal.aborted && refresh === rosterRefresh.current) setMentorRecords(list);
    }).catch((error) => {
      if (controller.signal.aborted || refresh !== rosterRefresh.current) return;
      if (isUnauthorized(error)) expireMentorSession();
      else setRosterError(apiErrorMessage(error, '暂时无法加载档案列表，请重试。'));
    }).finally(() => {
      if (!controller.signal.aborted && refresh === rosterRefresh.current) setRosterLoading(false);
    });
    return () => controller.abort();
  }, [expireMentorSession, isMentorMode, rosterVersion, stage]);

  const openStudentReportId = stage === 'report' && !mentorRecord ? studentRecord?.id : undefined;

  useEffect(() => {
    if (!openStudentReportId) return;
    let controller: AbortController | undefined;
    const refresh = () => {
      if (document.visibilityState !== 'visible') return;
      controller?.abort();
      const request = new AbortController();
      controller = request;
      const revision = studentRevision.current;
      getCurrentAssessment(openStudentReportId, request.signal).then((record) => {
        if (request.signal.aborted || revision !== studentRevision.current) return;
        setStudentRecord(record);
        if (record) return;
        saveActiveStudentId(null);
        setStage((current) => current === 'report' ? 'hero' : current);
        setToast('当前档案已无法打开，请重新查询。');
      }).catch(() => {
        // Keep the report readable if the network is temporarily unavailable.
      });
    };
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      controller?.abort();
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [openStudentReportId]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showSampleReport = () => {
    setMentorRecord(null);
    setStage('sample-report');
    scrollToTop();
  };

  const showStudentReport = (record: AssessmentRecord) => {
    studentRevision.current += 1;
    saveActiveStudentId(record.id);
    setMentorRecord(null);
    setStudentRecord(record);
    setStage('report');
    scrollToTop();
  };

  const showMentorReport = (record: AssessmentRecord) => {
    setMentorRecord(record);
    setStage('report');
    scrollToTop();
  };

  const goHome = () => {
    setMentorRecord(null);
    setStage('hero');
    scrollToTop();
  };

  const exitArchive = async () => {
    if (pendingAction) return;
    if (mentorRecord || !studentRecord) {
      goHome();
      return;
    }
    setPendingAction('exit');
    try {
      await clearCurrentAssessment(studentRecord.id);
      studentRevision.current += 1;
      saveActiveStudentId(null);
      setStudentRecord(null);
      goHome();
    } catch (error) {
      setToast(apiErrorMessage(error, '暂时无法退出档案，请重试。'));
    } finally {
      setPendingAction(null);
    }
  };

  const startSetup = (asMentor: boolean) => {
    quizRequests.current.clear();
    setAssessmentAsMentor(asMentor);
    setActiveProfile(null);
    setSubmitError('');
    setStage('setup');
    scrollToTop();
  };

  const handleOpenMentorConsole = () => {
    setMentorRecord(null);
    setMentorActionError('');
    setStage('mentor-console');
    scrollToTop();
  };

  const handleOpenMentorEntry = () => {
    if (isMentorMode) handleOpenMentorConsole();
    else setMentorModalOpen(true);
  };

  const handleUnlockMentor = async (passcode: string) => {
    mentorRevision.current += 1;
    const { expiresInMs } = await openMentorSession(passcode);
    setMentorExpiresAt(Date.now() + expiresInMs);
    if (stage !== 'boost' && !(stage === 'quiz' && assessmentAsMentor)) handleOpenMentorConsole();
    setToast('已进入问造社导师工作台');
  };

  const handleLockMentor = async () => {
    if (pendingAction) return;
    setPendingAction('logout');
    setMentorActionError('');
    try {
      await closeMentorSession();
      invalidateMentorSession();
      mentorSessionChannel.current?.postMessage('locked');
      goHome();
      setToast('已退出导师工作台');
    } catch (error) {
      if (isUnauthorized(error)) expireMentorSession();
      else setMentorActionError(apiErrorMessage(error, '暂时无法退出导师工作台，请重试。'));
    } finally {
      setPendingAction(null);
    }
  };

  const handleOpenClassBoost = (target: AssessmentRecord) => {
    if (!isMentorMode || target.isSample) return;
    courseRequests.current.clear();
    setSubmitError('');
    setMentorRecord(target);
    setStage('boost');
    scrollToTop();
  };

  const handleConfirmQuiz = (profile: AssessmentProfile) => {
    setActiveProfile(profile);
    setSubmitError('');
    setStage('quiz');
    scrollToTop();
  };

  const handleQuizComplete = async (answers: Record<string, number>) => {
    if (!activeProfile || pendingAction) return;
    setPendingAction('quiz');
    setSubmitError('');
    try {
      const requestId = getRequestId(quizRequests.current, {
        profile: activeProfile,
        answers: Object.entries(answers).sort(([a], [b]) => a.localeCompare(b)),
      });
      const record = await createAssessment(activeProfile, answers, requestId, assessmentAsMentor);
      quizRequests.current.clear();
      setActiveProfile(null);
      if (assessmentAsMentor) showMentorReport(record);
      else showStudentReport(record);
      setToast('个人科创档案已生成，请保存报告上的档案号。');
    } catch (error) {
      if (assessmentAsMentor && isUnauthorized(error)) expireMentorSession(true);
      setSubmitError(apiErrorMessage(error, '暂时无法保存档案，作答已保留，请重试。'));
    } finally {
      setPendingAction(null);
    }
  };

  const handleSubmitClassBoost = async (input: CourseSessionInput) => {
    if (!mentorRecord || !isMentorMode || pendingAction) return;
    setPendingAction('boost');
    setSubmitError('');
    try {
      const requestId = getRequestId(courseRequests.current, { id: mentorRecord.id, input });
      const updated = await addMentorCourseSession(mentorRecord.id, input, requestId);
      setMentorRecords((list) => [updated, ...list.filter((record) => record.id !== updated.id)]);
      courseRequests.current.clear();
      setStudentRecord((record) => record?.id === updated.id ? { ...updated, profile: record.profile } : record);
      showMentorReport(updated);
      setToast(`本节课堂评估已同步，综合素养指数 ${updated.overallScore}`);
    } catch (error) {
      if (isUnauthorized(error)) expireMentorSession(true);
      setSubmitError(apiErrorMessage(error, '暂时无法保存课后评估，填写内容已保留，请重试。'));
    } finally {
      setPendingAction(null);
    }
  };

  const handleDeleteRecord = async (id: string) => {
    if (pendingAction) return;
    const record = mentorRecords.find((item) => item.id === id);
    if (!record || !window.confirm(`永久删除 ${record.profile.studentName}（${record.archiveCode}）的档案及全部课堂记录？`)) return;
    setPendingAction('delete');
    setMentorActionError('');
    try {
      await deleteMentorAssessment(id);
      rosterRefresh.current += 1;
      setRosterVersion((version) => version + 1);
      setMentorRecords((list) => list.filter((record) => record.id !== id));
      if (studentRecord?.id === id || loadActiveStudentId() === id) {
        studentRevision.current += 1;
        setStudentRecord(null);
        saveActiveStudentId(null);
      }
      setToast('已移除该条档案记录');
    } catch (error) {
      if (isUnauthorized(error)) expireMentorSession();
      else setMentorActionError(apiErrorMessage(error, '暂时无法删除该档案，请重试。'));
    } finally {
      setPendingAction(null);
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="container topbar-inner">
          <button
            type="button"
            className="brand-btn"
            onClick={goHome}
            disabled={pendingAction !== null}
          >
            <BrandMark size={38} />
            <span className="brand-text">
              <span className="brand-cn">问造社 · 少儿科创</span>
              <span className="brand-en">Ask-8D™ Innovation Lab</span>
            </span>
          </button>

          <div className="topbar-actions">
            {studentRecord && !isReportStage && stage !== 'mentor-console' && stage !== 'boost' && (
              <button
                type="button"
                className="btn btn-sm btn-studio topbar-report-btn"
                aria-label={`${studentRecord.profile.studentName}的报告`}
                onClick={() => showStudentReport(studentRecord)}
                disabled={pendingAction !== null}
              >
                <span className="topbar-report-name">{studentRecord.profile.studentName}的报告</span>
                <span className="topbar-report-short">我的报告</span>
              </button>
            )}

            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setLookupOpen(true)}
              disabled={pendingAction !== null}
            >
              <Search size={15} />
              <span>查询我的档案</span>
            </button>

            <button
              type="button"
              className={`btn btn-sm ${isMentorMode ? 'btn-studio' : ''}`}
              aria-label="导师工作台"
              onClick={handleOpenMentorEntry}
              disabled={pendingAction !== null}
            >
              {isMentorMode ? <ShieldCheck size={15} /> : <KeyRound size={15} />}
              <span>{isMentorMode ? '导师工作台' : '导师入口'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        {stage === 'hero' && (
          <HeroView
            onStartBaseline={() => startSetup(false)}
            onOpenLookup={() => setLookupOpen(true)}
            onOpenSample={showSampleReport}
          />
        )}

        {stage === 'setup' && (
          <ProfileSetupView
            onBack={goHome}
            initialProfile={activeProfile}
            onConfirmQuiz={handleConfirmQuiz}
          />
        )}

        {stage === 'quiz' && activeProfile && (
          <QuizView
            profile={activeProfile}
            onCancel={() => setStage('setup')}
            onComplete={handleQuizComplete}
            isPending={pendingAction === 'quiz'}
            submitError={submitError}
          />
        )}

        {stage === 'mentor-console' && isMentorMode && (
          <MentorConsoleView
            records={mentorRecords}
            onOpenSample={showSampleReport}
            isLoading={rosterLoading}
            loadError={rosterError}
            actionError={mentorActionError}
            isPending={pendingAction !== null}
            onRetry={() => setRosterVersion((version) => version + 1)}
            onOpenReport={showMentorReport}
            onBoostRecord={handleOpenClassBoost}
            onCreateNewStudent={() => startSetup(true)}
            onDeleteRecord={handleDeleteRecord}
            onLockExit={handleLockMentor}
          />
        )}

        {stage === 'boost' && mentorRecord && (
          <ClassBoostView
            key={mentorRecord.id}
            record={mentorRecord}
            savedRecords={isMentorMode ? mentorRecords : []}
            isVisible={isMentorMode}
            isPending={pendingAction === 'boost'}
            submitError={submitError}
            onSwitchStudent={(record) => {
              setSubmitError('');
              setMentorRecord(record);
            }}
            onBack={() => setStage('report')}
            onSubmitSession={handleSubmitClassBoost}
          />
        )}

        {isReportStage && activeRecord && (!mentorRecord || isMentorMode) && (
          <ReportView
            key={activeRecord.id}
            record={activeRecord}
            isMentorMode={isMentorMode}
            onBoostClass={() => handleOpenClassBoost(activeRecord)}
            onBackToMentorConsole={handleOpenMentorConsole}
            onSwitchStudent={() => setLookupOpen(true)}
            onExitArchive={stage === 'sample-report' ? goHome : exitArchive}
            isExiting={pendingAction === 'exit'}
            onNotify={(msg) => setToast(msg)}
          />
        )}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>问造社 Ask &amp; Innovation · Ask-8D™ 青少年科创素养发展模型</span>
          <span>认知建构 · 工程造物 · 社会协同</span>
        </div>
      </footer>

      <StudentLookupModal
        isOpen={lookupOpen}
        onLookup={lookupAssessment}
        onOpenSample={showSampleReport}
        onClose={() => setLookupOpen(false)}
        onFound={(rec) => {
          showStudentReport(rec);
          setToast(`已打开 ${rec.profile.studentName} 的个人档案`);
        }}
        onStartNew={() => startSetup(false)}
      />

      <MentorPasscodeModal
        isOpen={mentorModalOpen}
        onClose={() => setMentorModalOpen(false)}
        onUnlock={handleUnlockMentor}
      />

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
};

export default App;
