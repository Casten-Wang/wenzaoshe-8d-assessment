import React, { useState } from 'react';
import { Lock, Search, UserCheck, X } from 'lucide-react';
import { AssessmentRecord } from '../types/assessment';
import { apiErrorMessage } from '../utils/api';
import { useModalDialog } from '../utils/useModalDialog';

interface StudentLookupModalProps {
  isOpen: boolean;
  onLookup: (archiveCode: string) => Promise<AssessmentRecord>;
  onClose: () => void;
  onFound: (record: AssessmentRecord) => void;
  onStartNew: () => void;
  onOpenSample: () => void;
}

export const StudentLookupModal: React.FC<StudentLookupModalProps> = ({
  isOpen,
  onLookup,
  onClose,
  onFound,
  onStartNew,
  onOpenSample,
}) => {
  const [archiveCode, setArchiveCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isPending, setIsPending] = useState(false);
  const dialogRef = useModalDialog(isOpen);

  if (!isOpen) return null;

  const resetAndClose = () => {
    setErrorMsg('');
    setArchiveCode('');
    onClose();
  };

  const handleClose = () => {
    if (!isPending) resetAndClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPending) return;

    const code = archiveCode.trim();
    if (!code) {
      setErrorMsg('请输入报告上显示的专属档案号。');
      return;
    }

    setErrorMsg('');
    setIsPending(true);
    try {
      onFound(await onLookup(code));
      resetAndClose();
    } catch (error) {
      setErrorMsg(apiErrorMessage(error, '暂时无法查询档案，请重试。'));
    } finally {
      setIsPending(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="modal-backdrop no-print"
      aria-label="查询个人科创成长档案"
      onClick={handleClose}
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 style={{ margin: '0 0 4px', fontSize: '1.2rem', fontWeight: 800 }}>
              查询个人科创成长档案
            </h3>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
              凭完成测评时收到的专属档案号打开报告。
            </p>
          </div>
          <button type="button" className="btn btn-sm" onClick={handleClose} disabled={isPending} aria-label="关闭弹窗">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginBottom: 14 }}>
            <label htmlFor="lookup-code" className="form-label">
              专属档案号
            </label>
            <input
              id="lookup-code"
              type="text"
              className="text-input"
              placeholder="请输入报告上的档案号"
              autoComplete="off"
              spellCheck={false}
              value={archiveCode}
              disabled={isPending}
              onChange={(e) => {
                setArchiveCode(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
            />
          </div>

          {errorMsg && (
            <p role="alert" style={{ margin: '0 0 12px', color: '#DC2626', fontSize: '0.85rem', fontWeight: 600 }}>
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
            <span>请妥善保管档案号，凭该号码即可打开报告。</span>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-sm"
              disabled={isPending}
              onClick={() => {
                resetAndClose();
                onStartNew();
              }}
            >
              首次使用，去建档测评
            </button>

            <button type="submit" className="btn btn-primary" disabled={isPending} style={{ padding: '10px 20px' }}>
              <Search size={16} />
              {isPending ? '正在查询…' : '打开我的报告'}
            </button>
          </div>
        </form>

        <div
          className="lookup-sample-row"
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
            disabled={isPending}
            onClick={() => {
              resetAndClose();
              onOpenSample();
            }}
          >
            加载官方样例报告
          </button>
        </div>
      </div>
    </dialog>
  );
};
