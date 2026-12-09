import React, { useState } from 'react';
import { ArrowLeft, Play, ShieldCheck } from 'lucide-react';
import { AGE_GROUP_LABELS, CAMP_THEME_LABELS } from '../data/dimensions';
import { AgeGroup, AssessmentProfile, CampTheme } from '../types/assessment';

interface ProfileSetupViewProps {
  onBack: () => void;
  initialProfile: AssessmentProfile | null;
  onConfirmQuiz: (profile: AssessmentProfile) => void;
}

export const ProfileSetupView: React.FC<ProfileSetupViewProps> = ({
  onBack,
  initialProfile,
  onConfirmQuiz,
}) => {
  const [studentName, setStudentName] = useState(initialProfile?.studentName ?? '');
  const [phoneLast4, setPhoneLast4] = useState(initialProfile?.phoneLast4 ?? '');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(initialProfile?.ageGroup ?? '8-10');
  const [campTheme, setCampTheme] = useState<CampTheme>(initialProfile?.campTheme ?? '3d-print');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) {
      setErrorMsg('请填写学员姓名或常用昵称。');
      return;
    }
    if (!/^\d{4}$/.test(phoneLast4.trim())) {
      setErrorMsg('请填写家长手机号后 4 位数字。');
      return;
    }
    setErrorMsg('');
    onConfirmQuiz({
      studentName: studentName.trim(),
      phoneLast4: phoneLast4.trim(),
      ageGroup,
      campTheme,
    });
  };

  return (
    <div className="container">
      <div className="setup-wrap">
        <form className="studio-card-framed" onSubmit={handleSubmit}>
          <div style={{ marginBottom: 18 }}>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.45rem', fontWeight: 800 }}>
              建立个人科创成长档案
            </h2>
            <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: '0.94rem' }}>
              无需注册账号。填写姓名与家长手机号后 4 位，即可开始测评并建立个人档案。
            </p>
          </div>

          <div className="rule-callout">
            <ShieldCheck size={19} color="#1D4ED8" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              测评完成后会生成专属档案号。请妥善保管档案号，后续可凭它查询测评结果与课堂评语。
            </div>
          </div>

          <div className="choice-grid-2">
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label htmlFor="student-name" className="form-label">
                学员姓名
              </label>
              <input
                id="student-name"
                type="text"
                className="text-input"
                placeholder="例如：林小宇"
                maxLength={80}
                value={studentName}
                onChange={(e) => {
                  setStudentName(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 16 }}>
              <label htmlFor="parent-pin" className="form-label">
                家长手机号后 4 位
              </label>
              <input
                id="parent-pin"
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
              <p className="form-hint">供导师在工作台检索学员档案</p>
            </div>
          </div>

          {errorMsg && (
            <p style={{ margin: '0 0 16px', color: '#DC2626', fontSize: '0.88rem', fontWeight: 600 }}>
              {errorMsg}
            </p>
          )}

          <div className="form-group">
            <span className="form-label">年龄阶段</span>
            <div className="choice-grid-3">
              {(Object.keys(AGE_GROUP_LABELS) as AgeGroup[]).map((key) => {
                const item = AGE_GROUP_LABELS[key];
                const selected = ageGroup === key;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`select-tile ${selected ? 'is-selected' : ''}`}
                    onClick={() => setAgeGroup(key)}
                  >
                    <span className="select-tile-title">
                      {item.title} · {item.badge}
                    </span>
                    <span className="select-tile-desc">{item.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-group">
            <span className="form-label">关联科创项目</span>
            <div className="choice-grid-2">
              {(Object.keys(CAMP_THEME_LABELS) as CampTheme[]).map((key) => {
                const item = CAMP_THEME_LABELS[key];
                const selected = campTheme === key;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`select-tile ${selected ? 'is-selected' : ''}`}
                    onClick={() => setCampTheme(key)}
                  >
                    <span className="select-tile-title">{item.title}</span>
                    <span className="select-tile-desc">{item.tag}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn" onClick={onBack}>
              <ArrowLeft size={16} />
              返回首页
            </button>
            <button type="submit" className="btn btn-primary">
              <Play size={16} fill="currentColor" />
              开始 24 题情景评估
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
