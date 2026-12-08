import React, { useEffect, useMemo, useState } from 'react';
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
import { AssessmentProfile, AssessmentRecord, CampTheme, TeacherEvaluation } from './types/assessment';
import {
  appendCourseSessionToRecord,
  buildAssessmentRecord,
  calculateBaselineScoresFromAnswers,
} from './utils/scoring';
import {
  deleteRecord,
  loadActiveStudentId,
  loadMentorUnlocked,
  loadSavedRecords,
  saveActiveStudentId,
  saveMentorUnlocked,
  saveRecord,
} from './utils/storage';

type ViewStage = 'hero' | 'setup' | 'quiz' | 'mentor-console' | 'boost' | 'report';

export const App: React.FC = () => {
  const sampleRecord = useMemo(() => createSampleRecord(), []);
  const [savedRecords, setSavedRecords] = useState<AssessmentRecord[]>(() => loadSavedRecords());
  const [isMentorMode, setIsMentorMode] = useState<boolean>(() => loadMentorUnlocked());

  const [stage, setStage] = useState<ViewStage>('hero');
  const [activeProfile, setActiveProfile] = useState<AssessmentProfile | null>(null);
  const [activeRecord, setActiveRecord] = useState<AssessmentRecord | null>(() => {
    const activeId = loadActiveStudentId();
    if (!activeId) return null;
    if (activeId === sampleRecord.id) return sampleRecord;
    return loadSavedRecords().find((r) => r.id === activeId) ?? null;
  });

  const [lookupOpen, setLookupOpen] = useState(false);
  const [mentorModalOpen, setMentorModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openStudentReport = (rec: AssessmentRecord) => {
    setActiveRecord(rec);
    saveActiveStudentId(rec.id);
    setStage('report');
    scrollToTop();
  };

  const handleStartSetup = () => {
    setStage('setup');
    scrollToTop();
  };

  const handleOpenSample = () => {
    openStudentReport(sampleRecord);
  };

  const handleOpenMentorEntry = () => {
    if (isMentorMode) {
      setStage('mentor-console');
      scrollToTop();
    } else {
      setMentorModalOpen(true);
    }
  };

  const handleUnlockMentor = () => {
    setIsMentorMode(true);
    saveMentorUnlocked(true);
    setStage('mentor-console');
    setToast('已进入问造社导师工作台');
    scrollToTop();
  };

  const handleLockMentor = () => {
    setIsMentorMode(false);
    saveMentorUnlocked(false);
    setActiveRecord(null);
    saveActiveStudentId(null);
    setStage('hero');
    setToast('已安全退出导师工作台');
    scrollToTop();
  };

  const handleOpenClassBoost = (target: AssessmentRecord) => {
    setActiveRecord(target);
    setStage('boost');
    scrollToTop();
  };

  const handleConfirmQuiz = (profile: AssessmentProfile) => {
    setActiveProfile(profile);
    setStage('quiz');
    scrollToTop();
  };

  const handleQuizComplete = (answers: Record<string, number>) => {
    if (!activeProfile) return;
    const baselineScores = calculateBaselineScoresFromAnswers(answers);
    const record = buildAssessmentRecord(activeProfile, baselineScores, []);
    const nextList = saveRecord(record);
    setSavedRecords(nextList);
    openStudentReport(record);
    setToast(`个人科创档案已生成（档案号：${record.archiveCode}）`);
  };

  const handleSubmitClassBoost = (sessionInput: {
    date: string;
    courseTitle: string;
    campTheme: CampTheme;
    evaluations: TeacherEvaluation[];
  }) => {
    if (!activeRecord) return;
    const updated = appendCourseSessionToRecord(activeRecord, sessionInput);
    const nextList = saveRecord(updated);
    setSavedRecords(nextList);
    openStudentReport(updated);
    const gain = updated.overallScore - activeRecord.overallScore;
    setToast(
      gain > 0
        ? `课后评估已更新，综合素养指数提升至 ${updated.overallScore}（+${gain}）`
        : '本节课堂评估已同步至学员档案'
    );
  };

  const handleDeleteRecord = (id: string) => {
    const nextList = deleteRecord(id);
    setSavedRecords(nextList);
    if (activeRecord?.id === id) {
      setActiveRecord(null);
      saveActiveStudentId(null);
    }
    setToast('已移除该条档案记录');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="container topbar-inner">
          <button
            type="button"
            className="brand-btn"
            onClick={() => {
              setStage('hero');
              scrollToTop();
            }}
          >
            <BrandMark size={38} />
            <span className="brand-text">
              <span className="brand-cn">问造社 · 少儿科创</span>
              <span className="brand-en">Ask-8D™ Innovation Lab</span>
            </span>
          </button>

          <div className="topbar-actions">
            {activeRecord && stage !== 'report' && stage !== 'mentor-console' && stage !== 'boost' && (
              <button
                type="button"
                className="btn btn-sm btn-studio"
                onClick={() => openStudentReport(activeRecord)}
              >
                <span>{activeRecord.profile.studentName}的报告</span>
              </button>
            )}

            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setLookupOpen(true)}
            >
              <Search size={15} />
              <span>查询我的档案</span>
            </button>

            <button
              type="button"
              className={`btn btn-sm ${isMentorMode ? 'btn-studio' : ''}`}
              aria-label="导师工作台"
              onClick={handleOpenMentorEntry}
            >
              {isMentorMode ? <ShieldCheck size={15} /> : <KeyRound size={15} />}
              <span className="btn-label-hide-sm">
                {isMentorMode ? '导师工作台' : '导师入口'}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        {stage === 'hero' && (
          <HeroView
            onStartBaseline={handleStartSetup}
            onOpenLookup={() => setLookupOpen(true)}
            onOpenSample={handleOpenSample}
          />
        )}

        {stage === 'setup' && (
          <ProfileSetupView
            onBack={() => setStage('hero')}
            onConfirmQuiz={handleConfirmQuiz}
          />
        )}

        {stage === 'quiz' && activeProfile && (
          <QuizView
            profile={activeProfile}
            onCancel={() => setStage('setup')}
            onComplete={handleQuizComplete}
          />
        )}

        {stage === 'mentor-console' && isMentorMode && (
          <MentorConsoleView
            records={savedRecords}
            sampleRecord={sampleRecord}
            onOpenReport={(rec) => openStudentReport(rec)}
            onBoostRecord={(rec) => handleOpenClassBoost(rec)}
            onCreateNewStudent={handleStartSetup}
            onDeleteRecord={handleDeleteRecord}
            onLockExit={handleLockMentor}
          />
        )}

        {stage === 'boost' && isMentorMode && activeRecord && (
          <ClassBoostView
            record={activeRecord}
            savedRecords={savedRecords}
            onSwitchStudent={(rec) => setActiveRecord(rec)}
            onBack={() => setStage('report')}
            onSubmitSession={handleSubmitClassBoost}
          />
        )}

        {stage === 'report' && activeRecord && (
          <ReportView
            record={activeRecord}
            isMentorMode={isMentorMode}
            onBoostClass={() => handleOpenClassBoost(activeRecord)}
            onBackToMentorConsole={() => setStage('mentor-console')}
            onSwitchStudent={() => setLookupOpen(true)}
            onExitArchive={() => {
              saveActiveStudentId(null);
              setActiveRecord(null);
              setStage('hero');
              scrollToTop();
            }}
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
        records={savedRecords}
        sampleRecord={sampleRecord}
        onClose={() => setLookupOpen(false)}
        onFound={(rec) => {
          openStudentReport(rec);
          setToast(`已打开 ${rec.profile.studentName} 的个人档案`);
        }}
        onStartNew={handleStartSetup}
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
