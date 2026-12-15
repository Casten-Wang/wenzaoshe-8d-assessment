import React, { useMemo, useState } from 'react';
import { Compass, FileText, Play, Search, ShieldCheck } from 'lucide-react';
import { DIMENSION_MAP } from '../data/dimensions';
import { createSampleRecord } from '../data/sampleReport';
import { ASK_8D_PILLARS } from '../data/standards';
import { DimensionId } from '../types/assessment';
import { DimensionEmblem } from './DimensionEmblem';
import { DimensionIcon } from './DimensionIcon';
import { RadarChart } from './RadarChart';

interface HeroViewProps {
  onStartBaseline: () => void;
  onOpenLookup: () => void;
  onOpenSample: () => void;
}

export const HeroView: React.FC<HeroViewProps> = ({
  onStartBaseline,
  onOpenLookup,
  onOpenSample,
}) => {
  const sample = useMemo(() => createSampleRecord(), []);
  const [activeDim, setActiveDim] = useState<DimensionId>('creativity');
  const currentMeta = DIMENSION_MAP[activeDim];
  const baseVal = sample.baselineScores[activeDim];
  const growthVal = sample.scores[activeDim];

  return (
    <div className="container">
      {/* Editorial Asymmetric Hero */}
      <section className="hero-grid">
        <div className="hero-copy">
          <div className="hero-eyebrow">
            <span>问造社 Ask-8D™ · 青少年科创素养评估中心</span>
          </div>

          <h1 className="hero-title">少儿科创八维综合素养测评</h1>

          <p className="hero-desc">
            围绕小学阶段科创项目制学习全过程，以「认知建构—工程造物—社会协同」三大能力域为核心架构，为每位小朋友建立独立成长档案，记录从动手造物到路演表达的每一步进阶。
          </p>

          <div className="hero-companion-strip">
            <div className="hero-companion-frame">
              <img
                src="/images/wenzaoshe-sticker.png"
                alt="问造社品牌贴纸：问号与起飞的火箭"
                className="hero-companion-img"
                width={1254}
                height={1254}
                decoding="async"
              />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.96rem', marginBottom: 3, color: 'var(--ink)' }}>
                专为 6–12 岁小学生科创工坊研发
              </div>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--ink-muted)', lineHeight: 1.52 }}>
                结合《世界之大》3D 打印、掌心机甲与创意路演真实课堂场景，建立一人一档的专属素养成长雷达。
              </p>
            </div>
          </div>

          <div className="hero-cta-row">
            <button type="button" className="btn btn-primary" onClick={onStartBaseline}>
              <Play size={16} fill="currentColor" />
              开始初次评估并建档
            </button>

            <button type="button" className="btn" onClick={onOpenLookup}>
              <Search size={16} />
              查询我的档案
            </button>

            <button type="button" className="btn btn-studio" onClick={onOpenSample}>
              <FileText size={16} />
              查看样例报告
            </button>
          </div>

          <div className="hero-meta-strip">
            <span className="hero-meta-item">
              <Compass size={16} color="#2563EB" />
              适用 1–6 年级（6–12 岁）小学生
            </span>
            <span className="hero-meta-item">
              <ShieldCheck size={16} color="#059669" />
              免注册 · 凭专属档案号查档
            </span>
          </div>
        </div>

        {/* Clean Architectural Dual-Layer Radar Showcase */}
        <div className="radar-workbench">
          <div className="workbench-header">
            <div className="workbench-title">
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: '50%',
                  background: '#1D4ED8',
                  display: 'inline-block',
                }}
              />
              Ask-8D 成长雷达图谱
            </div>
            <span className="workbench-hint">橙线：初始评估 · 蓝面：课程进阶后</span>
          </div>

          <div className="radar-stage">
            <RadarChart
              scores={sample.scores}
              compareScores={sample.baselineScores}
              activeDimension={activeDim}
              onSelectDimension={setActiveDim}
              size={380}
            />
          </div>

          <div
            className="spotlight-card"
            style={{
              borderLeftColor: currentMeta.color,
            }}
          >
            <div className="spotlight-head">
              <span className="spotlight-name" style={{ color: currentMeta.color }}>
                <DimensionIcon id={activeDim} size={18} />
                {currentMeta.name}
              </span>
              <span className="spotlight-score" style={{ color: currentMeta.color }}>
                {baseVal} → {growthVal} (+{growthVal - baseVal})
              </span>
            </div>
            <p className="spotlight-text" style={{ marginBottom: 4 }}>
              {currentMeta.makerScenario}
            </p>
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
              学术坐标：{currentMeta.standardSource}
            </div>
          </div>
        </div>
      </section>

      {/* Ask-8D 3-Pillar Architecture Section */}
      <section className="section-block">
        <div className="section-header-row">
          <h2 className="section-heading">Ask-8D 三大能力域与八维指标体系</h2>
          <p className="section-sub">点击任一维度，可在上方雷达图同步查看实操观测场景</p>
        </div>

        <div className="pillars-grid">
          {ASK_8D_PILLARS.map((pillar) => (
            <div key={pillar.id} className="pillar-card">
              <div className={`pillar-header is-${pillar.id}`}>
                <div className="pillar-en" style={{ color: pillar.accentColor }}>
                  {pillar.englishTitle}
                </div>
                <h3 className="pillar-title">{pillar.title}</h3>
                <p className="pillar-summary">{pillar.summary}</p>
              </div>

              <div className="pillar-dim-list">
                {pillar.dimensionIds.map((dimId) => {
                  const dim = DIMENSION_MAP[dimId];
                  const isActive = activeDim === dimId;
                  return (
                    <button
                      key={dimId}
                      type="button"
                      className={`dim-row-btn ${isActive ? 'is-active' : ''}`}
                      onClick={() => setActiveDim(dimId)}
                    >
                      <DimensionEmblem id={dimId} size={38} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="dim-row-title">
                          <span>{dim.name}</span>
                          <span className="dim-row-code">{dim.standardCode}</span>
                        </div>
                        <div className="dim-row-tagline">{dim.tagline}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pillar-footer-coord">{pillar.academicCoordinate}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
