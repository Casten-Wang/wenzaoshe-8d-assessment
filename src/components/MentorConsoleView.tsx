import React, { useMemo, useState } from 'react';
import {
  FileText,
  Lock,
  PlusCircle,
  Search,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { ARCHETYPES } from '../data/archetypes';
import { AGE_GROUP_LABELS } from '../data/dimensions';
import { AssessmentRecord } from '../types/assessment';
import { formatRecordDate } from '../utils/scoring';

interface MentorConsoleViewProps {
  records: AssessmentRecord[];
  onOpenSample: () => void;
  onOpenReport: (record: AssessmentRecord) => void;
  onBoostRecord: (record: AssessmentRecord) => void;
  onCreateNewStudent: () => void;
  onDeleteRecord: (id: string) => void;
  onLockExit: () => void;
  onRetry: () => void;
  isLoading: boolean;
  loadError: string;
  actionError: string;
  isPending: boolean;
}

export const MentorConsoleView: React.FC<MentorConsoleViewProps> = ({
  records,
  onOpenSample,
  onOpenReport,
  onBoostRecord,
  onCreateNewStudent,
  onDeleteRecord,
  onLockExit,
  onRetry,
  isLoading,
  loadError,
  actionError,
  isPending,
}) => {
  const [query, setQuery] = useState('');

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.profile.studentName.toLowerCase().includes(q) ||
        r.archiveCode.toLowerCase().includes(q) ||
        r.profile.phoneLast4.includes(q)
    );
  }, [records, query]);

  return (
    <div className="container">
      <div
        className="mentor-page-header"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 14,
          marginBottom: 22,
        }}
      >
        <div>
          <h2 style={{ margin: '0 0 4px', fontWeight: 800 }}>
            问造社导师工作台（班级档案与课后评估）
          </h2>
          <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--ink-muted)' }}>
            仅限授信导师与助教查阅全班档案，支持按姓名、档案号或手机后 4 位检索并录入课后课堂评价。
          </p>
        </div>

        <div className="mentor-page-actions">
          <button type="button" className="btn btn-primary" onClick={onCreateNewStudent} disabled={isPending}>
            <UserPlus size={16} />
            为新学员建档测评
          </button>
          <button type="button" className="btn" onClick={onLockExit} disabled={isPending}>
            <Lock size={15} />
            锁定退出工作台
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="studio-card" style={{ padding: '16px 20px', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div className="roster-search" style={{ position: 'relative', flex: '1 1 280px' }}>
            <Search
              size={16}
              color="#64748B"
              style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              aria-label="搜索学员姓名或档案号"
              className="text-input no-print"
              style={{ paddingLeft: 38 }}
              placeholder="搜索学员姓名、档案号或手机后 4 位"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <span className="badge-pill">共 {records.length} 份学员档案</span>
          <button
            type="button"
            className="btn btn-sm btn-studio"
            onClick={onOpenSample}
            disabled={isPending}
          >
            <FileText size={14} />
            查看官方样例（林小宇）
          </button>
        </div>
      </div>

      {isLoading && <p role="status">正在加载档案列表…</p>}
      {loadError && (
        <div role="alert" style={{ marginBottom: 16, color: '#DC2626' }}>
          {loadError}{' '}
          <button type="button" className="btn btn-sm" onClick={onRetry} disabled={isPending}>重新加载</button>
        </div>
      )}
      {actionError && <p role="alert" style={{ color: '#DC2626' }}>{actionError}</p>}

      {filteredRecords.length === 0 ? (!isLoading && !loadError && (
        <div className="studio-card" style={{ textAlign: 'center', padding: '36px 20px' }}>
          <p style={{ margin: '0 0 8px', fontWeight: 700, fontSize: '1.02rem' }}>
            {records.length === 0 ? '暂无已保存的学员档案' : '没有匹配的学员记录'}
          </p>
          <p style={{ margin: '0 0 16px', fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
            {records.length === 0
              ? '为学员完成初次测评后，可在这里查看档案并录入课后评估。'
              : '请尝试更换姓名、档案号或清空搜索关键词。'}
          </p>
        </div>
      )) : (
        <div className="roster-list">
          {filteredRecords.map((rec) => {
            const archetype = ARCHETYPES[rec.archetypeId] || ARCHETYPES.creativity;
            const gain = rec.overallScore - rec.baselineOverall;
            return (
              <div key={rec.id} className="roster-row">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: '1.06rem' }}>{rec.profile.studentName}</strong>
                    <span className="meta-pill no-print" style={{ fontSize: '0.78rem', overflowWrap: 'anywhere' }}>
                      {rec.archiveCode}
                    </span>
                    <span
                      style={{
                        fontSize: '0.76rem',
                        padding: '2px 9px',
                        borderRadius: 999,
                        background: archetype.badgeColor,
                        color: '#FFFFFF',
                        fontWeight: 700,
                      }}
                    >
                      {archetype.title}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginTop: 4 }}>
                    手机后4位：{rec.profile.phoneLast4} · {AGE_GROUP_LABELS[rec.profile.ageGroup].title} ·
                    初评 {rec.baselineOverall} 分 · 综合 {rec.overallScore} 分
                    {gain > 0 ? ` (+${gain})` : ''} · 已记录 {rec.courseLogs.length} 节课堂 · 更新于{' '}
                    {formatRecordDate(rec.updatedAt)}
                  </div>
                </div>

                <div className="roster-actions">
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onOpenReport(rec)}
                    disabled={isPending}
                  >
                    查看报告
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-accent"
                    style={{ padding: '7px 14px', fontSize: '0.85rem' }}
                    onClick={() => onBoostRecord(rec)}
                    disabled={isPending}
                  >
                    <PlusCircle size={14} />
                    录入课后评估
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    aria-label={`删除 ${rec.profile.studentName} 的档案`}
                    onClick={() => onDeleteRecord(rec.id)}
                    disabled={isPending}
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
