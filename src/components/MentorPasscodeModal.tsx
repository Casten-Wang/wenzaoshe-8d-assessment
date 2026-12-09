import React, { useState } from 'react';
import { KeyRound, ShieldCheck, X } from 'lucide-react';
import { apiErrorMessage } from '../utils/api';
import { useModalDialog } from '../utils/useModalDialog';

interface MentorPasscodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUnlock: (passcode: string) => Promise<void>;
}

export const MentorPasscodeModal: React.FC<MentorPasscodeModalProps> = ({
  isOpen,
  onClose,
  onUnlock,
}) => {
  const [errorMsg, setErrorMsg] = useState('');
  const [isPending, setIsPending] = useState(false);
  const dialogRef = useModalDialog(isOpen);

  if (!isOpen) return null;

  const handleClose = () => {
    if (isPending) return;
    setErrorMsg('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isPending) return;
    const form = new FormData(e.currentTarget);
    const passcode = String(form.get('passcode') ?? '').trim();
    if (!passcode) {
      setErrorMsg('请输入导师口令。');
      return;
    }
    setIsPending(true);
    setErrorMsg('');
    try {
      await onUnlock(passcode);
      onClose();
    } catch (error) {
      setErrorMsg(apiErrorMessage(error, '暂时无法验证导师口令，请重试。'));
    } finally {
      setIsPending(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="modal-backdrop"
      aria-label="导师工作台验证"
      onClick={handleClose}
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 style={{ margin: '0 0 4px', fontSize: '1.18rem', fontWeight: 800 }}>
              进入问造社导师工作台
            </h3>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
              全班学员档案调阅与课后评估入口仅面向授信导师开放
            </p>
          </div>
          <button type="button" className="btn btn-sm" onClick={handleClose} disabled={isPending} aria-label="关闭弹窗">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginBottom: 14 }}>
            <label htmlFor="mentor-passcode" className="form-label">
              导师工作台口令
            </label>
            <input
              id="mentor-passcode"
              name="passcode"
              type="password"
              className="text-input"
              placeholder="请输入导师口令"
              autoComplete="current-password"
              disabled={isPending}
              onChange={() => {
                if (errorMsg) setErrorMsg('');
              }}
            />
            {errorMsg && (
              <p role="alert" style={{ margin: '6px 0 0', color: '#DC2626', fontSize: '0.85rem', fontWeight: 600 }}>
                {errorMsg}
              </p>
            )}
          </div>

          <div className="modal-actions">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
              <ShieldCheck size={14} color="#059669" />
              导师工作台需验证口令
            </span>
            <button type="submit" className="btn btn-primary" disabled={isPending} style={{ padding: '10px 20px' }}>
              <KeyRound size={16} />
              {isPending ? '正在验证…' : '验证进入'}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
};
