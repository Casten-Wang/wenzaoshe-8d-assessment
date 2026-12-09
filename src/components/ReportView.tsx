import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  LogOut,
  PlusCircle,
  Printer,
  RotateCcw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { ARCHETYPES } from '../data/archetypes';
import {
  AGE_BASELINES,
  AGE_GROUP_LABELS,
  CAMP_THEME_LABELS,
  DIMENSION_MAP,
  DIMENSIONS,
} from '../data/dimensions';
import { RUBRIC_MAP } from '../data/rubrics';
import { ACADEMIC_NOTES, ASK_8D_PILLARS } from '../data/standards';
import { AssessmentRecord, DimensionId } from '../types/assessment';
import { exportReportPoster } from '../utils/exportPoster';
import { formatRecordDate, getCourseLogsNewestFirst, getTierColor } from '../utils/scoring';
import { DimensionEmblem } from './DimensionEmblem';
import { RadarChart } from './RadarChart';

interface ReportViewProps {
  record: AssessmentRecord;
  isMentorMode: boolean;
  onBoostClass: () => void;
  onBackToMentorConsole: () => void;
  onSwitchStudent: () => void;
  onExitArchive: () => void;
  isExiting: boolean;
  onNotify: (msg: string) => void;
}

type OverlayMode = 'baseline' | 'age' | 'none';

export const ReportView: React.FC<ReportViewProps> = ({
  record,
  isMentorMode,
  onBoostClass,
  onBackToMentorConsole,
  onSwitchStudent,
  onExitArchive,
  isExiting,
  onNotify,
}) => {
  const [overlayMode, setOverlayMode] = useState<OverlayMode>('baseline');
  const [activeDim, setActiveDim] = useState<DimensionId>(record.topStrengths[0] || 'creativity');
  const [showQuantInfo, setShowQuantInfo] = useState(false);

  const archetype = ARCHETYPES[record.archetypeId] || ARCHETYPES.creativity;
  const canEdit = isMentorMode && !record.isSample;
  const ageInfo = AGE_GROUP_LABELS[record.profile.ageGroup];
  const campInfo = CAMP_THEME_LABELS[record.profile.campTheme];
  const totalGain = record.overallScore - record.baselineOverall;

  const overlayScores =
    overlayMode === 'baseline'
      ? record.baselineScores
      : overlayMode === 'age'
        ? AGE_BASELINES[record.profile.ageGroup]
        : null;

  const overlayLabel =
    overlayMode === 'baseline'
      ? `初始评估基线（${record.baselineOverall}分）`
      : overlayMode === 'age'
        ? `${ageInfo.title}参考基线`
        : null;

  const handleExportPng = () => {
    const started = exportReportPoster(record);
    onNotify(started ? 'Ask-8D 八维素养报告长图已开始下载' : '长图导出失败，请重试或使用打印 / 保存 PDF');
  };

  const handleCopyArchiveCode = async () => {
    try {
      await navigator.clipboard.writeText(record.archiveCode);
      onNotify('已复制档案号');
    } catch {
      onNotify('请选中档案号并手动复制');
    }
  };

  return (
    <div className="container">
      <section className="report-banner">
        <div className="report-identity">
          <div className="archetype-seal" aria-hidden="true">
            <DimensionEmblem id={archetype.primaryDimension} size={56} />
          </div>

          <div>
            <div className="report-student-meta">
              <span className="meta-pill">{record.profile.studentName}</span>
              {!record.isSample && (
                <span
                  className="meta-pill no-print"
                  style={{
                    background: '#F1F5F9',
                    borderColor: '#E2E8F0',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    minWidth: 0,
                  }}
                >
                  <span style={{ overflowWrap: 'anywhere' }}>档案号：{record.archiveCode}</span>
                  <button
                    type="button"
                    className="btn btn-sm report-copy-btn"
                    aria-label="复制档案号"
                    title="复制档案号"
                    style={{ padding: 4, flexShrink: 0 }}
                    onClick={handleCopyArchiveCode}
                  >
                    <Copy size={14} />
                  </button>
                </span>
              )}
              <span>{ageInfo.title} · {ageInfo.badge}</span>
              <span>·</span>
              <span>{campInfo.title}</span>
              <span>·</span>
              <span>已记录 {record.courseLogs.length} 节课堂观察</span>
              {record.isSample && (
                <span className="meta-pill" style={{ background: '#EFF6FF', color: '#1D4ED8' }}>
                  官方成长样例
                </span>
              )}
            </div>

            <h1 className="report-archetype-title">科创画像：{archetype.title}</h1>
            <p style={{ margin: '4px 0 0', color: 'var(--ink-secondary)', fontSize: '0.95rem' }}>
              {archetype.subtitle}
            </p>
            {!record.isSample && (
              <p className="form-hint no-print">请妥善保管档案号，凭该号码即可打开报告。</p>
            )}
          </div>
        </div>

        <div className="report-score-cluster">
          <div className="composite-dial is-baseline">
            <div className="composite-value" style={{ color: '#475569', fontSize: '1.6rem' }}>
              {record.baselineOverall}
            </div>
            <div className="composite-label" style={{ color: '#64748B' }}>
              初始评估
            </div>
          </div>

          <div className="composite-dial">
            <div className="composite-value">{record.overallScore}</div>
            <div className="composite-label">综合素养指数</div>
            {totalGain > 0 && (
              <span className="growth-delta-pill">
                <TrendingUp size={12} />
                累计 +{totalGain}
              </span>
            )}
          </div>
        </div>
      </section>

      <div className="report-actions-bar no-print">
        <div className="report-actions-group">
          <button type="button" className="btn btn-primary" onClick={handleExportPng}>
            <Download size={16} />
            导出个人成长长图 PNG
          </button>

          <button type="button" className="btn" onClick={() => window.print()}>
            <Printer size={16} />
            打印 / 保存 PDF
          </button>

          {canEdit && (
            <button type="button" className="btn btn-accent" onClick={onBoostClass}>
              <PlusCircle size={16} />
              录入课后导师评估
            </button>
          )}
          {isMentorMode && (
            <button type="button" className="btn btn-studio" onClick={onBackToMentorConsole}>
              返回导师工作台
            </button>
          )}
        </div>

        <div className="report-actions-group">
          {!isMentorMode && (
            <button type="button" className="btn" onClick={onSwitchStudent} disabled={isExiting}>
              <RotateCcw size={15} />
              查询其他档案
            </button>
          )}
          <button type="button" className="btn" onClick={onExitArchive} disabled={isExiting}>
            <LogOut size={15} />
            {isExiting ? '正在退出…' : '返回首页'}
          </button>
        </div>
      </div>

      <section className="report-centerpiece">
        <div className="studio-card">
          <div
            className="report-chart-header"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              marginBottom: 6,
            }}
          >
            <h2 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 800 }}>
              双层八维成长雷达图
            </h2>
            <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
              点击顶点定位对应维度
            </span>
          </div>

          <div className="radar-stage">
            <RadarChart
              scores={record.scores}
              compareScores={overlayScores}
              activeDimension={activeDim}
              onSelectDimension={setActiveDim}
              size={390}
            />
          </div>

          <div className="compare-controls">
            <div className="legend-row">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: '#2563EB' }} />
                当前综合表现
              </span>
              {overlayLabel && (
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: '#FF7A2F' }} />
                  {overlayLabel}
                </span>
              )}
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`btn btn-sm ${overlayMode === 'baseline' ? 'btn-studio' : ''}`}
                onClick={() => setOverlayMode((m) => (m === 'baseline' ? 'none' : 'baseline'))}
              >
                初始基线
              </button>
              <button
                type="button"
                className={`btn btn-sm ${overlayMode === 'age' ? 'btn-studio' : ''}`}
                onClick={() => setOverlayMode((m) => (m === 'age' ? 'none' : 'age'))}
              >
                同龄参考
              </button>
            </div>
          </div>
        </div>

        <div className="summary-stack">
          <div className="studio-card">
            <h3 style={{ margin: '0 0 8px', fontSize: '1.06rem', fontWeight: 800 }}>
              综合能力画像解读
            </h3>
            <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--ink-secondary)' }}>
              {archetype.summary}
            </p>
          </div>

          <div className="highlight-pair">
            <div className="highlight-box is-strength">
              <h4 style={{ color: '#047857' }}>
                <Award size={16} />
                突出优势维度
              </h4>
              <ul className="highlight-list">
                {record.topStrengths.map((id) => {
                  const dim = DIMENSION_MAP[id];
                  const gain = record.totalGrowthByDimension[id];
                  return (
                    <li key={id} className="highlight-item">
                      <span>{dim.name}</span>
                      <span style={{ fontFamily: 'var(--font-num)', color: dim.color }}>
                        {record.scores[id]}分 {gain > 0 ? `(+${gain})` : ''}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="highlight-box is-growth">
              <h4 style={{ color: '#C2410C' }}>
                <TrendingUp size={16} />
                下一阶段提升重点
              </h4>
              <ul className="highlight-list">
                {record.growthAreas.map((id) => {
                  const dim = DIMENSION_MAP[id];
                  return (
                    <li key={id} className="highlight-item">
                      <span>{dim.name}</span>
                      <span style={{ fontFamily: 'var(--font-num)', color: dim.color }}>
                        {record.scores[id]}分
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="studio-card" style={{ padding: '16px 20px' }}>
            <button
              type="button"
              onClick={() => setShowQuantInfo((prev) => !prev)}
              style={{
                width: '100%',
                background: 'none',
                border: 'none',
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontWeight: 700,
                fontSize: '0.95rem',
                textAlign: 'left',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <BookOpen size={17} color="#1D4ED8" />
                Ask-8D 评估模型与学术坐标说明
              </span>
              {showQuantInfo ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>

            {showQuantInfo && (
              <div style={{ marginTop: 12, fontSize: '0.88rem', color: 'var(--ink-secondary)', lineHeight: 1.65 }}>
                <p style={{ margin: '0 0 8px' }}>
                  <strong>{ACADEMIC_NOTES.modelName}：</strong>
                  {ACADEMIC_NOTES.methodology}
                </p>
                <ul style={{ margin: '0 0 8px', paddingLeft: 18 }}>
                  {ASK_8D_PILLARS.map((p) => (
                    <li key={p.id} style={{ marginBottom: 4 }}>
                      <strong>{p.title}</strong>（{p.dimensionIds.map((id) => DIMENSION_MAP[id].name).join(' · ')}）：{p.summary}
                    </li>
                  ))}
                </ul>
                <p style={{ margin: 0 }}>{ACADEMIC_NOTES.alignment}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="section-header-row">
          <h2 className="section-heading">八维分项成长轨迹</h2>
          <p className="section-sub">浅色段为初始评估基线，实色段为历次项目实践进阶</p>
        </div>

        <div className="diagnosis-grid">
          {DIMENSIONS.map((dim) => {
            const diag = record.diagnoses[dim.id];
            const tierColor = getTierColor(diag.tier);
            const isHighlighted = activeDim === dim.id;

            return (
              <article
                key={dim.id}
                className="diagnosis-card"
                style={{
                  borderColor: isHighlighted ? dim.color : undefined,
                }}
                onMouseEnter={() => setActiveDim(dim.id)}
              >
                <div className="diagnosis-head">
                  <div className="diagnosis-title-group">
                    <DimensionEmblem id={dim.id} size={42} />
                    <div>
                      <div className="diagnosis-name">
                        {dim.name}
                        <span
                          style={{
                            marginLeft: 8,
                            fontSize: '0.74rem',
                            fontWeight: 600,
                            color: 'var(--ink-muted)',
                          }}
                        >
                          {dim.standardCode}
                        </span>
                      </div>
                      <span className="tier-pill" style={{ color: tierColor }}>
                        {diag.tier}
                      </span>
                    </div>
                  </div>
                  <div className="diagnosis-score-stack">
                    <div className="diagnosis-score" style={{ color: dim.color }}>
                      {diag.score}
                    </div>
                    <div className="diagnosis-sub-split">
                      初评 {diag.baselineScore}
                      {diag.growthPoints > 0 && (
                        <span style={{ color: '#059669', marginLeft: 4 }}>
                          +{diag.growthPoints}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="score-bar-track" aria-hidden="true">
                  <div
                    className="score-bar-fill"
                    style={{ width: `${diag.score}%`, background: dim.color }}
                  />
                  <div
                    className="score-bar-base-overlay"
                    style={{ width: `${diag.baselineScore}%` }}
                    title={`初始评估 ${diag.baselineScore} 分`}
                  />
                </div>

                <p className="diagnosis-desc">{diag.evaluation}</p>

                <p className="diagnosis-advice">
                  <strong>进阶建议：</strong>
                  {diag.advice}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="section-block">
        <div className="section-header-row">
          <h2 className="section-heading">历次课程成长足迹</h2>
          <p className="section-sub">
            {record.courseLogs.length > 0
              ? `共记录 ${record.courseLogs.length} 节科创课程的导师观察与阶段表现`
              : `档案建立于 ${formatRecordDate(record.createdAt)}，后续课后导师观察将在此自动累积`}
          </p>
        </div>

        {record.courseLogs.length === 0 ? (
          <div className="studio-card" style={{ textAlign: 'center', padding: '28px 20px' }}>
            <p style={{ margin: '0 0 8px', fontWeight: 700, color: 'var(--ink)' }}>
              已完成初始能力建档（综合指数 {record.baselineOverall} 分）
            </p>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
              课后导师评估提交后，可在此档案中查看点评与进阶记录。
            </p>
            {canEdit && (
              <button
                type="button"
                className="btn btn-accent"
                style={{ marginTop: 14 }}
                onClick={onBoostClass}
              >
                <PlusCircle size={16} />
                录入第 1 节课堂评估
              </button>
            )}
          </div>
        ) : (
          <div className="timeline-stack">
            {getCourseLogsNewestFirst(record.courseLogs).map((log, idx) => {
              const lessonNo = record.courseLogs.length - idx;
              const gainedEntries = DIMENSIONS.filter(
                (dim) => (log.gainedByDimension[dim.id] ?? 0) > 0
              );

              return (
                <div key={log.id} className="timeline-card">
                  <div className="timeline-head">
                    <div>
                      <span className="meta-pill" style={{ marginRight: 8 }}>
                        第 {lessonNo} 课 · {log.date}
                      </span>
                      <strong style={{ fontSize: '1.06rem' }}>{log.courseTitle}</strong>
                    </div>
                    <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
                      {log.evaluations.length} 位导师联合观察
                    </span>
                  </div>

                  {gainedEntries.length > 0 && (
                    <div className="timeline-gain-row">
                      {gainedEntries.map((dim) => (
                        <span
                          key={dim.id}
                          className="gain-chip"
                          style={{ background: dim.color }}
                        >
                          {dim.shortName} +{log.gainedByDimension[dim.id]}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="teacher-eval-grid">
                    {log.evaluations.map((ev) => {
                      const rubricLabels = ev.checkedRubricIds
                        .map((rid) => RUBRIC_MAP[rid]?.label)
                        .filter(Boolean);

                      return (
                        <div key={ev.id} className="teacher-eval-box">
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              marginBottom: 6,
                            }}
                          >
                            <strong style={{ fontSize: '0.93rem' }}>{ev.teacherName}</strong>
                            <span className="meta-pill" style={{ fontSize: '0.75rem' }}>
                              {ev.role}
                            </span>
                          </div>

                          {ev.comment && (
                            <p style={{ margin: '0 0 8px', fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                              {ev.comment}
                            </p>
                          )}

                          {rubricLabels.length > 0 && (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                              {rubricLabels.slice(0, 4).map((lbl) => (
                                <span
                                  key={lbl}
                                  style={{
                                    fontSize: '0.75rem',
                                    padding: '2px 8px',
                                    borderRadius: 999,
                                    background: '#FFFFFF',
                                    border: '1px solid #E2E8F0',
                                    color: 'var(--ink-muted)',
                                  }}
                                >
                                  ✓ {lbl}
                                </span>
                              ))}
                              {rubricLabels.length > 4 && (
                                <span style={{ fontSize: '0.75rem', color: 'var(--ink-subtle)' }}>
                                  等 {rubricLabels.length} 项表现
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="section-block">
        <div className="section-header-row">
          <h2 className="section-heading" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={19} color="#EA580C" />
            问造社匹配科创进阶路径
          </h2>
          <p className="section-sub">基于「{archetype.title}」发展潜质推荐的下一阶段实践课题</p>
        </div>

        <div className="camp-grid">
          {archetype.recommendedCamps.map((camp) => (
            <div key={camp.name} className="camp-card">
              <span className="camp-card-meta">{camp.focus}</span>
              <h3 className="camp-card-title">{camp.name}</h3>
              <p className="camp-card-desc">{camp.reason}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
