import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, Plus, Sparkles, Trash2, UserPlus } from 'lucide-react';
import { CAMP_THEME_LABELS, DIMENSIONS } from '../data/dimensions';
import { RUBRICS_BY_DIMENSION } from '../data/rubrics';
import {
  AssessmentRecord,
  CampTheme,
  DimensionId,
  TeacherEvaluation,
  TeacherRole,
} from '../types/assessment';
import {
  aggregateSessionGains,
  applyCourseLogs,
  computeTeacherGain,
  emptyDimensionScores,
} from '../utils/scoring';
import type { CourseSessionInput } from '../utils/api';
import { DimensionEmblem } from './DimensionEmblem';
import { RadarChart } from './RadarChart';

interface ClassBoostViewProps {
  record: AssessmentRecord;
  savedRecords: AssessmentRecord[];
  onSwitchStudent: (record: AssessmentRecord) => void;
  onBack: () => void;
  onSubmitSession: (sessionInput: CourseSessionInput) => void;
  isVisible: boolean;
  isPending: boolean;
  submitError: string;
}

const COURSE_PRESETS: { title: string; campTheme: CampTheme }[] = [
  { title: '《世界之大》AI 三维造物工作坊', campTheme: '3d-print' },
  { title: '「掌心机甲」创新设计体验赛', campTheme: 'mecha' },
  { title: 'MicroDuck & 潮流电子工坊', campTheme: 'microduck' },
];

const TEACHER_ROLES: TeacherRole[] = ['主讲导师', '科创助教', '特邀评委'];

function createTeacherDraft(index: number): TeacherEvaluation {
  const defaultName = index === 0 ? '毛老师' : index === 1 ? '陈助教' : `导师 ${index + 1}`;
  const defaultRole: TeacherRole = index === 0 ? '主讲导师' : '科创助教';
  return {
    id: `ev-draft-${Date.now()}-${index}`,
    teacherName: defaultName,
    role: defaultRole,
    checkedRubricIds: [],
    extraBonus: emptyDimensionScores(0),
    computedGain: emptyDimensionScores(0),
    comment: '',
  };
}

export const ClassBoostView: React.FC<ClassBoostViewProps> = ({
  record,
  savedRecords,
  onSwitchStudent,
  onBack,
  onSubmitSession,
  isVisible,
  isPending,
  submitError,
}) => {
  const [courseTitle, setCourseTitle] = useState(() => (
    COURSE_PRESETS.find((preset) => preset.campTheme === record.profile.campTheme)?.title ??
    CAMP_THEME_LABELS[record.profile.campTheme].title
  ));
  const [campTheme, setCampTheme] = useState<CampTheme>(record.profile.campTheme);
  const [courseDate, setCourseDate] = useState(() => {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${today.getFullYear()}-${month}-${day}`;
  });
  const [draftEdited, setDraftEdited] = useState(false);

  const [teachers, setTeachers] = useState<TeacherEvaluation[]>(() => [
    createTeacherDraft(0),
    createTeacherDraft(1),
  ]);
  const [activeTeacherIdx, setActiveTeacherIdx] = useState(0);
  const [activeDim, setActiveDim] = useState<DimensionId>('creativity');

  const currentTeacher = teachers[activeTeacherIdx] || teachers[0];

  const updateTeacher = (idx: number, updater: (t: TeacherEvaluation) => TeacherEvaluation) => {
    setDraftEdited(true);
    setTeachers((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        const next = updater(item);
        return {
          ...next,
          computedGain: computeTeacherGain(next.checkedRubricIds, next.extraBonus),
        };
      })
    );
  };

  const toggleRubric = (rubricId: string) => {
    updateTeacher(activeTeacherIdx, (t) => {
      const exists = t.checkedRubricIds.includes(rubricId);
      const checkedRubricIds = exists
        ? t.checkedRubricIds.filter((id) => id !== rubricId)
        : [...t.checkedRubricIds, rubricId];
      return { ...t, checkedRubricIds };
    });
  };

  const setBonus = (dimId: DimensionId, val: number) => {
    updateTeacher(activeTeacherIdx, (t) => ({
      ...t,
      extraBonus: { ...t.extraBonus, [dimId]: val },
    }));
  };

  const handleAddTeacher = () => {
    setDraftEdited(true);
    setTeachers((prev) => {
      const next = [...prev, createTeacherDraft(prev.length)];
      setActiveTeacherIdx(next.length - 1);
      return next;
    });
  };

  const handleRemoveTeacher = (idx: number) => {
    if (teachers.length <= 1) return;
    setDraftEdited(true);
    setTeachers((prev) => prev.filter((_, i) => i !== idx));
    setActiveTeacherIdx((prev) => Math.max(0, prev >= idx ? prev - 1 : prev));
  };

  const sessionGain = useMemo(() => aggregateSessionGains(teachers), [teachers]);

  const projectedScores = useMemo(() => {
    const mockLog = {
      id: 'preview',
      date: courseDate,
      courseTitle,
      campTheme,
      evaluations: teachers,
      gainedByDimension: sessionGain,
      createdAt: '',
    };
    return applyCourseLogs(record.baselineScores, [...record.courseLogs, mockLog]).scores;
  }, [record.baselineScores, record.courseLogs, courseDate, courseTitle, campTheme, teachers, sessionGain]);

  const projectedOverall = useMemo(() => {
    const vals = Object.values(projectedScores);
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }, [projectedScores]);

  const totalSessionBoost = projectedOverall - record.overallScore;
  const switchableRecords = savedRecords.some((item) => item.id === record.id)
    ? savedRecords
    : [record, ...savedRecords];

  if (!isVisible) return null;

  const submitControl = (
    <>
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => onSubmitSession({ date: courseDate, courseTitle, campTheme, evaluations: teachers })}
      >
        <Sparkles size={17} />
        {isPending ? '正在保存课后评估…' : `提交并更新成长档案（${teachers.length}位导师）`}
      </button>
      {submitError && <p role="alert" style={{ color: '#DC2626', fontWeight: 600 }}>{submitError}</p>}
    </>
  );

  return (
    <div className="container">
      <div
        className="mentor-page-header"
        style={{
          marginBottom: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <h2 style={{ margin: '0 0 4px', fontWeight: 900 }}>
            课后多导师联合评估 · {record.profile.studentName}
            <span className="meta-pill no-print" style={{ marginLeft: 10, fontSize: '0.82rem', verticalAlign: 'middle', overflowWrap: 'anywhere' }}>
              {record.archiveCode}
            </span>
          </h2>
          <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: '0.92rem' }}>
            多位导师可分别按课堂表现维度勾选观察项并填写评语，系统自动汇总并更新该生科创档案。
          </p>
        </div>

        <div className="mentor-page-actions">
          {switchableRecords.length > 1 && (
            <select
              aria-label="切换学生档案"
              className="text-input course-student-select no-print"
              value={record.id}
              disabled={isPending}
              onChange={(e) => {
                const found = switchableRecords.find((r) => r.id === e.target.value);
                if (found && (!draftEdited || window.confirm('切换学员将清除当前未保存的评估，确定切换？'))) {
                  onSwitchStudent(found);
                }
              }}
            >
              {switchableRecords.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.profile.studentName}（{r.archiveCode} · {r.overallScore} 分）
                </option>
              ))}
            </select>
          )}
          <button type="button" className="btn btn-sm" onClick={onBack} disabled={isPending}>
            <ArrowLeft size={15} />
            返回报告
          </button>
        </div>
      </div>

      <fieldset disabled={isPending} onChange={() => setDraftEdited(true)} style={{ display: 'contents' }}>
      <div className="mentor-layout">
        <aside className="mentor-sticky">
          <div className="studio-card-framed mentor-preview">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 6,
              }}
            >
              <span style={{ fontWeight: 800 }}>评估后雷达预览</span>
              <span
                style={{
                  fontFamily: 'var(--font-num)',
                  fontWeight: 700,
                  fontSize: '1.15rem',
                  color: 'var(--cobalt)',
                }}
              >
                {record.overallScore} → {projectedOverall}
                {totalSessionBoost > 0 && (
                  <span style={{ color: 'var(--emerald)', marginLeft: 5 }}>+{totalSessionBoost}</span>
                )}
              </span>
            </div>

            <div className="radar-stage">
              <RadarChart
                scores={projectedScores}
                compareScores={record.scores}
                activeDimension={activeDim}
                onSelectDimension={setActiveDim}
                size={330}
              />
            </div>

            <div className="legend-row" style={{ justifyContent: 'center', marginTop: 4 }}>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: '#2563EB' }} />
                本次评估后
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: '#FF7A2F' }} />
                课前档案表现
              </span>
            </div>

            <div className="preview-gain-grid">
              {DIMENSIONS.map((dim) => {
                const prev = record.scores[dim.id];
                const next = projectedScores[dim.id];
                const diff = next - prev;
                return (
                  <div key={dim.id} className="preview-gain-pill">
                    <span>{dim.shortName}</span>
                    <span style={{ fontFamily: 'var(--font-num)', color: diff > 0 ? '#10B981' : 'var(--ink-muted)' }}>
                      {prev}→{next} {diff > 0 ? `(+${diff})` : ''}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mentor-submit mentor-submit-preview">{submitControl}</div>
          </div>
        </aside>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="rubric-card">
            <div style={{ fontWeight: 800, fontSize: '1.02rem', marginBottom: 12 }}>
              1. 本次课程信息
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              {COURSE_PRESETS.map((preset) => (
                <button
                  key={preset.title}
                  type="button"
                  className={`btn btn-sm ${courseTitle === preset.title ? 'btn-studio' : ''}`}
                  onClick={() => {
                    setDraftEdited(true);
                    setCourseTitle(preset.title);
                    setCampTheme(preset.campTheme);
                  }}
                >
                  {preset.title}
                </button>
              ))}
            </div>

            <div className="choice-grid-2">
              <div>
                <label htmlFor="course-title" className="form-label" style={{ fontSize: '0.86rem' }}>
                  课程名称
                </label>
                <input
                  id="course-title"
                  type="text"
                  className="text-input"
                  value={courseTitle}
                  maxLength={160}
                  onChange={(e) => setCourseTitle(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="course-date" className="form-label" style={{ fontSize: '0.86rem' }}>
                  上课日期与主题
                </label>
                <div className="course-date-fields">
                  <input
                    id="course-date"
                    type="date"
                    className="text-input"
                    value={courseDate}
                    onChange={(e) => setCourseDate(e.target.value)}
                  />
                  <select
                    aria-label="课程主题分类"
                    className="text-input"
                    value={campTheme}
                    onChange={(e) => setCampTheme(e.target.value as CampTheme)}
                  >
                    {(Object.keys(CAMP_THEME_LABELS) as CampTheme[]).map((k) => (
                      <option key={k} value={k}>
                        {CAMP_THEME_LABELS[k].title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="rubric-card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 10,
                marginBottom: 12,
              }}
            >
              <span style={{ fontWeight: 800, fontSize: '1.02rem' }}>
                2. 切换评价导师（支持多位导师联合评估）
              </span>
              <button type="button" className="btn btn-sm btn-studio" onClick={handleAddTeacher}>
                <UserPlus size={15} />
                添加评价导师
              </button>
            </div>

            <div className="teacher-tabs-bar">
              {teachers.map((t, idx) => {
                const isActive = idx === activeTeacherIdx;
                const checkedCount = t.checkedRubricIds.length;
                return (
                  <div key={t.id} className="teacher-tab-group">
                    <button
                      type="button"
                      className={`teacher-tab-btn ${isActive ? 'is-active' : ''}`}
                      onClick={() => setActiveTeacherIdx(idx)}
                    >
                      <span>{t.teacherName || `导师${idx + 1}`}</span>
                      <span style={{ fontSize: '0.78rem', opacity: 0.88 }}>
                        ({t.role} · 勾{checkedCount}项)
                      </span>
                    </button>
                    {teachers.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        style={{ padding: '7px 9px' }}
                        aria-label={`移除 ${t.teacherName}`}
                        onClick={() => handleRemoveTeacher(idx)}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="choice-grid-2">
              <div>
                <label htmlFor="teacher-name" className="form-label" style={{ fontSize: '0.86rem' }}>
                  当前评价导师姓名
                </label>
                <input
                  id="teacher-name"
                  type="text"
                  className="text-input"
                  value={currentTeacher.teacherName}
                  maxLength={80}
                  onChange={(e) =>
                    updateTeacher(activeTeacherIdx, (t) => ({ ...t, teacherName: e.target.value }))
                  }
                />
              </div>

              <div>
                <label htmlFor="teacher-role" className="form-label" style={{ fontSize: '0.86rem' }}>
                  导师角色
                </label>
                <select
                  id="teacher-role"
                  className="text-input"
                  value={currentTeacher.role}
                  onChange={(e) =>
                    updateTeacher(activeTeacherIdx, (t) => ({
                      ...t,
                      role: e.target.value as TeacherRole,
                    }))
                  }
                >
                  {TEACHER_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ marginTop: 14 }}>
              <label htmlFor="teacher-comment" className="form-label" style={{ fontSize: '0.86rem' }}>
                {currentTeacher.teacherName || '当前导师'} 的本节课堂评语
              </label>
              <textarea
                id="teacher-comment"
                rows={2}
                className="textarea-input"
                placeholder="记录一个孩子本节课的具体闪光瞬间，比如：独立检查出 3D 模型底面悬空并修改提示词……"
                value={currentTeacher.comment}
                maxLength={2000}
                onChange={(e) =>
                  updateTeacher(activeTeacherIdx, (t) => ({ ...t, comment: e.target.value }))
                }
              />
            </div>
          </div>

          {DIMENSIONS.map((dim) => {
            const rubrics = RUBRICS_BY_DIMENSION[dim.id];
            const bonusVal = currentTeacher.extraBonus[dim.id] ?? 0;
            const teacherDimGain = currentTeacher.computedGain[dim.id] ?? 0;

            return (
              <div
                key={dim.id}
                className="rubric-card"
                onMouseEnter={() => setActiveDim(dim.id)}
              >
                <div className="mentor-dim-head">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <DimensionEmblem id={dim.id} size={38} />
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '1rem' }}>
                        {dim.name}
                        <span style={{ marginLeft: 8, fontSize: '0.76rem', color: 'var(--ink-subtle)', fontWeight: 600 }}>
                          {dim.standardCode}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                        {currentTeacher.teacherName} 观察评估：+{teacherDimGain} 分（汇总进阶 +{sessionGain[dim.id]}）
                      </div>
                    </div>
                  </div>

                  <div className="bonus-stepper" aria-label={`${dim.name}综合亮点加分`}>
                    <span style={{ fontSize: '0.76rem', fontWeight: 700, padding: '0 6px', color: 'var(--ink-muted)' }}>
                      表现亮点
                    </span>
                    {[0, 1, 2, 3].map((b) => (
                      <button
                        key={b}
                        type="button"
                        className={`bonus-pill-btn ${bonusVal === b ? 'is-active' : ''}`}
                        onClick={() => setBonus(dim.id, b)}
                      >
                        +{b}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {rubrics.map((item) => {
                    const checked = currentTeacher.checkedRubricIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`rubric-item-row ${checked ? 'is-checked' : ''}`}
                        onClick={() => toggleRubric(item.id)}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span
                            style={{
                              width: 22,
                              height: 22,
                              borderRadius: 7,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              background: checked ? 'var(--emerald)' : '#FFFFFF',
                              border: checked ? 'none' : '1.5px solid #CBD5E1',
                              color: '#FFFFFF',
                              flexShrink: 0,
                            }}
                          >
                            {checked ? <Check size={14} strokeWidth={3} /> : <Plus size={13} color="#64748B" />}
                          </span>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{item.label}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--ink-subtle)' }}>
                              观察节点：{item.sourceTask}
                            </div>
                          </div>
                        </div>

                        <span className="rubric-points-pill">+{item.points} 分</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
          <div className="mentor-submit mentor-submit-flow">{submitControl}</div>
        </div>
      </div>
      </fieldset>
    </div>
  );
};
