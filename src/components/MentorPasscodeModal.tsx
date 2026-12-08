import React, { useState } from 'react';
import { KeyRound, ShieldCheck, X } from 'lucide-react';
import { MENTOR_PASSCODE } from '../utils/storage';

interface MentorPasscodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUnlock: () => void;
}

export const MentorPasscodeModal: React.FC<MentorPasscodeModalProps> = ({
  isOpen,
  onClose,
  onUnlock,
}) => {
  const [passcode, setPasscode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim() !== MENTOR_PASSCODE) {
      setErrorMsg('导师口令不正确，请核对后重试。');
      return;
    }
    setPasscode('');
    setErrorMsg('');
    onUnlock();
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="导师工作台验证"
      onClick={onClose}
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
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="关闭弹窗">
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
              type="password"
              className="text-input"
              placeholder="请输入导师口令"
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
            />
            <p className="form-hint">默认演示口令：wzs2026（可在后台配置中更换）</p>
            {errorMsg && (
              <p style={{ margin: '6px 0 0', color: '#DC2626', fontSize: '0.85rem', fontWeight: 600 }}>
                {errorMsg}
              </p>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
              <ShieldCheck size={14} color="#059669" />
              学员端自动隔离，无法访问此入口
            </span>
            <button type="submit" className="btn btn-primary" style={{ padding: '10px 20px' }}>
              <KeyRound size={16} />
              验证进入
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
