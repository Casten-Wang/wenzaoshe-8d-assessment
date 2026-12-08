import React, { useState } from 'react';
import { Lock, Search, UserCheck, X } from 'lucide-react';
import { AssessmentRecord } from '../types/assessment';
import { findStudentByArchiveCode, findStudentRecord } from '../utils/storage';

interface StudentLookupModalProps {
  isOpen: boolean;
  records: AssessmentRecord[];
  sampleRecord: AssessmentRecord;
  onClose: () => void;
  onFound: (record: AssessmentRecord) => void;
  onStartNew: () => void;
}

export const StudentLookupModal: React.FC<StudentLookupModalProps> = ({
  isOpen,
  records,
  sampleRecord,
  onClose,
  onFound,
  onStartNew,
}) => {
  const [lookupTab, setLookupTab] = useState<'name' | 'code'>('name');
  const [studentName, setStudentName] = useState('');
  const [phoneLast4, setPhoneLast4] = useState('');
  const [archiveCode, setArchiveCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const searchablePool = [...records, sampleRecord];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (lookupTab === 'name') {
      if (!studentName.trim() || !/^\d{4}$/.test(phoneLast4.trim())) {
        setErrorMsg('请输入学生姓名以及家长手机号后 4 位数字。');
        return;
      }
      const match = findStudentRecord(searchablePool, studentName, phoneLast4);
      if (!match) {
        setErrorMsg('未匹配到对应档案，请核对姓名与手机后 4 位，或先完成初次评估建档。');
        return;
      }
      onFound(match);
      onClose();
      return;
    }

    if (!archiveCode.trim()) {
      setErrorMsg('请输入专属档案号（例如 WZS-2026-0812）。');
      return;
    }
    const match = findStudentByArchiveCode(searchablePool, archiveCode);
    if (!match) {
      setErrorMsg('未找到该档案号，请确认输入是否正确。');
      return;
    }
    onFound(match);
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="查询个人科创成长档案"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 style={{ margin: '0 0 4px', fontSize: '1.2rem', fontWeight: 800 }}>
              查询个人科创成长档案
            </h3>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
              无需注册账号，凭本人姓名与手机后 4 位仅可调阅自己的评估报告
            </p>
          </div>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="关闭弹窗">
            <X size={16} />
          </button>
        </div>

        <div className="segmented-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={lookupTab === 'name'}
            className={`segmented-tab ${lookupTab === 'name' ? 'is-active' : ''}`}
            onClick={() => {
              setLookupTab('name');
              setErrorMsg('');
            }}
          >
            姓名 + 手机后 4 位
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lookupTab === 'code'}
            className={`segmented-tab ${lookupTab === 'code' ? 'is-active' : ''}`}
            onClick={() => {
              setLookupTab('code');
              setErrorMsg('');
            }}
          >
            专属档案号查询
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {lookupTab === 'name' ? (
            <>
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label htmlFor="lookup-name" className="form-label">
                  学生姓名
                </label>
                <input
                  id="lookup-name"
                  type="text"
                  className="text-input"
                  placeholder="例如：林小宇"
                  value={studentName}
                  onChange={(e) => {
                    setStudentName(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 14 }}>
                <label htmlFor="lookup-pin" className="form-label">
                  家长手机号后 4 位
                </label>
                <input
                  id="lookup-pin"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  className="text-input"
                  placeholder="例如：0812"
                  value={phoneLast4}
                  onChange={(e) => {
                    setPhoneLast4(e.target.value.replace(/\D/g, '').slice(0, 4));
                    if (errorMsg) setErrorMsg('');
                  }}
                />
              </div>
            </>
          ) : (
            <div className="form-group" style={{ marginBottom: 14 }}>
              <label htmlFor="lookup-code" className="form-label">
                专属档案号
              </label>
              <input
                id="lookup-code"
                type="text"
                className="text-input"
                placeholder="例如：WZS-2026-0812"
                value={archiveCode}
                onChange={(e) => {
                  setArchiveCode(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
              />
            </div>
          )}

          {errorMsg && (
            <p style={{ margin: '0 0 12px', color: '#DC2626', fontSize: '0.85rem', fontWeight: 600 }}>
              {errorMsg}
            </p>
          )}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.8rem',
              color: 'var(--ink-muted)',
              marginBottom: 16,
            }}
          >
            <Lock size={13} />
            <span>隐私保护：仅展示匹配本人校验信息的单份档案（样例体验：林小宇 / 0812）</span>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                onClose();
                onStartNew();
              }}
            >
              首次使用，去建档测评
            </button>

            <button type="submit" className="btn btn-primary" style={{ padding: '10px 20px' }}>
              <Search size={16} />
              打开我的报告
            </button>
          </div>
        </form>

        <div
          style={{
            marginTop: 16,
            paddingTop: 14,
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.82rem',
            color: 'var(--ink-muted)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <UserCheck size={14} color="#1D4ED8" />
            想先看完整报告结构？
          </span>
          <button
            type="button"
            className="btn btn-sm btn-studio"
            onClick={() => {
              onFound(sampleRecord);
              onClose();
            }}
          >
            加载官方样例报告
          </button>
        </div>
      </div>
    </div>
  );
};
